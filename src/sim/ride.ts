// Runs the chair in fixed steps, whatever the frame rate, and remembers the path ridden.

import { TUNING as T } from '../config/tuning';
import { Chair, type DriveInput, type Pose } from './chair';
import type { World } from './world';

const STEP = 1 / T.stepsPerSecond;

/** The path ridden, one point every half metre. Kept in memory only, for the end-of-ride line later. */
export class RidePath {
  readonly points: number[] = []; // x, z, x, z, ...
  private lx = Infinity; private lz = Infinity;
  clear() { this.points.length = 0; this.lx = this.lz = Infinity; }
  add(x: number, z: number) {
    if (Math.hypot(x - this.lx, z - this.lz) < 0.5) return;
    this.points.push(x, z);
    this.lx = x; this.lz = z;
  }
}

export class Ride {
  readonly chair: Chair;
  readonly path = new RidePath();
  /** Position to draw: blended between the last two steps. */
  readonly view = { x: 0, z: 0, heading: 0 };
  time = 0;
  /** Called after every step, for things that must behave the same at every frame rate. */
  onStep?: (seconds: number) => void;
  private left = 0;
  private px: number; private pz: number; private ph: number;

  constructor(readonly world: World, start: Pose) {
    this.chair = new Chair(world, start);
    this.px = start.x; this.pz = start.z; this.ph = start.heading;
    this.blend(1);
  }

  /** Move on by one drawn frame. Returns the number of steps taken. */
  advance(seconds: number, input: DriveInput): number {
    this.left += Math.min(seconds, 0.1); // after a long pause, carry on rather than leap
    let n = 0;
    while (this.left >= STEP - 1e-9) {
      this.left -= STEP;
      const c = this.chair;
      this.px = c.x; this.pz = c.z; this.ph = c.heading;
      this.world.advance?.(STEP, c);
      c.step(input, STEP);
      this.onStep?.(STEP);
      this.time += STEP;
      n++;
    }
    if (n) this.path.add(this.chair.x, this.chair.z);
    this.blend(Math.max(0, this.left) / STEP);
    return n;
  }

  /** Begin again somewhere else. */
  moveTo(p: Pose) { this.chair.begin(p); this.path.clear(); this.settle(); }

  reset() { this.chair.reset(); this.settle(); }

  private settle() {
    this.px = this.chair.x; this.pz = this.chair.z; this.ph = this.chair.heading;
    this.left = 0;
    this.blend(1);
  }

  /** How far between the last two steps the picture is, from 0 to 1. */
  mix = 1;

  private blend(t: number) {
    this.mix = t;
    const c = this.chair;
    this.view.x = this.px + (c.x - this.px) * t;
    this.view.z = this.pz + (c.z - this.pz) * t;
    this.view.heading = this.ph + (c.heading - this.ph) * t;
  }
}
