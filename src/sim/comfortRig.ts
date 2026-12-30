// How the comfort camera and the fixed camera move. Pure numbers, like the chair: no three.js and no screen.
// It moves in the same fixed steps as the chair, so it behaves the same at every frame rate.

import { TUNING as T } from '../config/tuning';
import type { Chair } from './chair';
import type { World } from './world';

const C = T.camera, K = T.camera.comfort;
const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** How far along a -> b you can go before a wall that is higher than the line of sight. 1 is all the way. */
export function clearShare(world: World, ax: number, ay: number, az: number, bx: number, by: number, bz: number): number {
  let best = 1;
  const dx = bx - ax, dz = bz - az;
  for (let i = 0; i < world.barriers.length; i++) {
    const w = world.barriers[i]!;
    if (w.kind === 'pole') continue;
    const ex = w.bx - w.ax, ez = w.bz - w.az, d = dx * ez - dz * ex;
    if (Math.abs(d) < 1e-9) continue;
    const t = ((w.ax - ax) * ez - (w.az - az) * ex) / d, s = ((w.ax - ax) * dz - (w.az - az) * dx) / d;
    if (t > 0 && t < best && s >= -0.001 && s <= 1.001 && w.top > ay + (by - ay) * t - 0.15) best = t;
  }
  return best;
}

/** What the player can choose with the sliders. */
export interface RigOptions { /** Never turn by itself. */ fixed: boolean; /** Fastest turn, degrees a second. */ turn: number; distance: number; height: number }

/** A value that glides to its goal without passing it. */
class Glide {
  v = 0; was = 0; private speed = 0;
  set(v: number) { this.v = this.was = v; this.speed = 0; }
  step(goal: number, pace: number, dt: number) {
    this.was = this.v;
    this.speed += (pace * pace * (goal - this.v) - 2 * pace * this.speed) * dt;
    this.v += this.speed * dt;
  }
  at(mix: number) { return this.was + (this.v - this.was) * mix; }
}

/** What the cameras watch: the chair, or the middle of the circle during a donut. It moves over and back gently, so the view does not sway. */
export class Focus {
  /** From the chair, in metres. Exactly 0 in normal driving. */
  ox = 0; oz = 0;
  private wx = 0; private wz = 0; // the same before this step, for drawing in between
  private x = 0; private z = 0; private vx = 0; private vz = 0;

  /** On the chair, at once. */
  clear() { this.ox = this.oz = this.wx = this.wz = this.vx = this.vz = 0; this.on = false; }

  step(c: Chair, dt: number) {
    const d = c.donut, p = T.donut.cameraPace;
    this.wx = this.ox; this.wz = this.oz;
    if (d.moving) {
      if (!this.on) { this.on = true; this.x = c.x + this.ox; this.z = c.z + this.oz; this.vx = this.vz = 0; }
      const back = d.phase === 'round' ? T.donut.cameraBack : 0;
      this.vx += (p * p * ((d.burning ? d.cx : c.x) - Math.sin(c.faces) * back - this.x) - 2 * p * this.vx) * dt; this.x += this.vx * dt;
      this.vz += (p * p * ((d.burning ? d.cz : c.z) + Math.cos(c.faces) * back - this.z) - 2 * p * this.vz) * dt; this.z += this.vz * dt;
      this.ox = this.x - c.x; this.oz = this.z - c.z;
      return;
    }
    if (this.on) { this.on = false; this.vx -= c.vx; this.vz -= c.vz; } // from here on, how fast it closes in on the chair
    if (!this.ox && !this.oz) return;
    this.vx += (-p * p * this.ox - 2 * p * this.vx) * dt; this.ox += this.vx * dt;
    this.vz += (-p * p * this.oz - 2 * p * this.vz) * dt; this.oz += this.vz * dt;
    if (Math.hypot(this.ox, this.oz) < 0.002 && Math.hypot(this.vx, this.vz) < 0.01) this.ox = this.oz = this.vx = this.vz = 0;
  }
  private on = false;
  atX(mix: number) { return this.wx + (this.ox - this.wx) * mix; }
  atZ(mix: number) { return this.wz + (this.oz - this.wz) * mix; }
}

export class ComfortRig {
  readonly focus = new Focus();
  /** Direction the camera looks, and how fast it is turning, in radians. */
  yaw = 0; turning = 0;
  /** Ground height the camera rides on, and how much higher it goes over a bank. Bumps are smoothed out. */
  readonly ground = new Glide(); readonly lift = new Glide();
  /** The same for the seated view. */
  readonly seat = new Glide();
  /** Share of the full distance from the chair. Less than 1 when a wall is in the way. */
  share = 1;
  private yawWas = 0; private shareWas = 1; private shareSpeed = 0;
  private following = false; private off = 0; private room = 1; private count = 0;

  /** Straight behind the chair, at once. */
  snap(heading: number, ground: number) {
    this.yaw = this.yawWas = heading; this.turning = 0; this.following = false;
    this.ground.set(ground); this.seat.set(ground); this.lift.set(0);
    this.share = this.shareWas = this.room = 1; this.shareSpeed = 0; this.count = 0;
  }

  /** `focus` has already moved on by this step. */
  step(c: Chair, world: World, dt: number, o: RigOptions) {
    this.yawWas = this.yaw;
    const busy = c.donut.moving, x = c.x + this.focus.ox, z = c.z + this.focus.oz, vx = busy ? 0 : c.vx, vz = busy ? 0 : c.vz, ground = busy ? world.heightAt(x, z) : c.ground;
    if (o.fixed) this.turning = 0; else this.swing(c, dt, (o.turn * Math.PI) / 180);
    this.ground.step(ground, K.bumpPace, dt); this.seat.step(c.ground, C.seated.bumpPace, dt);

    // Walls. Looking a little ahead gives time to come in gently
    if (this.count++ % K.wallEvery === 0) {
      this.now = this.space(x, z, this.yaw, world, o); this.room = this.now;
      for (const t of K.wallAhead) this.room = Math.min(this.room, this.space(x + vx * t, z + vz * t, this.yaw + this.turning * t, world, o));
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw), far = o.distance * this.share;
      this.bank = Math.max(0, world.heightAt(x - sin * far, z + cos * far) - ground - K.bankFree);
      if (this.count === 1) { this.share = this.shareWas = this.room; this.lift.set(this.bank); }
    }
    this.lift.step(this.bank, K.bumpPace, dt);
    this.shareWas = this.share;
    const goal = clamp((this.room - this.share) * K.wallPace, -K.wallIn / o.distance, K.wallOut / o.distance), most = (K.wallEase / o.distance) * dt;
    this.shareSpeed += clamp(goal - this.shareSpeed, -most, most);
    this.share = clamp(this.share + this.shareSpeed * dt, 0, 1);
    // Too late to be gentle: a jump is better than a screen full of wall
    if (this.share > this.now) { this.share = this.now; this.shareSpeed = Math.min(0, this.shareSpeed); }
  }
  private bank = 0; private now = 1;

  /** Turn towards where the chair is going: not at all for small turns or on the spot, and never faster than `top`. */
  private swing(c: Chair, dt: number, top: number) {
    const speed = Math.hypot(c.vx, c.vz);
    // Standing still or pivoting: hold the view. The limit comes back as the chair drives off
    const limit = c.donut.moving ? 0 : top * smooth(K.holdBelow, K.followAbove, speed); // nor during a donut
    let goal = 0;
    if (limit > 0) {
      // Where it travels, not where it points, so a drift does not swing the view. In reverse, keep looking over the chair's back
      const way = Math.atan2(c.vx, -c.vz) + (c.forward < 0 ? Math.PI : 0);
      let off = near(way - this.yaw);
      if (this.following) {
        // Carry on the same way round while the chair circles. Once it stops, take the shorter way if that is much shorter
        const on = this.off + near(off - this.off), circling = c.turn * this.turning > 0 && Math.abs(c.turn) > K.circling;
        if (circling || Math.abs(on) < 2 * Math.PI - K.sameWay) off = on;
      }
      this.off = off;
      if (!this.following && Math.abs(off) > K.slack) this.following = true;
      // Arrived, or the chair came back to meet the view: stop here, so it never swings back and forth
      else if (this.following && (Math.abs(off) < K.close || off * this.turning < 0)) this.following = false;
      if (this.following) goal = clamp(off * K.pace, -limit, limit);
    } else this.following = false;
    const most = top * K.ease * dt;
    this.turning += clamp(goal - this.turning, -most, most);
    this.yaw += this.turning * dt;
  }

  /** Share of the full distance that is clear of walls. */
  private space(x: number, z: number, yaw: number, world: World, o: RigOptions) {
    const sin = Math.sin(yaw), cos = Math.cos(yaw), y = this.ground.v, by = y + o.height, bx = x - sin * o.distance, bz = z + cos * o.distance;
    let clear = 1;
    for (let i = -1; i <= 1; i++) clear = Math.min(clear, clearShare(world, x, y + C.lookHeight, z, bx + cos * i * C.wallGap, by, bz + sin * i * C.wallGap));
    return clear < 1 ? Math.max(0, clear - C.wallGap / o.distance) : 1;
  }

  /** Between the last two steps, for drawing. */
  yawAt(mix: number) { return this.yawWas + (this.yaw - this.yawWas) * mix; }
  shareAt(mix: number) { return this.shareWas + (this.share - this.shareWas) * mix; }
}
