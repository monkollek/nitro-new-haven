// How far a point is from the nearest treetop, for checking that a camera never goes through one.
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { dressed, SHAPES, type Tree } from '../src/render/trees';
import { readTile } from '../src/world/tile';
import { bytes, manifest } from './onStreet';

await MeshoptDecoder.ready;
const all: { x: number; y: number; z: number; tall: number; at: (up: number) => number }[] = [];
for (const t of manifest.tiles) for (const tree of readTile(bytes(t.near.file)).trees as Tree[]) {
  const d = dressed(tree), lumps = SHAPES[d.shape].lumps;
  all.push({ x: tree[0], y: tree[1], z: tree[2], tall: d.tall, at: (up) => {
    let r = up < d.tall ? 0.3 : -Infinity;
    for (const [lx, ly, lz, wide, high] of lumps) { const k = (up / d.tall - ly) / (high * 1.15); if (Math.abs(k) < 1) r = Math.max(r, (Math.hypot(lx, lz) + wide * 1.1 * Math.sqrt(1 - k * k)) * d.wide); }
    return r;
  } });
}
export const treesNear = (x: number, z: number, r: number) => all.filter((t) => Math.hypot(t.x - x, t.z - z) < r);
/** Metres from the nearest treetop, measured level. Below zero is inside one. */
export const clearOfTrees = (x: number, y: number, z: number, near = all) => { let m = Infinity; for (const t of near) m = Math.min(m, Math.hypot(x - t.x, z - t.z) - t.at(y - t.y)); return m; };
