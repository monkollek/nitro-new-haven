// Rudolph Hall and the Loria Center, the Repertory Theatre, the art gallery and Harkness Tower.
// Places are given along Chapel Street from College Street, and across it (minus is north).
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { along, at, bearing, bytes, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
/** Rides straight from one place towards another, for four seconds, and says where the chair ended up. */
const push = (from: P, towards: P, nitro: boolean) => { const p = at(...from), q = at(...towards), r = new Ride(world, { ...p, heading: bearing(p.x, p.z, q.x, q.z) }); for (let i = 0; i < 240; i++) r.advance(1 / 60, { throttle: 1, steer: 0, nitro }); return along(r.chair.x, r.chair.z); };
const north = bearing(at(0, 0).x, at(0, 0).z, at(0, -10).x, at(0, -10).z), free = (a: number, v: number) => { const p = at(a, v); return isClear(world, CHAIR_SHAPE, p.x, p.z, north); };

describe('four buildings on and near York Street', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('the steps, the planter and the walls stop the chair, even with nitro', () => {
    for (const nitro of [false, true]) {
      expect(push([-289, -26.5], [-310, -26.5], nitro).a, 'the steps of Rudolph Hall').toBeGreaterThan(-292.5);
      expect(push([-289, -12.5], [-310, -12.5], nitro).a, 'the planter').toBeGreaterThan(-296);
      expect(push([-289, -37.4], [-310, -37.4], nitro).a, 'the doors of the Loria Center').toBeGreaterThan(-299);
      expect(push([-258.3, 12], [-258.3, 30], nitro).v, 'the porch steps of the theatre').toBeLessThan(15.95);
      expect(push([-267.7, 13], [-267.7, 30], nitro).v, 'the steps of its square tower').toBeLessThan(19.9);
      expect(push([-250.7, 13], [-250.7, 30], nitro).v, 'the steps of its little tower').toBeLessThan(20.6);
    }
  });
  it('the sidewalks in front are free', () => {
    const blocked: string[] = [];
    for (let v = -57; v < -8; v += 0.5) if (![-291.5, -291, -290.5, -290, -289.5, -289].some((a) => free(a, v))) blocked.push(`York ${v}`);
    for (let a = -272; a < -240; a += 0.5) if (![10, 10.5, 11, 11.5, 12, 12.5, 13].some((v) => free(a, v))) blocked.push(`Chapel ${a}`);
    expect(blocked).toEqual([]);
  });
  it('random driving never gets into a building or falls', () => {
    expect([wander([-290, -20], 60, 501), wander([-290, -12], 60, 502), wander([-290, -38], 60, 503), wander([-262, 13], 60, 504), wander([-252, 14], 60, 505)].filter(Boolean)).toEqual([]);
  }, 60000);
  it('no part of them hangs where the chair can go', () => {
    const bad: string[] = [], STEP = 0.25, key = (a: number, v: number) => `${Math.round(a / STEP)},${Math.round(v / STEP)}`, reach = new Set<string>();
    const near = (a: number, v: number) => (a > -332 && a < -286 && v > -60 && v < 12) || (a > -275 && a < -240 && v > 8 && v < 60);
    for (const start of [[-289.5, -12], [-262, 12]] as P[]) for (const todo: P[] = [start]; todo.length; ) { // every place the chair can get to from the sidewalk
      const [a, v] = todo.pop()!; if (reach.has(key(a, v)) || !near(a, v) || !free(a, v)) continue;
      reach.add(key(a, v)); for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as P[]) todo.push([a + x * STEP, v + y * STEP]);
    }
    expect(reach.size).toBeGreaterThan(2000);
    for (const which of ['near', 'far'] as const) for (const t of manifest.tiles) for (const mesh of readTile(bytes(t[which].file)).meshes) {
      if (!/^(solid|front|far|farfront)$/.test(mesh.name)) continue;
      const q = new Int16Array(mesh.vertices.buffer), spot = (i: number) => { const o = (i * mesh.stride) / 2, x = q[o]! * manifest.step + t.x, z = q[o + 2]! * manifest.step + t.z, p = along(x, z); return [p.a, p.v, q[o + 1]! * manifest.step] as const; };
      for (let k = 0; k < mesh.index.length; k += 3) { // points all over every face, not only its corners
        const [p, r, w] = [spot(mesh.index[k]!), spot(mesh.index[k + 1]!), spot(mesh.index[k + 2]!)];
        if (!((p[0] > -332 && p[0] < -291 && p[1] > -57.5 && p[1] < 6.5) || (p[0] > -271 && p[0] < -246 && p[1] > 15.5 && p[1] < 57)) || Math.min(p[2], r[2], w[2]) > 16) continue;
        const n = Math.min(60, Math.ceil(Math.max(...[[p, r], [r, w], [w, p]].map(([f, g]) => Math.hypot(f![0] - g![0], f![1] - g![1], f![2] - g![2]))) / 0.4));
        for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) {
          const [a, v, y] = [0, 1, 2].map((c) => (p[c]! * i + r[c]! * j + w[c]! * (n - i - j)) / n) as [number, number, number]; if (!reach.has(key(a, v))) continue;
          const g = at(a, v), h = y - world.heightAt(g.x, g.z); if (h > 0.3 && h < 2.4) bad.push(`${which} ${a.toFixed(1)}, ${v.toFixed(1)}`);
        }
      }
    }
    expect([...new Set(bad)]).toEqual([]);
  });
  it('take the place of the plain shapes, and Street Hall keeps its corner', () => {
    const all = manifest.tiles.flatMap((t) => readTile(bytes(t.near.file)).buildings);
    for (const id of ['rudolph-hall', 'repertory-theatre', 'art-gallery', 'harkness-tower', 'street-hall']) expect(all).toContain(id);
    for (const id of ['b-289681-205168', 'b-289773-205286', 'b-289594-205144', 'b-289574-205199', 'b-289600-205237']) expect(all).not.toContain(id);
  });
  it('are marked as measured from photographs, with their guesses', () => {
    const { landmarks } = JSON.parse(readFileSync('data/overrides/landmarks.json', 'utf8')) as { landmarks: { id: string; note: string; steps: unknown }[] };
    for (const id of ['rudolph-hall', 'repertory-theatre', 'art-gallery', 'harkness-tower']) { const m = landmarks.find((k) => k.id === id)!; expect(m.note, id).toContain('guessed'); expect(!!m.steps, id).toBe(id === 'rudolph-hall' || id === 'repertory-theatre'); }
  });
});
