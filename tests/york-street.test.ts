// York Street from the parking garage to Elm Street, and Elm Street back to College Street.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { yorkTour } from '../src/world/street';
import { Whereabouts, type MapData } from '../src/world/whereabouts';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { along, at, bearing, data, DIR, EAST, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const inner = yorkTour(manifest).map((p) => { const q = along(p.x, p.z); return [q.a, q.v] as const; });
const ways: [string, P[]][] = [['York Street, east side, and Elm Street, south side', inner],
  ['York Street, west side', [[-288.6, 446.6], [-287.6, 445.6], [-287.8, 443.2], [-288.4, 441.2], [-288.0, 424.0], [-288.6, 420.0], [-288.8, 420.0], [-288.2, 419.0], [-288.4, 411.8], [-288.8, 410.2], [-288.8, 402.2], [-289.2, 400.2], [-289.2, 389.4], [-290.0, 389.0],
    [-288.8, 388.4], [-288.6, 383.6], [-287.6, 382.2], [-287.4, 370.2], [-288.2, 367.4], [-289.6, 365.6], [-289.4, 363.4], [-287.6, 361.0], [-287.0, 357.0], [-287.0, 339.0], [-287.6, 331.4], [-289.0, 329.6], [-287.4, 327.6], [-287.4, 309.6],
    [-288.0, 296.8], [-288.4, 295.2], [-288.6, 293.8], [-288.2, 292.8], [-288.6, 291.8], [-289.6, 290.4], [-289.4, 286.0], [-288.2, 284.4], [-288.0, 279.0], [-287.6, 277.0], [-288.2, 276.0], [-288.4, 274.6], [-288.8, 274.4], [-287.8, 273.4],
    [-287.8, 255.4], [-288.0, 240.4], [-288.8, 240.0], [-287.8, 239.0], [-287.8, 221.0], [-288.0, 203.0], [-288.2, 200.4], [-288.8, 200.0], [-288.0, 198.8], [-288.0, 180.8], [-288.2, 174.4], [-288.8, 174.0], [-288.2, 173.0], [-288.8, 170.4],
    [-288.2, 169.0], [-288.4, 159.2], [-289.4, 157.8], [-289.8, 156.8], [-290.6, 155.6], [-290.4, 142.2], [-289.4, 140.8], [-289.2, 122.8], [-289.4, 120.6], [-290.4, 120.0], [-289.4, 119.0], [-289.2, 111.0], [-289.4, 93.0], [-289.6, 80.6],
    [-290.6, 80.0], [-289.6, 79.0], [-289.8, 61.0], [-290.6, 60.0], [-290.8, 60.0], [-289.8, 59.0], [-290.0, 55.4], [-290.4, 53.4], [-290.0, 50.8], [-290.2, 42.6], [-290.8, 40.2], [-290.4, 38.6], [-290.4, 20.6], [-290.4, 17.8],
    [-289.4, 14.6], [-288.8, 8.6], [-288.6, 2.0], [-290.2, 0.8], [-291.4, 0.0], [-290.4, -0.8], [-290.6, -10.2], [-292.4, -12.6], [-292.2, -27.0], [-291.0, -28.6], [-291.2, -43.2], [-291.8, -45.8], [-291.2, -47.4], [-291.4, -59.4],
    [-292.0, -60.4], [-291.8, -69.6], [-291.0, -71.0], [-291.8, -74.8], [-291.2, -76.2], [-291.4, -85.2], [-292.0, -87.6], [-291.2, -89.6], [-291.4, -103.0], [-292.0, -105.4], [-291.4, -107.8], [-291.6, -125.8], [-292.0, -133.0], [-293.0, -134.4],
    [-292.8, -135.6], [-291.6, -137.2], [-291.6, -155.2], [-292.2, -164.6], [-292.8, -166.0], [-291.6, -168.6], [-291.6, -175.6], [-292.6, -178.4], [-292.2, -183.2], [-292.6, -188.4], [-292.2, -199.2], [-293.0, -200.0], [-292.4, -201.0], [-292.4, -214.4],
    [-292.4, -231.0], [-292.4, -234.6], [-292.8, -236.8], [-292.2, -239.2], [-292.4, -244.6], [-294.0, -248.4], [-293.8, -249.6], [-292.4, -251.4], [-292.8, -258.8], [-293.2, -261.4], [-292.8, -263.4], [-292.6, -267.4], [-292.2, -268.4], [-292.4, -284.8],
    [-292.6, -286.0]]],
  ['Elm Street, north side', [[-274.0, -286.4], [-271.0, -285.8], [-263.2, -286.0], [-258.2, -286.0], [-256.0, -286.8], [-252.6, -286.0], [-234.6, -286.2], [-230.2, -286.8], [-228.4, -286.0], [-225.2, -286.4], [-220.4, -286.0], [-220.0, -286.4], [-219.0, -286.0], [-216.0, -286.2],
    [-213.4, -286.8], [-211.8, -286.2], [-193.8, -286.2], [-186.4, -285.8], [-184.8, -286.4], [-175.8, -286.0], [-173.8, -286.4], [-170.2, -286.0], [-159.8, -286.2], [-158.8, -286.8], [-150.8, -286.4], [-148.4, -287.0], [-146.4, -286.2], [-138.6, -286.4],
    [-135.4, -287.0], [-133.4, -286.2], [-123.8, -286.4], [-121.4, -287.0], [-119.4, -286.2], [-101.4, -286.0], [-99.8, -286.2], [-96.0, -286.2], [-93.4, -286.8], [-91.2, -286.0], [-73.2, -286.0], [-58.4, -286.2], [-40.6, -286.2], [-23.6, -286.4],
    [-22.0, -286.8], [-14.4, -286.4], [-14.0, -286.0]]],
  ['the crossing halfway up York Street', [[-292.8, -140.0], [-291.6, -139.2], [-291.4, -134.0], [-276.6, -134.2], [-275.2, -136.0], [-275.6, -139.8], [-276.6, -140.2]]],
];

describe('York Street and Elm Street', () => {
  for (const [name, points] of ways) for (const back of [false, true]) it(`${name}, ${back ? 'back' : 'there'}`, () => {
    const way = (back ? [...points].reverse() : points).map(([a, v]) => at(a, v));
    const { ride, arrived } = follow({ ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, way.slice(1)), p = along(ride.chair.x, ride.chair.z);
    expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
  });

  it('the ride only touches the road where it crosses a street', () => {
    const crossings: P[] = [[-273, 461], [-272, 376], [-273, 284], [-274, 164], [-275, 5], [-161, -269]];
    for (let i = 1; i < inner.length; i++) { const [a0, v0] = inner[i - 1]!, [a1, v1] = inner[i]!, n = Math.ceil(Math.hypot(a1 - a0, v1 - v0)); for (let k = 0; k <= n; k++) { const a = a0 + ((a1 - a0) * k) / n, v = v0 + ((v1 - v0) * k) / n, p = at(a, v); if (world.kindAt(p.x, p.z) === 'asphalt') expect(Math.min(...crossings.map(([x, y]) => Math.hypot(x - a, y - v))), `${a0}, ${v0}`).toBeLessThan(12.5); } }
  });

  it('no ground under the chair has a step or a hole in it', () => {
    for (const [name, points] of ways) for (let i = 1; i < points.length; i++) {
      const [a0, v0] = points[i - 1]!, [a1, v1] = points[i]!, n = Math.max(1, Math.ceil(Math.hypot(a1 - a0, v1 - v0) / 0.1)); let last = NaN;
      for (let k = 0; k <= n; k++) { const p = at(a0 + ((a1 - a0) * k) / n, v0 + ((v1 - v0) * k) / n), h = world.heightAt(p.x, p.z); if (!Number.isNaN(last)) expect(Math.abs(h - last), `${name} near ${a0}, ${v0}`).toBeLessThan(0.045); last = h; }
    }
  });

  it('the sidewalks are level from side to side, or nearly', () => {
    const tilts: number[] = [], half = 0.35;
    for (const [, points] of ways) for (let i = 1; i < points.length; i++) { const [a0, v0] = points[i - 1]!, [a1, v1] = points[i]!, l = Math.hypot(a1 - a0, v1 - v0); for (let s = 0; s < l; s++) {
      const a = a0 + ((a1 - a0) * s) / l, v = v0 + ((v1 - v0) * s) / l, na = -(v1 - v0) / l * half, nv = (a1 - a0) / l * half, p = at(a - na, v - nv), q = at(a + na, v + nv);
      if (world.kindAt(p.x, p.z) === 'concrete' && world.kindAt(q.x, q.z) === 'concrete') tilts.push(Math.abs(world.heightAt(p.x, p.z) - world.heightAt(q.x, q.z)) / (2 * half));
    } }
    tilts.sort((m, n) => m - n); console.log(`${tilts.length} places, tilt: middle ${tilts[tilts.length >> 1]!.toFixed(3)}, 95% ${tilts[Math.floor(tilts.length * 0.95)]!.toFixed(3)}, most ${tilts.at(-1)!.toFixed(3)}`);
    expect(tilts.length).toBeGreaterThan(900); expect(tilts[Math.floor(tilts.length * 0.95)]).toBeLessThan(0.09); expect(tilts.at(-1)).toBeLessThan(0.14);
  });

  it('kerbs hold, at cruise and nitro', () => {
    const quiet = new StreetWorld(data);
    for (const [a, v, turn] of [[-282, -60, -1.571], [-283, -200, -1.571], [-281, 100, -1.571], [-280, 205, -1.571], [-280, 345, -1.571], [-282, 430, -1.571], [-220, -277, 0], [-100, -277, 0]] as const) for (const side of [Math.PI / 2, -Math.PI / 2]) for (const angle of [0, 0.6]) for (const nitro of [false, true]) {
      const ride = new Ride(quiet, { ...at(a, v), heading: EAST + turn + side + angle });
      for (let i = 0; i < 90; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(world.kindAt(ride.chair.x, ride.chair.z), `from ${a}, ${v}, ${side}, ${angle}: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('asphalt');
    }
  });

  it('you can ride under everything that crosses above the streets', () => {
    for (const [name, points] of [['the parking garage, on the road', [[-281, 454], [-281, 380]]]] as [string, P[]][]) {
      const quiet = new StreetWorld(data), [p, q] = points.map(([a, v]) => at(a, v)) as [{ x: number; z: number }, { x: number; z: number }], ride = new Ride(quiet, { ...p, heading: bearing(p.x, p.z, q.x, q.z) });
      for (let i = 0; i < 60 * 12 && Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z) > 1; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro: false });
      expect(Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z), name).toBeLessThan(1.2);
    }
  });

  it('random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots: P[] = [[-282, -60], [-275.7, -60], [-292.2, -200], [-277, -230], [-283, -277], [-220, -269.2], [-100, -286.3], [-161, -277], [-280, 60], [-289.3, 104], [-280, 164], [-289, 230], [-280, 284], [-272.5, 330], [-280, 376], [-281, 420], [-272, 420]];
    expect(spots.map((p, i) => wander(p, 60, 361 + i)).filter(Boolean)).toEqual([]);
  }, 60000);

  it('the corner map knows where you are', () => {
    const w = new Whereabouts(JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData);
    for (const [a, v, name] of [[-283, -60, 'York Street'], [-281, 230, 'York Street'], [-280, 420, 'York Street'], [-220, -277, 'Elm Street']] as [number, number, string][]) { const p = at(a, v); w.update(p.x, p.z); expect(w.street).toBe(name); }
  });
});
