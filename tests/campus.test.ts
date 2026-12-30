// Old Campus: in through the arches, round the paths, and stopped only by walls, steps and the edge of the ride.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { Whereabouts, type MapData } from '../src/world/whereabouts';
import { along, at, bearing, DIR, EAST, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const WEST = EAST + Math.PI, NORTH = EAST - Math.PI / 2;
const routes: Record<string, readonly P[]> = {
  'College Street through the Phelps arch to Dwight Hall': [[-9.8, -132.75], [-37, -132.2], [-60, -147], [-82.1, -162.3], [-105.2, -146.5], [-112.4, -136]],
  'Chapel Street through the Vanderbilt arch to Durfee Hall': [[-92.9, -6], [-92.9, -22], [-83, -35], [-83, -58.5], [-83, -95.9], [-83.7, -124.7], [-84.3, -161], [-84.7, -202.6], [-85.5, -224.3], [-85.6, -243.8]],
  'the walk between Bingham and Vanderbilt Halls, and up past Connecticut Hall': [[-51.4, -6], [-51.4, -20], [-51.4, -52], [-50.4, -58], [-50.1, -86.4], [-48.1, -97.2], [-39.2, -127.2]],
  'along the College Street row to Battell Chapel': [[-36.8, -131.8], [-34.4, -193.3], [-34.4, -234.5], [-54, -236.5]],
  'past Dwight Hall to High Street': [[-112.4, -135.2], [-112.7, -153.9], [-122.7, -164.4], [-138.9, -182]],
  'past Lanman-Wright Hall and through the gate to Elm Street': [[-113.2, -183.5], [-114.8, -223.8], [-113.8, -243.2], [-115.6, -252], [-115.6, -262], [-115.6, -269.3]],
  'between McClellan and Linsly-Chittenden Halls': [[-83.2, -58.5], [-94.6, -58.1], [-113.1, -57.8], [-111.9, -96.2], [-112.1, -117]],
};

describe('Old Campus', () => {
  for (const [name, points] of Object.entries(routes)) for (const back of [false, true]) it(`${name}, ${back ? 'back' : 'there'}`, () => {
    const way = (back ? [...points].reverse() : points).map(([a, v]) => at(a, v));
    const { ride, arrived } = follow({ ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, way.slice(1)), p = along(ride.chair.x, ride.chair.z);
    expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
  });

  it('steps, walls and gates stop the chair, even with nitro', () => {
    // From, heading, which way it goes, and the line it must not cross
    for (const [what, a, v, heading, axis, line] of [
      ['Dwight Hall steps', -112, -135.4, WEST, 'a', -118.1], ['Lanman-Wright steps', -115, -238.6, WEST, 'a', -120.4], ['Lanman-Wright wall', -115, -232, WEST, 'a', -122.7],
      ['Durfee porch', -84, -240, NORTH, 'v', -246.7], ['Street Hall steps', -112.9, -40.5, WEST, 'a', -114.6], ['High Street gate', -138, -186.5, WEST, 'a', -145.2],
      ['Connecticut Hall', -83, -80, EAST, 'a', -67.3], ['Vanderbilt fence', -83, -8, NORTH, 'v', -17.4],
    ] as const) for (const nitro of [false, true]) {
      const ride = new Ride(world, { ...at(a, v), heading });
      for (let i = 0; i < 240; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z), from = axis === 'a' ? a : v, to = p[axis];
      expect(from < line ? to < line : to > line, `${what}: got to ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
      expect(Math.abs(to - line), `${what}: stopped early at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBeLessThan(2);
    }
  });

  it('there is no way round into a building, out to High Street, or past the steps to Elm Street', () => {
    // Every spot that can be reached from the Phelps arch in steps too small to cross a wall
    const S = 0.3, A0 = -153, V0 = -264, NA = Math.ceil((-12 - A0) / S), NV = Math.ceil((14 - V0) / S), seen = new Uint8Array(NA * NV), todo = [Math.round((-40 - A0) / S) + NA * Math.round((-132 - V0) / S)], out: string[] = [];
    const inside: [string, number, number, number, number][] = [['Vanderbilt', -98, -88, -50, -42], ['Connecticut', -66, -56, -92, -64], ['McClellan', -109, -99, -92, -64], ['Linsly-Chittenden', -144, -117, -103, -75], ['Dwight', -141, -124, -140, -131], ['Lanman-Wright', -145, -125, -258, -250], ['Durfee', -110, -60, -258, -250], ['Street', -146, -129, -48, -20], ['Welch', -28, -20, -115, -80], ['Lawrance', -27, -20, -180, -150], ['Farnam', -28, -20, -235, -195]];
    let reached = 0;
    while (todo.length) {
      const k = todo.pop()!; if (seen[k]) continue; seen[k] = 1;
      const i = k % NA, n = (k - i) / NA, a = A0 + i * S, v = V0 + n * S, p = at(a, v);
      if (!isClear(world, CHAIR_SHAPE, p.x, p.z, NORTH)) continue;
      reached++;
      if (v < -260.6 && a > -119 && a < -113) continue; // the arch to Elm Street
      if (a < -146.6 || v < -260.6) out.push(`${a.toFixed(1)}, ${v.toFixed(1)}`);
      for (const [name, a0, a1, v0, v1] of inside) if (a > a0 && a < a1 && v > v0 && v < v1) out.push(`${name} ${a.toFixed(1)}, ${v.toFixed(1)}`);
      if (i > 0) todo.push(k - 1); if (i < NA - 1) todo.push(k + 1); if (n > 0) todo.push(k - NA); if (n < NV - 1) todo.push(k + NA);
    }
    expect([...new Set(out)].slice(0, 12)).toEqual([]);
    expect(reached * S * S).toBeGreaterThan(11000); // square metres: the lawns and paths are open
  }, 60000);

  it('random driving never crosses a wall or leaves the area', () => {
    const spots: P[] = [[-50, -58], [-83, -30], [-84.5, -180], [-114, -210], [-60, -243], [-130, -170], [-115, -5]];
    expect(spots.map((p, i) => wander(p, 90, 31 + i)).filter(Boolean)).toEqual([]);
  }, 60000);

  it('the corner map knows where you are', () => {
    const map = JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData, w = new Whereabouts(map), p = at(-84, -160);
    w.update(p.x, p.z); expect(w.street).toBe('Old Campus'); expect(w.detail).toMatch(/^near \w+ Street$/);
  });
});
