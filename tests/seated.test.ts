import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Bench, DEG } from './cameraBench';
import { TUNING as T } from '../src/config/tuning';
import { Controls } from '../src/input/controls';
import { defaults, type Action } from '../src/input/settings';
import { Autopilot } from '../src/sim/autopilot';
import type { DriveInput, Pose } from '../src/sim/chair';
import { PatchWorld, type World } from '../src/sim/world';
import { tour } from '../src/world/street';
import { at, EAST, manifest, world } from './onStreet';

const flat = () => new PatchWorld([], []), north = { x: 0, z: 0, heading: 0 }, limit = T.camera.sliders.seatTurn[3], S = T.camera.seated;
type Hold = [seconds: number, throttle: number, steer: number, nitro?: boolean];
/** What the game does when the view changes. */
function sit(b: Bench, on: boolean, turn: number = limit) { b.chase.seated = on; b.ride.chair.gentle = on ? turn / DEG : 0; }
function seated(w: World, start: Pose, turn: number = limit) { const b = new Bench(w, start, 'comfort'); sit(b, true, turn); b.jump(start); return b; }
function frame(b: Bench, dt: number, input: DriveInput) {
  b.frame(dt, input); // then draw the chair the way the game does when seated
  if (b.chase.cockpit) { b.model.update(b.ride.chair, b.ride.view, b.world, 0, true, b.chase.rig.seat.at(b.ride.mix)); b.model.group.updateMatrixWorld(); }
}
/** Drives by the clock. Returns how fast the view turned in each frame, in degrees a second. */
function drive(b: Bench, holds: Hold[], fps = 60, each?: () => void) {
  const v: number[] = []; let was = b.yaw;
  for (const [s, throttle, steer, nitro = false] of holds) for (let i = 0; i < Math.round(s * fps); i++) {
    frame(b, 1 / fps, { throttle, steer, nitro }); v.push(((((b.yaw - was) % 360) + 540) % 360 - 180) * fps); was = b.yaw; each?.();
  }
  return v;
}
const most = (l: number[]) => l.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const change = (v: number[], fps = 60) => most(v.slice(1).map((q, i) => q - v[i]!)) * fps;

describe('turning in the seated view', () => {
  it('turns the chair and the view together, no faster than the limit, moving, pivoting, with nitro or in reverse', () => {
    for (const turn of [20, limit, 90]) for (const [throttle, nitro] of [[1, false], [0, false], [1, true], [-1, false]] as const) {
      const b = seated(flat(), north, turn), v = drive(b, [[2, throttle, 0, nitro], [3, throttle, 1, nitro], [2, throttle, 0, nitro]], 60, () => expect(Math.abs(Math.sin((b.yaw - b.ride.view.heading * DEG) / DEG))).toBeLessThan(1e-6));
      expect(most(v), `${turn} ${throttle}`).toBeLessThanOrEqual(turn + 0.01);
      expect(most(v)).toBeGreaterThan(Math.min(turn, nitro ? 60 : 88) * 0.97);
    }
  });
  it('eases in and out, does not pass the limit, and never swings back', () => {
    const v = drive(seated(flat(), north), [[1, 0, 0], [2, 0, 1], [2, 0, 0]]);
    expect(v.every((q) => q > -1e-6)).toBe(true);
    expect(change(v)).toBeLessThan(limit * S.turnPace * 0.4); // builds up over about half a second
    expect(Math.abs(v.at(-1)!)).toBeLessThan(0.01);
  });
  it('is the same at 30, 60 and 120 frames a second', () => {
    const plan: Hold[] = [[2, 1, 0], [2, 1, 1], [1, 1, 0], [2, 0, -1], [2, 1, 1, true], [2, -1, 0.5], [2, 1, 0]];
    const each = [30, 60, 120].map((fps) => { const b = seated(world, { ...at(18, 9.6), heading: EAST }), rows: number[][] = []; let i = 0; drive(b, plan, fps, () => { if (++i % (fps / 30) === 0) { const p = b.chase.camera.position; rows.push([b.ride.view.heading, p.x, p.y, p.z]); } }); return rows; });
    for (const o of each.slice(1)) { expect(o.length).toBe(each[0]!.length); o.forEach((r, i) => r.forEach((q, k) => expect(Math.abs(q - each[0]![i]![k]!)).toBeLessThan(1e-6))); }
  }, 20000); // a few seconds alone, and longer when other checks run beside it
  it('changes the turn smoothly when the view changes in the middle of one', () => {
    for (const throttle of [0, 1]) {
      const b = new Bench(flat(), north, 'comfort'), rate: number[] = [], go = (s: number) => { for (let i = 0; i < s * 60; i++) { frame(b, 1 / 60, { throttle, steer: 1, nitro: false }); rate.push(b.ride.chair.turn * DEG); } };
      go(2); const fast = rate.at(-1)!; sit(b, true); const from = rate.length; go(2);
      expect(rate.at(-1)!).toBeCloseTo(limit, 0);
      const down = rate.slice(from - 1); expect(down.every((q, i) => i === 0 || q <= down[i - 1]! + 1e-6)).toBe(true); // only slows
      sit(b, false); const up = rate.length; go(2);
      expect(rate.at(-1)!).toBeCloseTo(fast, 0);
      expect(change(rate.slice(from - 1))).toBeLessThan(420); // the usual handling reaches full turn at over 2,000
      expect(rate.slice(up - 1).every((q, i, l) => i === 0 || q >= l[i - 1]! - 0.2)).toBe(true); // moving, the usual rate itself changes a little with speed
    }
  });
});

describe('what you see from the seat', () => {
  it('keeps the armrests, joystick and footplate still and in sight, on kerb ramps, grass, nitro and turns', () => {
    const b = seated(world, manifest.starts[0]!), pilot = new Autopilot(tour(manifest).slice(1)), cam = b.chase.camera; cam.aspect = 16 / 9; cam.updateProjectionMatrix();
    const parts: Record<string, THREE.Vector3> = { armrest: new THREE.Vector3(-0.255, 0.74, -0.14), joystick: new THREE.Vector3(0.255, 0.875, -0.175), footplate: new THREE.Vector3(0, 0.135, -0.53) };
    const first: Record<string, THREE.Vector3> = {}; let roll = 0, climb = 0, jolt = 0, y = NaN, was = NaN; const tilt = new Set<string>(), fov = new Set<number>();
    for (let i = 0; i < 60 * 60; i++) {
      pilot.steer(b.ride.chair, 1 / 60); frame(b, 1 / 60, i % 900 > 700 ? { throttle: 1, steer: Math.sin(i / 9), nitro: true } : pilot.input);
      for (const [n, p] of Object.entries(parts)) { const s = p.clone().applyMatrix4(b.model.group.matrixWorld).project(cam); first[n] ??= s.clone(); expect(s.distanceTo(first[n]!), n).toBeLessThan(1e-4); expect(Math.abs(s.x), n).toBeLessThan(0.9); expect(s.y, n).toBeGreaterThan(-0.97); expect(s.y, n).toBeLessThan(0); }
      roll = Math.max(roll, Math.abs(b.roll)); const d = cam.position.y - y; y = cam.position.y; // how far your eyes rise or sink in this frame
      if (!Number.isNaN(d)) climb = Math.max(climb, Math.abs(d) - (0.043 * Math.hypot(b.ride.chair.vx, b.ride.chair.vz)) / 60);
      if (!Number.isNaN(d - was) && i > 3) jolt = Math.max(jolt, Math.abs(d - was)); was = d; tilt.add(cam.rotation.x.toFixed(6)); fov.add(cam.fov);
    }
    expect(roll).toBeLessThan(1e-4); expect(climb, 'more than a gentle street would').toBeLessThan(0.004); expect(jolt, 'a sudden change').toBeLessThan(0.0007); expect(tilt.size).toBe(1); expect(fov.size).toBe(1);
  }, 20000); // a few seconds alone, and longer when other checks run beside it
});

describe('riding in the seated view', () => {
  it('kerbs still stop the chair, slowly and with nitro, straight and at an angle', () => {
    for (const nitro of [false, true]) for (const angle of [0, 0.5, -0.5]) {
      // From the middle of Chapel Street, at the kerb by the shops, away from any ramp
      const b = seated(world, { ...at(60, 1.5), heading: EAST + Math.PI / 2 + angle }), kinds = new Set<string>(), on = new Set<string>();
      const v: number[] = []; let was = b.yaw;
      for (let i = 0; i < 180; i++) { b.ride.advance(1 / 60, { throttle: 1, steer: 0, nitro }); if (b.ride.chair.bump > 0.7) kinds.add(b.ride.chair.bumpKind); b.ride.chair.bump = 0; on.add(b.ride.chair.surface); const y = b.ride.view.heading * DEG; if (i) v.push((y - was) * 60); was = y; }
      expect([...kinds], `${nitro} ${angle}`).toContain('kerb'); expect([...on]).toEqual(['asphalt']); // never up on the sidewalk
      expect(most(v)).toBeLessThanOrEqual(limit + 0.01); // a glancing hit does not jerk the view round
    }
  });
  it('can be ridden with one hand, one key at a time, with either hand', () => {
    for (const hand of [0, 1]) {
      const settings = defaults(false); settings.drive = 'toggle'; settings.nitro = 'tap'; settings.seated = true;
      const c = new Controls(() => settings, () => {}), b = seated(flat(), north), key = (a: Action) => settings.keys[a][hand]!;
      const run = (s: number) => { for (let i = 0; i < s * 60; i++) b.ride.advance(1 / 60, c.read([], b.ride.chair.charge <= 0)); };
      const tap = (a: Action) => { c.press(key(a)); c.release(key(a)); }, hold = (a: Action, s: number) => { c.press(key(a)); run(s); c.release(key(a)); };
      tap('forward'); run(2); expect(b.ride.chair.forward).toBeGreaterThan(6.4);
      hold('right', 2.3); run(1); expect(b.ride.chair.heading * DEG).toBeGreaterThan(80); expect(b.ride.chair.heading * DEG).toBeLessThan(120);
      tap('nitro'); run(1.5); expect(b.ride.chair.forward).toBeGreaterThan(11);
      hold('back', 2); expect(b.ride.chair.forward).toBeLessThan(0); run(1); expect(Math.abs(b.ride.chair.forward)).toBeLessThan(0.05);
      const h = b.ride.chair.heading; hold('left', 2.3); run(1); expect((h - b.ride.chair.heading) * DEG).toBeGreaterThan(80); // on the spot
    }
  });
  it('can still go all the way round the Green', () => {
    const pts = tour(manifest), b = seated(world, manifest.starts[0]!), pilot = new Autopilot(pts.slice(1));
    b.jump({ x: pts[0]!.x, z: pts[0]!.z, heading: EAST });
    let s = 0; for (; s < 420 && !pilot.arrived && !pilot.stuck; s += 1 / 60) { pilot.steer(b.ride.chair, 1 / 60); b.ride.advance(1 / 60, pilot.input); }
    expect(pilot.arrived, `stuck after ${s.toFixed(0)} s at ${b.ride.chair.x.toFixed(0)}, ${b.ride.chair.z.toFixed(0)}`).toBe(true);
  }, 20000);
});
