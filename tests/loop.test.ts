// Riding the loop round the Green: Church, Elm, College and Temple Streets.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Autopilot } from '../src/sim/autopilot';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { tour } from '../src/world/street';
import { EAST, along, at, bearing, data, follow, inCourt, manifest, wander, world } from './onStreet';

type P = readonly [number, number];
const walks: Record<string, readonly P[]> = {
  'Church Street, Green side': [[268.9, -20], [268.9, -62], [268.2, -132], [267.2, -202], [266.4, -250]],
  'Church Street, far side': [[287.3, -20], [287.3, -258]],
  'Elm Street, Green side, over Temple Street': [[258, -265.4], [170, -265.2], [165, -263.6], [147, -263.6], [144.5, -265.2], [139, -265.6], [14, -265.4]],
  'Elm Street, far side, over Temple Street': [[258, -286.5], [186, -285.8], [172, -286.5], [165, -287], [147, -287], [140, -286], [42, -286], [14, -287]],
  'College Street, Green side': [[7.9, -250], [7.9, -132], [7.7, -20]],
  'College Street, far side': [[-11, -258], [-10.4, -244], [-10.2, -216], [-10.3, -132], [-10.6, -62], [-10.9, -20]],
  'Temple Street, College side': [[149, -250], [149, -18]],
  'Temple Street, Church side': [[168, -250], [168, -18]],
};

describe('riding round the Green', () => {
  for (const [name, points] of Object.entries(walks)) for (const back of [false, true]) {
    it(`${name}, ${back ? 'back' : 'there'}`, () => {
      const way = (back ? [...points].reverse() : points).map(([a, v]) => at(a, v));
      const { ride, arrived } = follow({ ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, way.slice(1));
      const p = along(ride.chair.x, ride.chair.z);
      expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
    });
  }

  it('no tree stands in the paving, on any street or path you can ride', () => {
    const trees = data.trees.filter(([x, z]) => !inCourt(x, z) && world.kindAt(x, z) !== 'grass').map(([x, z]) => { const p = along(x, z); return `${p.a.toFixed(1)}, ${p.v.toFixed(1)}`; });
    expect(data.trees.length).toBeGreaterThan(150); expect(trees).toEqual([]);
  });

  it('the sidewalk in front of the College Street halls is level from side to side, below the grass bank', () => {
    // Measured across the 70 cm the chair stands on. The real one is about 3%, and 6% at its steepest (2023 heights)
    const tilts: number[] = [], half = 0.35;
    for (let v = -20; v > -245; v -= 1) {
      const p = at(-10.5 - half, v), q = at(-10.5 + half, v);
      if (world.kindAt(p.x, p.z) === 'concrete' && world.kindAt(q.x, q.z) === 'concrete') tilts.push(Math.abs(world.heightAt(p.x, p.z) - world.heightAt(q.x, q.z)) / (2 * half));
    }
    tilts.sort((m, n) => m - n);
    expect(tilts.length).toBeGreaterThan(190);
    expect(tilts[Math.floor(tilts.length * 0.95)]).toBeLessThan(0.09);
    expect(tilts.at(-1)).toBeLessThan(0.12);
  });

  it('every place to start is a clear sidewalk or path', () => {
    expect(manifest.starts.length).toBe(12);
    for (const s of manifest.starts) { expect(isClear(world, CHAIR_SHAPE, s.x, s.z, s.heading), s.name).toBe(true); expect(world.kindAt(s.x, s.z), s.name).toBe('concrete'); }
  });

  it('after moving to another start, Reset goes there', () => {
    const [a, , b] = manifest.starts, ride = new Ride(world, a!), go = { throttle: 1, steer: 0, nitro: false };
    for (let i = 0; i < 300; i++) ride.advance(1 / 60, go);
    ride.moveTo(b!); ride.reset();
    expect([ride.chair.x, ride.chair.z]).toEqual([b!.x, b!.z]);
    for (let i = 0; i < 300; i++) ride.advance(1 / 60, go);
    ride.reset(); ride.reset(); // twice: back to the start
    expect([ride.chair.x, ride.chair.z]).toEqual([b!.x, b!.z]);
  });

  it('the automatic ride gets all the way round', () => {
    const pilot = new Autopilot(tour(manifest).slice(1)), ride = new Ride(world, manifest.starts[0]!), c = ride.chair;
    let seconds = 0;
    while (!pilot.arrived && !pilot.stuck) { pilot.steer(c, 1 / 60); ride.advance(1 / 60, pilot.input); seconds += 1 / 60; }
    const p = along(c.x, c.z);
    expect(pilot.arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)} after ${seconds.toFixed(0)} s`).toBe(true);
    expect(seconds).toBeLessThan(240);
  });

  const osmFile = 'data/build/street-osm.json';
  const osm = existsSync(osmFile) ? JSON.parse(readFileSync(osmFile, 'utf8')) as {
    ramps: { ids: string[]; x: number; z: number; in: [number, number]; depth: number }[];
    stairs: { id: string; low: [number, number]; high: [number, number]; width: number; status: string }[];
  } : null;

  it.skipIf(!osm)('every assumed ramp and driveway lets the chair up and down', () => {
    const { ramps } = osm!;
    expect(ramps.flatMap((r) => r.ids).filter((i) => i.startsWith('ramp-')).length).toBe(176);
    for (const r of ramps) {
      const [ix, iz] = r.in, road = { x: r.x - ix * 1.6, z: r.z - iz * 1.6 }, walk = { x: r.x + ix * (r.depth + 0.5), z: r.z + iz * (r.depth + 0.5) };
      expect(follow({ ...road, heading: bearing(road.x, road.z, walk.x, walk.z) }, [walk]).arrived, `up ${r.ids[0]}`).toBe(true);
      expect(follow({ ...walk, heading: bearing(walk.x, walk.z, road.x, road.z) }, [road]).arrived, `down ${r.ids[0]}`).toBe(true);
    }
  });

  it.skipIf(!osm)('mapped stairs stop the chair from below, even with nitro', () => {
    expect(osm!.stairs.length).toBe(3); // one on York Street, going down from the sidewalk; the flight on Elm Street is now part of the library's steps, checked in landmarks.test.ts
    for (const s of osm!.stairs) {
      expect(s.status).toBe('mapped');
      const l = Math.hypot(s.high[0] - s.low[0], s.high[1] - s.low[1]), ux = (s.high[0] - s.low[0]) / l, uz = (s.high[1] - s.low[1]) / l;
      for (const nitro of [false, true]) for (const off of [-0.8, 0, 0.8]) {
        const from = { x: s.low[0] - ux * 1.5 - uz * off, z: s.low[1] - uz * 1.5 + ux * off }, ride = new Ride(world, { ...from, heading: Math.atan2(ux, -uz) });
        for (let i = 0; i < 180; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
        expect((ride.chair.x - s.low[0]) * ux + (ride.chair.z - s.low[1]) * uz, `${s.id}, nitro ${nitro}, ${off}`).toBeLessThan(0);
      }
    }
  });

  it('kerbs hold on the new streets, at cruise and nitro', () => {
    // From the middle of the road towards each side
    const roads: [string, P[], number][] = [['Church', [[276, -60], [276, -200]], 0], ['College', [[-1, -60], [-1, -200]], 0], ['Elm', [[100, -275], [230, -275]], Math.PI / 2]];
    for (const [name, spots, turn] of roads) for (const [a, v] of spots) for (const side of [0, Math.PI]) for (const angle of [0, 0.6]) for (const nitro of [false, true]) {
      const ride = new Ride(world, { ...at(a, v), heading: EAST + turn + side + angle });
      for (let i = 0; i < 90; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
      const p = along(ride.chair.x, ride.chair.z);
      expect(world.kindAt(ride.chair.x, ride.chair.z), `${name} from ${a}, ${v}, ${side}, ${angle}: ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe('asphalt');
    }
  });

  it('fifteen minutes of random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots: P[] = [[268.5, -100], [287.3, -150], [276, -220], [220, -265.4], [220, -286], [100, -275], [50, -286], [7.9, -200], [-8.4, -132], [130, -118.6]];
    expect(spots.map((p, i) => wander(p, 90, 11 + i)).filter(Boolean)).toEqual([]);
  }, 60000);
});
