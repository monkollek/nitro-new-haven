// The test yard: clearly not a real place. Every barrier here is invented on purpose, for tuning.
//
// Everything is in metres, x = east, z = south. The road runs east-west for a long nitro straight.

import { PatchWorld, planeThrough, pole, wall, type Barrier, type Patch, type SurfaceKind } from '../sim/world';
import type { Pose } from '../sim/chair';

export const KERB = 0.15;

export interface Rect { x0: number; z0: number; x1: number; z1: number }
export interface Block { rect: Rect; base: number; height: number; tone: number; roof?: boolean }
export interface Station { n: number; name: string; x: number; z: number }

const rect = (x0: number, z0: number, x1: number, z1: number): Rect => ({ x0, z0, x1, z1 });

/** A rectangle with other rectangles cut out of it, as a list of plain rectangles. */
export function cut(whole: Rect, holes: Rect[]): Rect[] {
  let left = [whole];
  for (const h of holes) {
    left = left.flatMap((r) => {
      const x0 = Math.max(r.x0, h.x0), x1 = Math.min(r.x1, h.x1), z0 = Math.max(r.z0, h.z0), z1 = Math.min(r.z1, h.z1);
      if (x0 >= x1 || z0 >= z1) return [r];
      return [rect(r.x0, r.z0, x0, r.z1), rect(x1, r.z0, r.x1, r.z1), rect(x0, r.z0, x1, z0), rect(x0, z1, x1, r.z1)]
        .filter((q) => q.x1 - q.x0 > 1e-6 && q.z1 - q.z0 > 1e-6);
    });
  }
  return left;
}

const flat = (r: Rect, h: number, kind: SurfaceKind): Patch => ({
  points: [[r.x0, r.z0], [r.x1, r.z0], [r.x1, r.z1], [r.x0, r.z1]], plane: [0, 0, h], kind,
});

const tilted = (pts: [number, number, number][], kind: SurfaceKind): Patch => ({
  points: pts.map((p) => [p[0], p[1]]), plane: planeThrough(pts[0]!, pts[1]!, pts[2]!), kind,
});

/** A kerb ramp cut into a sidewalk, with sloping sides so there is no sharp lip. */
function kerbRamp(x: number, z: number, out: 'north' | 'south' | 'east' | 'west', width: number, depth = 1.8, flare = 1.2): { hole: Rect; patches: Patch[] } {
  const [ox, oz] = { north: [0, -1], south: [0, 1], east: [1, 0], west: [-1, 0] }[out] as [number, number];
  const [tx, tz] = [-oz, ox];
  const at = (a: number, back: number, h: number): [number, number, number] => [x + tx * a - ox * back, z + tz * a - oz * back, h];
  const w = width / 2, W = w + flare;
  const patches = [tilted([at(-w, 0, 0), at(w, 0, 0), at(w, depth, KERB), at(-w, depth, KERB)], 'ramp')];
  for (const s of [-1, 1]) {
    patches.push(tilted([at(s * w, 0, 0), at(s * W, 0, KERB), at(s * w, depth, KERB)], 'ramp'));
    patches.push(tilted([at(s * W, 0, KERB), at(s * W, depth, KERB), at(s * w, depth, KERB)], 'concrete'));
  }
  const a = at(-W, 0, 0), b = at(W, depth, 0);
  return { hole: rect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])), patches };
}

function boxWalls(r: Rect, top: number): Barrier[] {
  return [wall(r.x0, r.z0, r.x1, r.z0, top), wall(r.x1, r.z0, r.x1, r.z1, top), wall(r.x1, r.z1, r.x0, r.z1, top), wall(r.x0, r.z1, r.x0, r.z0, top)];
}

// The limits of the yard
export const YARD = rect(-88, -34, 88, 26);
// Main road is z 4..12. Sidewalks: north z 1..4, south z 12..15. Side road is x -10..-2, going north.
const patches: Patch[] = [];
const solids: Barrier[] = [];

// ---- North-west sidewalk: high kerb both sides, a driveway, and a proper ramp at the corner
{
  const ramps = [kerbRamp(-10, 2.5, 'east', 1.6, 1.8, 0.7), kerbRamp(-14.2, 4, 'south', 2), kerbRamp(-48, 4, 'south', 4, 1.4, 0.8), kerbRamp(-48, 1, 'north', 4, 1.4, 0.8)];
  for (const r of cut(rect(-88, 1, -10, 4), ramps.map((q) => q.hole))) patches.push(flat(r, KERB, 'concrete'));
  for (const q of ramps) patches.push(...q.patches);
}

// ---- North-east sidewalk: no ramp at the corner. The way up is a driveway 38 m along.
{
  const drive = kerbRamp(36, 4, 'south', 4, 1.6, 0.8);
  for (const r of cut(rect(-2, 1, 88, 4), [drive.hole])) patches.push(flat(r, KERB, 'concrete'));
  patches.push(...drive.patches);
  patches.push(flat(rect(-2, -34, 4, 1), KERB, 'concrete')); // beside the side road
}

// ---- Two doorways: one with a single step, one level
export const LEVEL_DOOR = rect(10, -1.6, 12.4, 1);
export const STEP_DOOR = rect(22, -1.6, 24.4, 1);
patches.push(flat(LEVEL_DOOR, KERB, 'brick'), flat(STEP_DOOR, KERB + 0.17, 'brick'));

// ---- Brick square with a gentle hill: up one ramp, along a deck, down another
patches.push(...cut(rect(33, -34, 88, 1), [rect(40, -13, 60, -10), rect(54.4, -21, 60, -13), rect(37.6, -21, 54.4, -18)]).map((r) => flat(r, KERB, 'brick')));
const DECK = KERB + 1.2;
patches.push(tilted([[40, -13, KERB], [54.4, -13, DECK], [54.4, -10, DECK], [40, -10, KERB]], 'concrete'));
patches.push(flat(rect(54.4, -21, 60, -10), DECK, 'concrete'));
patches.push(tilted([[37.6, -21, KERB], [54.4, -21, DECK], [54.4, -18, DECK], [37.6, -18, KERB]], 'concrete'));

// ---- South sidewalk: broken pavement, narrow gap, three ramps
{
  const ramps = [kerbRamp(-30, 12, 'north', 2), kerbRamp(24, 12, 'north', 2), kerbRamp(62, 12, 'north', 2)];
  const broken = rect(2, 12, 14, 15);
  for (const r of cut(rect(-88, 12, 88, 15), [...ramps.map((q) => q.hole), broken])) patches.push(flat(r, KERB, 'concrete'));
  for (const q of ramps) patches.push(...q.patches);
  // Slabs of 1.5 m in two rows. Numbers are how far each has lifted or sunk, in centimetres.
  const lift = [[0, 2, 3.5, 1, 9, 2, 1, 0], [0, 7, 1, -1, 1, 3, 8, 0]];
  lift.forEach((row, j) => row.forEach((cm, i) => {
    const x = 2 + i * 1.5, z = 12 + j * 1.5;
    patches.push(flat(rect(x, z, x + 1.5, z + 1.5), KERB + cm / 100, 'broken'));
  }));
}
export const POLES: [number, number][] = [[42, 12.45], [42, 13.05], [42, 13.98], [42, 14.6]]; // only the middle gap (0.81 m clear) fits a chair
for (const [x, z] of POLES) solids.push(pole(x, z, 0.06, 1.15));

// ---- Open pad: low steps to try, and cones to weave through
export const STEPS_CM = [2, 4, 6, 10, 15];
STEPS_CM.forEach((cm, i) => patches.push(flat(rect(-80 + i * 6, -7, -77 + i * 6, -4), cm / 100, 'concrete')));
export const CONES: [number, number][] = Array.from({ length: 7 }, (_, i) => [-74 + i * 8, -20]);
for (const [x, z] of CONES) solids.push(pole(x, z, 0.17, 0.7));

// ---- Grass strip, to feel a slow surface
patches.push(flat(rect(-88, -34, -14, -28), 0.02, 'grass'));

// ---- Buildings. Plain on purpose.
export const BLOCKS: Block[] = [
  { rect: rect(4, -14, 16.5, 1), base: 0, height: 9, tone: 0 },
  { rect: rect(16.5, -14, 33, 1), base: 0, height: 12.5, tone: 1 },
  { rect: rect(4, -34, 33, -20), base: 0, height: 7, tone: 2 },
  ...[-88, -66, -47, -30, -8, 14, 33, 52, 70].map((x, i, a) => ({
    rect: rect(x, 15, a[i + 1] ?? 88, 26), base: 0, height: [8, 11, 7.5, 13, 9, 10.5, 7, 12, 8.5][i]!, tone: i % 4,
  })),
];
/** Wall line of the two buildings with doorways, drawn around the recesses. */
export const FRONT: [number, number][] = [
  [4, 1], [LEVEL_DOOR.x0, 1], [LEVEL_DOOR.x0, LEVEL_DOOR.z0], [LEVEL_DOOR.x1, LEVEL_DOOR.z0], [LEVEL_DOOR.x1, 1],
  [STEP_DOOR.x0, 1], [STEP_DOOR.x0, STEP_DOOR.z0], [STEP_DOOR.x1, STEP_DOOR.z0], [STEP_DOOR.x1, 1], [33, 1],
];
for (let i = 0; i + 1 < FRONT.length; i++) solids.push(wall(...FRONT[i]!, ...FRONT[i + 1]!, FRONT[i]![0] < 16.5 ? 9 : 12.5));
solids.push(wall(4, 1, 4, -14, 9), wall(4, -14, 33, -14, 12), wall(33, -14, 33, 1, 12.5), ...boxWalls(BLOCKS[2]!.rect, 7));
solids.push(wall(YARD.x0, 15, YARD.x1, 15, 9));
// Fence round the rest
export const FENCE_TOP = 1.3;
solids.push(wall(YARD.x0, YARD.z0, YARD.x1, YARD.z0, FENCE_TOP), wall(YARD.x0, YARD.z0, YARD.x0, 15, FENCE_TOP), wall(YARD.x1, YARD.z0, YARD.x1, 15, FENCE_TOP));

export const TREES: [number, number, number][] = [ // x, z, size
  [66, -8, 1], [74, -16, 1.15], [82, -8, 0.95], [70, -26, 1.1], [80, -28, 1.05], [46, -28, 1],
];
for (const [x, z, s] of TREES) solids.push(pole(x, z, 0.22 * s, 1.5)); // trunks only: the camera may pass under leaves

export const STATIONS: Station[] = [
  { n: 1, name: 'High kerb', x: -62, z: 6 },
  { n: 2, name: 'Proper ramp', x: -14.2, z: 6 },
  { n: 3, name: 'Corner with no ramp. The way round is the driveway to the east', x: -4.2, z: 2.5 },
  { n: 4, name: 'Shop door with one step. The door before it is level', x: 23.2, z: 2.5 },
  { n: 5, name: 'Broken pavement', x: 0, z: 13.5 },
  { n: 6, name: 'Narrow gap between poles', x: 39.5, z: 13.5 },
  { n: 7, name: 'Slope, up and over', x: 38, z: -11.5 },
  { n: 8, name: 'Long straight for nitro', x: -80, z: 8 },
];

export const START: Pose = { x: -24, z: 1.95, heading: Math.PI / 2 };

export const yard = new PatchWorld(patches, solids, 0, 'asphalt');
