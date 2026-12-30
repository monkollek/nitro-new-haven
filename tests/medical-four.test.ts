// The Anlyan Center, the hospital's main front, the public health laboratory and the Brady Laboratory.
// Places are given along and across the street each one is measured from.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { along, bearing, bytes, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const street = (ux: number, uz: number, ox: number, oz: number) => {
  const to = ([a, v]: P) => ({ x: ox + a * ux - v * uz, z: oz + a * uz + v * ux }), back = (x: number, z: number) => ({ a: (x - ox) * ux + (z - oz) * uz, v: -(x - ox) * uz + (z - oz) * ux });
  return {
    to, back, height: (p: P) => { const w = to(p); return world.heightAt(w.x, w.z); },
    /** Rides straight from one place towards another, for a while, and says where the chair ended up. */
    push: (from: P, towards: P, nitro: boolean) => { const p = to(from), q = to(towards), r = new Ride(world, { ...p, heading: bearing(p.x, p.z, q.x, q.z) }); for (let i = 0; i < 240; i++) r.advance(1 / 60, { throttle: 1, steer: 0, nitro }); return back(r.chair.x, r.chair.z); },
    go: (way: P[]) => { const w = way.map(to), { ride, arrived } = follow({ ...w[0]!, heading: bearing(w[0]!.x, w[0]!.z, w[1]!.x, w[1]!.z) }, w.slice(1)); return { arrived, ...back(ride.chair.x, ride.chair.z) }; },
    wander: (p: P, seed: number) => { const w = to(p), q = along(w.x, w.z); return wander([q.a, q.v], 60, seed); },
  };
};
const cedar = street(-0.3789, -0.9254, -631.92, 679.34), york = street(-0.4626, 0.8866, -692.75, 344.2), frontage = street(0.8671, 0.4981, -692.75, 344.2);
const IN: P[] = [[-8, -8], [-18, -10.5], [-24.5, -17], [-26.2, -21.7], [-27.2, -25.6]];                                        // the corner, through the stone screen, to the glass
const SOUTH: P[] = [[70, 9.5], [72.3, 11], [75.5, 14.5], [77, 22], [80.5, 32], [86, 37], [87.5, 40], [89, 43.5]], NORTH: P[] = [[118, 11.5], [112, 13], [109.5, 24], [105, 34], [99.3, 40], [97, 43.5]];   // York Street to under the canopy

describe('four buildings of the medical school block', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('you can ride through the stone screen to the glass, and back', () => {
    for (const way of [IN, [...IN].reverse()]) { const r = cedar.go(way); expect(r.arrived, `stopped at ${r.a.toFixed(1)}, ${r.v.toFixed(1)}`).toBe(true); }
  });
  it('you can ride up both arms of the hospital drive, in under the canopy, and back', () => {
    for (const w of [SOUTH, NORTH]) for (const way of [w, [...w].reverse()]) { const r = york.go(way); expect(r.arrived, `stopped at ${r.a.toFixed(1)}, ${r.v.toFixed(1)}`).toBe(true); }
  });
  it('the way in is smooth at both', () => {
    for (const [s, way] of [[cedar, IN], [york, SOUTH.slice(2)], [york, NORTH.slice(2)]] as const) for (let i = 1; i < way.length; i++) { const [p, q] = [way[i - 1]!, way[i]!], n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.1); let last = s.height(p); for (let k = 1; k <= n; k++) { const h = s.height([p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]); expect(Math.abs(h - last), `near ${p}`).toBeLessThan(0.04); last = h; } }
  });
  it('walls, legs, beds, columns and the short steps stop the chair, even with nitro', () => {
    for (const nitro of [false, true]) {
      expect(cedar.push([-7, -25], [-20, -25], nitro).a, 'the steps, from Congress Avenue').toBeGreaterThan(-10.7); expect(cedar.push([-17, -26], [-5, -26], nitro).a, 'the steps, from the entrance').toBeLessThan(-12.2);
      expect(cedar.push([-32, -7], [-32, -14], nitro).v, 'the left bed').toBeGreaterThan(-10.15); expect(cedar.push([-26.2, -22], [-28, -32], nitro).v, 'the glass').toBeGreaterThan(-29.2);
      expect(cedar.push([-23, -17], [-22, -28], nitro).v, 'a leg of the screen').toBeGreaterThan(-22.7); expect(cedar.push([-16, -26], [-16, -34], nitro).v, 'the brick wing').toBeGreaterThan(-29.2); expect(cedar.push([-8, -40], [-14, -40], nitro).a, 'the side of the wing').toBeGreaterThan(-9.8);
      expect(york.push([93.4, 40], [93.4, 50], nitro).v, 'the hospital doors').toBeLessThan(45.6); expect(york.push([90.5, 34], [90.5, 44], nitro).v, 'a column').toBeLessThan(39.3);
      expect(york.push([92, 8.5], [92, 20], nitro).v, 'the fence round the planting').toBeLessThan(15); expect(york.push([92, 20], [92, 5], nitro).v, 'the fence, from inside').toBeGreaterThan(11.8);
      expect(frontage.push([219, 9], [219, 25], nitro).v, 'the laboratory').toBeLessThan(15.6); expect(cedar.push([30, -8], [30, -20], nitro).v, 'the Brady Laboratory').toBeGreaterThan(-13.9);
    }
  });
  it('random driving never gets into a building or falls', () => {
    expect([cedar.wander([-26.5, -23.5], 401), cedar.wander([-18, -26], 402), cedar.wander([-20, -11], 403), york.wander([89, 42], 404), york.wander([97, 42], 405), york.wander([77, 22], 406)].filter(Boolean)).toEqual([]);
  }, 60000);
  it('nothing hangs lower than 2.5 m where the chair can go', () => {
    const open = [[cedar, -27.6, -24.4, -25.8, -20, 11.92], [york, 85.7, 45, 101.2, 40.2, 12.6], [york, 79, 37.6, 108, 30, 12.6]] as const;
    for (const which of ['near', 'far'] as const) for (const t of manifest.tiles) {
      if (t.x > -500 || t.x < -900 || t.z < 200) continue;
      for (const mesh of readTile(bytes(t[which].file)).meshes) {
        if (/leaf|tree|trunk/i.test(mesh.name)) continue;
        const q = new Int16Array(mesh.vertices.buffer);
        for (let i = 0; i < mesh.count; i++) { const o = (i * mesh.stride) / 2, x = q[o]! * manifest.step + t.x, z = q[o + 2]! * manifest.step + t.z; for (const [s, a0, v1, a1, v0, floor] of open) { const p = s.back(x, z), h = q[o + 1]! * manifest.step - floor; if (p.a > a0 && p.a < a1 && p.v > Math.min(v0, v1) && p.v < Math.max(v0, v1) && h > 0.3 && h < 2.5) throw new Error(`${which} ${mesh.name}: something at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}, ${h.toFixed(1)} m up`); } }
      }
    }
  });
  it('the sidewalks in front are free', () => {
    for (const [name, s, across, a0, a1] of [['York Street', york, [8, 8.5, 9, 9.5, 10], 20, 70], ['South Frontage Road', frontage, [8, 8.5, 9, 9.5, 10], 186, 251], ['Cedar Street', cedar, [-6.5, -7, -7.5, -8], 10, 60]] as const) {
      const p = s.to([0, 0]), q = s.to([10, 0]), h = bearing(p.x, p.z, q.x, q.z), blocked: number[] = []; for (let a = a0; a < a1; a += 0.5) if (!across.some((v) => { const w = s.to([a, v]); return isClear(world, CHAIR_SHAPE, w.x, w.z, h); })) blocked.push(a);
      expect(blocked, name).toEqual([]);
    }
  });
  it('are marked as measured from photographs, with their guesses, and add no barrier where nothing shows one', () => {
    const all = (JSON.parse(readFileSync('data/overrides/landmarks.json', 'utf8')) as { landmarks: { id: string; note: string; steps: unknown; rails?: unknown; outline: unknown; check: { drawn_m: number | null } }[] }).landmarks;
    for (const id of ['anlyan-center', 'hospital-front', 'public-health', 'brady-laboratory']) { const m = all.find((x) => x.id === id)!; expect(m.check.drawn_m).toBeNull(); expect(m.note).toMatch(/guessed/); if (id === 'public-health' || id === 'brady-laboratory') expect([m.steps, m.rails, m.outline]).toEqual([null, undefined, null]); }
  });
});
