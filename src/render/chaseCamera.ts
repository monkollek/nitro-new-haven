// The cameras behind the chair (comfort, fixed direction and old), and the seated view.

import * as THREE from 'three';
import { TUNING as T } from '../config/tuning';
import type { Chair } from '../sim/chair';
import { clearShare, ComfortRig, type RigOptions } from '../sim/comfortRig';
import type { World } from '../sim/world';
import { ChairModel } from './chairModel';

const K = T.camera;
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const turnTo = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

export type CameraMode = 'comfort' | 'fixed' | 'old';

export class ChaseCamera {
  readonly camera = new THREE.PerspectiveCamera(K.fieldOfView, 1, 0.08, 450);
  seated = false;
  mode: CameraMode = 'comfort';
  /** Chosen with the sliders. The old camera does not use them. */
  readonly options: RigOptions & { view: number } = { fixed: false, turn: 60, distance: K.distance, height: K.height, view: K.fieldOfView };
  readonly rig = new ComfortRig();
  private yaw = 0;
  private reach = 1;
  private wide = 0;
  private jolt = 0;
  private time = 0;
  private look = new THREE.Vector3();
  private eye = new THREE.Vector3();

  /** Seated, but watching a donut from behind the chair. The change is made behind a short fade. */
  outside = false;
  /** How dark the fade is, 0 to 1. */
  fade = 0;
  /** In the seat right now. */
  get inside() { return this.seated && !this.outside; }

  /** Straight behind the chair, at once. */
  snap(heading: number, ground: number) { this.outside = false; this.fade = 0; this.behind(heading, ground); }
  private behind(heading: number, ground: number) { this.rig.focus.clear(); this.rig.snap(heading, ground); this.yaw = heading; this.reach = 1; this.jolt = 0; }
  bump(strength: number) { this.jolt = Math.min(1, this.jolt + strength); }

  /** Change camera. Between comfort and fixed the view stays put. To or from the old one it starts behind the chair. */
  use(mode: CameraMode, heading: number, ground: number) {
    if (mode === this.mode) return;
    const cut = mode === 'old' || this.mode === 'old';
    this.mode = mode;
    if (cut) this.snap(heading, ground);
  }

  /** One fixed step of the ride. */
  step(chair: Chair, world: World, dt: number) {
    if (!this.seated) this.outside = false;
    const away = this.seated && chair.donut.moving;
    if (away !== this.outside) {
      this.fade += dt / T.donut.fade;
      if (this.fade >= 1) { this.fade = 1; this.outside = away; this.behind(chair.heading, chair.ground); } // it is dark now
    } else if (this.fade > 0) this.fade = Math.max(0, this.fade - dt / T.donut.fade);
    this.rig.focus.step(chair, dt);
    if (this.mode !== 'old') {
      this.options.fixed = this.mode === 'fixed';
      this.rig.step(chair, world, dt, this.options);
    }
    chair.faces = this.inside ? chair.heading : this.mode === 'old' ? this.yaw : this.rig.yaw;
  }

  /** Seated with the comfort camera: the chair is drawn still, at the height of your eyes. */
  get cockpit() { return this.inside && this.mode !== 'old'; }

  /** The way the picture faces. Heading 0 is north. */
  get facing() { return -this.camera.rotation.y; }

  update(chair: Chair, view: { x: number; z: number; heading: number }, model: ChairModel, world: World, dt: number, opts: { shake: boolean; wide: boolean }, mix = 1) {
    if (this.mode !== 'old') { this.level(view, mix); return; }
    this.time += dt;
    const cam = this.camera;
    this.wide += ((chair.nitro && opts.wide ? 1 : 0) - this.wide) * ease(chair.nitro ? 5 : 2.5, dt);
    this.jolt *= Math.exp(-dt * 7);
    const t = this.time;
    const shake = opts.shake ? K.shake * (this.jolt + (chair.nitro ? 0.18 : 0)) : 0;
    const sx = shake * Math.sin(t * 67), sy = shake * Math.sin(t * 83 + 2);

    let fov: number;
    if (this.inside) {
      cam.position.copy(ChairModel.eye).applyMatrix4(model.group.matrixWorld);
      cam.rotation.order = 'YXZ';
      cam.rotation.set(model.pitch * 0.8 + (opts.shake ? model.lean * 0.35 : 0) - K.seatedLookDown + sy * 0.3, -view.heading + sx * 0.3, model.roll * 0.6);
      cam.position.y += sy * 0.4;
      fov = K.seatedFieldOfView + this.wide * (K.nitroFieldOfView - K.fieldOfView) * 0.7;
      this.yaw = view.heading;
    } else {
      // Aim part-way between where the chair points and where it is going, so a drift reads clearly
      const speed = Math.hypot(chair.vx, chair.vz);
      let want = view.heading;
      const px = view.x + this.rig.focus.atX(mix), pz = view.z + this.rig.focus.atZ(mix); // the chair, except during a donut
      if (chair.donut.moving) want = this.yaw;
      else if (chair.forward > 2) want += turnTo(view.heading, Math.atan2(chair.vx, -chair.vz)) * Math.min(0.5, speed / 14);
      this.yaw += turnTo(this.yaw, want) * ease(K.follow, dt);
      const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
      const far = K.distance + this.wide * K.nitroPullBack;
      const y = model.y, fx = px, fy = y + K.lookHeight, fz = pz;
      let bx = px - sin * far, bz = pz + cos * far;
      const by = Math.max(y, world.heightAt(bx, bz)) + K.height;
      // Three lines of sight, so the camera's corners stay out of walls too
      let clear = 1;
      for (const s of [0, -K.wallGap, K.wallGap]) clear = Math.min(clear, clearShare(world, fx, fy, fz, bx + cos * s, by, bz + sin * s));
      const target = clear < 1 ? Math.max(0.12, clear - K.wallGap / far) : 1;
      this.reach = target < this.reach ? target : this.reach + (target - this.reach) * ease(2.5, dt);
      const r = this.reach;
      bx = fx + (bx - fx) * r; bz = fz + (bz - fz) * r;
      this.eye.set(bx + cos * sx, fy + (by - fy) * Math.max(r, 0.45) + sy, bz + sin * sx);
      const ahead = K.lookAhead * r;
      this.look.set(fx + sin * ahead, fy, fz - cos * ahead);
      cam.position.copy(this.eye);
      cam.lookAt(this.look);
      fov = K.fieldOfView + this.wide * (K.nitroFieldOfView - K.fieldOfView);
    }
    if (cam.aspect < 1) fov += (1 - cam.aspect) * 26; // tall phone screens need a wider view
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  /** The comfort and fixed cameras. The horizon stays level, the tilt never changes by itself, and nitro changes nothing.
   * The height stays the same when a wall brings the camera close, so it looks over your head. */
  private level(view: { x: number; z: number; heading: number }, mix: number) {
    const cam = this.camera, r = this.rig, o = this.options, ground = r.ground.at(mix);
    cam.rotation.order = 'YXZ';
    let fov: number;
    if (this.inside) {
      const e = K.seated;
      cam.position.set(view.x - Math.sin(view.heading) * e.eyeBack, r.seat.at(mix) + T.chair.eyeHeight, view.z + Math.cos(view.heading) * e.eyeBack);
      cam.rotation.set(-e.lookDown, -view.heading, 0);
      fov = e.fieldOfView;
    } else {
      const yaw = r.yawAt(mix), share = r.shareAt(mix), back = o.distance * share;
      cam.position.set(view.x + r.focus.atX(mix) - Math.sin(yaw) * back, ground + o.height + r.lift.at(mix), view.z + r.focus.atZ(mix) + Math.cos(yaw) * back);
      cam.rotation.set(-Math.atan2(o.height - K.lookHeight, o.distance + K.lookAhead), -yaw, 0);
      fov = o.view;
    }
    if (cam.aspect < 1) fov += (1 - cam.aspect) * 26;
    if (Math.abs(cam.fov - fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
}
