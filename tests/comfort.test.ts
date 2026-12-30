import { describe, expect, it } from 'vitest';
import { Bench, DEG } from './cameraBench';
import { TUNING as T } from '../src/config/tuning';
import type { DriveInput } from '../src/sim/chair';
import { Pacer } from '../src/sim/pacer';
import { clearShare } from '../src/sim/comfortRig';
import { PatchWorld } from '../src/sim/world';
import { MOVES, sum, TurnRide, turnParts } from '../src/auto/turnRide';
import { at, EAST, world } from './onStreet';

const flat = () => new PatchWorld([], []), north = { x: 0, z: 0, heading: 0 }, C = T.camera.comfort;
type Hold = [seconds: number, throttle: number, steer: number, nitro?: boolean];
/** Drives by the clock. Returns the camera's direction after each frame, unwrapped, in degrees. */
function drive(b: Bench, holds: Hold[], fps = 60, each?: () => void) {
  const yaw = [b.yaw];
  for (const [s, throttle, steer, nitro = false] of holds) {
    const input: DriveInput = { throttle, steer, nitro };
    for (let i = 0; i < Math.round(s * fps); i++) { b.frame(1 / fps, input); const p = yaw.at(-1)!; yaw.push(p + (((b.yaw - p) % 360) + 540) % 360 - 180); each?.(); }
  }
  return yaw;
}
const speeds = (yaw: number[], fps = 60) => yaw.slice(1).map((v, i) => (v - yaw[i]!) * fps);
const most = (l: number[]) => l.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const quarter = 0.98; // seconds of full steering for about 90 degrees at cruise

describe('the comfort camera', () => {
  it('stays still while the chair turns up to 15 degrees', () => {
    const b = new Bench(flat(), north, 'comfort'), yaw = drive(b, [[2, 1, 0], [0.13, 1, 1], [3, 1, 0]]);
    expect(b.ride.chair.heading * DEG).toBeGreaterThan(8); expect(b.ride.chair.heading * DEG).toBeLessThan(15);
    expect(most(yaw)).toBeLessThan(1e-9);
  });
  it('follows a corner no faster than the limit, eases in and out, and does not pass the end or swing back', () => {
    for (const turn of [30, 60, 120]) {
      const b = new Bench(flat(), north, 'comfort', { turn }), yaw = drive(b, [[2, 1, 0], [quarter, 1, 1], [8, 1, 0]]), v = speeds(yaw), end = b.ride.chair.heading * DEG;
      expect(end).toBeGreaterThan(75);
      expect(most(v)).toBeLessThanOrEqual(turn + 0.01); if (turn <= 60) expect(most(v)).toBeGreaterThan(turn * 0.8);
      expect(most(v.slice(1).map((q, i) => q - v[i]!)) * 60).toBeLessThanOrEqual(turn * C.ease + 0.1); // never jerks
      expect(v.every((q) => q > -1e-6)).toBe(true); // one way only
      expect(yaw.at(-1)!).toBeLessThanOrEqual(end + 0.01); expect(end - yaw.at(-1)!).toBeLessThan(1.5);
      expect(v.at(-1)!).toBeCloseTo(0, 3);
    }
  });
  it('holds still while pivoting on the spot, then comes round gently once the chair drives off', () => {
    const b = new Bench(flat(), north, 'comfort');
    const still = drive(b, [[5, 0, 1], [1, 0, 0]]);
    expect(b.ride.chair.heading * DEG).toBeGreaterThan(700);
    expect(most(still)).toBeLessThan(1e-9);
    const c = new Bench(flat(), north, 'comfort'); drive(c, [[0.75, 0, 1], [0.5, 0, 0]]);
    const h = c.ride.chair.heading * DEG, away = drive(c, [[7, 1, 0]]), v = speeds(away);
    expect(h).toBeGreaterThan(100); expect(most(v)).toBeLessThanOrEqual(60.01); expect(v.every((q) => q > -1e-6)).toBe(true);
    expect(Math.abs(away.at(-1)! - h)).toBeLessThan(1.5);
  });
  it('follows the direction of travel in a drift, not the nose', () => {
    const b = new Bench(flat(), north, 'comfort', { turn: 150 }), c = b.ride.chair; let nose = 0, travel = 0, n = 0;
    drive(b, [[2, 1, 0, true]]);
    drive(b, [[2.5, 1, 1, false]], 60, () => {
      const way = Math.atan2(c.vx, -c.vz) * DEG, diff = (a: number, q: number) => Math.abs((((a - q) % 360) + 540) % 360 - 180);
      if (diff(c.heading * DEG, way) > 11) { nose += diff(b.yaw, c.heading * DEG); travel += diff(b.yaw, way); n++; }
    });
    expect(n).toBeGreaterThan(20); expect(travel).toBeLessThan(nose);
  });
  it('is the same at 30, 60 and 120 frames a second', () => {
    const plan: Hold[] = [[2, 1, 0], [1, 1, 1], [2, 1, 0], [1, 1, -1], [1, 0, 1], [2, 1, 0], [1, 1, 1, true], [2, 1, -1], [3, 1, 0]];
    const each = [30, 60, 120].map((fps) => {
      const b = new Bench(world, { ...at(44, -204), heading: EAST }, 'comfort'), rows: number[][] = []; let i = 0;
      drive(b, plan, fps, () => { if (++i % (fps / 30) === 0) { const p = b.chase.camera.position; rows.push([b.yaw, p.x, p.y, p.z]); } });
      return rows;
    });
    for (const other of [each[1]!, each[2]!]) {
      expect(other.length).toBe(each[0]!.length);
      other.forEach((r, i) => r.forEach((v, k) => expect(Math.abs(v - each[0]![i]![k]!), `row ${i}`).toBeLessThan(1e-6)));
    }
  });
  it('keeps going round when the chair circles, instead of swinging back', () => {
    const b = new Bench(flat(), north, 'comfort'), v = speeds(drive(b, [[1, 1, 0], [12, 1, 1]]));
    expect(v.slice(120).every((q) => q > 40)).toBe(true);
  });
  it('does not swing to and fro in random riding', () => {
    // The view may turn one way, then the other, but only as often as the chair does. It never bounces about its goal
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const b = new Bench(flat(), north, 'comfort'), plan: Hold[] = Array.from({ length: 150 }, () => [0.2 + rnd() * 1.3, rnd() < 0.1 ? -1 : rnd() < 0.15 ? 0 : 1, rnd() < 0.5 ? 0 : rnd() * 2 - 1, rnd() < 0.2]);
    const yaw = drive(b, plan), v = speeds(yaw); let flips = 0, last = 0;
    for (const q of v) { const s = Math.abs(q) < 1 ? 0 : Math.sign(q); if (s && last && s !== last) flips++; if (s) last = s; }
    expect(most(v)).toBeLessThanOrEqual(60.01); expect(most(v.slice(1).map((q, i) => q - v[i]!)) * 60).toBeLessThanOrEqual(60 * C.ease + 0.1);
    expect(flips).toBeLessThan(plan.filter((p) => p[2] !== 0).length / 2);
  });
  it('keeps the horizon level, glides over kerb ramps and past walls, and ignores nitro', () => {
    const start = { ...at(18, 9.6), heading: EAST }, b = new Bench(world, start, 'comfort');
    const t = new TurnRide(turnParts(at, EAST), (p) => b.jump(p), 1), fov = new Set<number>(); const tilt = new Set<string>(); let roll = 0;
    for (let i = 0; !t.done && i < 60 * 200; i++) {
      b.frame(1 / 60, t.steer(b.ride.chair, 1 / 60)); t.record(16.7, 1 / 60, 0, b.ride.chair, b.ride.view, b.chase.camera);
      roll = Math.max(roll, Math.abs(b.roll)); fov.add(b.chase.camera.fov); tilt.add(b.chase.camera.rotation.x.toFixed(6));
    }
    expect(roll).toBeLessThan(1e-4); expect(fov.size).toBe(1); expect(tilt.size).toBe(1);
    for (const [m] of MOVES) {
      const r = sum(t.shots, m);
      expect(r.cameraTurnMost, m).toBeLessThanOrEqual(60); expect(r.hop, m).toBeLessThan(1.5); expect(r.pull, m).toBeLessThan(9);
    }
    expect(sum(t.shots, 'pivot').cameraTurnMost).toBe(0);
  }, 20000); // a long ride: about 4 s alone, and longer when other checks run beside it
});

describe('near walls', () => {
  it('never puts the camera behind a wall, seldom jumps, and never hops, in random riding on Chapel Street', () => {
    for (const mode of ['comfort', 'fixed'] as const) {
      let seed = 3, till = 0, was = -1, wy = 0, inside = 0, jumps = 0, hop = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const b = new Bench(world, { ...at(60, 9.6), heading: EAST }, mode); let input: DriveInput = { throttle: 1, steer: 0, nitro: false };
      for (let i = 0; i < 7200; i++) {
        if (i >= till) { till = i + 15 + rnd() * 70; input = { throttle: rnd() < 0.1 ? -1 : rnd() < 0.1 ? 0 : 1, steer: rnd() < 0.45 ? 0 : rnd() * 2 - 1, nitro: rnd() < 0.15 }; }
        if (i % 1200 === 0) { b.jump({ ...at(20 + rnd() * 180, 9.6), heading: EAST + (rnd() < 0.5 ? 0 : Math.PI) }); was = -1; }
        b.frame(1 / 60, input);
        const p = b.chase.camera.position, v = b.ride.view, far = Math.hypot(p.x - v.x, p.z - v.z);
        if (was >= 0) { if (Math.abs(far - was) > 0.2) jumps++; hop = Math.max(hop, Math.abs(p.y - wy)); }
        was = far; wy = p.y;
        if (clearShare(world, v.x, b.ride.chair.ground + T.camera.lookHeight, v.z, p.x, p.y, p.z) < 0.999) inside++;
      }
      expect(inside, mode).toBe(0); expect(jumps, mode).toBeLessThan(mode === 'comfort' ? 4 : 12); // a fixed view cannot turn away from a wall
      expect(hop, mode).toBeLessThan(0.02);
    }
  }, 20000);
});

describe('the other cameras', () => {
  it('fixed direction never turns, whatever the chair does', () => {
    const b = new Bench(flat(), north, 'fixed');
    expect(most(drive(b, [[1, 1, 0], [2, 1, 1], [2, 0, 1], [2, 1, -1, true], [1, -1, 1]]))).toBeLessThan(1e-9);
  });
  it('the old camera still does what it did', () => {
    const b = new Bench(flat(), north, 'old');
    expect(most(speeds(drive(b, [[3, 0, 1]])))).toBeCloseTo(170, 0);
  });
});

describe('evening out the clock', () => {
  it('gives even frames from a wobbling clock, keeps true time, and passes on a late frame', () => {
    let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const p = new Pacer(); let real = 0, given = 0, was = 0; const steps: number[] = [];
    for (let i = 0, t = 0; i < 3000; i++) { const next = (i + 1) * 16.667 + (rnd() - 0.5) * 2, ms = next - t; t = next; const e = p.next(ms); real += ms; given += e; if (i > 200) steps.push(Math.abs(e - was)); was = e; }
    expect(Math.max(...steps)).toBeLessThan(0.45); expect(Math.abs(real - given)).toBeLessThan(5);
    expect(p.next(50)).toBe(50);
  });
});
