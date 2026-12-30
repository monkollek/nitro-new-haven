// College Street from Chapel down to Congress Avenue: both sidewalks, the kerbs, and the cars.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { collegeTour } from '../src/world/street';
import { Whereabouts, type MapData } from '../src/world/whereabouts';
import { Ride } from '../src/sim/ride';
import { along, at, bearing, data, DIR, EAST, follow, inCourt, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const west = collegeTour(manifest).map((p) => { const q = along(p.x, p.z); return [q.a, q.v] as const; });
const east: P[] = [[5.8, 18], [5.6, 60], [5.7, 134], [6.3, 150], [6.4, 176], [5.7, 184], [5.6, 210], [4.8, 226], [4.8, 234], [6.6, 241], [6.6, 264], [5.8, 270], [5.4, 274.3], [2.6, 275.6], [5.4, 281], [5.8, 287.5], [6.5, 290.5], [7.8, 293], [7.9, 366], [7.8, 376.5], [6.4, 379.5], [8.4, 398], [9, 404], [9, 460], [8.6, 470], [8.4, 480], [8.4, 618]];

describe('College Street down to Congress Avenue', () => {
  for (const [name, points] of [['the west sidewalk', west], ['the east sidewalk', east], ['over College Street at Congress', [[10.4, 621], [9.2, 625.6], [-13, 648.4], [-17, 652]]]] as [string, P[]][]) for (const back of [false, true]) it(`${name}, ${back ? 'back' : 'there'}`, () => {
    const way = (back ? [...points].reverse() : points).map(([a, v]) => at(a, v));
    const { ride, arrived } = follow({ ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, way.slice(1)), p = along(ride.chair.x, ride.chair.z);
    expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
  });

  it('no ground under the chair has a step or a hole in it', () => {
    for (const [name, points] of [['west', west], ['east', east]] as const) for (let i = 1; i < points.length; i++) {
      const [a0, v0] = points[i - 1]!, [a1, v1] = points[i]!, n = Math.ceil(Math.hypot(a1 - a0, v1 - v0) / 0.1); let last = NaN;
      for (let k = 0; k <= n; k++) { const p = at(a0 + ((a1 - a0) * k) / n, v0 + ((v1 - v0) * k) / n), h = world.heightAt(p.x, p.z); if (!Number.isNaN(last)) expect(Math.abs(h - last), `${name} near ${v0}`).toBeLessThan(0.045); last = h; }
    }
  });

  it('the sidewalks are level from side to side, or nearly', () => {
    const tilts: number[] = [], half = 0.35;
    for (const points of [west, east]) for (let i = 1; i < points.length; i++) { const [a0, v0] = points[i - 1]!, [a1, v1] = points[i]!; for (let v = v0; v < v1; v++) {
      const a = a0 + ((a1 - a0) * (v - v0)) / (v1 - v0), p = at(a - half, v), q = at(a + half, v);
      if (world.kindAt(p.x, p.z) === 'concrete' && world.kindAt(q.x, q.z) === 'concrete') tilts.push(Math.abs(world.heightAt(p.x, p.z) - world.heightAt(q.x, q.z)) / (2 * half));
    } }
    tilts.sort((m, n) => m - n); console.log(`${tilts.length} places, tilt: middle ${tilts[tilts.length >> 1]!.toFixed(3)}, 95% ${tilts[Math.floor(tilts.length * 0.95)]!.toFixed(3)}, most ${tilts.at(-1)!.toFixed(3)}`);
    expect(tilts.length).toBeGreaterThan(900); expect(tilts[Math.floor(tilts.length * 0.95)]).toBeLessThan(0.09); expect(tilts.at(-1)).toBeLessThan(0.14);
  });

  it('kerbs hold, at cruise and nitro', () => {
    for (const v of [40, 75, 135, 200, 240, 330, 520, 545, 595]) for (const side of [0, Math.PI]) for (const angle of [0, 0.6]) for (const nitro of [false, true]) {
      const ride = new Ride(world, { ...at(-3, v), heading: EAST + side + angle });
      for (let i = 0; i < 90; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(world.kindAt(ride.chair.x, ride.chair.z), `from ${v}, ${side}, ${angle}: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('asphalt');
    }
  });

  it('no tree stands in the paving', () => { expect(data.trees.filter(([x, z]) => along(x, z).v > 10 && !inCourt(x, z) && world.kindAt(x, z) !== 'grass')).toEqual([]); });

  it('random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots: P[] = [[-10.2, 50], [5.6, 100], [-3, 162], [-3, 230], [-3, 283], [-14.7, 345], [-3, 387], [9, 430], [-3, 471], [-14.7, 560], [-10, 630], [-3, 640]];
    expect(spots.map((p, i) => wander(p, 60, 61 + i)).filter(Boolean)).toEqual([]);
  }, 60000);

  it('the corner map knows where you are', () => {
    const w = new Whereabouts(JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData);
    for (const v of [80, 230, 330, 560]) { const p = at(-10, v); w.update(p.x, p.z); expect(w.street).toBe('College Street'); }
    { const p = at(-14, 430); w.update(p.x, p.z); expect(w.detail).toMatch(/King.* and South Frontage Road|South Frontage Road and .*King/); }
  });
});
