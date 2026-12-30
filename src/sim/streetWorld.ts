// The real street, as the chair feels it: smooth ground, one kerb higher everywhere that is not road,
// and ramps where the kerb fades away. Built from public/world/ride-*.json. No drawing here.

import type { Traffic } from './traffic';
import { pole, wall, type Barrier, type SurfaceKind, type World } from './world';

export interface RideData {
  /** First x, first z, cell size, columns, rows. */
  grid: [number, number, number, number, number];
  /** Ground heights in millimetres, row by row. */
  terrain: number[];
  /** ax, az, bx, bz, step at a, step at b. */
  kerbs: number[][];
  /** ax, az, bx, bz, top, kind. */
  walls: [number, number, number, number, number, string][];
  /** x, z, trunk radius. */
  trees: [number, number, number][];
  /** Meters, hydrants and bus stops, whose places are on record: x, z, radius. */
  posts?: [number, number, number][];
  /** Kind, height above the ground surface as [per x, per z, constant], triangle. */
  floor: [SurfaceKind, [number, number, number], number[]][];
}

const CELL = 4, REACH = 1.2, SEAM = 0.002;
const NONE: readonly Barrier[] = [];
const key = (i: number, j: number) => (i + 5000) * 10000 + (j + 5000);

export class StreetWorld implements World {
  readonly barriers: Barrier[] = [];
  private near = new Map<number, Barrier[]>();
  private cells = new Map<number, number[]>();
  private corners: Float64Array;

  /** Moving cars, if there are any. */
  traffic?: Traffic;
  private both: Barrier[] = [];

  constructor(private d: RideData) {
    // Triangles are stored turning the same way, with each side's length, so a lookup is a few sums.
    this.corners = new Float64Array(d.floor.length * 6);
    d.floor.forEach(([, , t], n) => {
      const turn = (t[2]! - t[0]!) * (t[5]! - t[1]!) - (t[4]! - t[0]!) * (t[3]! - t[1]!) > 0;
      this.corners.set(turn ? t : [t[0]!, t[1]!, t[4]!, t[5]!, t[2]!, t[3]!], n * 6);
      this.eachCell(Math.min(t[0]!, t[2]!, t[4]!), Math.min(t[1]!, t[3]!, t[5]!), Math.max(t[0]!, t[2]!, t[4]!), Math.max(t[1]!, t[3]!, t[5]!), 0.01, this.cells, n);
    });
    for (const [ax, az, bx, bz, stepA, stepB] of d.kerbs as [number, number, number, number, number, number][]) {
      this.barriers.push({ ax, az, bx, bz, radius: 0, kind: 'kerb', stepA, stepB, top: Math.max(this.terrainAt(ax, az), this.terrainAt(bx, bz)) + Math.max(Math.abs(stepA), Math.abs(stepB)) });
    }
    for (const [ax, az, bx, bz, top] of d.walls) this.barriers.push(wall(ax, az, bx, bz, top));
    for (const [x, z, r] of d.trees) this.barriers.push(pole(x, z, r, this.terrainAt(x, z) + 1.6));
    for (const [x, z, r] of d.posts ?? []) this.barriers.push(pole(x, z, r, this.terrainAt(x, z) + 1.3));
    for (const b of this.barriers) this.index(b);
  }

  private index(b: Barrier) { this.eachCell(Math.min(b.ax, b.bx), Math.min(b.az, b.bz), Math.max(b.ax, b.bx), Math.max(b.az, b.bz), REACH + b.radius, this.near, b); }

  /** More solid things that stay where they are, such as parked cars. */
  add(more: Barrier[]) { for (const b of more) { this.barriers.push(b); this.index(b); } }

  advance(dt: number, chair: { x: number; z: number; heading: number; vx: number; vz: number }) { this.traffic?.step(dt, chair); }

  private eachCell<T>(x0: number, z0: number, x1: number, z1: number, grow: number, into: Map<number, T[]>, item: T) {
    for (let i = Math.floor((x0 - grow) / CELL); i <= Math.floor((x1 + grow) / CELL); i++) {
      for (let j = Math.floor((z0 - grow) / CELL); j <= Math.floor((z1 + grow) / CELL); j++) {
        const list = into.get(key(i, j));
        if (list) list.push(item); else into.set(key(i, j), [item]);
      }
    }
  }

  /** The smooth surface everything stands on. */
  terrainAt(x: number, z: number): number {
    const [x0, z0, cell, cols, rows] = this.d.grid, t = this.d.terrain;
    const c = (x - x0) / cell, r = (z - z0) / cell;
    const i = Math.min(cols - 2, Math.max(0, Math.floor(c))), j = Math.min(rows - 2, Math.max(0, Math.floor(r)));
    const f = Math.min(1, Math.max(0, c - i)), g = Math.min(1, Math.max(0, r - j)), k = j * cols + i;
    const a = t[k]!, e = t[k + cols + 1]!;
    return (f >= g ? a + (t[k + 1]! - a) * f + (e - t[k + 1]!) * g : a + (e - t[k + cols]!) * f + (t[k + cols]! - a) * g) / 1000;
  }

  /** The highest floor piece here, or -1 on the road. Pieces overlap by a hair, so no seam can be missed. */
  private floorAt(x: number, z: number): number {
    const list = this.cells.get(key(Math.floor(x / CELL), Math.floor(z / CELL))), t = this.corners;
    let best = -1, top = -Infinity;
    if (!list) return best;
    for (let n = 0; n < list.length; n++) {
      const i = list[n]!, o = i * 6;
      // The overlap would stretch a sharp tip a long way, so a piece never reaches past its own bounds.
      let inside = x >= Math.min(t[o]!, t[o + 2]!, t[o + 4]!) - SEAM && x <= Math.max(t[o]!, t[o + 2]!, t[o + 4]!) + SEAM
        && z >= Math.min(t[o + 1]!, t[o + 3]!, t[o + 5]!) - SEAM && z <= Math.max(t[o + 1]!, t[o + 3]!, t[o + 5]!) + SEAM;
      for (let s = 0; s < 6 && inside; s += 2) {
        const ax = t[o + s]!, az = t[o + s + 1]!, ex = t[o + ((s + 2) % 6)]! - ax, ez = t[o + ((s + 3) % 6)]! - az;
        inside = ex * (z - az) - ez * (x - ax) >= -SEAM * Math.sqrt(ex * ex + ez * ez);
      }
      if (!inside) continue;
      const p = this.d.floor[i]![1], h = p[0] * x + p[1] * z + p[2];
      if (h > top) { top = h; best = i; }
    }
    return best;
  }

  heightAt(x: number, z: number): number {
    const i = this.floorAt(x, z), ground = this.terrainAt(x, z);
    if (i < 0) return ground;
    const p = this.d.floor[i]![1];
    return ground + p[0] * x + p[1] * z + p[2];
  }

  kindAt(x: number, z: number): SurfaceKind {
    const i = this.floorAt(x, z);
    return i < 0 ? 'asphalt' : this.d.floor[i]![0];
  }

  barriersNear(x: number, z: number): readonly Barrier[] {
    const fixed = this.near.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? NONE, cars = this.traffic?.close;
    if (!cars?.length) return fixed;
    this.both.length = 0;
    for (let i = 0; i < fixed.length; i++) this.both.push(fixed[i]!);
    for (let i = 0; i < cars.length; i++) this.both.push(cars[i]!);
    return this.both;
  }
}
