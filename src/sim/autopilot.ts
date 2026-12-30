// Steers the chair from point to point, using the same controls a player has.

import type { Chair, DriveInput } from './chair';

const CLOSE = 0.9;

export class Autopilot {
  readonly input: DriveInput = { throttle: 0, steer: 0, nitro: false };
  private next = 0;
  private best = Infinity;
  private still = 0;
  constructor(private points: { x: number; z: number }[]) {}

  get arrived() { return this.next >= this.points.length; }
  /** No progress for 4 seconds. */
  get stuck() { return this.still > 4; }
  /** Try once more, after getting out of the way. */
  again() { this.still = 0; this.best = Infinity; }

  /** Sets `input` for the next `seconds`. */
  steer(c: Chair, seconds: number) {
    let p = this.points[this.next];
    while (p && Math.hypot(p.x - c.x, p.z - c.z) < CLOSE) { p = this.points[++this.next]; this.best = Infinity; }
    const i = this.input;
    if (!p) { i.throttle = i.steer = 0; i.nitro = false; return; }
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz) - c.heading, off = Math.atan2(Math.sin(a), Math.cos(a));
    const speed = Math.hypot(c.vx, c.vz);
    const sharp = c.gentle ? 0.25 : 0.6; // more than this: stop and turn first
    i.steer = Math.max(-1, Math.min(1, off * 2.5));
    i.nitro = Math.abs(off) < (c.gentle ? 0.02 : 0.06) && d > 45; // room to speed up and slow down again
    // Slow for the corners: aim for a speed that can still be shed in the distance left
    let want = Math.abs(off) > sharp ? 0 : 1.6 + d * 0.45;
    // In the seated view the chair turns slowly, so go no faster than the bend to the next point allows
    if (c.gentle) want = Math.min(want, (0.4 * c.gentle * d) / Math.max(0.01, Math.abs(Math.sin(off))));
    i.throttle = speed > want + 1 ? -1 : speed > want ? 0 : Math.min(1, 0.3 + d / 8);
    if (Math.abs(off) > sharp && speed < 0.4) i.throttle = 0;
    if (d < this.best - 0.02) { this.best = d; this.still = 0; } else this.still += seconds;
  }
}
