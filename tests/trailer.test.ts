// The trailer's shots, driven by the real chair on the real map: nothing is bumped, no kerb is climbed, and the camera stays calm.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { isClear } from '../src/sim/mover';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { Ride } from '../src/sim/ride';
import { sides, type CarSize, type StreetsData } from '../src/sim/traffic';
import { eye, input, parkedAway, startOf, type Subject } from '../src/trailer/film';
import { DONUT_HOLD, LINES, SHOTS, WORDS } from '../src/trailer/shots';
import { readCars } from '../src/render/cars';
import { clearOfTrees } from './crowns';
import { world } from './onStreet';

const deg = 180 / Math.PI, dt = 1 / 60;
const streets = JSON.parse(readFileSync('public/traffic/streets.json', 'utf8')) as StreetsData, kinds: CarSize[] = readCars(readFileSync('public/traffic/cars.bin'));
for (const [x, z, h, k] of streets.parked) if (!parkedAway(x, z)) world.add(sides(x, z, h, kinds[k]!.long, kinds[k]!.wide, world.heightAt(x, z) + kinds[k]!.high));

interface Seen { name: string; bumps: number; jump: number; inside: number; mph: number; nitro: number; phases: string[]; surfaces: string[]; turn: number; tilt: number; moved: number; hop: number; low: number; leaves: number; far: [number, number]; start: number; end: number }
const seen: Seen[] = [];
let ride: Ride | null = null, low = 0, eyeWas: ReturnType<typeof eye> | null = null;
SHOTS.forEach((s, i) => {
  const p = startOf(s), r = (ride = p ? new Ride(world, p) : ride!), c = r.chair, o: Seen = { name: s.name, bumps: 0, jump: 0, inside: 0, mph: 0, nitro: 0, phases: [], surfaces: [], turn: 0, tilt: 0, moved: 0, hop: 0, low: Infinity, leaves: Infinity, far: [Infinity, 0], start: 0, end: 0 };
  if (p) { c.charge = s.tank ?? 1; low = c.ground; eyeWas = null; c.donut.readyAfter = DONUT_HOLD; }
  let h = c.ground;
  r.onStep = () => { o.jump = Math.max(o.jump, Math.abs(c.ground - h)); h = c.ground; if (c.bump > 0) o.bumps++; c.bump = 0; if (!isClear(world, CHAIR_SHAPE, c.x, c.z, c.heading, 2e-3)) o.inside++; };
  const go = (t: number) => { r.advance(dt, input(s, t)); low += (c.ground - low) * (1 - Math.exp(-dt * 5)); };
  const subject = (): Subject => ({ x: r.view.x, z: r.view.z, y: low });
  if (p) for (let k = Math.round(-(s.before ?? 0) / dt); k < 0; k++) go(k * dt);
  const first = subject(); o.start = Math.hypot(c.vx, c.vz);
  for (let k = 0; k < Math.round(s.seconds / dt); k++) {
    const e = eye(s, k * dt, subject(), first, SHOTS[i + 1]);
    if (eyeWas) {
      o.turn = Math.max(o.turn, (Math.abs(e.heading - eyeWas.heading) * deg) / dt); o.tilt = Math.max(o.tilt, (Math.abs(e.tilt - eyeWas.tilt) * deg) / dt);
      const m = Math.hypot(e.x - eyeWas.x, e.y - eyeWas.y, e.z - eyeWas.z) / dt; if (k > 0 || !p) o.hop = Math.max(o.hop, o.moved === 0 && k === 0 ? 0 : Math.abs(m - (lastSpeed ?? m))); lastSpeed = m; o.moved = Math.max(o.moved, m);
    } else lastSpeed = null;
    eyeWas = e;
    const d = Math.hypot(e.x - c.x, e.z - c.z); o.far = [Math.min(o.far[0], d), Math.max(o.far[1], d)];
    if (k % 3 === 0) o.leaves = Math.min(o.leaves, clearOfTrees(e.x, e.y, e.z));
    o.low = Math.min(o.low, e.y - world.heightAt(e.x, e.z));
    o.mph = Math.max(o.mph, Math.hypot(c.vx, c.vz) / 0.44704); if (c.nitro) o.nitro += dt;
    if (!o.phases.includes(c.donut.phase)) o.phases.push(c.donut.phase); if (!o.surfaces.includes(c.surface)) o.surfaces.push(c.surface);
    go(k * dt);
  }
  o.end = c.charge; seen.push(o);
});
var lastSpeed: number | null;
if (process.env.SHOW) for (const o of seen) console.log(JSON.stringify(o, (_, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));

it('drives every shot without touching anything or climbing a kerb', () => {
  for (const o of seen) {
    expect(o.bumps, o.name).toBe(0); expect(o.inside, o.name).toBe(0); expect(o.jump, o.name).toBeLessThan(0.06);
    expect(o.surfaces.every((k) => ['concrete', 'ramp', 'asphalt'].includes(k)), `${o.name} on ${o.surfaces}`).toBe(true);
    expect(o.mph, o.name).toBeLessThan(45.1);
  }
});
it('takes away only a few parked cars', () => { expect(streets.parked.filter(([x, z]) => parkedAway(x, z)).length).toBe(12); });
it('uses nitro honestly: one tank for Cedar Street, with nitro on as each part ends', () => {
  const get = (n: string) => seen.find((o) => o.name === n)!;
  expect(get('2-college').nitro).toBeGreaterThan(2.4);
  expect(get('4a-launch').nitro + get('4b-arrive').nitro).toBeLessThanOrEqual(3.05);
  expect(get('4b-arrive').mph).toBeGreaterThan(44);
  expect(get('5-donut').phases).toContain('round');
});
it('shows every line inside its shot, still for at least a second, one at a time, with no flicker', () => {
  for (const l of LINES) {
    const s = SHOTS.find((q) => q.name === l.shot)!;
    expect(s, l.words).toBeTruthy(); expect(l.from).toBeGreaterThanOrEqual(0); expect(l.to, l.words).toBeLessThanOrEqual(s.seconds);
    expect(l.to - l.from - WORDS.pop - (l.to < s.seconds ? WORDS.gone : 0), l.words).toBeGreaterThanOrEqual(1);
    for (const m of LINES) if (m !== l && m.shot === l.shot && m.at[1] === l.at[1]) expect(m.from >= l.to || l.from >= m.to, `${l.words} / ${m.words}`).toBe(true);
  }
  expect(LINES.find((l) => /MPH/.test(l.words))!.words).toBe('45 MPH.'); // the speed the chair really does
});
it('keeps the camera calm: it never turns fast, never jumps, and stands still for the donut', () => {
  for (const o of seen) {
    expect(o.turn, `${o.name} turning`).toBeLessThan(12); expect(o.tilt, `${o.name} tilting`).toBeLessThan(18);
    expect(o.low, `${o.name} height`).toBeGreaterThan(1);
    expect(o.leaves, `${o.name} in a tree`).toBeGreaterThan(0.1);
  }
  const last = SHOTS.at(-1)!.camera; expect(last.kind).toBe("still"); expect(seen.at(-1)!.moved).toBeLessThan(0.15); // only the ground under the chair, smoothed
});
