// Tyre marks appear only at top speed on nitro.
import * as THREE from 'three';
import { expect, it } from 'vitest';
import { TUNING as T } from '../src/config/tuning';
import { SkidMarks } from '../src/render/skidMarks';
import type { DriveInput } from '../src/sim/chair';
import { Ride } from '../src/sim/ride';
import { PatchWorld } from '../src/sim/world';

/** Ride on open road, and tell for each new mark how fast the chair was going. */
function ride(seconds: number, input: (t: number) => DriveInput) {
  const r = new Ride(new PatchWorld([], []), { x: 0, z: 0, heading: 0 }), skids = new SkidMarks(), m = new THREE.Matrix4();
  const speeds: number[] = []; let slid = 0, version = skids.mesh.instanceMatrix.version;
  for (let i = 0; i < seconds * 60; i++) {
    r.advance(1 / 60, input(i / 60)); skids.update(r.chair);
    if (r.chair.drifting) slid++;
    if (skids.mesh.instanceMatrix.version !== version) { version = skids.mesh.instanceMatrix.version; speeds.push(Math.hypot(r.chair.vx, r.chair.vz)); expect(r.chair.nitro).toBe(true); }
  }
  let drawn = 0;
  for (let i = 0; i < skids.mesh.count; i++) { skids.mesh.getMatrixAt(i, m); if (m.elements[0] || m.elements[2]) drawn++; }
  return { speeds, slid, drawn };
}

it('leaves no marks at normal speed, not even when sliding round a turn', () => {
  const r = ride(12, (t) => ({ throttle: 1, steer: t % 4 < 2 ? 1 : -1, nitro: false }));
  expect(r.slid).toBeGreaterThan(30); // it did slide
  expect(r.drawn).toBe(0);
});
it('leaves marks once nitro reaches its top speed, and stops when it runs out', () => {
  const r = ride(8, (t) => ({ throttle: 1, steer: 0, nitro: t > 2 }));
  expect(r.drawn).toBeGreaterThan(50);
  expect(Math.min(...r.speeds)).toBeGreaterThanOrEqual(T.speed.nitro * T.nitro.marksFrom);
});
it('leaves no marks when nitro is let go before top speed', () => {
  expect(ride(6, (t) => ({ throttle: 1, steer: 0, nitro: t > 2 && t < 2.3 })).drawn).toBe(0);
});
