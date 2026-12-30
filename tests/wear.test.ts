// The worn road and sidewalk is only a picture: always the same, flat on the ground, and nothing the chair can feel.
import { readFileSync, readdirSync } from 'node:fs';
import { unzlibSync } from 'fflate';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { defaults, load } from '../src/input/settings';
import { readGuide, Wear, tyreWear } from '../src/render/wear';
import { StreetWorld } from '../src/sim/streetWorld';
import { readRide, type Manifest } from '../src/world/street';

const dir = 'public/world/', m = JSON.parse(readFileSync(`${dir}manifest.json`, 'utf8')) as Manifest;
const ride = readRide(new Uint8Array(readFileSync(dir + readdirSync(dir).find((f) => f.startsWith('ride-'))!)));
const streets = JSON.parse(readFileSync('public/traffic/streets.json', 'utf8'));
const guide = readGuide(unzlibSync(new Uint8Array(readFileSync('public/looks/slabs.bin'))));
const blank = () => new THREE.Texture(), world = new StreetWorld(ride);
const make = () => new Wear(ride, world, m.tile, { road: blank(), slab: blank(), wear: blank(), guide }, streets);
const marks = (w: Wear) => w.group.children.filter((c) => c.name === 'marks') as THREE.Mesh[];
/** The tiles that hold Chapel at College, Cedar at Congress and York at Chapel. */
const some = [0, 7, 10].map((n) => { const s = m.starts[n]!, c = (v: number) => (Math.floor(v / m.tile) + 0.5) * m.tile; return [c(s.x), c(s.z)] as const; });
function finish(order: readonly (readonly [number, number])[]) {
  const w = make();
  for (const [x, z] of order) w.add(x, z);
  for (let i = 0; i < 5000 && w.waiting; i++) w.update(order[0]![0], order[0]![1], 50);
  return w;
}

describe('worn road and sidewalk', () => {
  const before = world.barriers.length, wear = finish(some), all = marks(wear);
  const near = ([x, z]: readonly [number, number]) => (mesh: THREE.Mesh) => { mesh.geometry.computeBoundingSphere(); const c = mesh.geometry.boundingSphere!.center; return Math.hypot(c.x - x, c.z - z) < m.tile * 0.75; };

  it('has marks on every street tried, and no barriers', () => { expect(all.length).toBe(3); for (const s of some) expect(all.some(near(s))).toBe(true); expect(world.barriers.length).toBe(before); });
  it('is the same on every visit, whichever way you come', () => {
    const again = marks(finish([...some].reverse()));
    for (const s of some) expect(again.find(near(s))!.geometry.getAttribute('position').array).toEqual(all.find(near(s))!.geometry.getAttribute('position').array);
  });
  it('lies flat on the ground', () => {
    let high = 0, low = 0;
    for (const { geometry } of all) { const p = geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { const h = p.getY(i) - world.terrainAt(p.getX(i), p.getZ(i)); high = Math.max(high, h); low = Math.min(low, h); } }
    expect(low).toBeGreaterThanOrEqual(-0.001); expect(high).toBeLessThan(0.15 + 0.02); // a kerb's height, and a hair
  });
  it('leaves the foot of every ramp clear', () => {
    const low = (ride.kerbs as number[][]).filter((k) => Math.max(Math.abs(k[4]!), Math.abs(k[5]!)) < 0.08 && Math.hypot(k[2]! - k[0]!, k[3]! - k[1]!) > 0.5);
    let checked = 0, heaps = 0;
    for (const { geometry } of all) {
      const p = geometry.getAttribute('position'), uv = geometry.getAttribute('uv');
      for (let i = 0; i + 3 < p.count; i++) {
        if (uv.getY(i) * 1024 > 2 || uv.getY(i + 1) !== uv.getY(i) || Math.abs((uv.getX(i + 1) - uv.getX(i)) * 1024) < 200) continue; // the first corner of a heap of leaves
        const x = (p.getX(i) + p.getX(i + 3)) / 2, z = (p.getZ(i) + p.getZ(i + 3)) / 2; heaps++;
        for (const [ax, az, bx, bz] of low as [number, number, number, number][]) { // is its middle straight in front of a low kerb?
          const l = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / l, uz = (bz - az) / l, t = (x - ax) * ux + (z - az) * uz;
          if (t > 0 && t < l && Math.abs((z - az) * ux - (x - ax) * uz) < 0.5) checked++;
        }
      }
    }
    expect(low.length).toBeGreaterThan(50); expect(heaps).toBeGreaterThan(200); expect(checked).toBe(0);
  });
  it('has tyre bands on about half of each street, in stretches with gaps between', () => {
    let worn = 0, all = 0, gaps = 0, unbroken = 0, longest = 0;
    for (let lane = 0; lane < 60; lane++) { unbroken = 0; for (let far = 0; far < 200; far += 2) {
      const v = tyreWear(lane, far); all++; expect(tyreWear(lane, far)).toBe(v);
      if (v > 0.1) { worn++; unbroken += 2; longest = Math.max(longest, unbroken); } else { if (unbroken) gaps++; unbroken = 0; }
    } }
    expect(worn / all).toBeGreaterThan(0.35); expect(worn / all).toBeLessThan(0.65);
    expect(gaps / 60).toBeGreaterThan(2); expect(longest).toBeLessThan(80);
  });
  it('can be turned down and off', () => {
    const [x, z] = some[0]!, drawn = () => all.filter((a) => a.visible).reduce((n, a) => n + a.geometry.drawRange.count, 0);
    wear.set('full'); wear.update(x, z, 1); const most = drawn();
    wear.set('less'); wear.update(x, z, 1); expect(drawn()).toBeLessThan(most); expect(drawn()).toBeGreaterThan(0);
    wear.set('off'); wear.update(x, z, 1); expect(drawn()).toBe(0);
  });
  it('goes away with its map tile', () => { const w = finish(some); w.drop(...some[0]!); expect(marks(w).length).toBe(2); });
  it('keeps slabs square and in line with the kerb', () => {
    const { data, width, height } = guide.map.image as { data: Uint8Array; width: number; height: number }, sides = guide.sides.image.data as Float32Array;
    let metres = 0, along = 0;
    for (const [ax, az, bx, bz] of ride.kerbs as [number, number, number, number][]) {
      const l = Math.hypot(bx - ax, bz - az); if (l < 6) continue;
      const n = data[Math.floor((az + bz) / 2 - guide.z) * width + Math.floor((ax + bx) / 2 - guide.x)]!, u = sides[n * 4]!, v = sides[n * 4 + 1]!;
      expect(Math.hypot(u, v)).toBeCloseTo(1, 4);
      metres += l; if (Math.abs((bx - ax) * u + (bz - az) * v) / l > Math.cos(Math.PI / 36)) along += l; // within 5 degrees
    }
    expect(data.length).toBe(width * height); expect(along / metres).toBeGreaterThan(0.95);
  });
  it('finds the colours it replaces', () => { // they are written in other files, so a change there must not go unnoticed
    const tiles = readFileSync('scripts/build-tiles.mjs', 'utf8'), kit = readFileSync('src/render/kit.ts', 'utf8'), ours = readFileSync('src/render/wear.ts', 'utf8');
    for (const c of ['70747a', 'cfcac0', 'ddd6c8', 'ece8df', 'a9a297']) { expect(tiles).toContain(`0x${c}`); expect(ours).toContain(`is(0x${c})`); }
    expect(kit).toContain('vColor.rgb = pow(vColor.rgb, vec3(2.2));');
  });
  it('is remembered, and a damaged setting is ignored', () => {
    const saved = (v: unknown) => load(() => ({ getItem: () => JSON.stringify({ surface: v }), setItem() {} }), false).surface;
    expect(defaults(true).surface).toBe('full'); expect(saved('less')).toBe('less'); expect(saved('lots')).toBe('full');
  });
});
