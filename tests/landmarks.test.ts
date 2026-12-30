// The landmarks round the Green: in their places, as tall as measured, and solid where they should be.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { EAST, along, at, bytes, manifest, world } from './onStreet';

const { landmarks } = JSON.parse(readFileSync('data/overrides/landmarks.json', 'utf8')) as { landmarks: { id: string; replaces: string[]; tip_m?: number; check: { drawn_m: number | null; measured_2023_m: number } }[] };
const NORTH = EAST - Math.PI / 2;
/** Where each tower stands, and the ground there. */
const TOWERS = { 'church-center': [131.7, -143.4, 8.003], 'church-united': [131.25, -239.7, 7.86], 'church-trinity': [133.17, -31.3, 8.995], 'city-hall': [297.35, -175.9, 7.3], 'phelps-hall': [-14.35, -125.35, 11.95], 'public-library': [169.7, -300.4, 7.6], 'county-courthouse': [235, -300.7, 7.9], 'battell-chapel': [-26.85, -265.4, 11.4], 'bingham-hall': [-14.5, -31.3, 12.8], 'welch-hall': [-17.2, -78.7, 12.7], 'lawrance-hall': [-22.55, -188.05, 12.78], 'farnam-hall': [-24.55, -188.05, 12.84], 'vanderbilt-hall': [-76.7, -39.9, 12.4], 'connecticut-hall': [-62.6, -64.2, 13.08], 'mcclellan-hall': [-105.3, -64.2, 13.41], 'linsly-chittenden-hall': [-114.1, -101, 13.4], 'dwight-hall': [-121.5, -138.7, 13.67], 'lanman-wright-hall': [-123.9, -252.2, 13.5], 'durfee-hall': [-96.3, -251.1, 13.28], 'street-hall': [-148.4, -36.1, 13.19], 'shubert-theater': [21.9, 77.5, 12.2], 'palace-theater': [-12.2, 114.3, 12.2], '100-college': [-26.7, 397.9, 10], '101-college': [19.3, 405.7, 9.4], 'sterling-hall': [-162.12, 607.34, 12.03], 'anlyan-center': [-53.39, 759.16, 11.6], 'hospital-front': [-332.55, 536.20, 12.3], 'public-health': [-56.85, 478.42, 7.0], 'brady-laboratory': [-82.25, 724.57, 11.9], 'rudolph-hall': [-311.5, -33.5, 13], 'repertory-theatre': [-259.1, 21.4, 13.2], 'art-gallery': [-179.4, -12, 13.2], 'harkness-tower': [-169.6, -170.96, 13.6] } as Record<string, [number, number, number]>;

describe('landmarks', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('the drawings and photographs agree with the 2023 heights', () => { for (const m of landmarks) if (m.check.drawn_m !== null) expect(Math.abs(m.check.drawn_m - m.check.measured_2023_m), m.id).toBeLessThan(0.3); });

  it.each(['near', 'far'] as const)('stand as tall as they were measured, %s', (which) => {
    for (const m of landmarks) {
      const [a, v, base] = TOWERS[m.id]!, p = at(a, v); let top = -99;
      for (const t of manifest.tiles.filter((q) => Math.max(Math.abs(q.x - p.x), Math.abs(q.z - p.z)) < 2 * manifest.tile)) for (const mesh of readTile(bytes(t[which].file)).meshes) { // only the tiles round it
        const q = new Int16Array(mesh.vertices.buffer);
        for (let i = 0; i < mesh.count; i++) { const o = (i * mesh.stride) / 2; if (Math.hypot(q[o]! * manifest.step + t.x - p.x, q[o + 2]! * manifest.step + t.z - p.z) < (m.tip_m ? 5.5 : 1)) top = Math.max(top, q[o + 1]! * manifest.step - base); }
      }
      const tall = m.tip_m ?? m.check.measured_2023_m; // a weather vane is above the measured top
      expect(top, m.id).toBeGreaterThan(tall - 0.5); expect(top, m.id).toBeLessThan(tall + 1.8);
    }
  }, 20000); // a few seconds alone, and longer when other checks run beside it

  it('are there once, in place of the plain blocks', () => {
    const names = manifest.tiles.flatMap((t) => readTile(bytes(t.near.file)).buildings);
    for (const m of landmarks) { expect(names.filter((n) => n === m.id)).toHaveLength(1); for (const old of m.replaces) expect(names).not.toContain(old); }
  });

  it('their front steps and walls stop the chair, even with nitro', () => {
    // From, heading, and the line along Chapel it must not cross
    for (const [a, v, heading, stop] of [[142, -143.4, EAST + Math.PI, 137.8], [142, -139, EAST + Math.PI, 137.8], [142, -239.7, EAST + Math.PI, 137.5], [144, -31.3, EAST + Math.PI, 139.75], [144, -38.5, EAST + Math.PI, 136.9], [90, -31.3, EAST, 94.9], [288, -166, EAST, 293.9], [288, -176, EAST, 292.6], [288, -156, EAST, 293.0],
      [-9.8, -129.3, EAST + Math.PI, -12.91], [-9.8, -125.35, EAST + Math.PI, -12.55], [-9.8, -140.15, EAST + Math.PI, -12.55], [268, -308.8, EAST + Math.PI, 262], [-10.4, -256, EAST + Math.PI, -11.97],
      [-10.4, -40, EAST + Math.PI, -12.45], [-9.8, -64, EAST + Math.PI, -16.8], [-9.8, -99.8, EAST + Math.PI, -13.38], [-9.8, -165, EAST + Math.PI, -18.7], [-9.8, -205, EAST + Math.PI, -18.7]] as const) for (const nitro of [false, true]) {
      const ride = new Ride(world, { ...at(a, v), heading });
      for (let i = 0; i < 180; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z), left = Math.abs(p.a - stop);
      expect(a < stop ? p.a < stop : p.a > stop, `${a}, ${v}: got to ${p.a.toFixed(1)}`).toBe(true); expect(left, `${a}, ${v}: stopped ${left.toFixed(1)} m away`).toBeLessThan(1.2);
    }
  });

  it('the steps, railings and low walls on Elm Street stop the chair, even with nitro', () => {
    // From, heading, and the line across Chapel it must not cross
    for (const [a, v, stop] of [[185.35, -285.6, -287.4], [172, -285.6, -287.67], [205, -285.6, -287.67], [245, -285.6, -287.55], [232, -285.6, -287.55], [-28, -268.4, -267.11], [-40, -268.4, -267.11], [-30, -6.2, -8.05], [-20, -6.2, -8.05]] as const) for (const nitro of [false, true]) {
      const south = v > stop, ride = new Ride(world, { ...at(a, v), heading: south ? NORTH : NORTH + Math.PI });
      for (let i = 0; i < 180; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(south ? p.v > stop : p.v < stop, `${a}, ${v}: got to ${p.v.toFixed(1)}`).toBe(true); expect(Math.abs(p.v - stop), `${a}, ${v}`).toBeLessThan(1.2);
    }
  });

  it('Phelps Hall has a real opening: nothing hangs in the arch', () => {
    // Points along the middle of the passage, 1 to 4 m up, must be clear of every triangle's corner
    for (const which of ['near', 'far'] as const) for (const t of manifest.tiles) for (const mesh of readTile(bytes(t[which].file)).meshes) {
      const q = new Int16Array(mesh.vertices.buffer);
      for (let i = 0; i < mesh.count; i++) {
        const o = (i * mesh.stride) / 2, p = along(q[o]! * manifest.step + t.x, q[o + 2]! * manifest.step + t.z), h = q[o + 1]! * manifest.step - 11.95;
        if (p.a < -14 && p.a > -34 && Math.abs(p.v + 132.75) < 1.8 && h > 1.2 && h < 4) throw new Error(`${which} ${mesh.name}: something at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}, ${h.toFixed(1)} m up`);
      }
    }
  });

  it('leave the sidewalks past them free', () => {
    const blocked: string[] = [];
    for (let v = -14; v > -262; v -= 1) if (!isClear(world, CHAIR_SHAPE, at(141, v).x, at(141, v).z, NORTH)) blocked.push(`Temple ${v}`);
    for (let v = -150; v > -182; v -= 1) if (!isClear(world, CHAIR_SHAPE, at(289.8, v).x, at(289.8, v).z, NORTH)) blocked.push(`Church ${v}`);
    // Street trees and a bus stop stand on this one: there must be room beside each
    for (let v = -20; v > -240; v -= 1) if (![-10, -10.7, -11.3].some((a) => isClear(world, CHAIR_SHAPE, at(a, v).x, at(a, v).z, NORTH))) blocked.push(`College ${v}`);
    for (let a = 167; a < 263; a += 1) if (!isClear(world, CHAIR_SHAPE, at(a, -286.2).x, at(a, -286.2).z, EAST)) blocked.push(`Elm north ${a}`);
    for (let a = -44; a < -15; a += 1) if (!isClear(world, CHAIR_SHAPE, at(a, -268.3).x, at(a, -268.3).z, EAST)) blocked.push(`Elm south ${a}`);
    for (let a = -44; a < -15; a += 1) if (![-5.3, -6.3].some((v) => isClear(world, CHAIR_SHAPE, at(a, v).x, at(a, v).z, EAST))) blocked.push(`Chapel ${a}`);
    for (let v = -246; v > -262; v -= 1) if (!isClear(world, CHAIR_SHAPE, at(-10.6, v).x, at(-10.6, v).z, NORTH)) blocked.push(`College ${v}`);
    for (let v = -293; v > -321; v -= 1) if (!isClear(world, CHAIR_SHAPE, at(266.6, v).x, at(266.6, v).z, NORTH)) blocked.push(`Church ${v}`);
    for (let v = -293; v > -320; v -= 1) if (!isClear(world, CHAIR_SHAPE, at(163.6, v).x, at(163.6, v).z, NORTH)) blocked.push(`Temple ${v}`);
    expect(blocked).toEqual([]);
  });
});
