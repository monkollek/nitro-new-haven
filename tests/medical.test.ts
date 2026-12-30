// The four streets round the medical school block: South Frontage Road, York, Cedar and Congress.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { medicalTour } from '../src/world/street';
import { Whereabouts, type MapData } from '../src/world/whereabouts';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { along, at, bearing, data, DIR, EAST, follow, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const inner = medicalTour(manifest).map((p) => { const q = along(p.x, p.z); return [q.a, q.v] as const; });
const ways: [string, P[]][] = [['round the block', inner],
  ['South Frontage Road, north side', [[-14.4, 452.0], [-14.4, 456.0], [-17.0, 458.0], [-19.4, 459.0], [-26.8, 458.6], [-28.8, 458.2], [-44.0, 458.4], [-44.8, 458.8], [-47.8, 456.2], [-57.0, 455.6], [-58.6, 455.0], [-76.6, 454.6], [-78.0, 454.0], [-86.4, 453.8], [-88.0, 453.4], [-101.6, 453.2], [-103.2, 452.0],
    [-121.2, 451.8], [-124.6, 452.0], [-128.0, 455.0], [-129.6, 455.2], [-132.2, 453.8], [-134.8, 451.6], [-151.4, 451.8], [-155.0, 455.2], [-155.2, 455.2]]],
  ['York Street, hospital side', [[-286.4, 474.8], [-286.6, 489.0], [-287.2, 490.0], [-287.2, 504.0], [-285.4, 505.8], [-285.8, 506.8], [-285.6, 520.4], [-285.0, 520.8], [-285.8, 522.0], [-286.2, 527.0], [-285.8, 528.8], [-287.8, 531.4], [-287.6, 545.0], [-286.6, 546.4], [-286.6, 561.4], [-286.6, 565.6], [-288.2, 567.6],
    [-288.0, 579.4], [-284.6, 582.8], [-285.2, 584.4], [-285.8, 585.8], [-285.4, 594.0], [-285.8, 595.6], [-285.8, 601.2], [-286.4, 603.2], [-286.4, 607.0], [-287.0, 610.4], [-286.8, 611.0]]],
  ['Cedar Street, far side', [[-269.4, 586.2], [-270.0, 585.2], [-269.6, 583.8], [-268.2, 582.8], [-250.2, 583.4], [-246.8, 584.2], [-235.6, 594.0], [-217.8, 607.2], [-199.8, 621.4], [-194.2, 626.4], [-190.0, 629.4], [-179.0, 638.2], [-177.4, 638.8], [-165.8, 648.2], [-160.6, 653.6], [-160.4, 654.0], [-158.2, 654.2],
    [-149.2, 662.6], [-147.8, 662.8], [-142.0, 668.4], [-140.0, 668.6], [-132.2, 676.2], [-130.0, 676.4], [-120.8, 684.0], [-114.4, 690.2], [-112.4, 690.4], [-94.4, 705.0], [-89.2, 708.8], [-80.6, 716.4], [-76.0, 721.0]]],
  ['Congress Avenue, far side', [[0.0, 663.6], [-0.4, 664.6], [-3.6, 667.0], [-4.4, 668.2], [-4.6, 669.6], [-19.8, 687.6], [-23.2, 692.1], [-24.7, 692.8], [-29.5, 698.0], [-29.7, 699.9], [-31.0, 701.8], [-40.6, 713.2], [-41.8, 715.2], [-50.4, 724.1], [-52, 724.1], [-59.3, 732.7], [-59.2, 736],
    [-75.6, 754.0], [-76.6, 755.8], [-79.2, 758.6], [-79.2, 759.2]]],
];

describe('The medical school block', () => {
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
    expect(tilts.length).toBeGreaterThan(1000); expect(tilts[Math.floor(tilts.length * 0.95)]).toBeLessThan(0.09); expect(tilts.at(-1)).toBeLessThan(0.14);
  });

  it('kerbs hold, at cruise and nitro', () => {
    const quiet = new StreetWorld(data);
    for (const [a, v, turn] of [[-90, 462, 0], [-160, 460.5, 0], [-240, 461, 0], [-277.6, 500, Math.PI / 2], [-277, 530, Math.PI / 2], [-100, 693, -2.47], [-135, 665.3, -2.47], [-190, 621.7, -2.47], [-25, 678.5, 2.265]] as const) for (const side of [Math.PI / 2, -Math.PI / 2]) for (const angle of [0, 0.6]) for (const nitro of [false, true]) {
      const ride = new Ride(quiet, { ...at(a, v), heading: EAST + turn + side + angle });
      for (let i = 0; i < 90; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(world.kindAt(ride.chair.x, ride.chair.z), `from ${a}, ${v}, ${side}, ${angle}: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('asphalt');
    }
  });

  it('you can ride under everything that crosses above the streets', () => {
    for (const [name, points] of [['the bridge over Cedar Street', [[-75, 712.7], [-105, 688.9]]], ['the buildings over Cedar Street', [[-205, 609.8], [-243, 581.5]]], ['the hospital walkway', [[-318, 461.6], [-290, 461]]], ['the footbridge over South Frontage Road', [[-110, 462], [-75, 463]]], ['the garage over York Street', [[-279.6, 456], [-279.8, 442]]]] as [string, P[]][]) {
      const quiet = new StreetWorld(data), [p, q] = points.map(([a, v]) => at(a, v)) as [{ x: number; z: number }, { x: number; z: number }], ride = new Ride(quiet, { ...p, heading: bearing(p.x, p.z, q.x, q.z) });
      for (let i = 0; i < 60 * 12 && Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z) > 1; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro: false });
      expect(Math.hypot(ride.chair.x - q.x, ride.chair.z - q.z), name).toBeLessThan(1.2);
    }
  });

  it('random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots: P[] = [[-100, 462], [-180, 460.8], [-277.7, 515], [-271, 530], [-286, 505], [-240, 571], [-120, 677.3], [-190, 621.7], [-150, 661.6], [-40, 696], [-80, 744], [-28, 682], [-300, 462], [-286, 600]];
    expect(spots.map((p, i) => wander(p, 60, 161 + i)).filter(Boolean)).toEqual([]);
  }, 60000);

  it('the corner map knows where you are', () => {
    const w = new Whereabouts(JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData);
    for (const [a, v, name] of [[-120, 677, 'Cedar Street'], [-278, 515, 'York Street'], [-150, 461, 'South Frontage Road'], [-35, 690, 'Congress Avenue']] as const) { const p = at(a, v); w.update(p.x, p.z); expect(w.street).toBe(name); }
  });
});
