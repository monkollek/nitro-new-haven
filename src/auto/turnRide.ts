// The turning test: open the game with ?ride=turns. The chair goes straight, turns while moving, and pivots on the spot,
// in the same places and the same way every time. It records how long each frame took and what the camera did.
// It changes nothing about the ride or the camera.

import { TUNING as T } from '../config/tuning';
import { Autopilot } from '../sim/autopilot';
import type { Chair, DriveInput, Pose } from '../sim/chair';

export type Move = 'straight' | 'nitro' | 'turning' | 'pivot';
export const MOVES: [Move, string][] = [['straight', 'Going straight'], ['nitro', 'Straight, with nitro'], ['turning', 'Turning while moving'], ['pivot', 'Pivoting on the spot']];
type Hold = [seconds: number, throttle: number, steer: number];
export interface Part { move: Move; from: Pose; holds?: Hold[]; points?: { x: number; z: number }[]; seconds: number }

/** Along Chapel Street from College (a), and across it towards the shops (v), like the tour. `east` is the heading along it. */
export function turnParts(at: (a: number, v: number) => { x: number; z: number }, east: number): Part[] {
  const S = T.turnTest, circle = 2 * Math.PI / (T.steer.turnRate[0]![1]);
  const pivot: Hold[] = [[S.turns * circle, 0, 1], [S.rest, 0, 0], [S.turns * circle, 0, -1], [S.rest, 0, 0]];
  const bend: Hold[] = [[1.5, 1, 0], ...[1, -1, 1, -1].map((s): Hold => [S.bend, 1, s]), ...[0.5, -0.5].map((s): Hold => [2 * S.bend, 1, s])];
  const long = (h: Hold[]) => h.reduce((n, x) => n + x[0], 0);
  const street = { ...at(18, 9.6), heading: east }, green = { ...at(44, -204), heading: east };
  // From side to side along the sidewalk, as you would to get past people
  const weave = Array.from({ length: 12 }, (_, i) => at(24 + i * 5, i % 2 ? 8.4 : 10.8));
  return [
    { move: 'straight', from: street, points: [at(140, 9.8)], seconds: S.straight },
    { move: 'nitro', from: street, points: [at(140, 9.8)], seconds: 4 },
    { move: 'turning', from: street, points: weave, seconds: S.straight },
    { move: 'pivot', from: street, holds: pivot, seconds: long(pivot) },
    { move: 'straight', from: green, holds: [[6, 1, 0]], seconds: 6 },
    { move: 'turning', from: green, holds: bend, seconds: long(bend) },
    { move: 'pivot', from: green, holds: pivot, seconds: long(pivot) },
  ];
}

/** What the camera did in one frame. */
export interface Shot { move: Move; part: number; ms: number; dt: number; ours: number; yaw: number; pitch: number; y: number; away: number; turn: number }
interface Cam { matrixWorld: { elements: ArrayLike<number> } }

const deg = 180 / Math.PI, near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const pick = (sorted: number[], f: number) => sorted[Math.floor(f * (sorted.length - 1))] ?? 0;
const round = (n: number, d = 1) => +n.toFixed(d);

export class TurnRide {
  readonly shots: Shot[] = [];
  done = false;
  private part = -1; private clock = 0; private round = 0;
  private pilot: Autopilot | null = null;
  private stop: DriveInput = { throttle: 0, steer: 0, nitro: false };
  private input: DriveInput = { throttle: 0, steer: 0, nitro: false };

  /** `jump` puts the chair at a new place. */
  constructor(private parts: Part[], private jump: (p: Pose) => void, private rounds: number = T.turnTest.rounds) { this.begin(0); }

  private begin(n: number) {
    if (n >= this.parts.length) { n = 0; this.round++; if (this.round >= this.rounds) { this.done = true; return; } }
    const p = this.parts[n]!;
    this.part = n; this.clock = -T.turnTest.settle;
    this.pilot = p.points ? new Autopilot(p.points) : null;
    this.jump(p.from);
  }

  get recording() { return !this.done && this.clock >= 0; }
  get label() { return `${MOVES.find(([m]) => m === this.parts[this.part]!.move)![1]} (${this.round * this.parts.length + this.part + 1} of ${this.rounds * this.parts.length})`; }

  /** The controls for the next `seconds`. */
  steer(c: Chair, seconds: number): DriveInput {
    if (this.done) return this.stop;
    this.clock += seconds;
    const p = this.parts[this.part]!;
    if (this.clock >= p.seconds || this.pilot?.arrived) { this.begin(this.part + 1); return this.stop; }
    if (this.clock < 0) return this.stop; // let the new place load, and the camera come to rest
    if (this.pilot) { this.pilot.steer(c, seconds); this.input.throttle = this.pilot.input.throttle; this.input.steer = this.pilot.input.steer; }
    else {
      let t = this.clock, k = 0;
      while (k < p.holds!.length - 1 && t >= p.holds![k]![0]) t -= p.holds![k++]![0];
      this.input.throttle = p.holds![k]![1]; this.input.steer = p.holds![k]![2];
    }
    this.input.nitro = p.move === 'nitro';
    return this.input;
  }

  /** After each drawn frame. `ms` is how long it took, `dt` the seconds the ride moved on. */
  record(ms: number, dt: number, ours: number, c: Chair, view: { x: number; z: number }, cam: Cam) {
    if (!this.recording) return;
    const e = cam.matrixWorld.elements;
    this.shots.push({
      move: this.parts[this.part]!.move, part: this.round * this.parts.length + this.part, ms, dt, ours,
      yaw: Math.atan2(-e[8]!, e[10]!), pitch: Math.asin(-e[9]!), y: e[13]!, away: Math.hypot(e[12]! - view.x, e[14]! - view.z), turn: c.turn,
    });
  }

  results() { return MOVES.map(([move, name]) => ({ move, name, ...sum(this.shots, move) })); }
}

/** Frame times and camera movement for one kind of movement. */
export function sum(all: Shot[], move: Move) {
  const s = all.filter((q) => q.move === move), ms = s.map((q) => q.ms).sort((a, b) => a - b), ours = s.map((q) => q.ours).sort((a, b) => a - b);
  const rate: number[] = [], uneven: number[] = [], hop: number[] = [], pull: number[] = [], nod: number[] = [], chair = s.map((q) => Math.abs(q.turn) * deg);
  for (let i = 1; i < s.length; i++) {
    const a = s[i - 1]!, b = s[i]!;
    if (a.part !== b.part) continue;
    const step = near(b.yaw - a.yaw) * deg;
    rate.push(Math.abs(step) / b.dt);
    hop.push(Math.abs(b.y - a.y) * 100); pull.push(Math.abs(b.away - a.away) * 100); nod.push(Math.abs(b.pitch - a.pitch) * deg);
    const c = s[i + 1];
    // The screen shows frames evenly spaced, so each step should be half-way between its neighbours
    if (c && c.part === b.part && i > 1 && s[i - 2]!.part === a.part) uneven.push(Math.abs(step - (near(a.yaw - s[i - 2]!.yaw) + near(c.yaw - b.yaw)) * deg / 2));
  }
  const top = (l: number[]) => l.reduce((m, v) => Math.max(m, v), 0), mean = (l: number[]) => (l.length ? l.reduce((a, b) => a + b, 0) / l.length : 0);
  uneven.sort((a, b) => a - b); rate.sort((a, b) => a - b);
  return {
    frames: s.length, average: round(mean(ms)), p95: round(pick(ms, 0.95)), worst: round(top(ms)), late: ms.filter((v) => v > 25).length,
    ours: round(mean(ours), 2), ours95: round(pick(ours, 0.95), 2), oursWorst: round(top(ours)),
    chairTurn: round(top(chair), 0), cameraTurn: round(mean(rate), 0), cameraTurnMost: round(top(rate), 0),
    /** Degrees by which one frame's turn differs from its neighbours'. */
    uneven95: round(pick(uneven, 0.95), 3), unevenWorst: round(top(uneven), 2),
    /** Biggest move in a single frame: up or down and towards or away (cm), and tilt (degrees). */
    hop: round(top(hop)), hops: hop.filter((v) => v > T.turnTest.hop).length, pull: round(top(pull)), pulls: pull.filter((v) => v > T.turnTest.pull).length, nod: round(top(nod), 2),
  };
}
