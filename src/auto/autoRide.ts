// The automatic ride: open the game with ?ride at the end of the address. The chair rides once round Chapel Street
// in real time while frame times are recorded. On your own computer the results are also written to docs/performance.md.

import { Autopilot } from '../sim/autopilot';
import type { Chair } from '../sim/chair';

export class AutoRide {
  readonly pilot: Autopilot;
  done = false;
  private ms = new Float32Array(60 * 60 * 5); // room for five minutes at 60 fps; faster screens stop recording early
  private n = 0; private clock = 0; private busyMost = 0; private busySum = 0;
  /** Frames over 50 ms: when, how long, how much of that was our own code, and how many tiles had been added. */
  readonly slow: { at: number; ms: number; ours: number; tiles: number }[] = [];
  private draws = 0; private triangles = 0; private memory = 0;
  private errors = 0;

  constructor(points: { x: number; z: number }[]) {
    this.pilot = new Autopilot(points.slice(1));
    window.addEventListener('error', () => { this.errors++; });
    window.addEventListener('unhandledrejection', () => { this.errors++; });
    for (const k of ['error', 'warn'] as const) { const old = console[k]; console[k] = (...a: unknown[]) => { this.errors++; old(...a); }; }
  }

  steer(c: Chair, seconds: number) { this.pilot.steer(c, seconds); return this.pilot.input; }

  /** One drawn frame. Returns true once, when the ride is over. */
  record(ms: number, ours: number, draws: number, triangles: number, tiles: number): boolean {
    if (this.done) return false;
    this.clock += ms / 1000; this.busyMost = Math.max(this.busyMost, ours); this.busySum += ours;
    if (ms > 50 && this.slow.length < 200) this.slow.push({ at: +this.clock.toFixed(1), ms: Math.round(ms), ours: +ours.toFixed(1), tiles });
    if (this.n < this.ms.length) this.ms[this.n++] = ms;
    this.draws = Math.max(this.draws, draws); this.triangles = Math.max(this.triangles, triangles);
    if (this.n % 60 === 0) this.memory = Math.max(this.memory, heapMB() ?? 0);
    this.done = this.pilot.arrived || this.pilot.stuck;
    return this.done;
  }

  results() {
    const all = this.ms.slice(0, this.n).sort(), at = (f: number) => +all[Math.floor(f * (all.length - 1))]!.toFixed(1);
    const sum = all.reduce((a, b) => a + b, 0);
    return {
      finished: this.pilot.arrived, seconds: Math.round(sum / 1000), fps: +((1000 * this.n) / sum).toFixed(1),
      median: at(0.5), p99: at(0.99), worst: at(1), over50: all.reduce((n, t) => n + (t > 50 ? 1 : 0), 0),
      busy: +(this.busySum / this.n).toFixed(2), busyMost: +this.busyMost.toFixed(1),
      draws: this.draws, triangles: this.triangles, memory: this.memory || null, errors: this.errors,
    };
  }
}

export function heapMB(): number | null {
  const m = (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory;
  return m ? Math.round(m.usedJSHeapSize / 1048576) : null;
}

/** Everything downloaded so far, in KB. A map piece that is needed again comes from the browser's own store, so each file counts once. */
export function downloadedKB(): number {
  const files = new Map<string, number>();
  for (const e of performance.getEntries()) if ('encodedBodySize' in e) files.set(e.name, (e as PerformanceResourceTiming).encodedBodySize);
  return Math.round([...files.values()].reduce((a, b) => a + b, 0) / 1024);
}

/** Returns true if the results were written to docs/performance.md. Only the local server that comes with the project does that. */
export async function report(r: object): Promise<boolean> {
  try {
    const a = await fetch('/__performance', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(r) });
    return a.ok && (await a.text()) === 'saved';
  } catch { return false; }
}
