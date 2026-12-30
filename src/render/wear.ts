// The worn look of the road and sidewalk: grey asphalt and concrete, slab joints, dirt, stains, cracks and leaves.
// It is only a picture. Nothing here can be felt by the chair, and nothing is drawn that could be taken for a hole, a
// raised slab or a broken ramp. Every mark is made up by us, but always in the same place.
//
// Two parts. dress() gives the ground, kerbs and paint their colours. The marks are everything small: thin see-through
// pieces just above the ground, all from one picture. They come and go with the near map tiles, one draw for each tile,
// and are worked out a little at a time so that no frame has to wait.

import * as THREE from 'three';
import { TUNING as T } from '../config/tuning';
import type { RideData } from '../sim/streetWorld';
import type { World } from '../sim/world';
import { addSky } from './haze';

/** full: everything. less: no leaves, cracks, manhole covers or chipped paint. off: only the plain ground. */
export type Detail = 'full' | 'less' | 'off';
/** Which way the paving runs, for every square metre near a kerb. Made by pipeline/slabs.py. */
export interface Guide { map: THREE.DataTexture; sides: THREE.DataTexture; x: number; z: number }
export interface Marks { road: THREE.Texture; slab: THREE.Texture; wear: THREE.Texture; guide: Guide }
type Ground = World & { terrainAt(x: number, z: number): number };
type Line = [number, number, number, number, ...number[]];
/** x, z, heading of each parked car, and the middle of each lane as x, z, x, z... */
export interface Streets { parked: readonly (readonly [number, number, number, ...unknown[]])[]; ways: readonly { path: number[]; turn?: number }[] }

const W = T.wear;

export function readGuide(file: Uint8Array): Guide {
  const d = new DataView(file.buffer, file.byteOffset, file.byteLength), [x, z, cols, rows, n] = [0, 4, 8, 12, 16].map((i) => d.getInt32(i, true)) as [number, number, number, number, number];
  const sides = new Float32Array((n + 1) * 4), away = W.elsewhere; // number 0 is for paving that is not near any kerb
  sides.set([Math.cos(away), Math.sin(away), 0, 0]);
  for (let i = 0; i < n * 4; i++) sides[i + 4] = d.getFloat32(20 + i * 4, true);
  const map = new THREE.DataTexture(file.slice(20 + n * 16), cols, rows, THREE.RedFormat, THREE.UnsignedByteType), table = new THREE.DataTexture(sides, n + 1, 1, THREE.RGBAFormat, THREE.FloatType);
  map.unpackAlignment = 1; map.needsUpdate = table.needsUpdate = true;
  return { map, sides: table, x, z };
}

/** The same numbers for the same seed, on every visit. */
function dice(seed: number) {
  let s = (Math.imul(seed + 1, 2654435761) >>> 0) || 1;
  const next = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
  next(); next();
  return next;
}

// Where each thing is on public/looks/wear.webp, in pixels: left, top, width, height. See pipeline/surfaces.py
const CELL = {
  heap: [0, 0, 256, 256], leaf: [0, 256, 128, 128], crack: [0, 384, 512, 128], cover: [0, 512, 256, 256], damp: [256, 512, 256, 256], stain: [512, 512, 256, 256], oil: [768, 512, 256, 256],
  dirt: [0, 768, 512, 128], lane: [0, 896, 512, 128], joint: [512, 768, 512, 32], repair: [512, 896, 256, 128], valve: [768, 896, 128, 128],
} as const;

class Pieces {
  position: number[] = []; uv: number[] = []; fade: number[] = []; index: number[] = [];
  constructor(private ground: Ground) {}

  /** One flat piece of the sheet. (mx, mz) is its middle, `turn` the way its long side runs. */
  add(kind: keyof typeof CELL, n: number, mx: number, mz: number, turn: number, long: number, wide: number, strength: number, far: number, flip = false, lift = 0.008) {
    const [left, top, w, h] = CELL[kind], e = 1.5, c = Math.cos(turn), s = Math.sin(turn), base = this.position.length / 3, g = this.ground;
    const up = g.heightAt(mx, mz) - g.terrainAt(mx, mz) + lift, I = Math.ceil(long), J = Math.ceil(wide); // small enough to follow the slope
    for (let j = 0; j <= J; j++) for (let i = 0; i <= I; i++) {
      const p = (i / I - 0.5) * long, q = (j / J - 0.5) * wide, x = mx + p * c - q * s, z = mz + p * s + q * c, t = flip ? 1 - i / I : i / I;
      this.position.push(x, g.terrainAt(x, z) + up, z);
      this.uv.push((left + n * w + e + t * (w - 2 * e)) / 1024, (top + e + (j / J) * (h - 2 * e)) / 1024);
      this.fade.push(strength, far);
    }
    for (let j = 0; j < J; j++) for (let i = 0; i < I; i++) { const p = base + j * (I + 1) + i, q = p + I + 1; this.index.push(p, q, p + 1, p + 1, q, q + 1); }
  }
}

/** What lies in one map tile, as places in the lists below. */
/** How worn a lane is by tyres at some distance along it, 0 to 1. Worn stretches and gaps of uneven length, with soft ends. */
export function tyreWear(lane: number, far: number): number {
  const at = far / W.tyresPatch, i = Math.floor(at), f = at - i, s = f * f * (3 - 2 * f), here = (n: number) => ((n + lane) % W.tyresGapEvery ? dice(14e6 + lane * 7919 + n * 101)() : 0);
  const v = here(i) * (1 - s) + here(i + 1) * s, edge = 1 - W.tyresShare;
  const k = Math.min(1, Math.max(0, (v - edge + 0.08) / 0.16));
  return k * k * (3 - 2 * k);
}

const FALLEN = 3; // metres to a dot
/** A small picture, seen from above, of how thickly leaves lie: most below a tree, thinning out past its branches. */
function fallen(trees: readonly (readonly number[])[]) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of trees as [number, number][]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
  if (!trees.length) x0 = z0 = x1 = z1 = 0;
  x0 -= 24; z0 -= 24;
  const w = Math.ceil((x1 + 24 - x0) / FALLEN), h = Math.ceil((z1 + 24 - z0) / FALLEN), a = new Uint8Array(w * h);
  for (const [x, z, r] of trees as [number, number, number][]) {
    const reach = Math.min(16, (r >= 0.32 ? 20 : (r - 0.1) / 0.012) * W.lawnReach + 1.5), i = (x - x0) / FALLEN, j = (z - z0) / FALLEN, n = Math.ceil(reach / FALLEN);
    for (let q = Math.floor(j) - n; q <= j + n; q++) for (let p = Math.floor(i) - n; p <= i + n; p++) {
      const k = Math.max(0, 1 - (Math.hypot(p + 0.5 - i, q + 0.5 - j) * FALLEN) / reach);
      if (p >= 0 && q >= 0 && p < w && q < h && k) a[q * w + p] = Math.min(255, a[q * w + p]! + 255 * k * k * (3 - 2 * k));
    }
  }
  const t = new THREE.DataTexture(a, w, h, THREE.RedFormat); t.unpackAlignment = 1; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true;
  return { fallen: { value: t }, fallenAt: { value: new THREE.Vector4(x0, z0, w * FALLEN, h * FALLEN) } };
}

interface Share { kerbs: number[]; walls: number[]; cars: number[]; lanes: number[] }
interface Patch { x: number; z: number; mesh: THREE.Mesh | null; calm: number; all: number; work: Generator<void> | null }
const BIN = 20; // metres, for finding trees
const LOW = 0.08; // metres: a lower kerb than this is a ramp or a driveway

export class Wear {
  readonly group = new THREE.Group();
  private detail: Detail = 'full';
  private fine = { value: 1 };
  private shared: Record<string, THREE.IUniform>;
  private material: THREE.Material;
  private kerbs: Line[]; private walls: Line[]; private lanes: Line[] = [];
  private shares = new Map<string, Share>();
  private trees = new Map<string, [number, number][]>();
  private patches: Patch[] = [];
  /** The longest single piece of work so far, in milliseconds. For the performance numbers. */
  slowest = 0;

  constructor(ride: RideData, private ground: Ground, private size: number, marks: Marks, private streets: Streets = { parked: [], ways: [] }) {
    const g = marks.guide;
    this.shared = {
      wornRoad: { value: marks.road }, wornSlab: { value: marks.slab }, wornFine: this.fine,
      wornMap: { value: g.map }, wornSides: { value: g.sides }, wornFrom: { value: new THREE.Vector2(g.x, g.z) },
      wornMarks: { value: marks.wear }, ...fallen(ride.trees),
    };
    this.kerbs = ride.kerbs as unknown as Line[];
    this.walls = ride.walls.filter((w) => w[5] === 'wall') as unknown as Line[];
    streets.ways.forEach((w, n) => { // each piece of a lane also knows its lane, and how far along that lane it begins
      let from = 0;
      if (w.turn === undefined) for (let i = 0; i + 3 < w.path.length; i += 2) {
        const [ax, az, bx, bz] = w.path.slice(i, i + 4) as Line;
        this.lanes.push([ax, az, bx, bz, n, from]); from += Math.hypot(bx - ax, bz - az);
      }
    });
    const lists = { kerbs: this.kerbs, walls: this.walls, lanes: this.lanes, cars: streets.parked.map(([x, z]) => [x, z, x, z] as Line) };
    for (const k of ['kerbs', 'walls', 'lanes', 'cars'] as const) lists[k].forEach(([ax, az, bx, bz], n) => {
      const c = (v: number) => Math.floor(v / size);
      for (let i = c(Math.min(ax, bx)); i <= c(Math.max(ax, bx)); i++) for (let j = c(Math.min(az, bz)); j <= c(Math.max(az, bz)); j++) this.share(i, j)[k].push(n);
    });
    for (const [x, z] of ride.trees) { const k = `${Math.floor(x / BIN)},${Math.floor(z / BIN)}`, l = this.trees.get(k); if (l) l.push([x, z]); else this.trees.set(k, [[x, z]]); }

    const m = this.material = new THREE.MeshLambertMaterial({ map: marks.wear, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
    m.onBeforeCompile = (s) => {
      addSky(s);
      // Pieces too far off to be seen are folded away before they are drawn
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 fade;\nvarying float vShow;').replace('#include <project_vertex>', `#include <project_vertex>
        vShow = fade.x * (1.0 - smoothstep(fade.y * 0.5, fade.y, length(mvPosition.xyz)));
        if (length(mvPosition.xyz) > fade.y + 12.0) gl_Position = vec4(0.0, 0.0, 2.0, 1.0);`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vShow;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vShow;\nif (diffuseColor.a < 0.012) discard;');
    };
    m.customProgramCacheKey = () => 'wear';
    // One speck, so the material is ready before the ride
    const speck = new THREE.Mesh(this.geometry({ position: new Array(9).fill(0), uv: new Array(6).fill(0), fade: new Array(6).fill(0), index: [0, 1, 2] }), m);
    speck.frustumCulled = false; speck.receiveShadow = true;
    this.group.add(speck); this.group.name = 'wear'; this.group.matrixAutoUpdate = false;
  }

  private share(i: number, j: number): Share {
    const k = `${i},${j}`;
    let s = this.shares.get(k);
    if (!s) this.shares.set(k, (s = { kerbs: [], walls: [], cars: [], lanes: [] }));
    return s;
  }

  /** How leafy it is here, 0 to 1. Leaves gather below trees, not in front of a bare wall. */
  private leafy(x: number, z: number): number {
    let sum = 0;
    const i = Math.floor(x / BIN), j = Math.floor(z / BIN);
    for (let p = i - 1; p <= i + 1; p++) for (let q = j - 1; q <= j + 1; q++) for (const [tx, tz] of this.trees.get(`${p},${q}`) ?? []) sum += Math.max(0, 1 - Math.hypot(tx - x, tz - z) / W.leavesReach);
    return Math.min(1, W.leavesLeast + sum);
  }

  /** Every mark in one map tile, calm larger things first, because later pieces are drawn on top. Stops for breath often. */
  private *scatter(p: Pieces, cx: number, cz: number, done: (calm: number) => void): Generator<void> {
    const size = this.size, i0 = Math.floor(cx / size), j0 = Math.floor(cz / size), share = this.shares.get(`${i0},${j0}`), ground = this.ground;
    if (!share) { done(0); return; }
    const mine = (x: number, z: number) => Math.floor(x / size) === i0 && Math.floor(z / size) === j0;
    const road = (x: number, z: number) => ground.kindAt(x, z) === 'asphalt', walk = (x: number, z: number) => ground.kindAt(x, z) === 'concrete';
    /** Straight edges cut into pieces: the middle, the direction, the length, and which way is `side`, and for a kerb its height. Dice are thrown for the whole edge, so that neighbours agree. */
    const edges = function* (list: Line[], which: number[], seed: number, long: number, side: (x: number, z: number) => boolean, use: (x: number, z: number, turn: number, l: number, nx: number, nz: number, rnd: () => number, step: number) => void) {
      for (const k of which) {
        const [ax, az, bx, bz, p = 0, q = 0] = list[k]!, l = Math.hypot(bx - ax, bz - az);
        if (l < Math.min(0.5, long)) continue;
        const n = Math.max(1, Math.round(l / long)), turn = Math.atan2(bz - az, bx - ax);
        for (let i = 0; i < n; i++) {
          const t = (i + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
          if (!mine(x, z)) continue;
          for (const w of [1, -1]) {
            const nx = -Math.sin(turn) * w, nz = Math.cos(turn) * w;
            if (side(x + nx * 0.3, z + nz * 0.3)) use(x, z, w > 0 ? turn + Math.PI : turn, l / n, nx, nz, dice(seed + k * 977 + i * 31 + (w > 0 ? 7 : 0)), Math.abs(p + (q - p) * t));
          }
          yield;
        }
      }
    };
    /** Places along the lanes, about `every` metres apart, that are really road with a kerb on it. */
    const lanes = this.lanes, along = function* (seed: number, every: number, use: (x: number, z: number, turn: number, rnd: () => number, lane: number, far: number) => void) {
      for (const k of share.lanes) {
        const [ax, az, bx, bz, lane = 0, from = 0] = lanes[k]!, l = Math.hypot(bx - ax, bz - az), n = Math.floor(l / every + dice(seed + k)());
        for (let i = 0; i < n; i++) {
          const rnd = dice(seed + k * 1013 + i * 37), t = (i + 0.5 + (rnd() - 0.5) * (every > 10 ? 0.7 : 0)) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
          if (mine(x, z) && road(x, z)) use(x, z, Math.atan2(bz - az, bx - ax), rnd, lane, from + l * t);
          yield;
        }
      }
    };

    const seen: [number, number][] = [], fresh = (x: number, z: number, apart: number) => { for (const [a, b] of seen) if (Math.hypot(a - x, b - z) < apart) return false; seen.push([x, z]); return true; };
    yield* along(1e6, 4.2, (x, z, t, rnd, lane, far) => {
      const worn = tyreWear(lane, far); // first in each spot decides, so a gap in one lane is not filled by another on top of it
      if (fresh(x, z, 2.4) && worn > 0.1) p.add('lane', 0, x, z, t, 8.4, 2.5, W.tyres * worn * (0.85 + rnd() * 0.3), 90, rnd() < 0.5);
    });
    yield* edges(this.kerbs, share.kerbs, 2e6, 3.6, road, (x, z, t, l, nx, nz, rnd, step) => { if (step < LOW) return; const w = 0.6 + rnd() * 0.35; p.add('dirt', 0, x + nx * w / 2, z + nz * w / 2, t, l, w, 0.6, 90, rnd() < 0.5); });
    yield* edges(this.walls, share.walls, 3e6, 3, walk, (x, z, t, l, nx, nz, rnd) => { const w = 0.35 + rnd() * 0.3; p.add('dirt', 0, x + nx * w / 2, z + nz * w / 2, t, l, w, 0.42, 80, rnd() < 0.5); });
    yield* edges(this.kerbs, share.kerbs, 4e6, 4, walk, (x, z, t, l, nx, nz, rnd, step) => { if (step >= LOW) p.add('joint', 0, x + nx * 0.14, z + nz * 0.14, t, l, 0.16, 0.6, 50, rnd() < 0.5); });
    for (const k of share.cars) {
      const [x, z, h] = this.streets.parked[k]!, rnd = dice(5e6 + k), fx = Math.sin(h), fz = -Math.cos(h); // the engine is at the front
      if (!mine(x, z)) continue;
      const a = 1.2 + rnd(), b = -2.6 - rnd();
      if (road(x + fx * a, z + fz * a)) p.add('oil', 0, x + fx * a, z + fz * a, rnd() * 6, 1.5, 1.5, 0.5, 70);
      if (road(x + fx * b, z + fz * b)) p.add('oil', 0, x + fx * b, z + fz * b, rnd() * 6, 1.1, 1.1, 0.4, 70);
      yield;
    }
    // Damp patches on the sidewalk and, larger and fainter, on the road
    yield* edges(this.kerbs, share.kerbs, 6e6, W.dampEvery, walk, (x, z, t, l, nx, nz, rnd) => {
      const d = 1 + rnd() * 2.4, m = (rnd() - 0.5) * l * 0.6, s = 1.2 + rnd() * 1.1, X = x + nx * d + Math.cos(t) * m, Z = z + nz * d + Math.sin(t) * m;
      if (l > 2 && walk(X + s / 2, Z) && walk(X - s / 2, Z) && walk(X, Z + s / 2) && walk(X, Z - s / 2)) p.add(rnd() < 0.5 ? 'stain' : 'damp', 0, X, Z, rnd() * 6, s, s * (0.6 + rnd() * 0.3), 0.24 + rnd() * 0.06, 80);
    });
    yield* along(7e6, W.blotchEvery, (x, z, _t, rnd) => { const s = 2.2 + rnd(); p.add('stain', 0, x, z, rnd() * 6, s, s * 0.7, 0.2, 80); });
    yield* along(8e6, W.repairEvery, (x, z, t, rnd) => { p.add('repair', 0, x, z, t, 2.4 + rnd() * 1.4, 1.1 + rnd() * 0.3, 0.22, 80); });
    const calm = p.index.length;

    // Then the small things, which "Less" leaves out
    seen.length = 0;
    yield* along(9e6, W.coverEvery, (x, z, _t, rnd) => { if (!fresh(x, z, 9)) return; p.add('damp', 0, x, z, rnd() * 6, 1.65, 1.5, 0.55, 70); p.add('cover', 0, x, z, rnd() * 6, 0.8, 0.8, 0.95, 70); });
    yield* along(10e6, W.valveEvery, (x, z, t, rnd) => { const d = rnd() < 0.5 ? 0.9 : -0.9, X = x - Math.sin(t) * d, Z = z + Math.cos(t) * d; if (road(X, Z) && fresh(X, Z, 5)) p.add('valve', 0, X, Z, t, 0.8, 0.8, 0.9, 70); });
    yield* along(11e6, W.crackEvery, (x, z, t, rnd) => { const long = 3.6 + rnd() * 1.6, d = (rnd() - 0.5) * 2; p.add('crack', rnd() < 0.5 ? 0 : 1, x - Math.sin(t) * d, z + Math.cos(t) * d, t + (rnd() < 0.3 ? 1.5 : 0) + (rnd() - 0.5) * 0.5, long, long / 4, 0.62, 32, rnd() < 0.5); });
    yield* edges(this.kerbs, share.kerbs, 12e6, W.slabCrackEvery, walk, (x, z, t, l, nx, nz, rnd) => { const X = x + nx * 2, Z = z + nz * 2; if (l > 3 && walk(X, Z) && walk(X + nx, Z + nz) && walk(X - nx, Z - nz)) p.add('crack', rnd() < 0.5 ? 0 : 1, X, Z, t + 0.4 + rnd(), 2.1, 0.5, 0.6, 32, rnd() < 0.5); });
    // Leaves: a ragged line of heaps and gaps in the gutter, thinning out into the road
    const leaf = (x: number, z: number, rnd: () => number) => { const s = 0.075 + rnd() * 0.045; p.add('leaf', Math.floor(rnd() * 8), x, z, rnd() * 6.3, s, s, 1, 45, false, 0.012); };
    yield* edges(this.kerbs, share.kerbs, 13e6, 0.36, road, (x, z, t, _l, nx, nz, rnd, step) => {
      if (step < LOW) return; // the foot of a ramp stays clear, so nothing seems to lie in the way
      const drift = 0.5 + 0.28 * Math.sin(x * 0.9 + z * 0.7) + 0.22 * Math.sin(x * 0.31 - z * 0.43 + 2), thick = Math.min(1, drift + (rnd() - 0.4) * 0.5) * this.leafy(x, z), size = 0.66 + rnd() * 0.22;
      const m = size / 2 - 0.01;
      if (thick > 0.16) p.add('heap', Math.min(3, Math.floor((1 - thick) * 3.2 + rnd() * 0.6)), x + nx * m, z + nz * m, t + (rnd() - 0.5) * 0.06, size, size, 1, 75, rnd() < 0.5, 0.011);
      if (rnd() < thick * 0.9) { const d = 0.4 - Math.log(1 - rnd() * 0.97) * 0.7, X = x + nx * d, Z = z + nz * d; if (road(X, Z)) leaf(X, Z, rnd); }
      if (rnd() < thick * 0.13) { const d = 0.25 - Math.log(1 - rnd() * 0.95) * 0.6, X = x - nx * d, Z = z - nz * d; if (walk(X, Z)) leaf(X, Z, rnd); }
    });
    done(calm);
  }

  private geometry(p: Pick<Pieces, 'position' | 'uv' | 'fade' | 'index'>): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry(), n = p.position.length / 3, up = new Int8Array(n * 4);
    for (let i = 1; i < up.length; i += 4) up[i] = 127;
    g.setAttribute('position', new THREE.Float32BufferAttribute(p.position, 3));
    g.setAttribute('normal', new THREE.Int8BufferAttribute(up, 4, true));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(p.uv, 2));
    g.setAttribute('fade', new THREE.Float32BufferAttribute(p.fade, 2));
    g.setIndex(p.index);
    return g;
  }

  /** A near map tile has come. Its marks follow over the next frames. (x, z) is its middle. */
  add(x: number, z: number) {
    const patch: Patch = { x, z, mesh: null, calm: 0, all: 0, work: null }, p = new Pieces(this.ground);
    patch.work = this.scatter(p, x, z, (calm) => {
      patch.calm = calm; patch.all = p.index.length;
      if (!patch.all) return;
      const mesh = (patch.mesh = new THREE.Mesh(this.geometry(p), this.material));
      mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.renderOrder = -1; mesh.name = 'marks';
      this.group.add(mesh);
    });
    this.patches.push(patch);
  }

  drop(x: number, z: number) {
    const n = this.patches.findIndex((p) => p.x === x && p.z === z), p = this.patches[n];
    if (!p) return;
    this.patches.splice(n, 1);
    if (p.mesh) { this.group.remove(p.mesh); p.mesh.geometry.dispose(); }
  }

  /** Call every frame with where the camera is. Works for about `budget` milliseconds, closest tile first. */
  update(x: number, z: number, budget: number) {
    const half = this.size / 2, start = performance.now();
    let next: Patch | null = null, close = Infinity;
    for (let i = 0; i < this.patches.length; i++) {
      const p = this.patches[i]!, d = Math.hypot(Math.max(0, Math.abs(x - p.x) - half), Math.max(0, Math.abs(z - p.z) - half));
      if (p.work && d < close) { next = p; close = d; }
      if (!p.mesh) continue;
      p.mesh.visible = this.detail !== 'off' && d < 95;
      p.mesh.geometry.setDrawRange(0, this.detail === 'full' && d < 80 ? p.all : p.calm); // leaves, cracks and covers have faded out by then
    }
    if (!next || this.detail === 'off') return;
    while (performance.now() - start < budget) if (next.work!.next().done) { next.work = null; break; }
    this.slowest = Math.max(this.slowest, performance.now() - start);
  }

  /** Marks still being worked out. */
  get waiting() { return this.patches.filter((p) => p.work).length; }
  get triangles() { return this.patches.reduce((n, p) => n + p.all / 3, 0); }

  set(d: Detail) { this.detail = d; this.fine.value = d === 'full' ? 1 : 0; }

  /** Asphalt, concrete and ramps in the worn look. */
  surface(name: 'asphalt' | 'concrete' | 'ramp'): THREE.Material {
    const m = new THREE.MeshLambertMaterial({ flatShading: true });
    this.dress(name, m);
    return m;
  }

  /** Teach a material the worn look. */
  dress(name: string, m: THREE.Material) {
    const how = HOW[name], far = name === 'far';
    if (!how && !far) return;
    const before = m.onBeforeCompile, key = m.customProgramCacheKey?.();
    m.onBeforeCompile = (s, r) => {
      if (before === THREE.Material.prototype.onBeforeCompile) addSky(s); else before.call(m, s, r);
      if (far) { s.vertexShader = s.vertexShader.replace(LINEAR, FAR_GLSL); return; }
      Object.assign(s.uniforms, this.shared);
      const solid = name === 'solid';
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec2 vPlace;${solid ? '\nvarying float vKerb;' : ''}`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvPlace = (modelMatrix * vec4(position, 1.0)).xz;\n${solid ? KERB_GLSL : ''}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${COMMON_GLSL}${solid ? '\nvarying float vKerb;' : ''}`)
        .replace(solid ? '#include <color_fragment>' : '#include <map_fragment>', (chunk) => `${chunk}\n${solid ? 'if (vKerb > 0.5) ' : ''}{\n${how}\n}`);
    };
    m.customProgramCacheKey = () => `${key ?? ''}-worn-${name}`;
  }
}

const c = (hex: number) => { const q = new THREE.Color(hex); return `vec3(${q.r.toFixed(5)}, ${q.g.toFixed(5)}, ${q.b.toFixed(5)})`; };
const n = (v: number) => v.toFixed(4);
/** Is this corner one of the plain colours that scripts/build-tiles.mjs gives to a kind of ground? */
const is = (hex: number) => `all(lessThan(abs(color.rgb - vec3(${n((hex >> 16) / 255)}, ${n(((hex >> 8) & 255) / 255)}, ${n((hex & 255) / 255)})), vec3(0.003)))`;

// Kerbs share a material with buildings. They are known by their two colours: STRIP and FACE in scripts/build-tiles.mjs
const KERB_GLSL = `vKerb = ${is(0xece8df)} ? 1.0 : ${is(0xa9a297)} ? 2.0 : 0.0;`;
// Far ground has plain colours in its corners: PLAIN in scripts/build-tiles.mjs. It must match the near ground, or a street would change colour as you come near
/** The line in src/render/kit.ts that makes corner colours linear. Ours takes its place, or colours would be darkened twice. */
const LINEAR = 'vColor.rgb = pow(vColor.rgb, vec3(2.2));';
const FAR_GLSL = `vColor.rgb = ${is(0x70747a)} ? ${c(W.road)} : ${is(0xcfcac0)} ? ${c(W.concrete)} * 0.96 : ${is(0xddd6c8)} ? ${c(W.ramp)} : ${is(0xece8df)} ? ${c(W.kerbTop)} : ${is(0xa9a297)} ? ${c(W.kerbFace)} : pow(vColor.rgb, vec3(2.2));`;

const COMMON_GLSL = `
uniform sampler2D wornRoad; uniform sampler2D wornSlab; uniform sampler2D wornMap; uniform sampler2D wornSides;
uniform float wornFine; uniform vec2 wornFrom;
uniform sampler2D wornMarks; uniform sampler2D fallen; uniform vec4 fallenAt;
varying vec2 vPlace;
/** The direction of the paving here, and where its rows begin: (ux, uz, along, across). */
vec4 wornSide() {
  ivec2 at = ivec2(floor(vPlace - wornFrom)), size = textureSize(wornMap, 0);
  bool on = at.x >= 0 && at.y >= 0 && at.x < size.x && at.y < size.y;
  return texelFetch(wornSides, ivec2(on ? int(texelFetch(wornMap, at, 0).r * 255.0 + 0.5) : 0, 0), 0);
}
vec2 wornDice(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
/** Large, soft light and dark areas, about -1 to 1. */
float wornClouds(vec2 p) { return clamp((textureLod(wornSlab, mat2(0.79, -0.61, 0.61, 0.79) * p * 0.067, 3.5).r - 0.5) * 7.5, -1.0, 1.0); }
/** How much of this pixel a thin line covers. It gets fainter with distance instead of flickering. */
float wornLine(float away, float wide, float pixel) { return clamp((wide + pixel) * 0.5 - abs(away), 0.0, min(wide, pixel)) / max(pixel, 0.0001); }
vec3 wornAsphalt() {
  float grain = texture2D(wornRoad, vPlace / ${n(W.roadAcross)}).r - 0.5;
  return ${c(W.road)} * (1.0 + grain * ${n(W.grain)}) * (1.0 + wornClouds(vPlace) * ${n(W.roadClouds)});
}`;

const SLAB = `
  vec4 side = wornSide(); mat2 turn = mat2(side.x, -side.y, side.y, side.x);
  vec2 dx = turn * dFdx(vPlace), dy = turn * dFdy(vPlace), street = turn * vPlace + side.zw, pixel = abs(dx) + abs(dy);
  // The first row takes up whatever is left over at the kerb
  vec2 at = vec2(street.x, max(street.y, ${n(0.3 - W.slab)})) / ${n(W.slab)}, cell = floor(at), dice = wornDice(cell + side.w), into = (fract(at + 0.5) - 0.5) * ${n(W.slab)};
  float near = 1.0 - smoothstep(25.0, 80.0, length(vViewPosition));
  float photo = textureGrad(wornSlab, street / 3.1 + dice * 7.0, dx / 3.1, dy / 3.1).r - 0.5, grain = texture2D(wornRoad, vPlace / 1.3).r - 0.5;
  float joint = max(wornLine(into.x, 0.011, pixel.x), wornLine(into.y, 0.011, pixel.y)), grime = exp(-min(abs(into.x), abs(into.y)) / 0.05) * near;
  vec3 slab = ${c(W.concrete)} * (1.0 + (dice.x - 0.5) * ${n(W.slabTone)} * near + photo * 0.75 + grain * 0.28) * (1.0 + wornClouds(vPlace * 1.7 + 40.0) * ${n(W.slabClouds)});
  diffuseColor.rgb = slab * mix(vec3(1.0), vec3(1.02, 1.0, 0.965), dice.y * near) * (1.0 - 0.10 * grime) * (1.0 - 0.5 * joint);`;

const PAINT = `
  // Chips show the road underneath. A line is never worn away so far that it is hard to see
  float grain = texture2D(wornRoad, vPlace / 1.1).r - 0.5, chip = 0.0;
  if (wornFine > 0.5) chip = smoothstep(0.02, 0.16, grain * 0.5 + (texture2D(wornSlab, vPlace / 2.3).r + texture2D(wornRoad, vPlace / 3.9, 1.5).r - 1.0) * 0.9 + wornClouds(vPlace * 1.3) * 0.05);
  diffuseColor.rgb = mix(diffuseColor.rgb * (0.84 + grain * 0.3), ${c(W.road)} * (1.0 + grain * ${n(W.grain)}), chip * 0.62);`;

// Fallen leaves below the trees. One leaf at most in each small square, twice over. Further off they blend into a warm tint, so nothing glitters
const LAWN = `
  float thick = texture2D(fallen, (vPlace - fallenAt.xy) / fallenAt.zw).r, off = length(vViewPosition);
  if (thick > 0.01) {
    thick *= 0.75 + 0.45 * wornClouds(vPlace * 3.0);
    float near = wornFine * (1.0 - smoothstep(12.0, 30.0, off));
    diffuseColor.rgb = mix(diffuseColor.rgb, ${c(0xa8803e)} * (0.7 + diffuseColor.g), 0.5 * thick * (1.0 - near) * (1.0 - smoothstep(60.0, 95.0, off)));
    vec2 dx = dFdx(vPlace) / ${n(W.lawnLeaf)}, dy = dFdy(vPlace) / ${n(W.lawnLeaf)};
    if (near > 0.0) for (int i = 0; i < 2; i++) {
      vec2 at = vPlace / ${n(W.lawnEvery)} + float(i) * vec2(0.53, 0.47), cell = floor(at), dice = wornDice(cell + float(i) * 57.0), more = wornDice(cell * 1.7 + 11.0);
      if (dice.x > thick * ${n(W.lawnShare)}) continue;
      float a = more.x * 6.283; mat2 turn = mat2(cos(a), sin(a), -sin(a), cos(a));
      vec2 leaf = turn * (at - cell - 0.5 + (more - 0.5) * 0.3) * ${n(W.lawnEvery / W.lawnLeaf)};
      if (max(abs(leaf.x), abs(leaf.y)) > 0.48) continue;
      vec2 cellAt = vec2(floor(dice.y * 8.0), 2.0) * 0.125;
      vec4 one = textureGrad(wornMarks, cellAt + (leaf + 0.5) * 0.125, turn * dx * 0.125, turn * dy * 0.125);
      diffuseColor.rgb = mix(diffuseColor.rgb, one.rgb, one.a * near);
    }
  }`;

const HOW: Record<string, string> = {
  asphalt: 'diffuseColor.rgb = wornAsphalt();',
  grass: LAWN,
  concrete: SLAB, paint: PAINT, yellow: PAINT,
  // Ramps have no joints and stay paler than the slabs, so they are easy to find
  ramp: `float photo = texture2D(wornSlab, vPlace / 3.1).r - 0.5, grain = texture2D(wornRoad, vPlace / 1.3).r - 0.5;
  diffuseColor.rgb = ${c(W.ramp)} * (1.0 + photo * 0.6 + grain * 0.28);`,
  // The top stays a little paler than the slabs and the face darker, so a change of level is still easy to see
  solid: `
  vec4 side = wornSide(); float street = dot(vPlace, side.xy), pixel = abs(dot(dFdx(vPlace), side.xy)) + abs(dot(dFdy(vPlace), side.xy));
  float piece = street / ${n(W.kerbPiece)}, tone = wornDice(vec2(floor(piece), side.w)).x - 0.5, gap = wornLine((fract(piece + 0.5) - 0.5) * ${n(W.kerbPiece)}, 0.012, pixel);
  float photo = texture2D(wornSlab, vec2(street, vPlace.x + vPlace.y + vViewPosition.y) / 1.7).r - 0.5;
  diffuseColor.rgb = (vKerb < 1.5 ? ${c(W.kerbTop)} : ${c(W.kerbFace)}) * (1.0 + tone * 0.14 + photo * 0.7) * (1.0 - 0.6 * gap);`,
};
