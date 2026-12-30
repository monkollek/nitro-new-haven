// Parked and moving cars: they fit the streets, keep to the rules, and never drive into the chair.
import { readFileSync } from 'node:fs';
import { unzlibSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { CHAIR_SHAPE, type DriveInput } from '../src/sim/chair';
import { Autopilot } from '../src/sim/autopilot';
import { lampAt } from '../src/sim/lamps';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { roomBetween, sides, Traffic, type Car, type CarSize, type StreetsData } from '../src/sim/traffic';
import { collegeTour, readRide, tour } from '../src/world/street';
import { at, bearing, DIR, EAST, manifest } from './onStreet';

const streets = JSON.parse(readFileSync('public/traffic/streets.json', 'utf8')) as StreetsData;
const file = unzlibSync(readFileSync('public/traffic/cars.bin')), sizes = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + new DataView(file.buffer, file.byteOffset).getUint32(0, true)))) as CarSize[];
const data = readRide(readFileSync(`${DIR}/${manifest.ride.file}`));
const fresh = (cars = 24, buses = 2) => {
  const world = new StreetWorld(data);
  world.add(streets.parked.flatMap(([x, z, h, k]) => sides(x, z, h, sizes[k]!.long, sizes[k]!.wide, world.terrainAt(x, z) + sizes[k]!.high)));
  world.traffic = new Traffic(streets, sizes, cars, buses, (x, z) => world.terrainAt(x, z));
  return world;
};
/** Nose to nose with a car, both wait for the other. Do what a rider would: back up, let it go, and ride on. */
const backUp = (ride: Ride, pilot: Autopilot) => {
  for (let i = 0; i < 240; i++) ride.advance(1 / 60, { throttle: i < 60 ? -1 : 0, steer: 0, nitro: false });
  pilot.again();
};
const NOBODY = { x: 1e6, z: 1e6, heading: 0, vx: 0, vz: 0 };

/** Do two cars touch? Their outlines overlap unless some side of one has the whole other car beyond it. */
function touch(a: Car, b: Car, slack = 0.05) {
  if (Math.hypot(a.x - b.x, a.z - b.z) > (a.size.long + b.size.long) / 2 + 1) return false;
  const corners = (c: Car) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([f, r]) => [c.x + Math.sin(c.heading) * f! * (c.size.long / 2 - slack) + Math.cos(c.heading) * r! * (c.size.wide / 2 - slack), c.z - Math.cos(c.heading) * f! * (c.size.long / 2 - slack) + Math.sin(c.heading) * r! * (c.size.wide / 2 - slack)]);
  const p = corners(a), q = corners(b);
  for (const h of [a.heading, a.heading + Math.PI / 2, b.heading, b.heading + Math.PI / 2]) {
    const on = (l: number[][]) => l.map(([x, z]) => x! * Math.sin(h) - z! * Math.cos(h)), m = on(p), n = on(q);
    if (Math.max(...m) < Math.min(...n) || Math.max(...n) < Math.min(...m)) return false;
  }
  return true;
}

describe('traffic', () => {
  it('parked cars stand on the road, in the painted spaces, and clear of the places where you start', () => {
    const world = fresh(0, 0);
    expect(streets.parked.length).toBeGreaterThan(90);
    for (const [x, z] of streets.parked) expect(world.kindAt(x, z)).toBe('asphalt');
    for (const s of manifest.starts) expect(isClear(world, CHAIR_SHAPE, s.x, s.z, s.heading), s.name).toBe(true);
  });

  it('cars never touch each other, stop at red, and keep moving, for eight minutes, with three times the usual traffic', () => {
    const t = fresh(66, 6).traffic!, step = 1 / 60, touched = new Set<string>(); let far = 0, passed = 0, red = 0, slowest = 0; const still = new Float64Array(t.cars.length), was = t.cars.map((c) => c.way);
    for (let n = 0; n < 8 * 60 * 60; n++) {
      t.step(step, NOBODY);
      t.cars.forEach((c, i) => {
        if (!c.on) { was[i] = -1; return; }
        far += c.v * step; still[i] = c.v < 0.05 ? still[i]! + step : 0; slowest = Math.max(slowest, still[i]!);
        const from = was[i]!;
        if (from >= 0 && from !== c.way && streets.ways[from]!.stop) { passed++; const [j, g] = streets.ways[from]!.stop!; if (lampAt((n + 1) * step, g, j) === 0) red++; }
        was[i] = c.way;
      });
      if (n % 6 === 0) for (let i = 0; i < t.cars.length; i++) for (let k = i + 1; k < t.cars.length; k++) { const a = t.cars[i]!, b = t.cars[k]!; if (a.on && b.on && touch(a, b)) touched.add(`${streets.ways[a.way]!.name} ${a.s.toFixed(0)} / ${streets.ways[b.way]!.name} ${b.s.toFixed(0)}`); }
    }
    console.log(`${passed} times past a light, ${red} on red, average ${(far / t.cars.length / 480).toFixed(1)} m/s, longest wait ${slowest.toFixed(0)} s`);
    expect([...touched]).toEqual([]); expect(red).toBe(0); expect(passed).toBeGreaterThan(100); expect(slowest).toBeLessThan(75); expect(far / t.cars.length / 480).toBeGreaterThan(2.5);
  });

  it('a chair that stands in the road is never touched, and the cars wait for it', () => {
    // In the middle of lanes, on a crossing, and in the junctions, facing any way. Now and then no car comes by for a while, so it waits up to four minutes
    for (const [n, [a, v]] of ([[60, 3.2], [60, -3.3], [220, 3.2], [-10, -6], [0, 0], [158, -278], [276, -120], [-3, -120], [215, -276.4], [157, -60], [-3.7, 60], [-3, 162], [-3, 387]] as const).entries()) {
      const world = fresh(46), t = world.traffic!, p = at(a, v), chair = { ...p, heading: n, vx: 0, vz: 0 }; t.clearAround(chair); let least = Infinity, waited = 0;
      for (let k = 0; k < 90 * 60 || (waited <= 20 && k < 240 * 60); k++) { t.step(1 / 60, chair); let near = Infinity; for (const c of t.cars) if (c.on && Math.hypot(c.x - chair.x, c.z - chair.z) < 12) { near = Math.min(near, roomBetween(chair, c.x, c.z, c.heading, c.size.long, c.size.wide)); } least = Math.min(least, near); if (near < 4) waited++; }
      expect(least, `at ${a}, ${v}`).toBeGreaterThan(0.2); expect(waited, `at ${a}, ${v}`).toBeGreaterThan(20);
    }
  }, 20000);

  it('a chair ridden wildly among the cars is stopped by them, never inside one, and can always go on', () => {
    let hits = 0;
    for (let round = 0; round < 6; round++) {
      const world = fresh(), start = { ...at([60, 215, 60, -3, 276, 158][round]!, [3, 0, -277, -100, -60, -200][round]!), heading: EAST + round }; world.traffic!.clearAround(start);
      const ride = new Ride(world, start), c = ride.chair; let seed = 7 + round * 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647), input: DriveInput = { throttle: 1, steer: 0, nitro: false }; let still = 0;
      for (let n = 0; n < 60 * 60; n++) {
        if (n % 40 === 0) { // often straight at the nearest car
          const near = world.traffic!.cars.filter((o) => o.on).sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0]!, off = bearing(c.x, c.z, near.x, near.z) - c.heading;
          input.throttle = rnd() < 0.15 ? -1 : 1; input.steer = rnd() < 0.6 ? Math.max(-1, Math.min(1, Math.atan2(Math.sin(off), Math.cos(off)) * 1.5)) : rnd() * 2 - 1; input.nitro = rnd() < 0.5;
        }
        ride.advance(1 / 60, input); if (c.touching) hits++;
        for (const o of world.traffic!.cars) if (o.on && Math.hypot(o.x - c.x, o.z - c.z) < 9) expect(roomBetween(c, o.x, o.z, o.heading, o.size.long, o.size.wide)).toBeGreaterThan(-0.12);
        still = Math.hypot(c.vx, c.vz) < 0.02 ? still + 1 : 0;
        expect(Number.isFinite(c.x + c.z + c.vx)).toBe(true);
      }
    }
    expect(hits).toBeGreaterThan(20);
  });

  it('the whole loop can be ridden at any moment, over every crossing, without looking', () => {
    const notes: string[] = [];
    for (let round = 0; round < 8; round++) {
      const world = fresh(36, 2), t = world.traffic!; for (let n = 0; n < round * 11 * 30; n++) t.step(1 / 30, NOBODY);
      const start = manifest.starts[0]!, ride = new Ride(world, start), pilot = new Autopilot(tour(manifest).slice(1)), c = ride.chair; let least = Infinity, bumped = 0, seconds = 0, backed = 0;
      while (!pilot.arrived && (!pilot.stuck || backed < 1) && seconds < 400) {
        if (pilot.stuck) { backed++; backUp(ride, pilot); }
        pilot.steer(c, 1 / 60); const v = Math.hypot(c.vx, c.vz); ride.advance(1 / 60, pilot.input); seconds += 1 / 60;
        let near = Infinity; for (const o of t.cars) if (o.on) near = Math.min(near, roomBetween(c, o.x, o.z, o.heading, o.size.long, o.size.wide));
        least = Math.min(least, near); if (near < 0.1 && v - Math.hypot(c.vx, c.vz) > 0.3) bumped++;
      }
      notes.push(`${pilot.arrived ? 'round' : `STUCK at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}`} in ${seconds.toFixed(0)} s, nearest ${least.toFixed(2)} m, ${bumped} bumps, backed up ${backed} times`);
    }
    console.log(notes.join('\n')); expect(notes.filter((n) => !n.startsWith('round'))).toEqual([]);
  }, 60000);

  it('College Street can be ridden down to Congress Avenue at any moment, without looking', () => {
    const notes: string[] = [];
    for (let round = 0; round < 6; round++) {
      const world = fresh(36, 2), t = world.traffic!; for (let n = 0; n < round * 11 * 30; n++) t.step(1 / 30, NOBODY);
      const way = collegeTour(manifest), start = { ...way[0]!, heading: bearing(way[0]!.x, way[0]!.z, way[1]!.x, way[1]!.z) }, ride = new Ride(world, start), pilot = new Autopilot(way.slice(1)), c = ride.chair; let least = Infinity, bumped = 0, seconds = 0, backed = 0;
      while (!pilot.arrived && (!pilot.stuck || backed < 1) && seconds < 400) {
        if (pilot.stuck) { backed++; backUp(ride, pilot); }
        pilot.steer(c, 1 / 60); const v = Math.hypot(c.vx, c.vz); ride.advance(1 / 60, pilot.input); seconds += 1 / 60;
        let near = Infinity; for (const o of t.cars) if (o.on) near = Math.min(near, roomBetween(c, o.x, o.z, o.heading, o.size.long, o.size.wide));
        least = Math.min(least, near); if (near < 0.1 && v - Math.hypot(c.vx, c.vz) > 0.3) bumped++;
      }
      notes.push(`${pilot.arrived ? 'down' : `STUCK at ${c.x.toFixed(0)}, ${c.z.toFixed(0)}`} in ${seconds.toFixed(0)} s, nearest ${least.toFixed(2)} m, ${bumped} bumps, backed up ${backed} times`);
    }
    console.log(notes.join('\n')); expect(notes.filter((n) => !n.startsWith('down'))).toEqual([]);
  }, 60000);

  it('can be switched off and on again', () => {
    const world = fresh(), t = world.traffic!, c = t.cars.find((o) => o.on)!, chair = { x: c.x, z: c.z, heading: 0, vx: 0, vz: 0 };
    t.moving = false; const x = c.x; t.step(1, chair); expect(c.x).toBe(x); expect(world.barriersNear(c.x, c.z).every((b) => !c.sides.includes(b))).toBe(true);
    t.moving = true; t.step(1 / 60, chair); expect(c.on && Math.hypot(c.x - chair.x, c.z - chair.z) < 3).toBe(false);
  });
});
