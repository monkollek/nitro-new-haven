// Shared by the tests on the real streets: the built files, and a way to ride them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CHAIR_SHAPE, type DriveInput, type Pose } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { readRide, type Manifest } from '../src/world/street';

export const DIR = 'public/world';
export const manifest = JSON.parse(readFileSync(join(DIR, 'manifest.json'), 'utf8')) as Manifest;
export const data = readRide(readFileSync(join(DIR, manifest.ride.file)));
export const world = new StreetWorld(data);
export const bytes = (f: string) => { const b = readFileSync(join(DIR, f)); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };

// Along Chapel Street (a, towards Church Street) and across it (v, towards the shops)
export const j = manifest.junctions, O = j[0]!, L = Math.hypot(j[2]!.x - O.x, j[2]!.z - O.z), u = [(j[2]!.x - O.x) / L, (j[2]!.z - O.z) / L] as const;
export const at = (a: number, v: number) => ({ x: O.x + u[0] * a - u[1] * v, z: O.z + u[1] * a + u[0] * v });
export const along = (x: number, z: number) => ({ a: (x - O.x) * u[0] + (z - O.z) * u[1], v: -(x - O.x) * u[1] + (z - O.z) * u[0] });
export const EAST = Math.atan2(u[0], -u[1]);
export const bearing = (fx: number, fz: number, tx: number, tz: number) => Math.atan2(tx - fx, -(tz - fz));
const turn = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

/** Steer from point to point. Returns the ride, stopping early if it makes no progress for 3 seconds. */
export function follow(start: Pose, points: { x: number; z: number }[], nitro = false) {
  const ride = new Ride(world, start), c = ride.chair, input: DriveInput = { throttle: 0, steer: 0, nitro: false };
  let n = 0, best = Infinity, stuck = 0;
  while (n < points.length && stuck < 3) {
    const p = points[n]!, d = Math.hypot(p.x - c.x, p.z - c.z), off = turn(c.heading, bearing(c.x, c.z, p.x, p.z));
    if (d < 0.7) { n++; best = Infinity; continue; }
    input.steer = Math.max(-1, Math.min(1, off * 2.5)); input.throttle = Math.abs(off) > 0.6 ? 0 : Math.min(1, 0.25 + d / 8); input.nitro = nitro && Math.abs(off) < 0.1 && d > 6;
    ride.advance(1 / 60, input);
    if (d < best - 0.02) { best = d; stuck = 0; } else stuck += 1 / 60;
  }
  return { ride, arrived: n === points.length };
}

/** In the courtyards in the middle of the medical school block: you can see them, but not ride there. */
export const inCourt = (x: number, z: number) => { const { a, v } = along(x, z); return a > -262 && a < -22 && v > 482 && v < 660 && (a + 62) * 0.62 - (v - 723) * 0.784 > 14 && (a + 62) * -0.77 - (v - 723) * 0.639 > 0 || inYard(a, v); };
// The closed courtyards and back yards between York and College Streets
const YARDS = [[-268, -145, -258.5, -156], [-268, -145.6, -156, -33], [-267, -122, -45, -12], [-266, -45, 25, 137], [-271, -45, 174, 271.5], [-263, -45, 300, 353], [-268, -45, 385.5, 433], [-236, -45, 44, 433]] as const;
const inYard = (a: number, v: number) => YARDS.some(([a0, a1, v0, v1]) => a > a0 && a < a1 && v > v0 && v < v1);

// The streets round the block of the Anlyan Center: from, to, metres to the left and right, and how far past each end
const STRIPS = [[-61.97, 723.03, -21.33, 756.9, 24, 24, 0, 45], [-21.33, 756.9, -82.06, 932.36, 13, 13, 0, 8], [-82.06, 932.36, -162.67, 844.71, 18, 23, 45, 45], [-61.97, 723.03, -162.67, 844.71, 26, 26, 0, 45]] as const;
const inStrip = (a: number, v: number) => STRIPS.some(([a0, v0, a1, v1, left, right, before, after]) => {
  const l = Math.hypot(a1 - a0, v1 - v0), x = (a1 - a0) / l, y = (v1 - v0) / l, s = (a - a0) * x + (v - v0) * y, t = -(a - a0) * y + (v - v0) * x;
  return s > -before - 1 && s < l + after + 1 && t > -left - 1 && t < right + 1;
});

/** Inside the part you can ride: out to 45 m past the four streets, College Street to 45 m past Congress Avenue, Old Campus as far as High Street,
 * and the medical school block: roughly, because Cedar Street and Congress Avenue run at an angle. The edge itself is a wall in the map. */
export function inArea(x: number, z: number) {
  const q = along(x, z);
  return (q.a > -46 && q.a < L + 46 && q.v > -324 && q.v < 46) || (q.a > -46 && q.a < 46 && q.v > 0 && q.v < 699) || (q.a > -330 && q.a < 0 && q.v > 430 && q.v < 790) || inStrip(q.a, q.v) || (q.a > -146.6 && q.a < -40 && q.v > -260.6 && q.v < 17) || (q.a > -327 && q.a < 0 && q.v > -323 && q.v < 440 && !inYard(q.a, q.v));
}

/** Random driving from one spot, checking at every step that the chair is somewhere it may be. Returns the first problem. */
export function wander(spot: readonly [number, number], seconds: number, seed: number): string | null {
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, p = at(...spot);
  if (!isClear(world, CHAIR_SHAPE, p.x, p.z, 0)) return `bad test spot ${spot}`;
  const ride = new Ride(world, { ...p, heading: 0 }), c = ride.chair, input: DriveInput = { throttle: 1, steer: 0, nitro: false };
  const where = (what: string) => { const q = along(c.x, c.z); return `${what} at ${q.a.toFixed(1)}, ${q.v.toFixed(1)}, from ${spot}`; };
  // A kerb is 15 cm in one step of the simulation. The steepest bank, taken at top speed, is less than 5.
  let h = c.ground, jump = 0; ride.onStep = () => { jump = Math.max(jump, Math.abs(c.ground - h)); h = c.ground; };
  for (let s = 0; s < seconds; s++) {
    input.throttle = rnd() < 0.15 ? -1 : 1; input.steer = rnd() < 0.4 ? 0 : rnd() * 2 - 1; input.nitro = rnd() < 0.4;
    for (let i = 0; i < 60; i++) {
      ride.advance(1 / 60, input);
      if (!isClear(world, CHAIR_SHAPE, c.x, c.z, c.heading, 2e-3)) return where('inside something');
      if (jump >= 0.06) return where('jumped up or down');
    }
    if (!inArea(c.x, c.z)) return where('left the area');
  }
  return null;
}
