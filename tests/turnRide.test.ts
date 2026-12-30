import { describe, expect, it } from 'vitest';
import { TurnRide, turnParts } from '../src/auto/turnRide';
import { Ride } from '../src/sim/ride';
import { at, EAST, manifest, world } from './onStreet';

/** Rides the turning test once. Returns where each part ended. */
function go(fps: number) {
  const ride = new Ride(world, manifest.starts[0]!), ends: { x: number; z: number }[] = [];
  let bumps = 0;
  const t = new TurnRide(turnParts(at, EAST), (p) => { ends.push({ x: ride.chair.x, z: ride.chair.z }); ride.moveTo(p); }, 1);
  for (let i = 0; !t.done && i < 200 * fps; i++) { ride.advance(1 / fps, t.steer(ride.chair, 1 / fps)); if (ride.chair.bump > 0.5) bumps++; ride.chair.bump = 0; }
  return { ends: ends.slice(1), bumps, done: t.done };
}

describe('the turning test', () => {
  it('touches nothing, and goes the same way at any frame rate', () => {
    const a = go(60);
    expect(a.done).toBe(true); expect(a.bumps).toBe(0);
    for (const fps of [30, 60, 120]) go(fps).ends.forEach((e, i) => expect(Math.hypot(e.x - a.ends[i]!.x, e.z - a.ends[i]!.z), `part ${i} at ${fps} fps`).toBeLessThan(1.5));
  });
});
