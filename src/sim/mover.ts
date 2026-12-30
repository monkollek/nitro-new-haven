// The rules for what a traveller can and cannot get past. Kept apart from the map and from the
// chair's handling, so that a walking mode can use the same world with different rules.

import type { Barrier, World } from './world';

export interface MoverShape {
  /** Half the width. */
  radius: number;
  /** Distance from the centre to the middle of each rounded end. */
  halfAxis: number;
  /** Highest change of level this traveller can cross. */
  maxClimb: number;
}

export interface Contact {
  /** Direction that pushes the traveller away from the barrier. */
  nx: number; nz: number;
  /** Where on the traveller's centre line, from -1 (back) to 1 (front). */
  along: number;
  depth: number;
  kind: Barrier['kind'];
}

const SLACK = 1e-6;
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Part of a kerb that is too high for this traveller, as fractions along it. False if none of it is. */
export function blockedPart(b: Barrier, maxClimb: number, out: { t0: number; t1: number }): boolean {
  out.t0 = 0; out.t1 = 1;
  if (b.kind !== 'kerb') return true;
  const limit = maxClimb + SLACK, s0 = b.stepA, s1 = b.stepB;
  const hi0 = Math.abs(s0) > limit, hi1 = Math.abs(s1) > limit;
  if (hi0 && hi1) return true; // also covers a step that changes sign in between: treat the whole as blocked
  if (!hi0 && !hi1) return false;
  const edge = hi0 ? Math.sign(s0) * limit : Math.sign(s1) * limit;
  const t = (edge - s0) / (s1 - s0);
  if (hi0) out.t1 = t;
  else out.t0 = t;
  return true;
}

const part = { t0: 0, t1: 1 };

/** Deepest overlap between the traveller and anything that blocks it. Returns false if it stands clear. */
export function deepestContact(world: World, s: MoverShape, x: number, z: number, fx: number, fz: number, out: Contact): boolean {
  const list = world.barriersNear(x, z);
  let found = false;
  out.depth = 0;
  const px = x - fx * s.halfAxis, pz = z - fz * s.halfAxis; // back end of the centre line
  const ux = fx * s.halfAxis * 2, uz = fz * s.halfAxis * 2;
  const uu = ux * ux + uz * uz;
  for (let i = 0; i < list.length; i++) {
    const b = list[i]!;
    if (!blockedPart(b, s.maxClimb, part)) continue;
    const ax = b.ax + (b.bx - b.ax) * part.t0, az = b.az + (b.bz - b.az) * part.t0;
    const vx = (b.bx - b.ax) * (part.t1 - part.t0), vz = (b.bz - b.az) * (part.t1 - part.t0);
    const r = s.radius + b.radius;
    // Closest points of two line segments: p + a*u and q + c*v.
    const wx = px - ax, wz = pz - az;
    const vv = vx * vx + vz * vz, uv = ux * vx + uz * vz, uw = ux * wx + uz * wz, vw = vx * wx + vz * wz;
    let a: number, c: number;
    if (vv < 1e-12) {
      c = 0; a = clamp01(-uw / uu);
    } else {
      const d = uu * vv - uv * uv;
      a = d > 1e-9 * uu * vv ? clamp01((uv * vw - vv * uw) / d) : 0.5;
      c = clamp01((uv * a + vw) / vv);
      a = clamp01((uv * c - uw) / uu);
      c = clamp01((uv * a + vw) / vv);
    }
    const dx = px + ux * a - ax - vx * c, dz = pz + uz * a - az - vz * c;
    const dist = Math.hypot(dx, dz);
    const depth = r - dist;
    if (depth > out.depth) {
      found = true;
      out.depth = depth;
      out.along = a * 2 - 1;
      out.kind = b.kind;
      if (dist > 1e-6) { out.nx = dx / dist; out.nz = dz / dist; }
      else { out.nx = 0; out.nz = 0; } // centre line is on the barrier: no safe direction to push
    }
  }
  return found;
}

/** True when the traveller may stand here. */
export function isClear(world: World, s: MoverShape, x: number, z: number, heading: number, tolerance = 1e-3): boolean {
  return !deepestContact(world, s, x, z, Math.sin(heading), -Math.cos(heading), scratch) || scratch.depth <= tolerance;
}
const scratch: Contact = { nx: 0, nz: 0, along: 0, depth: 0, kind: 'wall' };
