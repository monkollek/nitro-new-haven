// The two theaters and two towers on College Street: what stops the chair there, and where it can go.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { EAST, along, at, bytes, manifest, world } from './onStreet';

const NORTH = EAST - Math.PI / 2, SOUTH = EAST + Math.PI / 2, WEST = EAST + Math.PI;
const go = (a: number, v: number, heading: number, nitro = false, seconds = 4) => { const r = new Ride(world, { ...at(a, v), heading }); for (let i = 0; i < seconds * 60; i++) r.advance(1 / 60, { throttle: 1, steer: 0, nitro }); return along(r.chair.x, r.chair.z); };

describe('the theaters and towers on College Street', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('the chair can ride up to the glass of the Shubert, and no further', () => {
    for (const nitro of [false, true]) { const p = go(9, 83.5, EAST + 0.724, nitro); expect(p.a, `got to ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBeGreaterThan(13.5); expect(p.a).toBeLessThan(15.1); } // straight at the entrance
  });
  it('the steps beside the Taft, and those from the boulevard to 101, stop the chair', () => {
    for (const nitro of [false, true]) { const p = go(4.8, 75.4, EAST, nitro); expect(p.a).toBeLessThan(7.6); expect(p.a).toBeGreaterThan(6); const q = go(17.3, 400.6, SOUTH, nitro); expect(q.v).toBeLessThan(402.4); }
  });
  it('the chair can go under the canopies, into the entrances, and up to 101 from College Street', () => {
    for (const nitro of [false, true]) {
      const palace = go(-10.5, 86, WEST, nitro); expect(palace.a).toBeLessThan(-13.6); expect(palace.a).toBeGreaterThan(-15.1);
      const hundred = go(-14, 416, WEST, nitro); expect(hundred.a).toBeLessThan(-20); expect(hundred.a).toBeGreaterThan(-21.6);
      const corner = go(9.6, 420, EAST, nitro); expect(corner.a, `got to ${corner.a.toFixed(1)}`).toBeGreaterThan(16); expect(corner.a).toBeLessThan(17.6);
    }
  });
  it('nothing hangs lower than 2.5 m where the chair can go under them', () => {
    const { landmarks } = JSON.parse(readFileSync('data/overrides/landmarks.json', 'utf8')) as { landmarks: { id: string; base: number }[] }, base = (id: string) => landmarks.find((m) => m.id === id)!.base;
    const open = [['palace-theater', -14.8, 80, -9, 92], ['100-college', -21.2, 406, -16, 423], ['shubert-theater', 10.5, 88, 12.5, 90], ['101-college', 13.8, 417.5, 17.2, 423.4], ['101-college', 17.2, 406.4, 19, 415.5]] as const;
    for (const which of ['near', 'far'] as const) for (const t of manifest.tiles) for (const mesh of readTile(bytes(t[which].file)).meshes) {
      const q = new Int16Array(mesh.vertices.buffer);
      for (let i = 0; i < mesh.count; i++) {
        const o = (i * mesh.stride) / 2, p = along(q[o]! * manifest.step + t.x, q[o + 2]! * manifest.step + t.z), y = q[o + 1]! * manifest.step;
        for (const [id, a0, v0, a1, v1] of open) if (p.a > a0 && p.a < a1 && p.v > v0 && p.v < v1) { const h = y - base(id); if (h > 1.1 && h < 2.5) throw new Error(`${which} ${mesh.name}: something at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}, ${h.toFixed(1)} m up`); }
      }
    }
  });
  it('the sidewalks past them are free', () => {
    const blocked: string[] = [], free = (spots: number[], v: number) => spots.some((a) => isClear(world, CHAIR_SHAPE, at(a, v).x, at(a, v).z, NORTH));
    for (let v = 58; v < 114; v += 0.5) { if (!free([-10.8, -10.2], v)) blocked.push(`Palace ${v}`); if (!free([5.4, 6.2], v)) blocked.push(`Shubert ${v}`); }
    for (let v = 400; v < 452; v += 0.5) { if (!free([-14, -14.8], v)) blocked.push(`100 ${v}`); if (v > 408 && !free([10, 9.4], v)) blocked.push(`101 ${v}`); }
    expect(blocked).toEqual([]);
  });
});
