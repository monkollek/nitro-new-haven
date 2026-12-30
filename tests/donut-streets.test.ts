// The donut on the real streets: no kerb, wall or car is ever crossed, wherever it is done.
import { readFileSync } from 'node:fs';
import { unzlibSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { CHAIR_SHAPE, type Pose } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { StreetWorld } from '../src/sim/streetWorld';
import { roomBetween, sides, Traffic, type CarSize, type StreetsData } from '../src/sim/traffic';
import type { SurfaceKind, World } from '../src/sim/world';
import { along, at, data, inArea, manifest, world } from './onStreet';

/** Hold the turn, then nitro too for up to 3.4 seconds, then let go and settle. `check` is asked after every step of the simulation. */
function donut(w: World, start: Pose, dir: number, check: (r: Ride) => void) {
  const r = new Ride(w, start), d = r.chair.donut, seen = new Set<string>(); r.chair.faces = start.heading;
  r.onStep = () => { seen.add(d.phase); check(r); };
  for (let i = 0; i < 8 * 60; i++) r.advance(1 / 60, { throttle: 0, steer: i < 270 ? dir : 0, nitro: i > 66 && i < 270 });
  return { r, seen };
}
/** Everywhere the chair can get to from the first starting place, on a grid of 25 cm. The map also holds ground behind its edges. */
function reachable() {
  const G = 0.25, key = (i: number, j: number) => (i + 3000) * 6000 + j + 3000, seen = new Set<number>(), out: [number, number][] = [], s = along(manifest.starts[0]!.x, manifest.starts[0]!.z);
  const look = (i: number, j: number) => {
    if (seen.has(key(i, j))) return; seen.add(key(i, j)); const p = at(i * G, j * G);
    if ([0, 0.785, 1.571, 2.356].some((h) => isClear(world, CHAIR_SHAPE, p.x, p.z, h))) out.push([i, j]);
  };
  look(Math.round(s.a / G), Math.round(s.v / G));
  for (let q = 0; q < out.length; q++) { const [i, j] = out[q]!; look(i + 1, j); look(i - 1, j); look(i, j + 1); look(i, j - 1); }
  return out.map(([i, j]) => at(i * G, j * G));
}
let seed = 20261228; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

describe('donuts on the real streets', () => {
  it('in 240 places all over the map, both ways round: never through a kerb or wall, never off the map', () => {
    const kinds: Partial<Record<SurfaceKind, number>> = {}; let round = 0, spin = 0, n = 0; const spots = reachable();
    expect(spots.length).toBeGreaterThan(1e6);
    while (n < 240) {
      const p = spots[Math.floor(rnd() * spots.length)]!, heading = rnd() * 6.28;
      if (!isClear(world, CHAIR_SHAPE, p.x, p.z, heading)) continue;
      const q = along(p.x, p.z), where = `at ${q.a.toFixed(1)}, ${q.v.toFixed(1)}`; let h = world.heightAt(p.x, p.z), jump = 0, inside = false;
      const { r, seen } = donut(world, { ...p, heading }, n++ % 2 ? 1 : -1, ({ chair: c }) => { jump = Math.max(jump, Math.abs(c.ground - h)); h = c.ground; inside ||= !isClear(world, CHAIR_SHAPE, c.x, c.z, c.heading, 2e-3); });
      expect(inside, where).toBe(false); expect(jump, where).toBeLessThan(0.06); expect(inArea(r.chair.x, r.chair.z), where).toBe(true); expect(r.chair.donut.phase, where).toBe('idle');
      if (seen.has('round')) round++; else if (seen.has('spin')) spin++;
      kinds[world.kindAt(p.x, p.z)] = (kinds[world.kindAt(p.x, p.z)] ?? 0) + 1;
    }
    expect(round + spin).toBe(n); expect(round).toBeGreaterThan(60); expect(spin).toBeGreaterThan(5);
    for (const k of ['asphalt', 'concrete', 'grass'] as const) expect(kinds[k] ?? 0, k).toBeGreaterThan(10);
  }, 30000); // long: it takes about 5 seconds when every test runs at once

  it('works at every place you can start from', () => {
    for (const s of manifest.starts) { const { seen } = donut(world, s, 1, () => {}); expect(seen.has('ready') && (seen.has('round') || seen.has('spin')), s.name).toBe(true); }
  });

  it('in the car lanes, with the cars moving: they stop for it, and it never goes into one', () => {
    const streets = JSON.parse(readFileSync('public/traffic/streets.json', 'utf8')) as StreetsData;
    const file = unzlibSync(readFileSync('public/traffic/cars.bin')), sizes = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + new DataView(file.buffer, file.byteOffset).getUint32(0, true)))) as CarSize[];
    const w = new StreetWorld(data);
    w.add(streets.parked.flatMap(([x, z, h, k]) => sides(x, z, h, sizes[k]!.long, sizes[k]!.wide, w.terrainAt(x, z) + sizes[k]!.high)));
    const t = w.traffic = new Traffic(streets, sizes, 66, 6, (x, z) => w.terrainAt(x, z)), nobody = { x: 1e6, z: 1e6, heading: 0, vx: 0, vz: 0 };
    let least = Infinity, met = 0, done = 0;
    for (let n = 0; n < 40; n++) {
      for (let i = 0; i < 180; i++) t.step(1 / 60, nobody);
      const near = t.cars.filter((c) => c.on && c.v > 4); if (!near.length) continue;
      const c = near[Math.floor(rnd() * near.length)]!, d = 14 + rnd() * 8, p = { x: c.x + Math.sin(c.heading) * d, z: c.z - Math.cos(c.heading) * d, heading: rnd() * 6.28 }; // right in front of a moving car
      t.clearAround(p); // as the game does before it puts the chair down
      if (!isClear(w, CHAIR_SHAPE, p.x, p.z, p.heading) || !inArea(p.x, p.z)) continue;
      let close = Infinity; done++;
      donut(w, p, n % 2 ? 1 : -1, ({ chair }) => { for (const o of t.cars) if (o.on && Math.hypot(o.x - chair.x, o.z - chair.z) < 12) close = Math.min(close, roomBetween(chair, o.x, o.z, o.heading, o.size.long, o.size.wide)); });
      least = Math.min(least, close); if (close < 6) met++;
    }
    expect(done).toBeGreaterThan(15); expect(met).toBeGreaterThan(5); expect(least).toBeGreaterThan(-0.12); // a car's corners are cut off a little, as in the test for ordinary riding
  });
});
