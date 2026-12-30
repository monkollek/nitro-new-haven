// How the chair drives. Pure numbers: no three.js, no screen, no map.
//
// Heading 0 faces north (-z) and grows clockwise, like a compass.

import { TUNING as T } from '../config/tuning';
import { Donut } from './donut';
import { deepestContact, isClear, type Contact, type MoverShape } from './mover';
import type { SurfaceKind, World } from './world';

export interface DriveInput {
  /** -1 full reverse to 1 full forward. */
  throttle: number;
  /** -1 left to 1 right. */
  steer: number;
  nitro: boolean;
  /** Nitro is pressed at this moment, even if normal driving starts and stops it with a tap. The same as `nitro` if left out. */
  press?: boolean;
}

export interface Pose { x: number; z: number; heading: number }

export const CHAIR_SHAPE: MoverShape = {
  radius: T.chair.width / 2,
  halfAxis: (T.chair.length - T.chair.width) / 2,
  maxClimb: T.chair.maxClimb,
};

/** Top speed share and roughness of each surface. */
export const SURFACES: Record<SurfaceKind, { speed: number; rough: number; safe: boolean }> = {
  asphalt: { speed: 1, rough: 0.06, safe: false },
  concrete: { speed: 1, rough: 0.03, safe: true },
  brick: { speed: 0.97, rough: 0.16, safe: true },
  ramp: { speed: 1, rough: 0.02, safe: false },
  grass: { speed: 0.72, rough: 0.45, safe: false },
  broken: { speed: 0.68, rough: 0.9, safe: false },
};

const S = T.camera.seated;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const toward = (v: number, goal: number, step: number) => (v < goal ? Math.min(v + step, goal) : Math.max(v - step, goal));

export function turnRateAt(speed: number): number {
  const c = T.steer.turnRate;
  for (let i = 1; i < c.length; i++) {
    const a = c[i - 1]!, b = c[i]!;
    if (speed <= b[0]) return lerp(a[1], b[1], (speed - a[0]) / (b[0] - a[0]));
  }
  return c[c.length - 1]![1];
}

export class Chair {
  x = 0; z = 0; heading = 0;
  vx = 0; vz = 0; turn = 0;
  charge = 1;
  nitro = false;
  drifting = false;
  /** Forward and sideways speed after the last step. */
  forward = 0; sideways = 0;
  ground = 0;
  surface: SurfaceKind = 'asphalt';
  /** Hardest hit since someone last read it, in m/s. */
  bump = 0;
  bumpKind: Contact['kind'] = 'wall';
  touching = false;
  distance = 0;
  /** Fastest turn in the seated view, in radians a second. 0 for the usual handling. A change comes in smoothly. */
  gentle = 0;
  readonly donut: Donut;
  /** Where the camera looks, told by the camera. A donut ends facing this way. */
  faces = 0;

  /** 0 is the usual handling, 1 is fully gentle. In between only just after a change of view. */
  private calm = 0;
  private calmLimit = 0;
  /** How fast the gentle turn is changing. */
  private turnV = 0;
  private nitroSpent = false;
  private sinceBump = 10;
  private safe: Pose[] = [];
  private safeTimer = 0;
  private start: Pose;
  private sinceReset = 10;
  private contact: Contact = { nx: 0, nz: 0, along: 0, depth: 0, kind: 'wall' };

  constructor(private world: World, start: Pose) {
    this.start = { ...start };
    this.donut = new Donut(this, world, CHAIR_SHAPE);
    this.place(start);
  }

  place(p: Pose) {
    this.x = p.x; this.z = p.z; this.heading = p.heading;
    this.calm = this.gentle ? 1 : 0; this.turnV = 0;
    this.vx = this.vz = this.turn = this.forward = this.sideways = 0;
    this.nitro = this.drifting = false;
    this.donut.stop(); this.faces = p.heading;
    this.ground = this.world.heightAt(p.x, p.z);
    this.surface = this.world.kindAt(p.x, p.z);
  }

  /** Begin somewhere else. Reset then goes back there, not to a spot from the ride before. */
  begin(p: Pose) { this.start = p; this.safe.length = 0; this.safe.push({ ...p }); this.place(p); }

  /** Back to the last safe sidewalk spot. Pressed again within 3 seconds, back to the start. */
  reset() {
    const p = this.sinceReset < 3 ? undefined : this.safe[0];
    this.place(p ?? this.start);
    this.safe.length = 0;
    this.safe.push({ ...(p ?? this.start) });
    this.sinceReset = 0;
    this.sinceBump = 0;
  }

  step(input: DriveInput, dt: number) {
    this.sinceBump += dt; this.sinceReset += dt;
    const ox = this.x, oz = this.z, oh = this.heading;
    if (this.donut.step(input, dt)) { this.calm = this.gentle ? 1 : 0; this.turnV = 0; this.settled(ox, oz, dt); return; }
    const w = this.world;
    let sin = Math.sin(this.heading), cos = Math.cos(this.heading);
    // Forward is (sin, -cos), right is (cos, sin).
    let u = this.vx * sin - this.vz * cos;
    let v = this.vx * cos + this.vz * sin;
    const surface = SURFACES[this.surface];

    // Nitro. Once a donut is ready, the key is for that
    if (!input.nitro) this.nitroSpent = false;
    const wanted = input.nitro && this.donut.phase !== 'ready';
    const braking = input.throttle < -0.1;
    if (this.nitro) {
      this.charge -= dt / T.nitro.seconds;
      if (this.charge <= 0) { this.charge = 0; this.nitroSpent = true; }
      this.nitro = wanted && !braking && this.charge > 0;
    } else {
      const smoothRide = this.sinceBump > T.nitro.smoothAfter && u > T.nitro.smoothMinSpeed;
      const bonus = this.drifting ? T.nitro.driftBonus : smoothRide ? T.nitro.smoothBonus : 1;
      this.charge = Math.min(1, this.charge + (dt / T.nitro.rechargeSeconds) * bonus);
      this.nitro = wanted && !braking && !this.nitroSpent && this.charge >= T.nitro.minStart;
    }

    // Speed along the way the chair points
    const throttle = this.nitro ? 1 : clamp(input.throttle, -1, 1);
    const top = this.nitro ? T.speed.nitro : T.speed.cruise;
    const slope = w.heightAt(this.x + sin * 0.4, this.z - cos * 0.4) - w.heightAt(this.x - sin * 0.4, this.z + cos * 0.4);
    const hill = clamp(1 - clamp(slope / 0.8, -0.2, 0.2) * T.slope.effect, 0.7, this.nitro ? 1 : 1.2);
    let goal = (throttle >= 0 ? throttle * top * hill : throttle * T.speed.reverse) * surface.speed;
    if (goal > 0) goal = Math.sqrt(Math.max(goal * goal - v * v, goal * goal * 0.5)); // sliding is not a way to go faster
    const fast = u > T.speed.cruise * 1.02 && surface.speed > 0.9; // not on grass. Faster than the motor alone: left over from nitro
    let rate: number;
    if (Math.abs(throttle) < 0.05) rate = fast ? T.accel.glideFree : T.accel.coast;
    else if (throttle < 0) rate = u > 0 ? T.accel.brake : T.accel.reverse;
    else if (u < 0) rate = T.accel.brake;
    else if (u > goal) rate = fast ? T.accel.glide : T.accel.settle;
    else rate = this.nitro ? T.accel.nitro : T.accel.forward;
    u = toward(u, goal, rate * dt);

    // Turning
    const speed = Math.hypot(u, v);
    const steer = clamp(input.steer, -1, 1) * (u < -0.25 ? -1 : 1);
    if (this.gentle) this.calmLimit = this.gentle;
    this.calm = toward(this.calm, this.gentle ? 1 : 0, dt / S.change);
    if (this.calm > 0) this.turnGently(steer, turnRateAt(speed), dt);
    else {
      this.turnV = 0;
      const response = lerp(T.steer.responseSlow, T.steer.responseFast, smooth(2, 9, speed));
      this.turn += (steer * turnRateAt(speed) - this.turn) * (1 - Math.exp(-dt / response));
    }

    // Sideways slide
    const grip = lerp(T.drift.gripSlow, T.drift.gripFast, smooth(T.drift.from, T.drift.to, speed));
    const v1 = v * Math.exp(-grip * dt);
    if (u > 0.5) u = Math.min(Math.max(u, goal), u + (Math.abs(v) - Math.abs(v1)) * T.drift.carry);
    v = v1;

    // Move
    this.vx = sin * u + cos * v;
    this.vz = -cos * u + sin * v;
    this.heading += this.turn * dt;
    this.x += this.vx * dt;
    this.z += this.vz * dt;
    this.collide(ox, oz, oh);
    this.settled(ox, oz, dt);
  }

  /** Nitro that is still held after a donut does nothing until it is let go. */
  spendNitro() { this.nitro = false; this.nitroSpent = true; }

  /** Leftovers for the picture, the sound and the next step. */
  private settled(ox: number, oz: number, dt: number) {
    const w = this.world, sin = Math.sin(this.heading), cos = Math.cos(this.heading);
    this.forward = this.vx * sin - this.vz * cos;
    this.sideways = this.vx * cos + this.vz * sin;
    this.drifting = this.forward > T.drift.minSpeed && Math.abs(Math.atan2(this.sideways, this.forward)) > T.drift.minAngle;
    this.distance += Math.hypot(this.x - ox, this.z - oz);
    this.ground = w.heightAt(this.x, this.z);
    this.surface = w.kindAt(this.x, this.z);
    this.rememberSafe(dt);
  }

  /** Builds up and dies away smoothly, never passes the limit, and never swings back. */
  private turnGently(steer: number, usual: number, dt: number) {
    const k = smooth(0, 1, this.calm); // near 0 it answers as quickly as the usual handling, so handing over does not show
    const most = lerp(usual, Math.min(usual, this.calmLimit), k), was = Math.abs(this.turn), p = lerp(S.turnPaceUsual, S.turnPace, k);
    this.turnV += (p * p * (steer * most - this.turn) - 2 * p * this.turnV) * dt;
    this.turn += this.turnV * dt;
    const cap = Math.max(most, was); // already faster when the view changed: slow down from there
    if (Math.abs(this.turn) > cap) { this.turn = Math.sign(this.turn) * cap; this.turnV = 0; }
  }

  /**
   * Push out of anything solid. The old position was clear, and one step is much shorter than half
   * the chair's width, so nothing can be jumped over. If the chair cannot be pushed clear, the move
   * is undone. That is what makes kerbs hold at every speed.
   */
  collide(ox: number, oz: number, oh: number) {
    const w = this.world, c = this.contact, s = CHAIR_SHAPE;
    this.touching = false;
    for (let i = 0; i < 8; i++) {
      const fx = Math.sin(this.heading), fz = -Math.cos(this.heading);
      if (!deepestContact(w, s, this.x, this.z, fx, fz, c)) return;
      this.touching = true;
      if (c.nx === 0 && c.nz === 0) break;
      this.x += c.nx * (c.depth + 1e-5);
      this.z += c.nz * (c.depth + 1e-5);
      const into = this.vx * c.nx + this.vz * c.nz;
      if (into < 0) {
        const hit = -into;
        const bounce = hit > 1 ? (c.kind === 'kerb' ? T.bump.kerbBounce : T.bump.wallBounce) : 0;
        this.vx += c.nx * hit * (1 + bounce);
        this.vz += c.nz * hit * (1 + bounce);
        const scrape = 1 - T.bump.scrape * Math.min(1, hit / 4);
        const tx = -c.nz, tz = c.nx, along = this.vx * tx + this.vz * tz;
        this.vx += tx * along * (scrape - 1);
        this.vz += tz * along * (scrape - 1);
        // A glancing hit swings the chair to run alongside.
        const lever = (fx * c.nz - fz * c.nx) * c.along;
        const swing = lever * Math.min(hit, 5) * T.bump.align;
        if (this.calm > 0) this.turnV += swing * S.wallTurn * S.turnPace * S.turnPace; else this.turn += swing;
        if (hit > this.bump) { this.bump = hit; this.bumpKind = c.kind; }
        if (hit > 0.8) this.sinceBump = 0;
      }
    }
    if (isClear(w, s, this.x, this.z, this.heading)) return;
    // Squeezed: try the same move without the turn, then give up the move.
    if (isClear(w, s, this.x, this.z, oh)) { this.heading = oh; this.turn = this.turnV = 0; return; }
    this.x = ox; this.z = oz;
    if (isClear(w, s, ox, oz, this.heading)) { this.vx = this.vz = 0; return; }
    this.heading = oh;
    this.vx = this.vz = this.turn = this.turnV = 0;
  }

  private rememberSafe(dt: number) {
    this.safeTimer += dt;
    if (this.safeTimer < 0.5) return;
    this.safeTimer = 0;
    if (this.donut.moving || !SURFACES[this.surface].safe || this.touching || this.sinceBump < 0.6) return;
    this.safe.push({ x: this.x, z: this.z, heading: this.heading });
    if (this.safe.length > 3) this.safe.shift(); // go back about a second, not to the brink of trouble
  }
}
