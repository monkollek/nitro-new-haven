// What a place looks like to anything that moves: ground heights, ground types and barriers.
// Nothing in here knows about wheelchairs, three.js or New Haven. The test yard builds one of
// these now, and map tiles will build them later.

export type SurfaceKind = 'asphalt' | 'concrete' | 'brick' | 'broken' | 'grass' | 'ramp';

/** A convex, flat (possibly tilted) piece of ground. Heights are given at the corners. */
export interface Patch {
  points: [number, number][]; // x, z
  /** height = a*x + b*z + c */
  plane: [number, number, number];
  kind: SurfaceKind;
}

/** Something a chair can touch. Kerbs carry a step height at each end; walls and poles do not. */
export interface Barrier {
  ax: number; az: number; bx: number; bz: number;
  /** Extra thickness: 0 for walls and kerbs, the radius for poles. */
  radius: number;
  kind: 'wall' | 'pole' | 'kerb';
  /** Kerbs: signed step at each end, looking from the left of a->b to the right. */
  stepA: number; stepB: number;
  /** Height of the top above sea level, so the camera knows what can hide the chair. */
  top: number;
}

export interface World {
  heightAt(x: number, z: number): number;
  kindAt(x: number, z: number): SurfaceKind;
  /** Barriers that may touch something within 1.2 m of this point. The array is shared: do not keep it. */
  barriersNear(x: number, z: number): readonly Barrier[];
  readonly barriers: readonly Barrier[];
  /** Things that move by themselves, such as cars. Called before every step of the chair. */
  advance?(dt: number, chair: { x: number; z: number; heading: number; vx: number; vz: number }): void;
}

const CELL = 4;
const REACH = 1.2;
const NONE: readonly Barrier[] = [];
const key = (i: number, j: number) => (i + 5000) * 10000 + (j + 5000);

export function planeThrough(a: number[], b: number[], c: number[]): [number, number, number] {
  // each point is [x, z, height]
  const [ux, uz, uh] = [b[0]! - a[0]!, b[1]! - a[1]!, b[2]! - a[2]!];
  const [vx, vz, vh] = [c[0]! - a[0]!, c[1]! - a[1]!, c[2]! - a[2]!];
  const d = ux * vz - uz * vx;
  const pa = (uh * vz - uz * vh) / d;
  const pb = (ux * vh - uh * vx) / d;
  return [pa, pb, a[2]! - pa * a[0]! - pb * a[1]!];
}

export const heightOn = (p: Patch, x: number, z: number) => p.plane[0] * x + p.plane[1] * z + p.plane[2];

function contains(p: Patch, x: number, z: number): boolean {
  const q = p.points;
  let sign = 0;
  for (let i = 0; i < q.length; i++) {
    const a = q[i]!, b = q[(i + 1) % q.length]!;
    const c = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
    if (Math.abs(c) < 1e-9) continue;
    if (sign === 0) sign = Math.sign(c);
    else if (Math.sign(c) !== sign) return false;
  }
  return true;
}

/** A world made of flat patches on a level base, plus walls and poles. Kerbs are found, not drawn by hand. */
export class PatchWorld implements World {
  readonly barriers: Barrier[] = [];
  /** Every visible change of level, including ones low enough to cross. */
  readonly edges: Barrier[] = [];
  private patchCells = new Map<number, Patch[]>();
  private barrierCells = new Map<number, Barrier[]>();

  constructor(readonly patches: Patch[], solids: Barrier[], readonly base = 0, readonly baseKind: SurfaceKind = 'asphalt') {
    for (const p of patches) {
      const xs = p.points.map((q) => q[0]), zs = p.points.map((q) => q[1]);
      this.eachCell(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), 0.01, this.patchCells, p);
    }
    this.edges = findEdges(patches, (x, z) => this.heightAt(x, z));
    this.barriers = [...solids, ...this.edges];
    for (const b of this.barriers) {
      this.eachCell(Math.min(b.ax, b.bx), Math.min(b.az, b.bz), Math.max(b.ax, b.bx), Math.max(b.az, b.bz), REACH, this.barrierCells, b);
    }
  }

  private eachCell<T>(x0: number, z0: number, x1: number, z1: number, grow: number, into: Map<number, T[]>, item: T) {
    for (let i = Math.floor((x0 - grow) / CELL); i <= Math.floor((x1 + grow) / CELL); i++) {
      for (let j = Math.floor((z0 - grow) / CELL); j <= Math.floor((z1 + grow) / CELL); j++) {
        const k = key(i, j);
        const list = into.get(k);
        if (list) list.push(item);
        else into.set(k, [item]);
      }
    }
  }

  private topPatch(x: number, z: number): Patch | null {
    const list = this.patchCells.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    let best: Patch | null = null, top = -Infinity;
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const p = list[i]!;
        const h = heightOn(p, x, z);
        if (h > top && contains(p, x, z)) { top = h; best = p; }
      }
    }
    return best;
  }

  heightAt(x: number, z: number): number {
    const p = this.topPatch(x, z);
    return p ? heightOn(p, x, z) : this.base;
  }

  kindAt(x: number, z: number): SurfaceKind {
    const p = this.topPatch(x, z);
    return p ? p.kind : this.baseKind;
  }

  barriersNear(x: number, z: number): readonly Barrier[] {
    return this.barrierCells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? NONE;
  }
}

/**
 * Find every line where the ground changes level, by looking just left and right of each patch edge.
 * Edges are cut wherever another patch starts or ends, so a kerb that fades into a ramp is described exactly.
 */
function findEdges(patches: Patch[], height: (x: number, z: number) => number): Barrier[] {
  const lines = patches.flatMap((p) => p.points.map((a, i) => [a, p.points[(i + 1) % p.points.length]!] as const));
  const out: Barrier[] = [];
  const seen = new Set<string>();
  const near = 0.004;
  for (const [a, b] of lines) {
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 1e-6) continue;
    const ux = dx / len, uz = dz / len;
    const cuts = [0, len];
    for (const [c, d] of lines) {
      const sc = (c[0] - a[0]) * -uz + (c[1] - a[1]) * ux, sd = (d[0] - a[0]) * -uz + (d[1] - a[1]) * ux;
      const tc = (c[0] - a[0]) * ux + (c[1] - a[1]) * uz, td = (d[0] - a[0]) * ux + (d[1] - a[1]) * uz;
      if (Math.abs(sc) < 1e-6) cuts.push(tc);
      if (Math.abs(sd) < 1e-6) cuts.push(td);
      if (sc * sd < 0) cuts.push(tc + ((td - tc) * sc) / (sc - sd));
    }
    const ts = cuts.filter((t) => t > -1e-9 && t < len + 1e-9).sort((p, q) => p - q);
    for (let i = 0; i + 1 < ts.length; i++) {
      const t0 = ts[i]!, t1 = ts[i + 1]!;
      if (t1 - t0 < 1e-4) continue;
      const ax = a[0] + ux * t0, az = a[1] + uz * t0, bx = a[0] + ux * t1, bz = a[1] + uz * t1;
      const name = [ax, az, bx, bz].map((v) => Math.round(v * 1000));
      const id = name[0]! < name[2]! || (name[0] === name[2] && name[1]! < name[3]!) ? name.join() : [name[2], name[3], name[0], name[1]].join();
      if (seen.has(id)) continue;
      seen.add(id);
      // Two readings along the piece, carried out to its ends. Each side is flat, so this is exact.
      const step = (t: number) => {
        const x = a[0] + ux * t, z = a[1] + uz * t;
        return height(x - uz * near, z + ux * near) - height(x + uz * near, z - ux * near);
      };
      const m0 = t0 + (t1 - t0) * 0.25, m1 = t0 + (t1 - t0) * 0.75;
      const s0 = step(m0), s1 = step(m1);
      const stepA = s0 - (s1 - s0) * 0.5, stepB = s1 + (s1 - s0) * 0.5;
      if (Math.abs(stepA) < 0.003 && Math.abs(stepB) < 0.003) continue;
      const top = Math.max(height((ax + bx) / 2 - uz * near, (az + bz) / 2 + ux * near), height((ax + bx) / 2 + uz * near, (az + bz) / 2 - ux * near));
      out.push({ ax, az, bx, bz, radius: 0, kind: 'kerb', stepA, stepB, top });
    }
  }
  return out;
}

export function wall(ax: number, az: number, bx: number, bz: number, top: number): Barrier {
  return { ax, az, bx, bz, radius: 0, kind: 'wall', stepA: 0, stepB: 0, top };
}

export function pole(x: number, z: number, radius: number, top: number): Barrier {
  return { ax: x, az: z, bx: x, bz: z, radius, kind: 'pole', stepA: 0, stepB: 0, top };
}
