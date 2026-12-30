// The streets round the block of the Anlyan Center: Cedar, Gilbert, Howard and Congress.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { anlyanTour } from '../src/world/street';
import { Whereabouts, type MapData } from '../src/world/whereabouts';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { along, at, bearing, data, DIR, EAST, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const inner = anlyanTour(manifest).map((p) => { const q = along(p.x, p.z); return [q.a, q.v] as const; });
const ways: [string, P[]][] = [['round the block', inner],
  ['Congress Avenue, north-west side', [[-76.0, 727.2], [-76.2, 728.2], [-82.0, 733.6], [-82.4, 736.6], [-88.0, 743.6], [-88.4, 744.6], [-94.6, 751.4], [-104.0, 762.6], [-110.2, 769.0], [-110.4, 770.0], [-119.0, 779.2], [-120.0, 779.6], [-121.4, 782.2], [-121.6, 783.2],
    [-135.2, 799.4], [-138.4, 802.6], [-138.0, 803.6], [-144.8, 811.0], [-145.0, 812.6], [-149.0, 815.6], [-155.6, 822.2], [-156.4, 823.6], [-159.0, 826.4], [-159.0, 827.0]]],
  ['Howard Avenue, south-west side', [[-159.6, 862.2], [-159.4, 864.6], [-148.4, 877.4], [-145.8, 881.0], [-136.6, 890.8], [-131.6, 895.6], [-130.6, 895.4], [-131.0, 896.4], [-130.8, 898.2], [-125.6, 904.2], [-125.2, 906.0], [-121.6, 908.8], [-117.6, 913.4], [-117.0, 915.2],
    [-113.2, 918.4], [-106.0, 925.4], [-104.4, 925.4], [-105.0, 926.4], [-104.8, 927.4], [-97.2, 935.6], [-97.0, 937.0], [-81.8, 954.6], [-77.4, 958.8], [-74.8, 959.0], [-71.4, 962.2]]],
  ['Gilbert Street, south-east side', [[-70.0, 913.6], [-68.4, 912.0], [-69.0, 909.0], [-67.0, 903.8], [-66.0, 902.0], [-65.6, 898.8], [-63.4, 893.0], [-62.4, 891.2], [-62.2, 888.6], [-60.6, 885.8], [-60.2, 882.8], [-54.6, 866.6], [-53.2, 864.6], [-53.0, 862.6],
    [-52.6, 862.4], [-52.6, 860.8], [-51.2, 858.2], [-49.0, 849.8], [-42.8, 831.8], [-37.0, 815.4], [-35.6, 813.0], [-35.4, 810.0], [-33.6, 805.4], [-32.6, 804.0], [-32.4, 801.0], [-29.0, 791.4], [-27.8, 789.8], [-27.6, 786.8],
    [-24.4, 778.0], [-23.2, 776.4], [-23.0, 773.4], [-21.4, 769.6], [-21.0, 769.6]]],
];

describe('The block of the Anlyan Center', () => {
  for (const [name, points] of ways) for (const back of [false, true]) it(`${name}, ${back ? 'back' : 'there'}`, () => {
    const way = (back ? [...points].reverse() : points).map(([a, v]) => at(a, v));
    const { ride, arrived } = follow({ ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, way.slice(1)), p = along(ride.chair.x, ride.chair.z);
    expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
  });

  it('the loop never touches the road', () => {
    for (let i = 1; i < inner.length; i++) { const [a0, v0] = inner[i - 1]!, [a1, v1] = inner[i]!, n = Math.ceil(Math.hypot(a1 - a0, v1 - v0)); for (let k = 0; k <= n; k++) { const p = at(a0 + ((a1 - a0) * k) / n, v0 + ((v1 - v0) * k) / n); expect(world.kindAt(p.x, p.z), `${a0}, ${v0}`).not.toBe('asphalt'); } }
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
    for (const [a, v, turn] of [[-33.8, 794.9, 1.904], [-51.8, 846.9, 1.904], [-108.4, 902.2, -2.314], [-135.5, 872.8, -2.314], [-86.7, 754.5, 2.262], [-131.3, 808.4, 2.262]] as const) for (const side of [Math.PI / 2, -Math.PI / 2]) for (const angle of [0, 0.6]) for (const nitro of [false, true]) {
      const ride = new Ride(quiet, { ...at(a, v), heading: EAST + turn + side + angle });
      for (let i = 0; i < 90; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(world.kindAt(ride.chair.x, ride.chair.z), `from ${a}, ${v}, ${side}, ${angle}: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('asphalt');
    }
  });

  it('you can ride under everything that crosses above the streets', () => {
    for (const [name, points] of [['the footbridge over Congress Avenue, on the road', [[-91.8, 760.6], [-116.0, 789.9]]], ['and on the sidewalk', [[-87.9, 769.1], [-105.7, 790.7]]]] as [string, P[]][]) {
      const quiet = new StreetWorld(data), [p, q] = points.map(([a, v]) => at(a, v)) as [{ x: number; z: number }, { x: number; z: number }], ride = new Ride(quiet, { ...p, heading: bearing(p.x, p.z, q.x, q.z) });
      for (let i = 0; i < 60 * 12 && Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z) > 1; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro: false });
      expect(Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z), name).toBeLessThan(1.2);
    }
  });

  it('random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots: P[] = [[-40.4, 813.8], [-46.6, 811.6], [-70.7, 882.7], [-74.5, 881.4], [-122.7, 888.2], [-123.6, 902.7], [-65.1, 950.8], [-87.5, 910.2], [-100.2, 769.3], [-118.4, 806.1], [-138.1, 802.8], [-183.1, 869.4], [-38.9, 742.2], [-3.7, 770.3]];
    expect(spots.map((p, i) => wander(p, 60, 261 + i)).filter(Boolean)).toEqual([]);
  }, 60000);

  it('the corner map knows where you are', () => {
    const w = new Whereabouts(JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData);
    for (const [a, v, name] of [[-41.0, 813.6, 'Gilbert Street'], [-115.9, 895.6, 'Howard Avenue'], [-113.0, 784.7, 'Congress Avenue'], [-42.8, 739.0, 'Cedar Street']] as const) { const p = at(a, v); w.update(p.x, p.z); expect(w.street).toBe(name); }
  });
});
