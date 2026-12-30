// Decides which tiles to have, from where the chair is and where it is going. No drawing and no downloading here:
// both are handed in, so this can be tested on its own.
//
// Far versions come first and reach out to the haze. Near versions replace them close by. A near file is downloaded
// well ahead, and only unpacked when it is about to be needed. A far version stays ready under its near one.

import type { Tile } from './tile';

export const NEAR = 0, FAR = 1;
export type Level = 0 | 1;

/** Distances in metres, from the chair to the closest edge of a tile. */
export const REACH = {
  near: 120, nearDrop: 150,
  /** Download near files this far ahead. The brief asks for 300 m, about 15 seconds at nitro speed. */
  fetch: 300,
  far: 430, farDrop: 460, // the haze hides everything at 420
  /** Also look this many seconds along the way the chair is moving. */
  seconds: 6,
};
const AT_ONCE = 4, TRIES = 3;

interface Files { file: string; bytes: number }
export interface TileEntry { x: number; z: number; near: Files; far: Files }

export interface Hooks {
  download(file: string): Promise<ArrayBuffer>;
  unpack(file: ArrayBuffer): Promise<Tile>;
  /** Put a tile version on screen, hidden or not, and return how to change that. */
  add(tile: Tile, level: Level): { show(on: boolean): void; remove(): void };
}
type OnScreen = ReturnType<Hooks['add']>;

class Slot {
  shown: [OnScreen | null, OnScreen | null] = [null, null];
  /** Unpacked and waiting for its turn to be added. */
  ready: [Tile | null, Tile | null] = [null, null];
  busy: [boolean, boolean] = [false, false];
  tries: [number, number] = [0, 0];
  file: ArrayBuffer | null = null; // the near file, downloaded ahead
  distance = Infinity;
  constructor(readonly entry: TileEntry, readonly files: [Files, Files]) {}
}

export class Streamer {
  readonly slots: Slot[];
  /** Running totals, for the performance numbers. */
  readonly count = { added: 0, removed: 0, failed: 0, bytes: 0, slowestAdd: 0 };
  private running = 0;
  private waiters: { done(): void; ok(): boolean }[] = [];

  constructor(tiles: TileEntry[], private size: number, private hooks: Hooks) {
    this.slots = tiles.map((t) => new Slot(t, [t.near, t.far]));
  }

  /** Call every frame. Adds finished tiles until the time allowed, in milliseconds, is used up. At least one, if any is ready. */
  update(x: number, z: number, vx: number, vz: number, budget: number) {
    const ax = x + vx * REACH.seconds, az = z + vz * REACH.seconds, half = this.size / 2;
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i]!, e = s.entry;
      const here = Math.hypot(Math.max(0, Math.abs(x - e.x) - half), Math.max(0, Math.abs(z - e.z) - half));
      const ahead = Math.hypot(Math.max(0, Math.abs(ax - e.x) - half), Math.max(0, Math.abs(az - e.z) - half));
      const d = (s.distance = Math.min(here, ahead));
      if (d > REACH.nearDrop) this.drop(s, NEAR);
      if (d > REACH.farDrop) { this.drop(s, FAR); s.file = null; }
    }
    this.addReady(budget);
    while (this.running < AT_ONCE && this.startNext()) { /* keep going */ }
    if (this.waiters.length) this.waiters = this.waiters.filter((w) => !w.ok() || (w.done(), false));
  }

  /** Settles once there is something to look at: far versions within `far` metres and near ones within `near`. */
  first(near: number, far: number): Promise<void> {
    const have = (s: Slot, l: Level) => s.shown[l] !== null || s.tries[l] >= TRIES;
    return new Promise((done) => this.waiters.push({ done, ok: () => this.slots.every((s) => (s.distance > far || have(s, FAR)) && (s.distance > near || have(s, NEAR))) }));
  }

  /** Is there something drawn at this spot, or is it known that there never will be? */
  drawnAt(x: number, z: number): boolean {
    const half = this.size / 2;
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i]!;
      if (Math.abs(x - s.entry.x) <= half && Math.abs(z - s.entry.z) <= half) return s.shown[NEAR] !== null || s.shown[FAR] !== null || s.tries[FAR] >= TRIES;
    }
    return true;
  }

  have(level: Level): number {
    let n = 0;
    for (let i = 0; i < this.slots.length; i++) if (this.slots[i]!.shown[level]) n++;
    return n;
  }

  private drop(s: Slot, level: Level) {
    s.ready[level] = null;
    const o = s.shown[level];
    if (!o) return;
    o.remove(); s.shown[level] = null; this.count.removed++;
    if (level === NEAR) s.shown[FAR]?.show(true);
  }

  private addReady(budget: number) {
    const start = performance.now();
    for (let level = FAR as Level; ; level = NEAR) {
      for (let i = 0; i < this.slots.length; i++) {
        const s = this.slots[i]!, tile = s.ready[level];
        if (!tile) continue;
        const from = performance.now();
        const o = (s.shown[level] = this.hooks.add(tile, level));
        s.ready[level] = null; this.count.added++;
        if (level === NEAR) s.shown[FAR]?.show(false); else o.show(s.shown[NEAR] === null);
        const now = performance.now();
        this.count.slowestAdd = Math.max(this.count.slowestAdd, now - from);
        if (now - start >= budget) return;
      }
      if (level === NEAR) return;
    }
  }

  private wants(s: Slot, level: Level, reach: number): boolean {
    return s.distance <= reach && !s.shown[level] && !s.ready[level] && !s.busy[level] && s.tries[level] < TRIES;
  }

  /** The most urgent job: near by first, then the far versions, then near files for later. */
  private startNext(): boolean {
    let best: Slot | null = null, job = 0, score = Infinity;
    for (let i = 0; i < this.slots.length; i++) {
      const s = this.slots[i]!, d = s.distance;
      if (d < score && this.wants(s, FAR, REACH.far)) { best = s; job = 1; score = d; }
      if (d + 30 < score && this.wants(s, NEAR, REACH.near)) { best = s; job = 2; score = d + 30; }
      if (d + 1000 < score && !s.file && this.wants(s, NEAR, REACH.fetch)) { best = s; job = 3; score = d + 1000; }
    }
    if (!best) return false;
    void this.run(best, job === 1 ? FAR : NEAR, job === 3);
    return true;
  }

  private async run(s: Slot, level: Level, onlyDownload: boolean) {
    s.busy[level] = true; this.running++;
    try {
      let file = level === NEAR ? s.file : null;
      if (!file) { file = await this.hooks.download(s.files[level].file); this.count.bytes += file.byteLength; }
      if (onlyDownload) s.file = file;
      else {
        s.file = level === NEAR ? null : s.file; // handed over to the worker
        const tile = await this.hooks.unpack(file);
        // The chair may have moved on while this was being fetched
        if (s.distance <= (level === NEAR ? REACH.nearDrop : REACH.farDrop)) s.ready[level] = tile;
      }
    } catch (e) {
      s.file = level === NEAR ? null : s.file;
      if (++s.tries[level] >= TRIES) { this.count.failed++; console.warn(`Tile ${s.files[level].file} was left out.`, e); }
    }
    s.busy[level] = false; this.running--;
  }
}
