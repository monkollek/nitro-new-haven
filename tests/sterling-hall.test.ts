// Sterling Hall of Medicine: the forecourt, the ramp and the steps. Places are given along and across Cedar Street.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { along, at, bearing, bytes, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const U = [-173.2 / 220.96, -137.2 / 220.96] as const, chapel = (a: number, v: number): P => [-62 + a * U[0] - v * U[1], 723 + a * U[1] + v * U[0]];
const cedar = (x: number, z: number) => { const p = along(x, z), a = p.a + 62, v = p.v - 723; return { a: a * U[0] + v * U[1], v: -a * U[1] + v * U[0] }; };
const spot = ([a, v]: P) => at(...chapel(a, v)), height = (p: P) => { const s = spot(p); return world.heightAt(s.x, s.z) - 12.03; };
/** Rides straight from one place towards another, for a while, and says where the chair ended up. */
const push = (from: P, to: P, nitro = false, seconds = 4) => { const p = spot(from), q = spot(to), r = new Ride(world, { ...p, heading: bearing(p.x, p.z, q.x, q.z) }); for (let i = 0; i < seconds * 60; i++) r.advance(1 / 60, { throttle: 1, steer: 0, nitro }); return cedar(r.chair.x, r.chair.z); };
const go = (way: P[]) => { const w = way.map(spot), { ride, arrived } = follow({ ...w[0]!, heading: bearing(w[0]!.x, w[0]!.z, w[1]!.x, w[1]!.z) }, w.slice(1)); return { arrived, ...cedar(ride.chair.x, ride.chair.z) }; };

// From the sidewalk up the ramp beside the York Street arch, along the terrace behind the planting, and in under the porch to the front door
const UP: P[] = [[178, 7], [175.6, 8.65], [170.5, 9.65], [166.0, 10.5], [164.4, 11.8], [163.0, 14.4], [161.0, 17.0], [159.4, 18.6], [156.9, 20.6], [153.6, 20.9], [150.3, 21]];

describe('Sterling Hall of Medicine', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('the ramp leads up to the front door, and back down', () => {
    for (const way of [UP, [...UP].reverse()]) { const r = go(way); expect(r.arrived, `stopped at ${r.a.toFixed(1)}, ${r.v.toFixed(1)}`).toBe(true); }
  });
  it('the ramp and terrace are smooth, and no steeper than they were measured', () => {
    let most = 0; for (let i = 1; i < UP.length; i++) { const [p, q] = [UP[i - 1]!, UP[i]!], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.1); let last = height(p); for (let k = 1; k <= n; k++) { const h = height([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); expect(Math.abs(h - last), `near ${p}`).toBeLessThan(0.04); last = h; } }
    for (let a = 174; a > 167.6; a -= 0.5) most = Math.max(most, Math.abs(height([a, 8.75 + (175.1 - a) * 0.194]) - height([a - 0.5, 8.75 + (175.6 - a) * 0.194])) / 0.51);
    expect(most).toBeGreaterThan(0.05); expect(most).toBeLessThan(0.09); expect(height([150.3, 21])).toBeGreaterThan(0.85); expect(height([150.3, 21])).toBeLessThan(1.0);
  });
  it('the forecourt is open, and the steps, planting and walls stop the chair, even with nitro', () => {
    for (const nitro of [false, true]) {
      for (const a of [145.6, 155]) { const p = push([a, 7], [a, 20], nitro); expect(p.v, `porch steps: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBeGreaterThan(15.5); expect(p.v).toBeLessThan(17.1); }
      expect(push([150.3, 5.7], [150.3, 20], nitro).v, 'the middle bed').toBeLessThan(8); expect(push([150.3, 14.5], [150.3, 5], nitro).v, 'the middle bed, from behind').toBeGreaterThan(11.4);
      expect(push([164.85, 6], [164.85, 14], nitro).v, 'the arch towards York Street').toBeLessThan(8.1); expect(push([135.8, 6], [135.8, 14], nitro).v, 'the arch towards Congress Avenue').toBeLessThan(8.1);
      for (const [from, to] of [[[156, 13], [165, 13]], [[144.6, 13], [135, 13]]] as const) { const p = push(from, to, nitro), w = spot([p.a, p.v]); expect(world.kindAt(w.x, w.z), `a planting bed, at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('concrete'); expect(Math.abs(p.a - 150.3)).toBeLessThan(10); }
      expect(push([170, 6], [170, 14], nitro).v, 'the side of the ramp').toBeLessThan(9.2);
      expect(push([150.3, 20.6], [150.3, 5], nitro).v, 'from the porch, the top of the steps').toBeGreaterThan(18.3); expect(push([164.9, 12.5], [164.9, 5], nitro).v, 'from the terrace, the top of the steps').toBeGreaterThan(9.2);
      expect(push([153.4, 20.6], [153.4, 30], nitro).v, 'the wall of the hall').toBeLessThan(22.4);
    }
  });
  it('random driving never falls off the terrace or gets into the hall', () => {
    expect(([[165, 12.4], [150.3, 20.8], [145.6, 20.7], [136, 13], [156, 14], [150.3, 14.3]] as P[]).map((p, i) => wander(chapel(...p), 60, 301 + i)).filter(Boolean)).toEqual([]);
  }, 60000);
  it('nothing hangs lower than 2.5 m where the chair can go', () => {
    const open: [number, number, number, number][] = [[144.4, 19.8, 156.2, 21.8], [158.2, 9.2, 159, 11]];
    for (const which of ['near', 'far'] as const) for (const t of manifest.tiles) for (const mesh of readTile(bytes(t[which].file)).meshes) {
      const q = new Int16Array(mesh.vertices.buffer);
      for (let i = 0; i < mesh.count; i++) { const o = (i * mesh.stride) / 2, p = cedar(q[o]! * manifest.step + t.x, q[o + 2]! * manifest.step + t.z), h = q[o + 1]! * manifest.step - 12.03;
        for (const [a0, v0, a1, v1] of open) if (p.a > a0 && p.a < a1 && p.v > v0 && p.v < v1 && h > 1.05 && h < 2.5 && !/leaf|tree|trunk/i.test(mesh.name)) throw new Error(`${which} ${mesh.name}: something at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}, ${h.toFixed(1)} m up`); }
    }
  });
  it('the sidewalk in front is free', () => {
    const blocked: number[] = [], q = spot([100, 6]), r = spot([110, 6]), h = bearing(q.x, q.z, r.x, r.z); for (let a = 90; a < 199; a += 0.5) if (![5.6, 6, 6.4, 6.8, 7.2].some((v) => { const s = spot([a, v]); return isClear(world, CHAIR_SHAPE, s.x, s.z, h); })) blocked.push(a);
    expect(blocked).toEqual([]);
  });
  it('is marked as measured from photographs, with its guesses', () => {
    const m = (JSON.parse(readFileSync('data/overrides/landmarks.json', 'utf8')) as { landmarks: { id: string; note: string; check: { drawn_m: number | null } }[] }).landmarks.find((x) => x.id === 'sterling-hall')!;
    expect(m.check.drawn_m).toBeNull(); expect(m.note).toMatch(/guessed/);
  });
});
