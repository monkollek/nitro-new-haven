// What is written on the street signs, and the lamps of the traffic lights. The posts and boxes themselves are part of
// the tiles. All sign faces share one picture, drawn here, and one mesh. All lamps share another.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { lampAt } from '../sim/lamps';

/** x, y, z, the way it faces (0 is north), and which face from the list. */
export type Sign = [number, number, number, number, number];
/** x, y of the middle lamp, z, the way it faces, which of the two streets, and the junction. */
export type Light = [number, number, number, number, number, number];
export interface Fixtures { faces: { kind: string; text: string; w: number; h: number }[]; signs: Sign[]; lights: Light[] }

const GREEN = '#0b6b45', WHITE = '#f6f6f2', RED = '#b3262b', BLACK = '#1d1f20', BLUE = '#2a72d2', CREAM = '#ece8dd', STEEL = '#8a8f91';

function letters(g: CanvasRenderingContext2D, text: string, x: number, y: number, wide: number, high: number) {
  g.font = `bold ${high}px Arial, Helvetica, sans-serif`;
  const w = g.measureText(text).width;
  if (w > wide) g.font = `bold ${(high * wide) / w}px Arial, Helvetica, sans-serif`;
  g.fillText(text, x, y);
}

/** The same plain wheelchair as on the road (pipeline/markings.py). `k` is the dots for each metre of that one. */
function wheelchair(g: CanvasRenderingContext2D, x: number, y: number, k: number) {
  const line = (a: number, b: number, c: number, d: number, wide: number) => { g.lineWidth = wide; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); };
  g.save(); g.translate(x, y); g.scale(k, -k); g.strokeStyle = WHITE;
  g.beginPath(); g.arc(-0.21, 0.68, 0.13, 0, 7); g.fill();
  line(-0.21, 0.5, -0.15, 0, 0.17); line(-0.2, 0.27, 0.24, 0.27, 0.11); line(-0.23, 0, 0.36, 0, 0.17); line(0.3, 0.04, 0.52, -0.5, 0.16); line(0.48, -0.5, 0.72, -0.43, 0.13);
  g.lineWidth = 0.12; g.beginPath(); g.arc(-0.12, -0.27, 0.42, (110 * Math.PI) / 180, (350 * Math.PI) / 180); g.stroke();
  g.restore();
}

/** Plain designs of our own, close to the standard US signs. No logos and no symbols of any company. */
function paint(g: CanvasRenderingContext2D, kind: string, text: string, w: number, h: number) {
  const plate = (back: string, edge: string, inset = 0.035) => {
    const m = Math.min(w, h) * inset * 2;
    g.fillStyle = back; g.fillRect(0, 0, w, h);
    g.strokeStyle = edge; g.lineWidth = m * 0.6; g.strokeRect(m, m, w - 2 * m, h - 2 * m);
  };
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (kind === 'street') { plate(GREEN, WHITE, 0.03); g.fillStyle = WHITE; letters(g, text, w / 2, h * 0.53, w * 0.84, h * 0.66); return; }
  if (kind === 'stop') {
    const eight = (r: number, c: string) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) g.lineTo(w / 2 + r * Math.cos((i + 0.5) * Math.PI / 4), h / 2 + r * Math.sin((i + 0.5) * Math.PI / 4)); g.fill(); };
    g.clearRect(0, 0, w, h); eight(w * 0.541, WHITE); eight(w * 0.5, RED); // eight sides, and nothing in the corners
    g.fillStyle = WHITE; letters(g, 'STOP', w / 2, h * 0.53, w * 0.76, h * 0.34); return;
  }
  if (kind === 'one way') {
    g.fillStyle = BLACK; g.fillRect(0, 0, w, h);
    g.save(); if (text === 'left') { g.translate(w, 0); g.scale(-1, 1); }
    g.fillStyle = WHITE; g.beginPath();
    for (const [x, y] of [[0.05, 0.24], [0.72, 0.24], [0.72, 0.08], [0.96, 0.5], [0.72, 0.92], [0.72, 0.76], [0.05, 0.76]] as const) g.lineTo(x * w, y * h);
    g.fill(); g.restore();
    g.fillStyle = BLACK; letters(g, 'ONE WAY', w * (text === 'left' ? 0.58 : 0.42), h * 0.53, w * 0.58, h * 0.36); return;
  }
  if (kind === 'bus') { // plain letters down both sides of the post, which stands in the middle
    plate(CREAM, CREAM); g.fillStyle = STEEL; g.fillRect(w * 0.42, 0, w * 0.16, h); g.fillStyle = BLACK;
    for (const [word, x, top, step] of [['BUS', 0.2, 0.27, 0.23], ['STOP', 0.8, 0.17, 0.22]] as const) [...word].forEach((c, i) => letters(g, c, w * x, h * (top + i * step), w * 0.26, h * 0.2));
    return;
  }
  if (text.startsWith('RESERVED')) {
    plate(BLUE, WHITE); g.fillStyle = WHITE; wheelchair(g, w * 0.3, h * 0.34, h * 0.2);
    letters(g, 'RESERVED', w * 0.7, h * 0.24, w * 0.4, h * 0.11); letters(g, 'PARKING', w * 0.7, h * 0.36, w * 0.4, h * 0.11);
    letters(g, 'PERMIT', w / 2, h * 0.7, w * 0.62, h * 0.12); letters(g, 'REQUIRED', w / 2, h * 0.84, w * 0.72, h * 0.12); return;
  }
  const ink = text.startsWith('LOADING') ? RED : GREEN;
  plate(WHITE, ink); g.fillStyle = ink;
  const [first = '', ...rest] = text.split(' '), number = /^\d+$/.test(first);
  const rows = number ? [first, ...rest] : text.startsWith('LOADING') ? ['LOADING', 'ZONE', rest.slice(1).join(' ')] : [first, ...rest];
  rows.forEach((r, i) => (number && !i ? letters(g, r, w / 2, h * 0.31, w * 0.7, h * 0.42) : letters(g, r, w / 2, h * (number ? 0.48 + i * 0.17 : (i + 0.75) / (rows.length + 0.5)), w * 0.78, h * 0.2)));
}

/** One picture with every face on it, and where each one is. */
function atlas(faces: Fixtures['faces']) {
  const WIDE = 2048, GAP = 8, at: [number, number, number, number][] = []; let x = GAP, y = GAP, row = 0;
  for (const f of faces) {
    const scale = f.kind === 'street' ? 420 : f.kind === 'one way' ? 380 : 560, w = Math.round(f.w * scale), h = Math.round(f.h * scale); // dots per metre
    if (x + w + GAP > WIDE) { x = GAP; y += row + GAP; row = 0; }
    at.push([x, y, w, h]); x += w + GAP; row = Math.max(row, h);
  }
  const canvas = document.createElement('canvas'), high = THREE.MathUtils.ceilPowerOfTwo(y + row + GAP); canvas.width = WIDE; canvas.height = high;
  const g = canvas.getContext('2d')!; g.fillStyle = '#8b8f90'; g.fillRect(0, 0, WIDE, high);
  faces.forEach((f, i) => { const [fx, fy, w, h] = at[i]!; g.save(); g.translate(fx, fy); g.beginPath(); g.rect(0, 0, w, h); g.clip(); paint(g, f.kind, f.text, w, h); g.restore(); });
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { t, at: at.map(([fx, fy, w, h]) => [fx / WIDE, 1 - (fy + h) / high, w / WIDE, h / high] as const) };
}

function signs({ faces, signs: list }: Fixtures): THREE.Mesh {
  const { t, at } = atlas(faces);
  const g = mergeGeometries(list.map(([x, y, z, turn, n]) => {
    const f = faces[n]!, [u, v, w, h] = at[n]!, p = new THREE.PlaneGeometry(f.w, f.h), uv = p.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, u + uv.getX(i) * w, v + uv.getY(i) * h);
    return p.rotateY(Math.PI - turn).translate(x, y, z); // a plane faces south before it is turned
  }));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'signs';
  return m;
}

export class FixtureModel {
  readonly group = new THREE.Group();
  private lamps: THREE.InstancedMesh;
  private lit: Int8Array;
  private bright = [0xff3a26, 0xffb21f, 0x35f0a0].map((c) => new THREE.Color(c));
  private dark = [0x3a1512, 0x3b2c10, 0x0f3326].map((c) => new THREE.Color(c));

  constructor(private f: Fixtures) {
    this.lamps = new THREE.InstancedMesh(new THREE.CircleGeometry(0.105, 14), new THREE.MeshBasicMaterial(), f.lights.length * 3);
    this.lamps.frustumCulled = false; this.lamps.name = 'lamps';
    this.lit = new Int8Array(f.lights.length).fill(-1);
    const o = new THREE.Object3D();
    f.lights.forEach(([x, y, z, turn], i) => [0.3, 0, -0.3].forEach((up, k) => {
      o.position.set(x + Math.sin(turn) * 0.135, y + up, z - Math.cos(turn) * 0.135); o.rotation.y = Math.PI - turn; o.updateMatrix();
      this.lamps.setMatrixAt(i * 3 + k, o.matrix);
    }));
    this.at(0);
    if (f.signs.length) this.group.add(signs(f));
    if (f.lights.length) this.group.add(this.lamps);
  }

  /** Shows the lights at a moment of the ride. Changes lamps only when a light changes. */
  at(seconds: number) {
    let changed = false;
    for (let i = 0; i < this.lit.length; i++) {
      const l = this.f.lights[i]!, on = lampAt(seconds, l[4], l[5]);
      if (on === this.lit[i]) continue;
      this.lit[i] = on; changed = true;
      for (let k = 0; k < 3; k++) this.lamps.setColorAt(i * 3 + k, k === on ? this.bright[k]! : this.dark[k]!);
    }
    if (changed) this.lamps.instanceColor!.needsUpdate = true;
  }
}
