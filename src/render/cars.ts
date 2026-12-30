// Draws parked and moving cars. Every car shares one material and one picture, and cars of the same kind are drawn
// together. The shapes and the picture come from scripts/build-cars.mjs and pipeline/cars.py.

import { unzlibSync } from 'fflate';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import * as THREE from 'three';
import type { CarSize, StreetsData, Traffic } from '../sim/traffic';
import { addSky } from './haze';

export interface CarKind extends CarSize { levels: THREE.BufferGeometry[] }
export interface CarFiles { kinds: CarKind[]; picture: THREE.Texture; streets: StreetsData }

const STRIDE = 20, PATIENCE = 4000;
/** Metres from the camera to the end of the near and middle versions, and to where the ground may not be drawn yet. */
const REACH = [20, 60, 270];

export function readCars(packed: Uint8Array): CarKind[] {
  const file = unzlibSync(packed), size = new DataView(file.buffer, file.byteOffset, file.byteLength).getUint32(0, true);
  const list = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + size))) as (CarSize & { levels: { count: number; indices: number; v: [number, number]; i: [number, number] }[] })[];
  const part = ([at, n]: [number, number]) => file.subarray(4 + size + at, 4 + size + at + n);
  return list.map((k) => ({ ...k, levels: k.levels.map((l) => {
    const v = new Uint8Array(l.count * STRIDE), index = new Uint32Array(l.indices);
    MeshoptDecoder.decodeVertexBuffer(v, l.count, STRIDE, part(l.v)); MeshoptDecoder.decodeIndexBuffer(new Uint8Array(index.buffer), l.indices, 4, part(l.i));
    const short = new Int16Array(v.buffer), at = new Float32Array(l.count * 3), hub = new Float32Array(l.count * 2);
    for (let n = 0; n < l.count; n++) { for (let j = 0; j < 3; j++) at[n * 3 + j] = short[n * 10 + j]! / 1000; hub[n * 2] = short[n * 10 + 3]! / 1000; hub[n * 2 + 1] = short[n * 10 + 4]! / 1000; }
    const g = new THREE.BufferGeometry(), bytes = new THREE.InterleavedBuffer(v, STRIDE);
    g.setAttribute('position', new THREE.BufferAttribute(at, 3)); g.setAttribute('hub', new THREE.BufferAttribute(hub, 2));
    g.setAttribute('part', new THREE.InterleavedBufferAttribute(bytes, 1, 10));
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Int8Array(v.buffer), STRIDE), 3, 12, true));
    g.setAttribute('uv', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(new Uint16Array(v.buffer), STRIDE / 2), 2, 8, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(index), 1));
    return g;
  }) }));
}

/** All or nothing: without its picture a car would still be solid, and nobody should ride into something unseen. */
export async function loadCars(base: string): Promise<CarFiles | undefined> {
  try {
    const signal = AbortSignal.timeout(PATIENCE), get = async (f: string) => { const r = await fetch(base + f, { signal }); if (!r.ok || r.headers.get('content-type')?.includes('text/html')) throw new Error(`no ${f}`); return r; };
    const [shapes, picture, streets] = await Promise.all([get('cars.bin').then((r) => r.arrayBuffer()), get('cars.webp').then((r) => r.blob()).then((b) => createImageBitmap(b, { colorSpaceConversion: 'none' })), get('streets.json').then((r) => r.json() as Promise<StreetsData>), MeshoptDecoder.ready]);
    const t = new THREE.Texture(picture); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true;
    return { kinds: readCars(new Uint8Array(shapes)), picture: t, streets };
  } catch { return undefined; }
}

function material(map: THREE.Texture): THREE.Material {
  const m = new THREE.MeshLambertMaterial({ map });
  m.onBeforeCompile = (s) => {
    addSky(s);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float part, spin; attribute vec2 hub; flat varying float vPart;\nvec2 rolled(vec2 v) { float c = cos(spin), t = sin(spin); return vec2(v.x * c + v.y * t, v.y * c - v.x * t); }')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nif (hub.x > 0.0) objectNormal.yz = rolled(objectNormal.yz);')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (hub.x > 0.0) transformed.yz = hub + rolled(transformed.yz - hub); vPart = part;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vPart;').replace('#include <color_fragment>', '').replace('#include <map_fragment>', /* glsl */ `
      vec3 seen = texture2D(map, vMapUv).rgb, ray = normalize(vHazeRay), away = normalize(vNormal * mat3(viewMatrix));
      float paint = 0.0, slant = 1.0 - abs(dot(ray, away)), shine = 0.0;
      if (vPart < 0.5) { paint = max(seen.g - seen.r, 0.0); diffuseColor.rgb = seen.r + paint * vColor.rgb; shine = min(1.0, paint * 3.0) * (0.035 + 0.3 * pow(slant, 4.0)); }
      else if (vPart < 1.5) diffuseColor.rgb = seen;
      else { diffuseColor.rgb = vec3(0.016, 0.02, 0.023); shine = 0.1 + 0.5 * pow(slant, 3.0); }
      vec3 back = reflect(ray, away); // paint and glass mirror the sky. Low down they would mirror the street, which is darker
      totalEmissiveRadiance += shine * mix(0.3, 1.0, smoothstep(-0.05, 0.35, back.y)) * skyTowards(normalize(vec3(back.x, max(back.y, 0.03), back.z)));`);
  };
  m.customProgramCacheKey = () => 'cars';
  return m;
}

/** A soft dark patch under a car, or cars far from the live shadows would seem to float. */
function patches(most: number): THREE.InstancedMesh {
  const m = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.onBeforeCompile = (s) => {
    addSky(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSpot = position.xz * 2.0;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vSpot;').replace('#include <map_fragment>', 'vec2 edge = 1.0 - smoothstep(vec2(0.62, 0.84), vec2(1.0), abs(vSpot)); diffuseColor.a = 0.62 * edge.x * edge.y;');
  };
  m.customProgramCacheKey = () => 'under cars';
  const mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m, most);
  mesh.frustumCulled = false; mesh.name = 'under cars';
  return mesh;
}

export class CarModel {
  readonly group = new THREE.Group();
  private kindsOf: CarKind[]; private meshes: THREE.InstancedMesh[][]; private spins: THREE.InstancedBufferAttribute[][]; private under: THREE.InstancedMesh; private shades = 0;
  private parked: { kind: number; colour: THREE.Color; at: Float32Array; x: number; z: number }[];
  private colours: THREE.Color[]; private m = new Float32Array(16); private started = false;

  constructor({ kinds, picture, streets }: CarFiles, private traffic: Traffic, private ground: (x: number, z: number) => number) {
    this.kindsOf = kinds;
    const m = material(picture), many = kinds.map((_, k) => streets.parked.filter((p) => p[3] === k).length + traffic.cars.filter((c) => c.kind === k).length);
    this.spins = kinds.map((_, k) => REACH.map(() => new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, many[k]!)), 1).setUsage(THREE.DynamicDrawUsage)));
    this.meshes = kinds.map((kind, k) => kind.levels.map((g, level) => {
      g.setAttribute('spin', this.spins[k]![level]!);
      const mesh = new THREE.InstancedMesh(g, m, Math.max(1, many[k]!));
      mesh.setColorAt(0, new THREE.Color(1, 1, 1)); mesh.count = 0; mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = level === 0; mesh.name = `${kind.name} ${level}`;
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.instanceColor!.setUsage(THREE.DynamicDrawUsage);
      this.group.add(mesh); return mesh;
    }));
    this.under = patches(streets.parked.length + traffic.cars.length); this.group.add(this.under);
    this.parked = streets.parked.map(([x, z, heading, kind, colour]) => ({ kind, colour: new THREE.Color(colour), at: this.place(kind, x, z, heading).slice(), x, z }));
    this.colours = traffic.cars.map((c) => new THREE.Color(c.colour));
  }

  /** Where a car stands, tilted with the road under its wheels. */
  private place(kind: number, x: number, z: number, heading: number): Float32Array {
    const k = this.kindsOf[kind]!, s = Math.sin(heading), c = Math.cos(heading), [f, b] = k.axles, w = k.wide * 0.4, m = this.m;
    // The front is towards -z before it is turned. Heights under both axles and both sides give the tilt
    const hf = this.ground(x - s * f, z + c * f), hb = this.ground(x - s * b, z + c * b), hr = this.ground(x + c * w, z + s * w), hl = this.ground(x - c * w, z - s * w);
    const up = (hf - hb) / (b - f), lean = (hr - hl) / (2 * w), lf = 1 / Math.hypot(1, up), lr = 1 / Math.hypot(1, lean);
    const rx = c * lr, ry = lean * lr, rz = s * lr, bx = -s * lf, by = -up * lf, bz = c * lf; // right and back
    m[0] = rx; m[1] = ry; m[2] = rz; m[3] = 0; m[4] = by * rz - bz * ry; m[5] = bz * rx - bx * rz; m[6] = bx * ry - by * rx; m[7] = 0; m[8] = bx; m[9] = by; m[10] = bz; m[11] = 0;
    m[12] = x; m[13] = hf + (hb - hf) * (-f / (b - f)); m[14] = z; m[15] = 1;
    return m;
  }

  private put(kind: number, at: Float32Array, colour: THREE.Color, spin: number, eye: THREE.Vector3, look: THREE.Vector3) {
    const dx = at[12]! - eye.x, dz = at[14]! - eye.z, d = Math.hypot(dx, dz), k = this.kindsOf[kind]!;
    if (d > REACH[2]! || (d > 26 && dx * look.x + dz * look.z < -6)) return; // out of sight. Close ones may still throw a shadow
    const near = d - k.long / 2, level = near < REACH[0]! ? 0 : near < REACH[1]! ? 1 : 2, mesh = this.meshes[kind]![level]!, n = mesh.count++;
    (mesh.instanceMatrix.array as Float32Array).set(at, n * 16); mesh.setColorAt(n, colour); (this.spins[kind]![level]!.array as Float32Array)[n] = spin;
    if (d > 130) return;
    const u = this.under.instanceMatrix.array as Float32Array, o = this.shades++ * 16, w = k.wide * 1.16, l = k.long * 1.07;
    for (let j = 0; j < 16; j++) u[o + j] = at[j]!;
    for (let j = 0; j < 3; j++) { u[o + j]! *= w; u[o + 8 + j]! *= l; }
    u[o + 13]! += 0.012;
  }

  /** `mix`: how far between the last two steps the picture is. */
  update(camera: THREE.Camera, mix: number) {
    const eye = camera.position, look = this.look; camera.getWorldDirection(look); const flat = Math.hypot(look.x, look.z) || 1; look.x /= flat; look.z /= flat;
    this.shades = 0; for (const l of this.meshes) for (const m of l) m.count = 0;
    for (let i = 0; i < this.parked.length; i++) { const p = this.parked[i]!; this.put(p.kind, p.at, p.colour, p.x + p.z, eye, look); }
    if (this.traffic.moving) for (let i = 0; i < this.traffic.cars.length; i++) {
      const c = this.traffic.cars[i]!; if (!c.on) continue;
      const turn = Math.atan2(Math.sin(c.heading - c.ph), Math.cos(c.heading - c.ph));
      this.put(c.kind, this.place(c.kind, c.px + (c.x - c.px) * mix, c.pz + (c.z - c.pz) * mix, c.ph + turn * mix), this.colours[i]!, c.roll, eye, look);
    }
    for (let k = 0; k < this.meshes.length; k++) for (let l = 0; l < 3; l++) {
      const mesh = this.meshes[k]![l]!;
      if (!this.started && !mesh.count) { mesh.count = 1; (mesh.instanceMatrix.array as Float32Array).fill(0, 0, 16); } // sends every shape to the graphics chip before the ride, too small to see
      mesh.visible = mesh.count > 0; if (!mesh.count) continue;
      mesh.instanceMatrix.needsUpdate = mesh.instanceColor!.needsUpdate = this.spins[k]![l]!.needsUpdate = true;
    }
    this.started = true; this.under.count = this.shades; this.under.instanceMatrix.needsUpdate = true;
  }
  private look = new THREE.Vector3();
}
