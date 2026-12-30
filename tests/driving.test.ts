import { describe, expect, it } from 'vitest';
import { TUNING as T } from '../src/config/tuning';
import { CHAIR_SHAPE, type DriveInput, type Pose } from '../src/sim/chair';
import { blockedPart, isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { PatchWorld, wall, type Patch } from '../src/sim/world';
import { KERB, START, STATIONS, YARD, yard } from '../src/world/testYard';

const E = Math.PI / 2;
const go: DriveInput = { throttle: 1, steer: 0, nitro: false };
const boost: DriveInput = { throttle: 1, steer: 0, nitro: true };
const slab = (h: number): Patch => ({ points: [[0, -500], [50, -500], [50, 500], [0, 500]], plane: [0, 0, h], kind: 'concrete' });

function run(ride: Ride, input: DriveInput, seconds: number, each?: () => void, fps = 60) {
  for (let i = 0; i < Math.round(seconds * fps); i++) { ride.advance(1 / fps, input); each?.(); }
  return ride.chair;
}
/** Head for a kerb at x = 0 from the west, starting at full speed. `angle` is off square. */
function charge(height: number, angle: number, input: DriveInput, from: 'low' | 'high' = 'low') {
  const world = new PatchWorld([slab(height)], []);
  const h = (from === 'low' ? E : -E) + angle;
  const x = from === 'low' ? -4 : 4;
  const ride = new Ride(world, { x, z: 0, heading: h });
  const v = input.nitro ? T.speed.nitro : T.speed.cruise;
  ride.chair.vx = Math.sin(h) * v; ride.chair.vz = -Math.cos(h) * v;
  let crossed = false;
  run(ride, input, 2.5, () => { crossed ||= from === 'low' ? ride.chair.x > 0 : ride.chair.x < 0; });
  return { crossed, chair: ride.chair };
}

describe('kerbs', () => {
  const angles = [0, 5, 15, 30, 45, 60, 75, 85].flatMap((d) => [d, -d]).map((d) => (d * Math.PI) / 180);
  for (const [name, input] of [['cruise', go], ['nitro', boost]] as const) {
    for (const from of ['low', 'high'] as const) {
      it(`a full kerb stops the chair at ${name} speed from the ${from} side, at every angle`, () => {
        for (const a of angles) for (const h of [0.041, 0.06, KERB, 0.3]) {
          expect(charge(h, a, input, from).crossed, `height ${h}, angle ${a}`).toBe(false);
        }
      });
      it(`an edge of 4 cm or less lets the chair through at ${name} speed from the ${from} side`, () => {
        for (const h of [0.01, 0.02, 0.04]) expect(charge(h, 0, input, from).crossed).toBe(true);
      });
    }
  }
  it('stops gently: no bounce back', () => {
    const { chair } = charge(KERB, 0, go);
    expect(Math.hypot(chair.vx, chair.vz)).toBeLessThan(0.05);
    expect(chair.x).toBeCloseTo(-T.chair.length / 2, 2);
  });
  it('blocks only the high part of a kerb that fades into a ramp', () => {
    const part = { t0: 0, t1: 1 };
    expect(blockedPart({ ax: 0, az: 0, bx: 1, bz: 0, radius: 0, kind: 'kerb', stepA: 0, stepB: 0.16, top: 0 }, 0.04, part)).toBe(true);
    expect(part.t0).toBeCloseTo(0.25, 3);
    expect(part.t1).toBe(1);
  });
  it('other travellers can use other rules: a walker steps over', () => {
    const world = new PatchWorld([slab(KERB)], []);
    expect(isClear(world, CHAIR_SHAPE, 0, 0, E)).toBe(false);
    expect(isClear(world, { ...CHAIR_SHAPE, maxClimb: 0.3 }, 0, 0, E)).toBe(true);
  });
});

/** Drive to each point in turn, using only the normal controls. */
function drive(start: Pose, points: [number, number][], seconds = 40, nitro = false) {
  const ride = new Ride(yard, start);
  const c = ride.chair;
  let i = 0;
  run(ride, go, 0);
  for (let t = 0; t < seconds * 60 && i < points.length; t++) {
    const [x, z] = points[i]!;
    const want = Math.atan2(x - c.x, -(z - c.z));
    const off = Math.atan2(Math.sin(want - c.heading), Math.cos(want - c.heading));
    ride.advance(1 / 60, { throttle: Math.abs(off) > 0.35 ? 0 : nitro ? 1 : 0.6, steer: Math.max(-1, Math.min(1, off * 3)), nitro: nitro && Math.abs(off) < 0.1 });
    if (Math.hypot(x - c.x, z - c.z) < 0.5) i++;
  }
  return { reached: i, chair: c, ride };
}

describe('the test yard', () => {
  it('starts somewhere clear, and safe', () => {
    expect(isClear(yard, CHAIR_SHAPE, START.x, START.z, START.heading)).toBe(true);
    expect(yard.kindAt(START.x, START.z)).toBe('concrete');
  });
  it('1: the high kerb holds', () => {
    expect(drive({ x: -62, z: 2.5, heading: Math.PI }, [[-62, 8]], 6).reached).toBe(0);
  });
  it('2: the proper ramp works both ways, at cruise and nitro', () => {
    for (const n of [false, true]) {
      expect(drive({ x: -14.2, z: 9, heading: 0 }, [[-14.2, 2.3]], 6, n).reached).toBe(1);
      expect(drive({ x: -14.2, z: 2.2, heading: Math.PI }, [[-14.2, 9]], 6, n).reached).toBe(1);
    }
  });
  it('3: no ramp at the corner, but there is a way round', () => {
    const start = { x: -13, z: 2.5, heading: E };
    expect(drive(start, [[0, 2.5]], 8).reached).toBe(0);
    expect(drive(start, [[-8, 2.5], [-6, 6.5], [36, 6.5], [36, 2.5], [0, 2.5]]).reached).toBe(5);
  });
  it('4: the level door lets you in, the step does not', () => {
    expect(drive({ x: 11.2, z: 2.6, heading: 0 }, [[11.2, -0.6]], 5).reached).toBe(1);
    expect(drive({ x: 23.2, z: 2.6, heading: 0 }, [[23.2, -0.6]], 5).reached).toBe(0);
  });
  it('5: broken pavement blocks a straight line but can be threaded', () => {
    expect(drive({ x: 1, z: 12.75, heading: E }, [[15, 12.75]], 8).reached).toBe(0);
    expect(drive({ x: 1, z: 14.25, heading: E }, [[15, 14.25]], 8).reached).toBe(0);
    expect(drive({ x: 1, z: 12.75, heading: E }, [[5.7, 12.75], [6.4, 14.2], [9.9, 14.2], [10.4, 12.75], [15, 12.75]], 20).reached).toBe(5);
  });
  it('6: only the wide gap between the poles fits', () => {
    for (const [z, fits] of [[12.75, 0], [13.515, 1], [14.29, 0]] as const) {
      expect(drive({ x: 40, z, heading: E }, [[44, z]], 5).reached, `z ${z}`).toBe(fits);
    }
  });
  it('7: the slope goes up, over and down', () => {
    const d = drive({ x: 37, z: -11.5, heading: E }, [[57, -11.5], [57, -19.5], [36, -19.5]]);
    expect(d.reached).toBe(3);
    expect(yard.heightAt(57, -15)).toBeCloseTo(1.35, 6);
  });
  it('8: the straight is long enough for a full nitro', () => {
    const ride = new Ride(yard, { x: -86, z: 8, heading: E });
    run(ride, boost, 3.2);
    expect(ride.chair.x).toBeLessThan(60);
    expect(ride.chair.charge).toBeLessThan(0.05);
  });
  it('has eight stations', () => expect(STATIONS.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]));
});

describe('walls and rough play', () => {
  it('nitro never passes a wall, even a thin one', () => {
    for (const d of [0, 20, 45, 70, 88]) {
      const ride = new Ride(new PatchWorld([], [wall(0, -500, 0, 500, 3)]), { x: -6, z: 0, heading: E + (d * Math.PI) / 180 });
      run(ride, boost, 4, () => expect(ride.chair.x).toBeLessThan(0));
    }
  });
  it('ten minutes of random driving never crosses a kerb, leaves the yard or gets stuck', () => {
    let seed = 7;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
    for (let trip = 0; trip < 20; trip++) {
      const s = STATIONS[trip % 8]!;
      const ride = new Ride(yard, { x: s.x, z: s.z, heading: rnd() * 6 });
      const c = ride.chair;
      let input = go, h = c.ground;
      for (let i = 0; i < 30 * 60; i++) {
        if (i % 24 === 0) input = { throttle: rnd() < 0.8 ? 1 : -1, steer: Math.round(rnd() * 4 - 2) / 2, nitro: rnd() < 0.5 };
        ride.advance(1 / 60, input);
        expect(isClear(yard, CHAIR_SHAPE, c.x, c.z, c.heading, 2e-3)).toBe(true);
        expect(Math.abs(c.ground - h), `jump at ${c.x}, ${c.z}`).toBeLessThan(0.09); // two steps of up to 4 cm in one frame at most
        h = c.ground;
        expect(c.x > YARD.x0 && c.x < YARD.x1 && c.z > YARD.z0 && c.z < 15).toBe(true);
      }
      const before = c.distance;
      for (const k of [1, -1, 1, -1]) run(ride, { throttle: k, steer: 1, nitro: false }, 1);
      expect(c.distance - before, 'can always wriggle free').toBeGreaterThan(0.5);
    }
  });
  it('reset returns to a safe sidewalk spot, and twice returns to the start', () => {
    const ride = new Ride(yard, START);
    run(ride, go, 2.2);
    ride.chair.place({ x: 20, z: 8, heading: 0 });
    ride.reset();
    expect(yard.kindAt(ride.chair.x, ride.chair.z)).toBe('concrete');
    expect(ride.chair.x).toBeGreaterThan(START.x + 0.5);
    ride.reset();
    expect(ride.chair.x).toBe(START.x);
  });
});

describe('handling', () => {
  const open = new PatchWorld([], []);
  it('is the same at 30, 60 and 120 frames a second', () => {
    const plan: [DriveInput, number][] = [[go, 1.5], [{ throttle: 1, steer: 0.8, nitro: false }, 1], [{ throttle: 1, steer: -1, nitro: true }, 2], [{ throttle: 0, steer: 1, nitro: false }, 1.5], [{ throttle: -1, steer: 0.5, nitro: false }, 1]];
    const ends = [30, 60, 120].map((fps) => {
      const ride = new Ride(open, { x: 0, z: 0, heading: 0 });
      for (const [i, s] of plan) run(ride, i, s, undefined, fps);
      return ride.chair;
    });
    for (const c of ends.slice(1)) {
      expect(c.x).toBeCloseTo(ends[0]!.x, 6);
      expect(c.z).toBeCloseTo(ends[0]!.z, 6);
      expect(c.heading).toBeCloseTo(ends[0]!.heading, 6);
      expect(c.charge).toBeCloseTo(ends[0]!.charge, 6);
    }
  });
  it('is nearly the same at an awkward 144 frames a second', () => {
    const at = (fps: number) => run(new Ride(open, { x: 0, z: 0, heading: 0 }), { throttle: 1, steer: 0.4, nitro: false }, 3, undefined, fps);
    expect(Math.hypot(at(144).x - at(60).x, at(144).z - at(60).z)).toBeLessThan(0.12); // within one step
  });
  it('cruises at 15 mph, boosts to 45, reverses at 4', () => {
    const r = () => new Ride(open, { x: 0, z: 0, heading: 0 });
    expect(run(r(), go, 3).forward).toBeCloseTo(6.7, 1);
    const n = r(); let best = 0;
    run(n, boost, 3, () => { best = Math.max(best, n.chair.forward); });
    expect(best).toBeCloseTo(20.1, 1); // 45 mph
    expect(run(r(), { ...go, throttle: -1 }, 3).forward).toBeCloseTo(-1.79, 1);
  });
  it('glides down gently after nitro, the same whether it runs out or is let go, and still brakes hard', () => {
    const after = (input: DriveInput, until: number, seconds = 2) => { // seconds, and metres, from top speed
      const ride = new Ride(open, { x: 0, z: 0, heading: 0 }); run(ride, boost, seconds); expect(ride.chair.forward).toBeCloseTo(20.1, 1);
      const from = ride.chair.distance; let t = 0; run(ride, input, 12, () => { if (ride.chair.forward > until) t += 1 / 60; if (ride.chair.forward > until) best = ride.chair.distance - from; });
      return { t, metres: best };
    }; let best = 0;
    const letGo = after(go, 6.8), ranOut = after({ ...go, nitro: false }, 6.8, 2.9), free = after({ throttle: 0, steer: 0, nitro: false }, 6.8), brake = after({ ...go, throttle: -1 }, 0.1);
    expect(letGo.t).toBeGreaterThan(6.5); expect(letGo.t).toBeLessThan(8.5); expect(ranOut.t).toBeCloseTo(letGo.t, 1);
    expect(free.t).toBeGreaterThan(4.5); expect(brake.t).toBeLessThan(2); expect(brake.metres).toBeLessThan(20);
  });
  it('nitro lasts about 3 seconds and refills in about 8', () => {
    const ride = new Ride(open, { x: 0, z: 0, heading: 0 });
    let on = 0;
    run(ride, boost, 5, () => { if (ride.chair.nitro) on += 1 / 60; });
    expect(on).toBeGreaterThan(2.9); expect(on).toBeLessThan(3.1);
    run(ride, { throttle: 0, steer: 0, nitro: false }, 6); // stand still, so no smooth-riding bonus
    ride.chair.charge = 0;
    let t = 0;
    run(ride, { throttle: 0, steer: 0, nitro: false }, 12, () => { if (ride.chair.charge < 1) t += 1 / 60; });
    expect(t).toBeGreaterThan(7.8); expect(t).toBeLessThan(8.2);
  });
  it('spins on the spot, and slides in a fast turn', () => {
    const c = run(new Ride(open, { x: 0, z: 0, heading: 0 }), { throttle: 0, steer: 1, nitro: false }, 2);
    expect(Math.hypot(c.x, c.z)).toBeLessThan(0.01);
    expect(c.heading).toBeGreaterThan(Math.PI);
    const ride = new Ride(open, { x: 0, z: 0, heading: 0 });
    run(ride, go, 2);
    run(ride, { throttle: 1, steer: 1, nitro: false }, 1);
    expect(ride.chair.drifting).toBe(true);
  });
  it('remembers the path ridden', () => {
    const ride = new Ride(open, { x: 0, z: 0, heading: 0 });
    run(ride, go, 3);
    expect(ride.path.points.length / 2).toBeGreaterThan(20);
  });
});
