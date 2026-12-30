// Draws the test yard. Everything that shares a material is merged into one mesh.

import earcut from 'earcut';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { heightOn, type SurfaceKind } from '../sim/world';
import { BLOCKS, CONES, FENCE_TOP, FRONT, LEVEL_DOOR, POLES, STATIONS, STEP_DOOR, TREES, YARD, yard, type Rect } from '../world/testYard';
import { groundMaterial } from './textures';

const TONES = [0xd9cdbb, 0xc9b9a6, 0xbfc4c2, 0xd4bfae];

/** Flat-shaded triangles from a list of corner positions. */
function mesh(points: number[], uv?: number[], colour?: THREE.Color): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colour) {
    const c = new Float32Array(points.length);
    for (let i = 0; i < c.length; i += 3) colour.toArray(c, i);
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  }
  g.computeVertexNormals();
  return g;
}

/** An upright wall panel from a to b, facing the left side of a -> b when seen from above. */
function panel(ax: number, az: number, bx: number, bz: number, y0a: number, y1a: number, y0b = y0a, y1b = y1a): number[] {
  return [ax, y0a, az, bx, y0b, bz, bx, y1b, bz, ax, y0a, az, bx, y1b, bz, ax, y1a, az];
}

function top(r: Rect, y: number): number[] {
  return [r.x0, y, r.z0, r.x0, y, r.z1, r.x1, y, r.z1, r.x0, y, r.z0, r.x1, y, r.z1, r.x1, y, r.z0];
}

function ground(scene: THREE.Group) {
  const byKind = new Map<SurfaceKind, { p: number[]; uv: number[] }>();
  const into = (k: SurfaceKind) => byKind.get(k) ?? byKind.set(k, { p: [], uv: [] }).get(k)!;
  const add = (k: SurfaceKind, x: number, y: number, z: number) => { const b = into(k); b.p.push(x, y, z); b.uv.push(x, z); };
  for (const q of yard.patches) {
    const tri = earcut(q.points.flat());
    for (let i = 0; i < tri.length; i += 3) {
      const [a, b, c] = [q.points[tri[i]!]!, q.points[tri[i + 1]!]!, q.points[tri[i + 2]!]!];
      const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) < 0; // keep the top side facing up
      for (const v of up ? [a, b, c] : [a, c, b]) add(q.kind, v[0], heightOn(q, v[0], v[1]), v[1]);
    }
  }
  const far = 60;
  const t = top({ x0: YARD.x0 - far, z0: YARD.z0 - far, x1: YARD.x1 + far, z1: YARD.z1 + far }, 0);
  for (let i = 0; i < t.length; i += 3) add('asphalt', t[i]!, -0.002, t[i + 2]!);
  for (const [kind, b] of byKind) {
    const m = new THREE.Mesh(mesh(b.p, b.uv), groundMaterial(kind));
    m.receiveShadow = true;
    scene.add(m);
  }
}

/** Kerb faces, with a pale strip along the top so a change of level can be seen. */
function kerbs(scene: THREE.Group) {
  const face: number[] = [], strip: number[] = [];
  for (const e of yard.edges) {
    const len = Math.hypot(e.bx - e.ax, e.bz - e.az);
    const nx = -(e.bz - e.az) / len, nz = (e.bx - e.ax) / len; // towards the left side, where a positive step is higher
    const e4 = 0.004;
    const [la, lb] = [yard.heightAt(e.ax + (e.bx - e.ax) * 0.01 + nx * e4, e.az + (e.bz - e.az) * 0.01 + nz * e4), yard.heightAt(e.bx - (e.bx - e.ax) * 0.01 + nx * e4, e.bz - (e.bz - e.az) * 0.01 + nz * e4)];
    const [ra, rb] = [la - e.stepA, lb - e.stepB];
    face.push(...panel(e.ax, e.az, e.bx, e.bz, Math.min(la, ra), Math.max(la, ra), Math.min(lb, rb), Math.max(lb, rb)));
    if (Math.max(Math.abs(e.stepA), Math.abs(e.stepB)) > 0.05) {
      const s = e.stepA + e.stepB > 0 ? 1 : -1, w = 0.13, y = 0.003;
      const [ha, hb] = s > 0 ? [la + y, lb + y] : [ra + y, rb + y];
      const [ix, iz] = [nx * w * s, nz * w * s];
      const q = [e.ax, ha, e.az, e.bx, hb, e.bz, e.bx + ix, hb, e.bz + iz, e.ax, ha, e.az, e.bx + ix, hb, e.bz + iz, e.ax + ix, ha, e.az + iz];
      strip.push(...q);
    }
  }
  const pale = new THREE.MeshLambertMaterial({ color: 0xece8df, side: THREE.DoubleSide });
  const dark = new THREE.MeshLambertMaterial({ color: 0xa9a297, side: THREE.DoubleSide });
  const s = new THREE.Mesh(mesh(strip), pale), f = new THREE.Mesh(mesh(face), dark);
  s.receiveShadow = f.receiveShadow = true;
  scene.add(s, f);
}

function buildings(scene: THREE.Group) {
  const parts: THREE.BufferGeometry[] = [];
  const c = new THREE.Color(), trim = new THREE.Color();
  const box = (r: Rect, y0: number, y1: number, colour: THREE.Color) =>
    parts.push(mesh([...panel(r.x0, r.z0, r.x0, r.z1, y0, y1), ...panel(r.x0, r.z1, r.x1, r.z1, y0, y1), ...panel(r.x1, r.z1, r.x1, r.z0, y0, y1), ...panel(r.x1, r.z0, r.x0, r.z0, y0, y1), ...top(r, y1)], undefined, colour));
  BLOCKS.forEach((b, i) => {
    c.set(TONES[b.tone]!); trim.copy(c).multiplyScalar(0.86);
    if (i < 2) return; // the two with doorways are drawn below
    box(b.rect, b.base, b.height, c);
    box({ x0: b.rect.x0, x1: b.rect.x1, z0: b.rect.z0 - 0.12, z1: b.rect.z1 }, b.height - 0.5, b.height + 0.15, trim);
  });
  // Fronts with recessed doorways
  const lintel = 2.7;
  for (const [i, door] of [LEVEL_DOOR, STEP_DOOR].entries()) {
    const b = BLOCKS[i]!, r = b.rect;
    c.set(TONES[b.tone]!); trim.copy(c).multiplyScalar(0.86);
    const mine = FRONT.filter((p) => p[0] >= r.x0 - 0.01 && p[0] <= r.x1 + 0.01);
    const line: [number, number][] = [[r.x0, 1], ...mine.filter((p) => p[0] > r.x0 && p[0] < r.x1), [r.x1, 1]];
    const p: number[] = [];
    for (let k = 0; k + 1 < line.length; k++) p.push(...panel(line[k]![0], line[k]![1], line[k + 1]![0], line[k + 1]![1], 0, k === 0 || k === 4 ? b.height : lintel));
    p.push(...panel(door.x0, 1, door.x1, 1, lintel, b.height));
    p.push(door.x0, lintel, door.z0, door.x1, lintel, door.z0, door.x1, lintel, 1, door.x0, lintel, door.z0, door.x1, lintel, 1, door.x0, lintel, 1); // ceiling
    p.push(...panel(r.x0, r.z0, r.x0, 1, 0, b.height), ...panel(r.x1, 1, r.x1, r.z0, 0, b.height), ...panel(r.x1, r.z0, r.x0, r.z0, 0, b.height), ...top(r, b.height));
    parts.push(mesh(p, undefined, c));
    box({ x0: r.x0, x1: r.x1, z0: r.z0, z1: 1.12 }, b.height - 0.5, b.height + 0.15, trim);
    box({ x0: door.x0 - 0.1, x1: door.x1 + 0.1, z0: 1, z1: 1.35 }, lintel, lintel + 0.18, trim); // small canopy
    const y = yard.heightAt((door.x0 + door.x1) / 2, 0);
    parts.push(mesh(panel(door.x0 + 0.35, door.z0 + 0.02, door.x1 - 0.35, door.z0 + 0.02, y, y + 2.2), undefined, new THREE.Color(i ? 0x6f4a3c : 0x3f5f63)));
  }
  // Fence
  const f = new THREE.Color(0x8f9a94), t = 0.06;
  box({ x0: YARD.x0 - t, x1: YARD.x1 + t, z0: YARD.z0 - 2 * t, z1: YARD.z0 }, 0, FENCE_TOP, f);
  box({ x0: YARD.x0 - 2 * t, x1: YARD.x0, z0: YARD.z0, z1: 15 }, 0, FENCE_TOP, f);
  box({ x0: YARD.x1, x1: YARD.x1 + 2 * t, z0: YARD.z0, z1: 15 }, 0, FENCE_TOP, f);
  const m = new THREE.Mesh(mergeGeometries(parts), new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  m.castShadow = m.receiveShadow = true;
  scene.add(m);
}

function repeated(scene: THREE.Group, g: THREE.BufferGeometry, material: THREE.Material, spots: { x: number; y: number; z: number; s?: number }[]) {
  const m = new THREE.InstancedMesh(g, material, spots.length);
  const t = new THREE.Matrix4();
  spots.forEach((p, i) => m.setMatrixAt(i, t.makeScale(p.s ?? 1, p.s ?? 1, p.s ?? 1).setPosition(p.x, p.y, p.z)));
  m.castShadow = m.receiveShadow = true;
  m.computeBoundingSphere();
  scene.add(m);
}

function furniture(scene: THREE.Group) {
  const at = (x: number, z: number, s = 1) => ({ x, y: yard.heightAt(x, z), z, s });
  const cone = new THREE.LatheGeometry([[0.17, 0], [0.17, 0.04], [0.12, 0.05], [0.03, 0.7], [0, 0.7]].map(([x, y]) => new THREE.Vector2(x, y)), 14);
  repeated(scene, cone, new THREE.MeshLambertMaterial({ color: 0xe8743b }), CONES.map(([x, z]) => at(x, z)));
  const post = new THREE.CylinderGeometry(0.06, 0.06, 1.15, 12).translate(0, 0.575, 0);
  repeated(scene, post, new THREE.MeshLambertMaterial({ color: 0x3e4a4f }), POLES.map(([x, z]) => at(x, z)));
  repeated(scene, new THREE.CylinderGeometry(0.14, 0.22, 2.6, 8).translate(0, 1.3, 0), new THREE.MeshLambertMaterial({ color: 0x7d6552 }), TREES.map(([x, z, s]) => at(x, z, s)));
  const crown = mergeGeometries([
    new THREE.IcosahedronGeometry(1.7, 1).translate(0, 3.7, 0), new THREE.IcosahedronGeometry(1.2, 1).translate(0.8, 4.7, 0.3), new THREE.IcosahedronGeometry(1.15, 1).translate(-0.7, 4.5, -0.5),
  ]);
  repeated(scene, crown, new THREE.MeshLambertMaterial({ color: 0x7f9f6a, flatShading: true }), TREES.map(([x, z, s]) => at(x, z, s)));
}

/** Painted lines and station numbers. */
function paint(scene: THREE.Group) {
  const p: number[] = [];
  const line = (r: Rect) => p.push(...top(r, 0.006));
  for (let x = -86; x < 86; x += 6) if (x + 3 < -12 || x > 0) line({ x0: x, x1: x + 3, z0: 7.94, z1: 8.06 });
  for (let z = -33; z < 0; z += 6) line({ x0: -6.06, x1: -5.94, z0: z, z1: z + 3 });
  for (let i = 0; i < 7; i++) line({ x0: -9.4 + i * 1.12, x1: -8.9 + i * 1.12, z0: 1.3, z1: 3.7 }); // zebra across the side road
  const white = new THREE.MeshLambertMaterial({ color: 0xeceae2 });
  const m = new THREE.Mesh(mesh(p), white);
  m.receiveShadow = true;
  scene.add(m);
  // Numbers share one picture
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128;
  const g = c.getContext('2d')!;
  g.font = '700 92px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  STATIONS.forEach((s, i) => {
    g.fillStyle = '#1f4e5a'; g.beginPath(); g.arc(i * 128 + 64, 64, 60, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.fillText(String(s.n), i * 128 + 64, 70);
  });
  const pos: number[] = [], uv: number[] = [];
  STATIONS.forEach((s, i) => {
    const r = 0.75, y = yard.heightAt(s.x, s.z) + 0.008;
    // Read from the west when on a sidewalk or the road, which is how most rides arrive.
    const q = [[-r, r, 1, 0], [r, r, 1, 1], [r, -r, 0, 1], [-r, -r, 0, 0]] as const;
    for (const k of [0, 1, 2, 0, 2, 3]) { const v = q[k]!; pos.push(s.x + v[0], y, s.z + v[1]); uv.push((i + v[2]) / 8, v[3]); }
  });
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  scene.add(new THREE.Mesh(mesh(pos, uv), new THREE.MeshLambertMaterial({ map, transparent: true })));
}

export function buildYard(): THREE.Group {
  const g = new THREE.Group();
  ground(g); kerbs(g); buildings(g); furniture(g); paint(g);
  g.traverse((o) => { o.matrixAutoUpdate = false; });
  return g;
}
