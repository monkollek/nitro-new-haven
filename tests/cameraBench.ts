// Rides with the real chair and camera, without a screen, to test how the camera moves.
import { vi } from 'vitest';
vi.stubGlobal('document', { createElement: () => ({ getContext: () => new Proxy({}, { get: (_t, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}), set: () => true }) }) });
import { ChairModel } from '../src/render/chairModel';
import { ChaseCamera, type CameraMode } from '../src/render/chaseCamera';
import type { DriveInput, Pose } from '../src/sim/chair';
import { Ride } from '../src/sim/ride';
import type { World } from '../src/sim/world';

export const DEG = 180 / Math.PI;
export class Bench {
  readonly ride: Ride; readonly model = new ChairModel(); readonly chase = new ChaseCamera();
  constructor(readonly world: World, start: Pose, mode: CameraMode, options: Partial<ChaseCamera['options']> = {}) {
    this.ride = new Ride(world, start); this.chase.mode = mode; Object.assign(this.chase.options, options);
    this.ride.onStep = (dt) => this.chase.step(this.ride.chair, world, dt);
    this.jump(start);
  }
  jump(p: Pose) { this.ride.moveTo(p); this.model.settle(this.ride.chair.ground); this.chase.snap(p.heading, this.ride.chair.ground); }
  frame(dt: number, input: DriveInput) {
    const { ride, model, chase } = this, c = ride.chair;
    ride.advance(dt, input);
    if (c.bump > 0.7) chase.bump(Math.min(1, c.bump / 7));
    c.bump = 0;
    model.update(c, ride.view, this.world, dt, true); model.group.updateMatrixWorld();
    chase.update(c, ride.view, model, this.world, dt, { shake: true, wide: true }, ride.mix); chase.camera.updateMatrixWorld();
  }
  /** Degrees, compass way round. */
  get yaw() { const e = this.chase.camera.matrixWorld.elements; return Math.atan2(-e[8]!, e[10]!) * DEG; }
  get roll() { const e = this.chase.camera.matrixWorld.elements; return Math.asin(e[1]!) * DEG; }
}
