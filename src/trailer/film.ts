// What the numbers in shots.ts mean: where the chair starts, which keys are down, and where the camera is. No drawing here,
// so the shots can be driven in a test.

import type { DriveInput, Pose } from '../sim/chair';
import { NO_PARKING, type Grid, type Shot, type Spot } from './shots';

const rad = Math.PI / 180;
/** Middle of the crossing at zero, and the direction of the first and second numbers. */
const GRIDS: Record<Grid, { o: Spot; u: Spot; w: Spot }> = {
  green: { o: [-223.489, 79.538], u: [0.87163, 0.49016], w: [-0.49016, 0.87163] },
  cedar: { o: [-631.903, 679.379], u: [-0.4382, -0.8989], w: [0.8989, -0.4382] },
};
export function place(grid: Grid, [p, q]: Spot): { x: number; z: number } {
  const { o, u, w } = GRIDS[grid];
  return { x: o[0] + u[0] * p + w[0] * q, z: o[1] + u[1] * p + w[1] * q };
}
export function spot(grid: Grid, x: number, z: number): Spot {
  const { o, u, w } = GRIDS[grid], dx = x - o[0], dz = z - o[1];
  return [dx * u[0] + dz * u[1], dx * w[0] + dz * w[1]];
}
const bearing = (p: { x: number; z: number }, q: { x: number; z: number }) => Math.atan2(q.x - p.x, -(q.z - p.z));

export function startOf(s: Shot): Pose | null {
  if (!s.chair) return null;
  const p = place(s.grid, s.chair.from);
  return { ...p, heading: bearing(p, place(s.grid, s.chair.to)) };
}

/** The keys that are down, as the game's own input. */
export function input(s: Shot, t: number): DriveInput {
  const on = (k: string) => s.keys.some((q) => q.press.includes(k as never) && t >= q.from - 1e-6 && t < q.to - 1e-6);
  return { throttle: on('forward') ? 1 : 0, steer: (on('right') ? 1 : 0) - (on('left') ? 1 : 0), nitro: on('nitro') };
}

export const parkedAway = (x: number, z: number) => NO_PARKING.some((b) => {
  const [p, q] = spot(b.grid, x, z);
  return p > Math.min(b.from[0], b.to[0]) && p < Math.max(b.from[0], b.to[0]) && q > Math.min(b.from[1], b.to[1]) && q < Math.max(b.from[1], b.to[1]);
});

export interface Eye { x: number; y: number; z: number; /** Radians: 0 is north, clockwise. */ heading: number; tilt: number; fov: number; haze?: [number, number] }
export interface Subject { x: number; z: number; /** Height of the ground there, already smoothed. */ y: number }

const clamp = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
const ease = (t: number) => { const k = clamp(t); return k * k * k * (k * (6 * k - 15) + 10); };
/** Distance covered when speed goes smoothly from one value to another. */
function travelled(t: number, [v0, v1]: [number, number], [t0, t1]: [number, number]) {
  if (t <= t0) return v0 * t;
  const k = clamp((t - t0) / (t1 - t0)), d = t1 - t0;
  return v0 * t0 + v0 * k * d + (v1 - v0) * d * (k ** 6 - 3 * k ** 5 + 2.5 * k ** 4) + v1 * Math.max(0, t - t1);
}

/** Where the camera is, `t` seconds into a shot. `first` is where the chair was when the shot began. `next` is the shot a glide ends in. */
export function eye(s: Shot, t: number, c: Subject, first: Subject, next?: Shot): Eye {
  const m = s.camera, fov = s.fov;
  if (m.kind === 'still') {
    const p = place(s.grid, m.from), q = place(s.grid, m.at);
    return { ...p, y: c.y + m.up, heading: bearing(p, q), tilt: Math.atan2(m.atUp - m.up, Math.hypot(q.x - p.x, q.z - p.z)), fov };
  }
  if (m.kind === 'behind') {
    const h = startOf(s)!.heading, back = m.back + m.stretch * ease(t / s.seconds), fx = Math.sin(h), fz = -Math.cos(h);
    return { x: c.x - fx * back + fz * m.side, z: c.z - fz * back - fx * m.side, y: c.y + m.up, heading: h, tilt: Math.atan2(m.lookUp - m.up, m.look + back), fov };
  }
  const across = bearing(place('green', [0, 0]), place('green', [-1, 0]));
  if (m.kind === 'beside') {
    const p = place(s.grid, [m.across, spot(s.grid, first.x, first.z)[1] + m.lead + travelled(t, m.speed, m.change)]);
    return { ...p, y: first.y + m.up, heading: across, tilt: m.tilt * rad, fov };
  }
  // glide: the end of it is the first picture of the next shot, reached at the speed of that shot
  if (next?.camera.kind !== 'beside') throw new Error('a glide has to end in a shot from beside');
  const n = next.camera, [a, b] = m.soften, end = s.seconds, k = (travelled(Math.min(t, end - b), [0, 1], [0, a]) + (t > end - b ? travelled(t - end + b, [1, 0], [0, b]) : 0)) / (end - (a + b) / 2), far = (m.far * (Math.exp(-m.hurry * k) - Math.exp(-m.hurry))) / (1 - Math.exp(-m.hurry));
  const v = spot(s.grid, c.x, c.z)[1] + n.lead, p = place(s.grid, [n.across + far, v + m.side * far]);
  const turn = ease(t / s.seconds), low = ease((t / s.seconds - 0.55) / 0.45);
  return {
    ...p, y: c.y + n.up + (m.slope * far * far) / (far + m.soft), heading: across + m.turn * rad * (1 - turn), tilt: (m.tilt + (n.tilt - m.tilt) * ease(t / s.seconds)) * rad, fov: fov + (next.fov - fov) * turn,
    haze: [m.haze[0] + (130 - m.haze[0]) * low, m.haze[1] + (420 - m.haze[1]) * low],
  };
}
