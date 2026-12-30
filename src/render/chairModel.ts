// The chair and its rider, built from simple shapes. An ordinary power chair, until nitro fires.
// The model faces -z. One unit is one metre.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { TUNING as T } from '../config/tuning';
import { SURFACES, type Chair } from '../sim/chair';
import type { World } from '../sim/world';

const C = {
  frame: 0x2d3438, shell: 0x2f6f73, pad: 0x24282b, metal: 0xaab2b4, tyre: 0x1c1e20, hub: 0xc9cfcf,
  coat: 0xe0a63a, trousers: 0x3c4a63, shoe: 0xe9e4da, skin: 0xa9714f, hair: 0x2a211d, glass: 0x15181a, brass: 0xc48a4a,
};

class Parts {
  list: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, colour: number, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    g = g.index ? g.toNonIndexed() : g;
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    const c = new THREE.Color(colour), n = g.getAttribute('position').count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) c.toArray(a, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    g.deleteAttribute('uv');
    this.list.push(g);
    return this;
  }
  box(w: number, h: number, d: number, colour: number, x: number, y: number, z: number, rx = 0, round = 0.03) {
    return this.add(new RoundedBoxGeometry(w, h, d, 3, Math.min(round, w / 2.1, h / 2.1, d / 2.1)), colour, x, y, z, rx);
  }
  /** A rounded bar between two points. */
  limb(a: [number, number, number], b: [number, number, number], r: number, colour: number) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p);
    const g = new THREE.CapsuleGeometry(r, d.length(), 5, 12);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    return this.add(g, colour, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
  }
  mesh(material: THREE.Material) {
    const m = new THREE.Mesh(mergeGeometries(this.list), material);
    m.castShadow = true;
    return m;
  }
}

const WHEEL_R = 0.175, CASTER_R = 0.075;

const flameShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv; varying float vRim;
    void main() {
      vUv = uv;
      vec4 p = modelViewMatrix * vec4(position, 1.0);
      vRim = abs(dot(normalize(normalMatrix * normal), normalize(-p.xyz)));
      gl_Position = projectionMatrix * p;
    }`,
  fragmentShader: /* glsl */ `
    uniform float time, power, flicker; varying vec2 vUv; varying float vRim;
    void main() {
      float along = vUv.y; // 0 at the nozzle, 1 at the tip
      float wave = sin(vUv.x * 25.0 + along * 14.0 - time * 38.0) * sin(vUv.x * 13.0 - along * 22.0 + time * 27.0);
      float body = pow(1.0 - along, 1.3) * smoothstep(0.0, 0.7, vRim) * (1.0 + flicker * 0.35 * wave);
      vec3 colour = mix(vec3(0.10, 0.32, 1.0), vec3(0.75, 0.93, 1.0), pow(1.0 - along, 3.0) * vRim);
      gl_FragColor = vec4(colour * body * power * 1.5, 1.0);
    }`,
};

export class ChairModel {
  readonly group = new THREE.Group();
  readonly head: THREE.Mesh;
  /** Smoothed height, lean and roll, also used by the seated camera. */
  y = 0; pitch = 0; roll = 0;
  /** 0 when the rocket is hidden, 1 when it is fully out. */
  rocket = 0;
  private body = new THREE.Group();
  private wheels: THREE.Mesh[] = [];
  private casters: THREE.Group[] = [];
  private casterWheels: THREE.Mesh[] = [];
  readonly nozzles = new THREE.Group();
  private hatch = new THREE.Group();
  private flames: THREE.Mesh[] = [];
  private flame: THREE.ShaderMaterial;
  private light = new THREE.PointLight(0x5fa8ff, 0, 6, 1.6);
  private lurch = 0; private lurchV = 0;
  private lastForward = 0;
  private time = 0;
  private shadow: THREE.Mesh;
  private upper: THREE.Mesh; private seat: THREE.Mesh; private solid: THREE.Material;
  /** Not drawn, but still casts its shadow. */
  private ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  private cockpit = false;

  constructor() {
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.08 });
    this.solid = mat;
    this.group.rotation.order = this.body.rotation.order = 'YXZ';

    // ---- Chair
    // `upper` and `legs` are in the way of your eyes when seated, so `seat` takes their place
    const p = new Parts(), upper = new Parts(), seat = new Parts();
    p.box(0.44, 0.17, 0.62, C.shell, 0, 0.26, 0.03, 0, 0.05) // base shell
      .box(0.36, 0.05, 0.5, C.frame, 0, 0.36, 0.02)
      .limb([0, 0.36, 0.06], [0, 0.45, 0.06], 0.05, C.frame)
      .box(0.38, 0.03, 0.2, C.frame, 0, 0.12, -0.44, 0.08, 0.012) // footplate
      .limb([0, 0.13, -0.37], [0, 0.36, -0.2], 0.022, C.metal);
    upper.box(0.47, 0.09, 0.47, C.pad, 0, 0.5, 0.02, 0, 0.04) // seat
      .box(0.43, 0.52, 0.085, C.pad, 0, 0.8, 0.27, 0.12, 0.04) // back
      .box(0.36, 0.42, 0.03, C.shell, 0, 0.78, 0.325, 0.12, 0.015)
      .limb([0, 1.02, 0.31], [0, 1.12, 0.32], 0.018, C.metal)
      .box(0.24, 0.12, 0.06, C.pad, 0, 1.17, 0.29, 0.05, 0.03); // headrest
    for (const s of [-1, 1]) {
      p.limb([s * 0.255, 0.48, 0.18], [s * 0.255, 0.7, 0.18], 0.016, C.metal)
        .box(0.075, 0.045, 0.36, C.pad, s * 0.255, 0.72, 0.03, 0, 0.02) // armrest
        .box(0.09, 0.1, 0.3, C.shell, s * 0.262, 0.36, 0, 0, 0.04) // mudguard
        .limb([s * 0.2, 0.2, -0.25], [s * 0.22, 0.17, -0.34], 0.02, C.frame)
        .limb([s * 0.2, 0.2, 0.28], [s * 0.22, 0.17, 0.4], 0.02, C.frame);
    }
    p.box(0.07, 0.05, 0.1, C.frame, 0.255, 0.765, -0.17, 0, 0.02);
    upper.limb([0.255, 0.78, -0.17], [0.255, 0.83, -0.17], 0.009, C.tyre)
      .add(new THREE.SphereGeometry(0.02, 10, 8), C.tyre, 0.255, 0.845, -0.17); // joystick
    p.box(0.3, 0.17, 0.12, C.frame, 0, 0.33, 0.39, 0, 0.03); // the innocent-looking box at the back

    // ---- Rider: relaxed, upright, one hand on the stick
    upper.box(0.33, 0.2, 0.24, C.trousers, 0, 0.62, 0.11, 0, 0.08)
      .limb([0, 0.72, 0.13], [0, 0.89, 0.15], 0.145, C.coat)
      .limb([-0.13, 0.93, 0.15], [0.13, 0.93, 0.15], 0.075, C.coat)
      .limb([0, 0.98, 0.15], [0, 1.05, 0.13], 0.05, C.skin);
    for (const s of [-1, 1]) {
      upper.limb([s * 0.1, 0.61, 0.06], [s * 0.11, 0.6, -0.28], 0.072, C.trousers)
        .limb([s * 0.11, 0.58, -0.3], [s * 0.1, 0.24, -0.4], 0.055, C.trousers)
        .box(0.09, 0.075, 0.22, C.shoe, s * 0.1, 0.18, -0.46, 0.08, 0.03);
    }
    upper.limb([0.2, 0.91, 0.14], [0.27, 0.76, 0.05], 0.052, C.coat).limb([0.27, 0.77, 0.04], [0.257, 0.81, -0.12], 0.042, C.coat)
      .add(new THREE.SphereGeometry(0.045, 12, 10), C.skin, 0.255, 0.835, -0.165)
      .limb([-0.2, 0.91, 0.14], [-0.28, 0.76, 0.08], 0.052, C.coat).limb([-0.28, 0.77, 0.07], [-0.26, 0.78, -0.09], 0.042, C.coat)
      .add(new THREE.SphereGeometry(0.044, 12, 10), C.skin, -0.255, 0.785, -0.14);
    // Seated: knees a little apart, so the feet and footplate show between them, and a hand behind the joystick
    for (const s of [-1, 1]) {
      seat.limb([s * 0.12, 0.6, 0.04], [s * 0.19, 0.57, -0.24], 0.066, C.trousers)
        .limb([s * 0.19, 0.55, -0.26], [s * 0.1, 0.24, -0.39], 0.05, C.trousers)
        .box(0.09, 0.075, 0.22, C.shoe, s * 0.09, 0.18, -0.46, 0.08, 0.03);
    }
    seat.box(0.4, 0.035, 0.025, C.metal, 0, 0.13, -0.535, 0, 0.01); // the front edge of the footplate
    seat.limb([0.3, 0.79, 0.4], [0.257, 0.785, -0.1], 0.038, C.coat).add(new THREE.SphereGeometry(0.04, 12, 10), C.skin, 0.255, 0.8, -0.135)
      .limb([-0.3, 0.79, 0.4], [-0.26, 0.775, -0.06], 0.038, C.coat).add(new THREE.SphereGeometry(0.042, 12, 10), C.skin, -0.255, 0.775, -0.1)
      .limb([0.255, 0.78, -0.175], [0.255, 0.86, -0.175], 0.01, C.tyre).add(new THREE.SphereGeometry(0.024, 12, 10), C.tyre, 0.255, 0.875, -0.175); // joystick, standing clear of the hand
    this.upper = upper.mesh(mat); this.seat = seat.mesh(mat); this.seat.visible = false;
    this.body.add(p.mesh(mat), this.upper, this.seat);

    const h = new Parts();
    const skull = new THREE.SphereGeometry(0.105, 20, 16).scale(0.9, 1.12, 1);
    h.add(skull, C.skin, 0, 1.165, 0.1)
      .add(new THREE.SphereGeometry(0.115, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52).scale(0.92, 1.1, 1), C.hair, 0, 1.183, 0.124, 0.42)
      .add(new THREE.CylinderGeometry(0.1, 0.1, 0.045, 20, 1, false, Math.PI * 0.62, Math.PI * 0.76), C.glass, 0, 1.18, 0.096) // sunglasses
      .limb([-0.093, 1.185, 0.05], [-0.095, 1.18, 0.13], 0.006, C.glass).limb([0.093, 1.185, 0.05], [0.095, 1.18, 0.13], 0.006, C.glass);
    this.head = h.mesh(mat);
    this.body.add(this.head);

    // ---- Wheels
    const wheel = (r: number, w: number, spokes: number) => {
      const q = new Parts();
      q.add(new THREE.TorusGeometry(r - w * 0.42, w * 0.42, 10, 28), C.tyre, 0, 0, 0, 0, Math.PI / 2)
        .add(new THREE.CylinderGeometry(r - w * 0.6, r - w * 0.6, w * 0.7, 24), C.tyre, 0, 0, 0, 0, 0, Math.PI / 2)
        .add(new THREE.CylinderGeometry(r * 0.3, r * 0.3, w * 1.05, 16), C.hub, 0, 0, 0, 0, 0, Math.PI / 2);
      for (let i = 0; i < spokes; i++) q.add(new THREE.BoxGeometry(w * 0.92, r * 1.25, r * 0.13), C.hub, 0, 0, 0, (i * Math.PI) / spokes);
      return q.mesh(mat);
    };
    for (const s of [-1, 1]) {
      const w = wheel(WHEEL_R, 0.085, 3);
      w.position.set(s * 0.275, WHEEL_R, 0);
      this.wheels.push(w); this.group.add(w);
      for (const z of [-0.34, 0.4]) {
        const c = new THREE.Group(), cw = wheel(CASTER_R, 0.045, 0);
        cw.position.set(0, CASTER_R, 0.035);
        c.position.set(s * 0.22, 0, z);
        c.add(cw); this.casters.push(c); this.casterWheels.push(cw); this.group.add(c);
      }
    }

    // ---- The rocket. It lives in the box at the back.
    this.flame = new THREE.ShaderMaterial({ ...flameShader, uniforms: { time: { value: 0 }, power: { value: 0 }, flicker: { value: 1 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const n = new Parts();
    for (const s of [-1, 1]) {
      const bell = new THREE.LatheGeometry([[0.03, 0], [0.034, 0.05], [0.045, 0.1], [0.062, 0.17], [0.054, 0.17], [0.03, 0.08]].map(([x, y]) => new THREE.Vector2(x, y)), 20);
      n.add(bell, C.brass, s * 0.075, 0, 0, Math.PI / 2);
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.055, 1, 18, 6, true).translate(0, 0.5, 0), this.flame);
      f.rotation.x = Math.PI / 2;
      f.position.set(s * 0.075, 0, 0.15);
      this.flames.push(f); this.nozzles.add(f);
    }
    const bells = n.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.55, side: THREE.DoubleSide }));
    this.nozzles.add(bells);
    this.light.position.set(0, 0.05, 0.7);
    this.nozzles.add(this.light);
    this.hatch.position.set(0, 0.41, 0.452);
    this.hatch.add(new Parts().box(0.27, 0.15, 0.012, C.shell, 0, -0.077, 0, 0, 0.005).mesh(mat));
    this.body.add(this.nozzles, this.hatch);

    // Soft patch of shade, so the chair always looks planted
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d')!, grad = g.createRadialGradient(32, 32, 4, 32, 32, 31);
    grad.addColorStop(0, 'rgba(0,0,0,.55)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
    this.shadow.position.y = 0.012;
    this.group.add(this.body, this.shadow);
  }

  /** The chair as you see it from the seat: still, and never hidden by the ground or a kerb as they pass under it. */
  private showCockpit(on: boolean) {
    if (on === this.cockpit) return;
    this.cockpit = on;
    this.seat.visible = on; this.upper.material = on ? this.ghost : this.solid; this.shadow.visible = !on;
    this.group.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const near = (n: number, f: number) => (r: THREE.WebGLRenderer) => { (r.getContext?.() as WebGL2RenderingContext | undefined)?.depthRange?.(n, f); };
      o.onBeforeRender = on ? near(0, 0.02) : () => {}; o.onAfterRender = on ? near(0, 1) : () => {};
    });
  }

  /** Move the model to where the chair is drawn, and animate everything that hangs off it. */
  update(chair: Chair, view: { x: number; z: number; heading: number }, world: World, dt: number, flashes: boolean, eyeGround: number | null = null) {
    this.showCockpit(eyeGround !== null);
    this.time += dt;
    const sin = Math.sin(view.heading), cos = Math.cos(view.heading);
    const h = (f: number, r: number) => world.heightAt(view.x + sin * f + cos * r, view.z - cos * f + sin * r);
    const hf = h(0.36, 0), hb = h(-0.36, 0), hl = h(0, -0.27), hr = h(0, 0.27);
    const ease = 1 - Math.exp(-dt * 22);
    const speed = Math.hypot(chair.vx, chair.vz);
    const rough = SURFACES[chair.surface].rough * Math.min(1, speed / 5);
    const t = this.time;
    const rattle = rough * 0.014 * (Math.sin(t * 61) + Math.sin(t * 43.7 + 1));
    this.y += ((hf + hb + hl + hr) / 4 - this.y) * ease + rattle * 0.3;
    this.pitch += (Math.atan2(hf - hb, 0.72) - this.pitch) * ease;
    this.roll += (Math.atan2(hr - hl, 0.54) - this.roll) * ease;

    // The seat rocks a little when speed changes, and leans into turns
    const push = dt > 0 ? (chair.forward - this.lastForward) / dt : 0;
    this.lastForward = chair.forward;
    const pull = Math.max(-45, Math.min(45, push)) * 0.0042;
    this.lurchV += ((pull - this.lurch) * 130 - this.lurchV * 13) * Math.min(dt, 0.033);
    this.lurch += this.lurchV * Math.min(dt, 0.033);
    this.lurch = Math.max(-0.2, Math.min(0.2, this.lurch));

    this.group.position.set(view.x, this.y, view.z);
    this.group.rotation.set(this.pitch, -view.heading, this.roll);
    this.body.rotation.set(this.lurch + rattle, 0, -Math.max(-0.12, Math.min(0.12, chair.turn * speed * 0.009)));
    this.body.position.y = rattle * 0.6;

    if (eyeGround !== null) { // seated: no rocking, rattling or leaning
      this.group.position.y = eyeGround; this.group.rotation.set(0, -view.heading, 0);
      this.body.rotation.set(0, 0, 0); this.body.position.y = 0;
    }

    // Wheels turn at their own speeds, so a pivot spins them opposite ways
    this.wheels.forEach((w, i) => { w.rotation.x -= ((chair.forward + (i ? -1 : 1) * chair.turn * 0.275) * dt) / WHEEL_R; });
    this.casters.forEach((c, i) => {
      const px = i < 2 ? -0.22 : 0.22, pz = i % 2 ? 0.4 : -0.34;
      const vx = chair.sideways - chair.turn * pz, vz = -chair.forward + chair.turn * px; // how the ground passes this caster
      const v = Math.hypot(vx, vz);
      if (v > 0.05) {
        const want = Math.atan2(-vx, -vz), d = Math.atan2(Math.sin(want - c.rotation.y), Math.cos(want - c.rotation.y));
        c.rotation.y += d * (1 - Math.exp(-dt * 12));
        this.casterWheels[i]!.rotation.x -= (v * dt) / CASTER_R;
      }
    });

    // Rocket: hatch up, nozzles out, light
    const out = chair.nitro ? 1 : 0;
    this.rocket += (out - this.rocket) * (1 - Math.exp(-dt * (out ? 16 : 7)));
    if (this.rocket < 0.002) this.rocket = 0;
    this.hatch.rotation.x = -this.rocket * 1.9;
    this.nozzles.position.set(0, 0.33, 0.29 + this.rocket * 0.13);
    this.nozzles.visible = this.rocket > 0.01;
    const lit = chair.nitro ? 1 : this.rocket * this.rocket;
    const flick = flashes ? 1 + 0.12 * Math.sin(t * 71) + 0.08 * Math.sin(t * 113) : 1;
    for (const f of this.flames) f.scale.set(0.75 + lit * 0.45, (0.12 + lit * 0.95) * flick, 0.75 + lit * 0.45);
    this.flame.uniforms.time!.value = flashes ? t : t * 0.15;
    this.flame.uniforms.flicker!.value = flashes ? 1 : 0.25;
    this.flame.uniforms.power!.value = lit;
    this.light.intensity = this.cockpit ? 0 : lit * (flashes ? 9 * flick : 5);
  }

  /** Straight to the resting pose, after a reset. */
  settle(y: number) { this.y = y; this.pitch = this.roll = this.lurch = this.lurchV = this.lastForward = 0; }

  get lean() { return this.lurch; }
  static readonly eye = new THREE.Vector3(0, T.chair.eyeHeight, 0.14);
}
