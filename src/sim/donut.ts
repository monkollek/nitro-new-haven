// The donut: a scripted, assisted move. Hold a turn while standing still until it is ready, then hold nitro too.
// Pure numbers, in the same fixed steps as the chair, so it is the same at every frame rate.
//
// idle -> ready -> (wait, seated view only) -> round or spin -> end -> idle

import { TUNING as T } from '../config/tuning';
import type { Chair, DriveInput } from './chair';
import { isClear, type MoverShape } from './mover';
import type { World } from './world';

const D = T.donut, FULL = Math.PI * 2;
const smooth = (t: number) => { const k = t < 0 ? 0 : t > 1 ? 1 : t; return k * k * (3 - 2 * k); };

/** idle: nothing. ready: the prompt shows. wait: the seated view is fading out. round: the circle. spin: no room, so on the spot. end: slowing and lining up. */
export type DonutPhase = 'idle' | 'ready' | 'wait' | 'round' | 'spin' | 'end';

/** Share of a full tank that one loop takes. */
export const LOOP_CHARGE = (D.loopSeconds + D.blendIn / 2) / T.nitro.seconds;

export class Donut {
  phase: DonutPhase = 'idle';
  /** -1 left, 1 right. */
  dir = 1;
  /** Seconds in this phase, and seconds since both were first held. */
  since = 0; shown = 0;
  /** 0 to 1 while getting ready, for the whine and the smoke. */
  glow = 0;
  /** The middle of the circle. The camera watches this, not the chair. */
  cx = 0; cz = 0;

  /** Off for the automatic rides, so they measure the same as before. */
  on = true;
  // Chosen in Settings
  /** Seconds of holding before it is ready. */
  readyAfter: number = D.readyAfter[3];
  /** One key at a time: let go of the turn, then one press of nitro runs it until the tank is empty. */
  oneKey = false;
  /** Seated view: wait for the picture to fade before moving. */
  waits = false;

  private held = 0;
  private turnLift = 0; private nitroLift = 0;
  /** Nitro has been let go since it was last used, so a key that is still down cannot start a donut by itself. */
  private fresh = false;
  private latched = false;
  private from = 0; private looks = 0;
  private face = 0; private left = 0; private brake = 0; private ending = 0;
  private p = { x: 0, z: 0, heading: 0, turn: 0, vx: 0, vz: 0 };

  constructor(private chair: Chair, private world: World, private shape: MoverShape) {}

  /** From the moment it starts until normal driving is back. */
  get moving() { return this.phase !== 'idle' && this.phase !== 'ready'; }
  /** Going round, so nitro is burning. */
  get burning() { return this.phase === 'round' || this.phase === 'spin'; }

  /** Straight back to normal driving. */
  stop() {
    if (this.moving) this.chair.spendNitro();
    this.phase = 'idle'; this.held = this.turnLift = this.nitroLift = this.glow = this.since = 0;
    this.fresh = this.latched = false;
  }

  /** Returns true when it has moved the chair in this step. */
  step(input: DriveInput, dt: number): boolean {
    const press = input.press ?? input.nitro;
    const turning = Math.abs(input.steer) >= D.steerFrom, dir = Math.sign(input.steer);
    if (this.moving) return this.run(input, press, turning && dir === this.dir, dt);
    this.prepare(input, press, turning, dir, dt);
    return this.moving ? this.run(input, press, turning, dt) : false;
  }

  private prepare(input: DriveInput, press: boolean, turning: boolean, dir: number, dt: number) {
    const c = this.chair;
    if (!press) this.fresh = true; else if (this.phase !== 'ready') this.fresh = false;
    const still = Math.hypot(c.vx, c.vz) < D.stillBelow && !c.nitro && input.throttle < D.throttleBelow && input.throttle > -0.1;
    if (!still || !this.on) { this.clear(); return; }
    if (turning && dir !== this.dir) { this.clear(); this.dir = dir; }
    if (turning) { this.held += dt; this.turnLift = 0; }
    else if (this.held > 0) {
      this.turnLift += dt;
      if (this.turnLift >= (this.oneKey && this.phase === 'ready' ? D.oneKeyWindow : D.forgive)) this.clear();
    }
    const enough = c.charge >= LOOP_CHARGE;
    this.glow = enough ? Math.min(1, this.held / this.readyAfter) : 0;
    this.phase = enough && this.held >= this.readyAfter - 1e-9 ? 'ready' : 'idle';
    if (this.phase === 'ready' && press && this.fresh && (turning || this.oneKey)) this.start();
  }

  private clear() { this.phase = 'idle'; this.held = this.turnLift = this.glow = 0; }

  private start() {
    this.latched = this.oneKey; this.turnLift = this.nitroLift = this.since = this.shown = this.glow = 0;
    this.cx = this.chair.x; this.cz = this.chair.z;
    if (this.waits) this.phase = 'wait'; else this.go();
  }

  /** Round if the whole circle is clear. Otherwise on the spot, until it faces a way in which the circle fits. */
  private go() {
    this.face = this.chair.faces; this.cx = this.chair.x; this.cz = this.chair.z;
    if (!this.round()) { this.phase = 'spin'; this.since = 0; this.from = this.chair.turn; }
  }

  /** Try the whole circle from here, and take it if nothing is in the way. */
  private round(): boolean {
    const c = this.chair, p = this.p, dt = 1 / T.stepsPerSecond, was = this.from;
    this.from = c.turn; p.x = c.x; p.z = c.z; p.heading = c.heading;
    const steps = Math.ceil((D.blendIn + D.loopSeconds) / dt);
    for (let i = 1; i <= steps; i++) {
      this.circle(i * dt, dt);
      if (i % 4 === 0 && !isClear(this.world, this.shape, p.x, p.z, p.heading)) { this.from = was; return false; }
    }
    // Travelling along `way`, the middle is a quarter turn to the side it turns to
    const way = p.heading - this.dir * D.noseIn;
    this.cx = p.x + Math.cos(way) * this.dir * D.radius; this.cz = p.z + Math.sin(way) * this.dir * D.radius;
    this.phase = 'round'; this.since = 0; this.looks = 0;
    return true;
  }

  /** One step of the circle. The nose points further in than the way it travels, so the back hangs out. */
  private circle(t: number, dt: number) {
    const p = this.p, b = smooth(t / D.blendIn), rate = (this.dir * FULL) / D.loopSeconds;
    p.turn = this.from + (rate - this.from) * b;
    const way = p.heading + (p.turn * dt) / 2 - this.dir * D.noseIn * b, v = Math.abs(rate) * D.radius * b;
    p.vx = Math.sin(way) * v; p.vz = -Math.cos(way) * v;
    p.x += p.vx * dt; p.z += p.vz * dt; p.heading += p.turn * dt;
  }

  private run(input: DriveInput, press: boolean, turning: boolean, dt: number): boolean {
    const c = this.chair;
    if (input.throttle < -0.1) { this.stop(); return false; } // reverse: normal driving, at once
    if (this.phase === 'end') { this.finish(dt); return true; }
    this.since += dt; this.shown += dt;
    if (!this.latched) {
      this.turnLift = turning ? 0 : this.turnLift + dt;
      this.nitroLift = press ? 0 : this.nitroLift + dt;
      if (Math.max(this.turnLift, this.nitroLift) >= D.forgive - 1e-9) { this.finishFrom(); return true; }
    }
    if (this.phase === 'wait') {
      c.nitro = false; c.turn *= Math.exp(-dt * 20); c.vx = c.vz = 0;
      const h = c.heading; c.heading += c.turn * dt; c.collide(c.x, c.z, h);
      if (this.since > D.fade + dt) this.go();
      return true;
    }
    // Spinning: look again every few steps for one turn, in case the circle fits the way it faces now
    if (this.phase === 'spin' && this.since < D.spinSeconds + D.blendIn && ++this.looks % 3 === 0 && this.round()) this.since = dt;
    c.nitro = true;
    c.charge -= dt / T.nitro.seconds;
    if (c.charge <= 0) { c.charge = 0; this.finishFrom(); return true; }
    const p = this.p, ox = c.x, oz = c.z, oh = c.heading;
    p.x = ox; p.z = oz; p.heading = oh;
    if (this.phase === 'round') this.circle(this.since, dt);
    else {
      p.turn = this.from + ((this.dir * FULL) / D.spinSeconds - this.from) * smooth(this.since / D.blendIn);
      p.vx = p.vz = 0; p.heading += p.turn * dt;
    }
    c.x = p.x; c.z = p.z; c.heading = p.heading; c.vx = p.vx; c.vz = p.vz; c.turn = p.turn;
    c.collide(ox, oz, oh);
    // Moved aside while circling, or stopped from turning: it has hit something. On the spot, being eased off a wall is fine
    const aside = this.phase === 'round' ? Math.hypot(c.x - p.x, c.z - p.z) : 0;
    if (aside > 0.005 || Math.abs(c.heading - p.heading) > 1e-6) { c.bump = Math.max(c.bump, D.bump); c.turn = p.turn * 0.5; this.finishFrom(); }
    return true;
  }

  /** Slow down, and carry on turning the same way until the chair faces where the camera looks. */
  private finishFrom() {
    const c = this.chair, was = this.phase;
    c.nitro = false; c.spendNitro(); this.fresh = false;
    if (was === 'wait') { this.stop(); c.turn = 0; return; }
    this.phase = 'end'; this.ending = 0;
    let left = ((this.dir * (this.face - c.heading)) % FULL + FULL) % FULL;
    const w = Math.abs(c.turn);
    if (left < (w * w) / (2 * D.finishBrakeMost)) left += FULL; // too close to stop gently: once more round
    this.left = left; this.brake = Math.max(D.finishBrake, (w * w) / (2 * left));
  }

  private finish(dt: number) {
    const c = this.chair, ox = c.x, oz = c.z, oh = c.heading;
    this.ending += dt;
    c.charge = Math.min(1, c.charge + dt / T.nitro.rechargeSeconds);
    const w = Math.min(Math.abs(c.turn) + this.brake * dt, Math.max(D.finishTurn, Math.abs(c.turn)), Math.sqrt(2 * this.brake * this.left));
    const by = Math.min(this.left, w * dt), v = Math.hypot(c.vx, c.vz), k = v > 0 ? Math.max(0, v - D.slow * dt) / v : 0, s = Math.sin(this.dir * by), q = Math.cos(this.dir * by), vx = c.vx;
    // The way it travels turns with the chair, so it stays inside the circle it was on
    c.vx = (vx * q - c.vz * s) * k; c.vz = (vx * s + c.vz * q) * k;
    c.turn = this.dir * w; c.heading += this.dir * by;
    c.x += c.vx * dt; c.z += c.vz * dt;
    c.collide(ox, oz, oh);
    this.left -= this.dir * (c.heading - oh);
    if ((this.left < 0.002 && Math.hypot(c.vx, c.vz) < 0.05) || this.ending > D.finishMost) { c.turn = 0; this.stop(); }
  }
}
