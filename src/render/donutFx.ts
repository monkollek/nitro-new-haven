// Smoke and tyre marks for the donut. A fixed number of each is made once and used again, oldest first.
// Nothing here flashes, and nothing new is made while riding.

import * as THREE from 'three';
import { TUNING as T } from '../config/tuning';
import type { Chair } from '../sim/chair';
import type { World } from '../sim/world';

const D = T.donut.smoke, M = T.donut.marks, WHEEL = 0.275;

/** What touches the ground: metres to the right and ahead of the middle of the chair, how wide its mark is and how strong. */
const TOUCH = [[-WHEEL, 0, M.wide, 1], [WHEEL, 0, M.wide, 1], [-0.22, -0.4, M.castor, M.scuff], [0.22, -0.4, M.castor, M.scuff]] as const;
/** Slow, uneven change along a line, -1 to 1. It does not repeat within a donut. */
const drift = (s: number, a: number) => (Math.sin(s * 0.83 + a) + Math.sin(s * 1.97 + a * 2.3) * 0.7 + Math.sin(s * 4.31 + a * 3.7) * 0.45) / 2.15;

export class DonutFx {
  readonly smoke: THREE.Mesh;
  readonly marks: THREE.Mesh;
  // Smoke: place, way it drifts, and age in seconds. Older than `lasts` is free
  private at = new Float32Array(D.most * 3); private drift = new Float32Array(D.most * 3); private age = new Float32Array(D.most).fill(1e9);
  /** For drawing: size, how solid, and how far it is turned. */
  private look = new Float32Array(D.most * 3); private spin = new Float32Array(D.most);
  private places: THREE.InstancedBufferAttribute; private looks: THREE.InstancedBufferAttribute;
  /** The middle of the rider, for the shader. */
  private rider = { value: new THREE.Vector3() };
  private nextPuff = 0; private owed = 0;
  // Marks: four corners a piece. `rub` holds, for each corner: how far across, how far along, how much rubber, and when it was laid
  private strip = new Float32Array(M.most * 12); private rub = new Float32Array(M.most * 16);
  private line = new Uint8Array(M.most); private run = new Uint16Array(M.most);
  private strips: THREE.BufferAttribute; private rubs: THREE.BufferAttribute;
  private now = { value: 0 }; private laid = -1e9; private nextMark = 0; private marking = false; private runs = 0;
  /** Where each wheel was, and the edge its last piece ended on, so the next one joins it without a seam. */
  private wheel = TOUCH.map(() => ({ x: 0, y: 0, z: 0, ex: 0, ez: 0, mx: 0, mz: 0, along: 0, rubber: 0, seed: 0, joined: false }));

  constructor() {
    const g = new THREE.InstancedBufferGeometry(), flat = new THREE.PlaneGeometry(1, 1);
    g.index = flat.index; g.setAttribute('position', flat.getAttribute('position')); g.setAttribute('uv', flat.getAttribute('uv')); g.instanceCount = D.most;
    g.setAttribute('puffAt', this.places = new THREE.InstancedBufferAttribute(this.at, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('puffLook', this.looks = new THREE.InstancedBufferAttribute(this.look, 3).setUsage(THREE.DynamicDrawUsage));
    const mat = new THREE.MeshBasicMaterial({ color: 0xe9e7e3, map: new THREE.CanvasTexture(billow()), transparent: true, depthWrite: false });
    mat.onBeforeCompile = (m) => {
      m.uniforms.rider = this.rider;
      // Each puff faces the camera, turned a little. It is judged half its size nearer than it is, or the road would cut it in two
      m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 puffAt, puffLook;\nuniform vec3 rider;\nvarying float vSolid, vUp, vTone, vFront;\nvarying vec2 vOff;')
        .replace('#include <project_vertex>', `vec4 mvPosition = modelViewMatrix * vec4(puffAt, 1.0);
          float away = -mvPosition.z, c = cos(puffLook.z), s = sin(puffLook.z);
          vec2 corner = mat2(c, s, -s, c) * position.xy * puffLook.x;
          vUp = corner.y / max(puffLook.x, 0.01);
          vSolid = puffLook.y * smoothstep(0.6, ${D.clear.toFixed(2)}, away);
          vTone = 0.8 + 0.2 * fract(sin(float(gl_InstanceID) * 12.9898) * 43758.5);
          mvPosition.xy += corner;
          // How far this is from the rider as seen on the screen, in metres where the rider is, and whether it is in front
          vec4 r = viewMatrix * vec4(rider, 1.0);
          vOff = mvPosition.xy / away * -r.z - r.xy; vFront = smoothstep(-0.5, 0.3, -r.z - away);
          gl_Position = projectionMatrix * mvPosition;
          vec4 nearer = projectionMatrix * (mvPosition + vec4(0.0, 0.0, min(0.45 * puffLook.x, away * 0.5), 0.0));
          gl_Position.z = nearer.z / nearer.w * gl_Position.w;`);
      m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSolid, vUp, vTone, vFront;\nvarying vec2 vOff;')
        .replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a *= vSolid * mix(1.0, INFRONT, vFront * (1.0 - smoothstep(0.55, 1.3, length(vOff))));\ndiffuseColor.rgb *= vTone * (0.88 + 0.34 * vUp);'); // darker underneath, and no two quite the same, so it looks lumpy
      m.fragmentShader = m.fragmentShader.replace('INFRONT', D.infront.toFixed(2));
    };
    this.smoke = new THREE.Mesh(g, mat); this.smoke.frustumCulled = false; this.smoke.renderOrder = 2;

    const line = new THREE.BufferGeometry(), order = new Uint16Array(M.most * 6);
    for (let i = 0; i < M.most; i++) for (let k = 0; k < 6; k++) order[i * 6 + k] = i * 4 + [0, 1, 2, 2, 1, 3][k]!;
    line.setIndex(new THREE.BufferAttribute(order, 1));
    line.setAttribute('position', this.strips = new THREE.BufferAttribute(this.strip, 3).setUsage(THREE.DynamicDrawUsage));
    line.setAttribute('rub', this.rubs = new THREE.BufferAttribute(this.rub, 4).setUsage(THREE.DynamicDrawUsage));
    const rubber = new THREE.MeshBasicMaterial({ color: 0x161513, side: THREE.DoubleSide, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), smear = { value: smears() };
    rubber.onBeforeCompile = (m) => {
      m.uniforms.now = this.now; m.uniforms.smear = smear;
      m.vertexShader = m.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 rub;\nvarying vec4 vRub;\nvarying vec2 vGround;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvRub = rub; vGround = position.xz;');
      m.fragmentShader = m.fragmentShader.replace('#include <common>', '#include <common>\nuniform float now;\nuniform sampler2D smear;\nvarying vec4 vRub;\nvarying vec2 vGround;')
        .replace('#include <map_fragment>', `#include <map_fragment>
          // Red: long streaks. Green: patches. Blue: the grain of the road, which only takes rubber on its high spots
          float streak = texture2D(smear, vec2(vRub.x * ${(0.5 * M.smudge).toFixed(2)}, vRub.y / 2.6)).r;
          float patches = texture2D(smear, vec2(vRub.x * 0.12, vRub.y / 6.1)).g * 0.65 + texture2D(smear, vGround / 1.7).g * 0.35;
          float grain = texture2D(smear, vGround / 0.9).b;
          float across = (vRub.x - 0.5) * ${M.smudge.toFixed(2)} + 0.5; // 0 to 1 is the mark itself, and the smudge is outside it
          float edge = min(across, 1.0 - across) + (streak - 0.5) * 0.16 + (grain - 0.5) * 0.14;
          float worn = clamp((now - vRub.w) / ${M.lasts.toFixed(1)}, 0.0, 1.0);
          float cover = mix(1.0, smoothstep(0.22, 0.72, patches), ${M.patchy.toFixed(2)}) * (0.45 + 0.75 * streak) * (0.62 + 0.62 * grain) * vRub.z;
          // It wears off the thin places first
          cover = clamp(cover * 1.15 - worn * worn * worn * 1.3, 0.0, 1.0) * (1.0 - smoothstep(0.8, 1.0, worn));
          float mark = ${M.dark.toFixed(2)} * cover * smoothstep(0.03, 0.26, edge), out2 = abs(vRub.x - 0.5) * 2.0;
          float haze = ${M.haze.toFixed(2)} * min(vRub.z, 1.0) * (1.0 - out2 * out2) * (1.0 - out2) * (0.4 + patches) * (1.0 - worn);
          diffuseColor.a *= mark + haze * (1.0 - mark);`);
    };
    this.marks = new THREE.Mesh(line, rubber);
    this.marks.frustumCulled = false;
  }

  /** Call once a frame, with the seconds that have passed. No smoke in front of your eyes in the seated view. */
  update(chair: Chair, dt: number, seated: boolean, world: World) {
    this.puffs(chair, dt, seated); this.tracks(chair, dt, world);
  }

  private puffs(chair: Chair, dt: number, seated: boolean) {
    const d = chair.donut, { at, drift, age, look, spin } = this, rate = seated ? 0 : d.burning ? D.going : d.glow * d.glow * D.ready;
    this.owed = rate ? Math.min(8, this.owed + rate * dt) : 0;
    const cos = Math.cos(chair.heading), sin = Math.sin(chair.heading), strong = d.burning ? 1 : 0.55;
    while (this.owed >= 1) {
      this.owed--;
      const i = this.nextPuff, side = i % 2 ? WHEEL : -WHEEL, back = Math.random() * dt; this.nextPuff = (i + 1) % D.most;
      at[i * 3] = chair.x - chair.vx * back + cos * side - sin * 0.15; at[i * 3 + 1] = chair.ground + 0.16; at[i * 3 + 2] = chair.z - chair.vz * back + sin * side + cos * 0.15;
      // Thrown out behind the wheels, spreading to both sides
      const v = D.thrown * strong * (0.5 + Math.random() * 0.7), a = (Math.random() - 0.5) * 1.8, bs = Math.sin(chair.heading + a), bc = Math.cos(chair.heading + a);
      drift[i * 3] = -bs * v; drift[i * 3 + 1] = D.rises * (0.5 + Math.random() * 0.8); drift[i * 3 + 2] = bc * v;
      age[i] = 0; look[i * 3 + 2] = Math.random() * 6.28; spin[i] = (Math.random() - 0.5) * 0.7;
    }
    let alive = false;
    for (let i = 0; i < D.most; i++) {
      if (age[i]! > D.lasts) { look[i * 3] = look[i * 3 + 1] = 0; continue; }
      alive = true; age[i]! += dt;
      const t = Math.min(1, age[i]! / D.lasts), slow = (1 - t) * (1 - t);
      at[i * 3]! += drift[i * 3]! * slow * dt; at[i * 3 + 1]! += drift[i * 3 + 1]! * (1 - 0.5 * t) * dt; at[i * 3 + 2]! += drift[i * 3 + 2]! * slow * dt;
      look[i * 3] = D.from + (D.to - D.from) * Math.sqrt(t);
      look[i * 3 + 1] = D.dense * Math.min(1, t * 14) * (t < 0.35 ? 1 : 1 - THREE.MathUtils.smoothstep(t, 0.35, 1)); // in quickly but not at once, thick for a while, then out slowly
      look[i * 3 + 2]! += spin[i]! * dt;
    }
    this.rider.value.set(chair.x, chair.ground + 0.8, chair.z);
    this.smoke.visible = alive;
    if (alive) this.places.needsUpdate = this.looks.needsUpdate = true;
  }

  private tracks(chair: Chair, dt: number, world: World) {
    const on = chair.donut.burning, cos = Math.cos(chair.heading), sin = Math.sin(chair.heading), grip = chair.surface === 'grass' ? M.grass : 1, { strip, rub, wheel } = this;
    this.now.value += dt;
    if (on && !this.marking) { this.runs = (this.runs + 1) % 65536; for (const w of wheel) { w.joined = false; w.along = 0; w.rubber = 0; w.seed = Math.random() * 60; } }
    if (!on && this.marking) this.feather();
    for (let k = 0; k < TOUCH.length; k++) {
      const w = wheel[k]!, [right, ahead, wide, strong] = TOUCH[k]!, x = chair.x + cos * right + sin * ahead, z = chair.z + sin * right - cos * ahead, dx = x - w.x, dz = z - w.z, long = Math.hypot(dx, dz);
      if (!on || !this.marking || long > 1.5) { w.x = x; w.z = z; w.joined = false; continue; }
      if (long < M.piece) continue;
      const along = w.along + long, a = w.seed + k * 11, nx = -dz / long, nz = dx / long;
      // The weight shifts from wheel to wheel, so each mark thickens, thins and wanders in its own way. The castors skip
      const half = (wide / 2) * M.smudge * (1 + M.uneven * drift(along, a)), side = M.wander * drift(along * 0.6, a + 5), press = drift(along * 0.8, a + 9);
      const rubber = grip * strong * Math.min(1, along / M.feather) * (k < 2 ? 0.8 + 0.3 * press : Math.max(0, 0.45 + 0.9 * press));
      const mx = x + nx * side, mz = z + nz * side, ex = nx * half, ez = nz * half;
      const y = world.heightAt(x, z) + 0.008; // streets slope to the gutter, so each wheel has its own height
      if (!w.joined) { w.y = y; w.mx = w.x + nx * side; w.mz = w.z + nz * side; w.ex = ex; w.ez = ez; w.joined = true; }
      const i = this.nextMark, p = i * 12, q = i * 16; this.nextMark = (i + 1) % M.most; this.line[i] = k; this.run[i] = this.runs;
      strip[p] = w.mx + w.ex; strip[p + 2] = w.mz + w.ez; strip[p + 3] = w.mx - w.ex; strip[p + 5] = w.mz - w.ez;
      strip[p + 6] = mx + ex; strip[p + 8] = mz + ez; strip[p + 9] = mx - ex; strip[p + 11] = mz - ez;
      strip[p + 1] = strip[p + 4] = w.y; strip[p + 7] = strip[p + 10] = y;
      for (let c = 0; c < 4; c++) { rub[q + c * 4] = c % 2; rub[q + c * 4 + 1] = a + (c < 2 ? w.along : along); rub[q + c * 4 + 2] = c < 2 ? w.rubber : rubber; rub[q + c * 4 + 3] = this.now.value; }
      this.strips.needsUpdate = this.rubs.needsUpdate = true; this.laid = this.now.value;
      w.x = x; w.z = z; w.y = y; w.mx = mx; w.mz = mz; w.ex = ex; w.ez = ez; w.along = along; w.rubber = rubber;
    }
    this.marking = on;
    this.marks.visible = this.now.value - this.laid < M.lasts;
  }

  /** The donut is over: thin out the last stretch of each line, so none ends in a straight cut. */
  private feather() {
    for (let i = 0; i < M.most; i++) {
      if (this.run[i] !== this.runs) continue;
      const k = this.line[i]!, w = this.wheel[k]!, end = w.seed + k * 11 + w.along;
      for (let c = 0; c < 4; c++) { const q = i * 16 + c * 4; this.rub[q + 2]! *= Math.min(1, Math.max(0, end - this.rub[q + 1]!) / M.feather); }
    }
    this.rubs.needsUpdate = true;
  }
}

/** Noise for the rubber, the same every time, that repeats without a seam. Red: streaks along the way. Green: patches. Blue: grain. */
function smears(): THREE.DataTexture {
  const W = 128, H = 256, data = new Uint8Array(W * H * 4); let r = 11; const next = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const noise = (nx: number, ny: number) => { // smooth noise on a grid of nx by ny squares
    const g = Float32Array.from({ length: nx * ny }, next), s = (t: number) => t * t * (3 - 2 * t);
    return (u: number, v: number) => {
      const x = u * nx, y = v * ny, i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j), at = (p: number, q: number) => g[(q % ny) * nx + (p % nx)]!;
      return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
    };
  };
  const s1 = noise(14, 5), s2 = noise(40, 14), p1 = noise(5, 5), p2 = noise(12, 12), g1 = noise(64, 64), g2 = noise(110, 128), b = (v: number) => Math.max(0, Math.min(255, (0.5 + (v - 0.5) * 1.6) * 255));
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u = x / W, v = y / H, i = (y * W + x) * 4;
    data[i] = b(s1(u, v) * 0.55 + s2(u, v) * 0.45); data[i + 1] = b(p1(u, v) * 0.6 + p2(u, v) * 0.4); data[i + 2] = b(g1(u, v) * 0.5 + g2(u, v) * 0.5); data[i + 3] = 255;
  }
  const t = new THREE.DataTexture(data, W, H); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

/** One puff: a pile of soft blobs, the same every time. */
function billow(): HTMLCanvasElement {
  const c = document.createElement('canvas'), n = 128; c.width = c.height = n;
  const g = c.getContext('2d')!; let r = 7; const next = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 34; i++) {
    const a = next() * 6.283, d = Math.sqrt(next()) * n * 0.25, w = n * (0.08 + next() * 0.12), x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, q = g.createRadialGradient(x, y, 0, x, y, w);
    q.addColorStop(0, 'rgba(255,255,255,.55)'); q.addColorStop(0.65, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q; g.fillRect(0, 0, n, n);
  }
  return c;
}
