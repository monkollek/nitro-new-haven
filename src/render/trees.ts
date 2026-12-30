// The trees, in their fall colours. Each kind has its own way of branching, its own leaves and its own colours, all drawn
// by us in code. All trees of a kind share two meshes: leaves, and a solid one. The solid one is wood, with small dark cores deep
// in the crown. Those are hardly seen, but nothing behind them has to be drawn, which saves about a third of the trees' cost.
// Which tree is which kind comes from pipeline/trees.py. Those are guesses, a few of them helped by photographs.

import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { addSky } from './haze';
import { barkPhoto } from './textures';

/** Where it stands, how tall it is, and its place in KINDS (none: other). */
export type Tree = [x: number, y: number, z: number, h: number, kind?: number];
export const KINDS = ['other', 'elm', 'maple', 'oak', 'sycamore', 'small', 'pinoak', 'vase', 'evergreen'] as const;
type Kind = (typeof KINDS)[number];

/** A round part of the crown: middle and size. Sideways in half-widths of the tree, upwards in heights. */
type Lump = readonly [x: number, y: number, z: number, wide: number, high: number];
const ring = (n: number, out: number, y: number, wide: number, high: number, turn = 0): Lump[] => Array.from({ length: n }, (_, i) => {
  const a = turn + (i / n) * Math.PI * 2, o = out * (i % 2 ? 0.92 : 1.06), up = y + (i % 3 - 1) * 0.022; return [Math.cos(a) * o, up, Math.sin(a) * o, wide, high];
});

interface Shape {
  /** Where the trunk divides, in heights, and how thick it is there, in half-widths. */
  fork: number; trunk: number;
  /** How steeply limbs leave the trunk: 0 flat, 1 straight up. */
  rise: number;
  /** How many parts of the crown, counted from the first, have a limb of their own from the trunk. */
  limbs: number;
  lumps: Lump[];
  /** Which picture of leaves, how many cards of it near by and far off, and how large. */
  leaf: number; cards: readonly [number, number]; size: readonly [number, number];
  /** Pale, blotched upper limbs. */
  pale?: boolean;
  /** One straight trunk to the top, with limbs all the way up it: the low ones hang, the high ones climb. */
  leader?: boolean;
}
export const SHAPES: Record<Exclude<Kind, 'other'>, Shape> = {
  // A vase: the trunk divides low into steep limbs that arch over at the top and hang a little at the ends
  elm: { fork: 0.24, trunk: 0.044, rise: 0.92, limbs: 6, leaf: 0, cards: [250, 100], size: [0.38, 0.58], lumps: [...ring(6, 0.56, 0.74, 0.36, 0.13), ...ring(3, 0.24, 0.87, 0.36, 0.115, 0.5), ...ring(5, 0.8, 0.6, 0.24, 0.1, 0.3)] },
  // A dense oval on a short trunk
  maple: { fork: 0.22, trunk: 0.042, rise: 0.72, limbs: 6, leaf: 1, cards: [250, 100], size: [0.38, 0.58], lumps: [...ring(6, 0.52, 0.49, 0.42, 0.15), ...ring(5, 0.44, 0.68, 0.42, 0.15, 0.4), [0, 0.84, 0, 0.42, 0.145], [0, 0.6, 0, 0.5, 0.2]] },
  // Broad, on heavy limbs that reach out nearly level
  oak: { fork: 0.23, trunk: 0.05, rise: 0.34, limbs: 7, leaf: 2, cards: [250, 100], size: [0.38, 0.58], lumps: [...ring(7, 0.68, 0.5, 0.34, 0.12), ...ring(5, 0.42, 0.7, 0.4, 0.14, 0.5), [0.05, 0.86, 0, 0.4, 0.13]] },
  // Tall and open, with pale limbs showing between the leaves
  sycamore: { fork: 0.27, trunk: 0.05, rise: 0.6, limbs: 6, leaf: 3, cards: [200, 84], size: [0.4, 0.6], pale: true, lumps: [...ring(6, 0.64, 0.53, 0.32, 0.115), ...ring(5, 0.5, 0.74, 0.34, 0.12, 0.6), [0.08, 0.88, 0.04, 0.34, 0.11]] },
  // The low, round young trees
  small: { fork: 0.24, trunk: 0.036, rise: 0.6, limbs: 5, leaf: 0, cards: [150, 60], size: [0.46, 0.68], lumps: [...ring(5, 0.52, 0.56, 0.42, 0.19), [0, 0.78, 0, 0.52, 0.2]] },
  // One straight trunk, and a crown that narrows towards the top
  pinoak: { fork: 0.26, trunk: 0.046, rise: 0.4, limbs: 16, leaf: 2, cards: [250, 100], size: [0.38, 0.58], leader: true, lumps: [...ring(6, 0.62, 0.465, 0.36, 0.105), ...ring(5, 0.48, 0.59, 0.39, 0.12, 0.5), ...ring(4, 0.27, 0.73, 0.36, 0.125, 0.2), [0, 0.87, 0, 0.27, 0.12]] },
  // A round head on many steep limbs that part low down, like the young street trees on York Street
  vase: { fork: 0.2, trunk: 0.036, rise: 0.96, limbs: 7, leaf: 0, cards: [220, 88], size: [0.38, 0.58], lumps: [...ring(7, 0.55, 0.62, 0.38, 0.17), ...ring(4, 0.28, 0.82, 0.4, 0.14, 0.4), ...ring(5, 0.46, 0.43, 0.27, 0.11, 0.3)] },
  // A dark cone, green all year
  evergreen: { fork: 0.12, trunk: 0.05, rise: 0.5, limbs: 15, leaf: 0, cards: [250, 100], size: [0.34, 0.52], leader: true, lumps: [...ring(6, 0.6, 0.29, 0.38, 0.1), ...ring(5, 0.44, 0.45, 0.36, 0.12, 0.5), ...ring(3, 0.24, 0.62, 0.33, 0.12, 0.2), [0, 0.77, 0, 0.27, 0.12], [0, 0.9, 0, 0.15, 0.1]] },
};

/** How wide each kind grows for its height, how many of its leaves are still on (least, most), and its colours. The colours are guesses, helped by
 * two photographs of the Green: gold and yellow-green elms on 31 October 2009, and rust and gold on 29 October 2024. */
const LOOKS: Record<Kind, { shape: keyof typeof SHAPES; wide: number; full: [number, number]; colours: number[] }> = {
  other: { shape: 'maple', wide: 0.34, full: [0.75, 1], colours: [0xd6a545, 0xc98a42, 0xb87444, 0xb39a50, 0xd8b352, 0xa87848, 0xa09a52] },
  elm: { shape: 'elm', wide: 0.42, full: [0.4, 1], colours: [0xdcb044, 0xe2bc50, 0xcfa446, 0xd8b04c, 0xb4a94e, 0x99a052, 0xbc8a48] },
  maple: { shape: 'maple', wide: 0.38, full: [0.7, 1], colours: [0xcf9256, 0xd8a458, 0xbd7450, 0xd8b45c, 0xc68658] },
  oak: { shape: 'oak', wide: 0.45, full: [0.85, 1], colours: [0xa67a4c, 0x946444, 0xae844e, 0x908452, 0x9c6444] },
  sycamore: { shape: 'sycamore', wide: 0.42, full: [0.6, 0.95], colours: [0xc0a45c, 0xb29456, 0xa6a05c] },
  small: { shape: 'small', wide: 0.46, full: [0.75, 1], colours: [0xac7464, 0xa06a5e, 0xc0965e, 0xb08a5c] },
  pinoak: { shape: 'pinoak', wide: 0.36, full: [0.8, 1], colours: [0x9c7450, 0x8e6a4e, 0xa67f52, 0x8c7850, 0xa08a56] },
  vase: { shape: 'vase', wide: 0.46, full: [0.75, 1], colours: [0xc89c54, 0xb98a52, 0xd0ac58, 0xa9785a, 0xaea05a, 0x98995a] },
  evergreen: { shape: 'evergreen', wide: 0.32, full: [1, 1], colours: [0x6b7a50, 0x60704a] },
};
/** An ornamental that the height data makes taller than this stands so close to a building that the building was measured. It is drawn this high instead. */
const TOO_TALL = 12, ORNAMENTAL = 7;
const WIDEST = 9, NARROWEST = 1.6;

const random = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
/** How thick a trunk is at the height of the chair: the same as in the ride data, scripts/build-tiles.mjs. */
export const trunkOf = (h: number) => Math.min(0.32, 0.1 + h * 0.012);
const part = (v: number) => Math.abs(v) % 1;

/** What one tree looks like: the same on every visit. */
export function dressed([x, , z, height, k = 0]: Tree) {
  const h = KINDS[k] === 'small' && height > TOO_TALL ? ORNAMENTAL : height;
  const look = LOOKS[KINDS[k] ?? 'other'], a = part(x * 7.13 + z * 3.71), b = part(x * 2.37 + z * 9.19), c = part(x * 5.77 - z * 1.93);
  const n = look.colours.length, i = Math.floor(a * n) % n;
  return { shape: look.shape, tall: h, wide: Math.min(WIDEST, Math.max(NARROWEST, h * look.wide * (0.94 + c * 0.12))), full: look.full[0] + (look.full[1] - look.full[0]) * Math.sqrt(b), from: look.colours[i]!, to: look.colours[(i + 1 + Math.floor(c * (n - 1))) % n]!, mix: b * 0.6 };
}

// ---- Leaves

const CELL = 512, SHEET = CELL * 2;
type Pen = CanvasRenderingContext2D;
/** Outlines of a leaf `r` long from its middle to its tip, pointing along x. */
export const LEAVES: ((g: Pen, r: number) => void)[] = [
  (g, r) => { g.moveTo(-r, 0); g.quadraticCurveTo(-r * 0.35, -r * 0.72, r, 0); g.quadraticCurveTo(-r * 0.35, r * 0.72, -r, 0); }, // elm: a plain pointed oval
  (g, r) => star(g, r, 5, 0.42, 2.5), // maple: five sharp points
  (g, r) => { // oak: long, with rounded lobes
    g.moveTo(-r, 0); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const f = s < 0 ? i : 3 - i, x = (-0.7 + f * 0.45) * r, w = [0.3, 0.52, 0.56, 0.36][f]! * r * s; g.lineTo(x - 0.16 * r * -s, w * 0.42); g.quadraticCurveTo(x, w * 1.35, x + 0.16 * r * -s, w * 0.42); if (s < 0 && i === 3) g.lineTo(r, 0); }
  },
  (g, r) => star(g, r, 5, 0.62, 2.7), // sycamore: broad, with shallow points
];
function star(g: Pen, r: number, points: number, deep: number, spread: number) {
  g.moveTo(-r * 0.8, 0);
  for (let i = 0; i < points; i++) {
    const a = ((i / (points - 1)) * 2 - 1) * spread * 0.84, long = r * (1 - 0.28 * Math.abs(i / (points - 1) - 0.5) * 2), half = (spread * 0.84) / (points - 1);
    if (i) g.lineTo(Math.cos(a - half) * r * deep, Math.sin(a - half) * r * deep);
    g.lineTo(Math.cos(a) * long, Math.sin(a) * long);
  }
}

/** Four round clusters of leaves on a clear background, one for each outline. Nearly white: each tree brings its own colour. */
function leafSheet(): THREE.DataTexture {
  const canvas = document.createElement('canvas'), r = random(5);
  canvas.width = canvas.height = SHEET;
  const g = canvas.getContext('2d', { willReadFrequently: true })!, COUNT = [520, 330, 330, 250], LONG = [[13, 8], [18, 9], [20, 9], [22, 10]] as const;
  LEAVES.forEach((outline, cell) => {
    const n = COUNT[cell]!;
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * CELL * (0.33 + 0.045 * Math.sin(a * 3 + cell) + 0.05 * Math.sin(a * 5 + cell * 2)), long = LONG[cell]![0] + r() * LONG[cell]![1], light = (0.62 + 0.38 * (i / n)) * (0.86 + 0.14 * r()), warm = r();
      g.save();
      g.translate(((cell % 2) + 0.5) * CELL + Math.cos(a) * d, ((cell >> 1) + 0.5) * CELL + Math.sin(a) * d);
      g.rotate(a + (r() - 0.5) * 3); g.scale(1, 0.6 + r() * 0.4); // some are seen at a slant
      g.fillStyle = `rgb(${255 * light},${(246 - warm * 34) * light},${(236 - warm * 50) * light})`;
      g.beginPath(); outline(g, long); g.closePath(); g.fill();
      g.strokeStyle = `rgba(90,50,20,${0.22 * light})`; g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(-long, 0); g.lineTo(long * 0.8, 0); g.stroke();
      g.restore();
    }
  });
  // Clear pixels get the leaves' average colour, or far leaves would have dark edges
  const p = g.getImageData(0, 0, SHEET, SHEET).data, sum = [0, 0, 0]; let n = 0;
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]! > 250) { n++; for (let k = 0; k < 3; k++) sum[k]! += p[i + k]!; }
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]! < 128) for (let k = 0; k < 3; k++) p[i + k] = sum[k]! / n;
  const t = new THREE.DataTexture(new Uint8Array(p.buffer), SHEET, SHEET);
  t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = true; t.anisotropy = 4;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function brown(): THREE.DataTexture {
  const t = new THREE.DataTexture(new Uint8Array([118, 104, 90, 255]), 1, 1); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t;
}

/** Wood is as thick near the ground as the ride data says. Cores shrink away in a tree that has lost many of its leaves. */
const SOLID_GLSL = `vWood = wood;
  if (wood.z < 0.0) transformed = mix(mid, position, smoothstep(0.5, 0.95, full.x));
  else transformed.xz *= mix(full.y, 1.0, smoothstep(0.1, 0.34, position.y));`;
const GLOW = 'totalEmissiveRadiance += diffuseColor.rgb * 0.2;'; // leaves let some light through

function woodMaterial(sheet: THREE.Texture): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true }), bark = barkPhoto() ?? brown();
  m.onBeforeCompile = (s) => {
    addSky(s); s.uniforms.bark = { value: bark }; s.uniforms.sheet = { value: sheet };
    s.vertexShader = s.vertexShader
      // wood is (round, up, pale, shade), or (place on the leaf sheet, -1, 0) for a core
      .replace('#include <common>', '#include <common>\nattribute vec4 wood; attribute vec3 mid; attribute vec2 full; varying vec4 vWood;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${SOLID_GLSL}`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D bark; uniform sampler2D sheet; varying vec4 vWood;')
      .replace('#include <color_fragment>', `vec3 barkHere = texture2D(bark, vWood.xy).rgb; vec4 leafHere = texture2D(sheet, vWood.xy);
        if (vWood.z < 0.0) diffuseColor.rgb *= vColor.rgb * mix(vec3(0.3), leafHere.rgb, smoothstep(0.3, 0.7, leafHere.a));
        else diffuseColor.rgb = mix(mix(barkHere, vec3(barkHere.g), 0.55) * 0.8, vec3(0.50, 0.48, 0.40) * (0.75 + 1.2 * barkHere.g), vWood.z * smoothstep(0.08, 0.16, barkHere.g + 0.03 * sin(vWood.y * 9.0))) * vWood.w;`)
      .replace('#include <emissivemap_fragment>', `if (vWood.z < 0.0) ${GLOW}`);
  };
  m.customProgramCacheKey = () => 'wood';
  return m;
}

function leafMaterial(sheet: THREE.Texture): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ map: sheet, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.5, alphaToCoverage: true });
  // Soft edges must not make holes in the picture itself, or the page behind the game shines through
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.OneFactor; m.blendDst = THREE.ZeroFactor; m.blendSrcAlpha = THREE.ZeroFactor; m.blendDstAlpha = THREE.OneFactor;
  m.onBeforeCompile = (s) => {
    addSky(s);
    s.vertexShader = s.vertexShader
      // A card falls away when the tree has lost that share of its leaves
      .replace('#include <common>', '#include <common>\nattribute float pick; attribute vec2 full;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nif (pick > full.x) transformed = vec3(0.0, 0.3, 0.0);');
    s.fragmentShader = s.fragmentShader
      // Both sides of a card are lit as the part of the treetop it sits on, not as a flat sheet
      .replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'))
      // Cards vanish when seen exactly from the side. Small, blurred leaves would thin out with distance
      .replace('#include <map_fragment>', `#include <map_fragment>
        vec3 leafFace = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
        vec2 leafAt = vMapUv * ${SHEET}.0; vec2 leafX = dFdx(leafAt), leafY = dFdy(leafAt);
        diffuseColor.a *= smoothstep(0.14, 0.38, abs(dot(leafFace, normalize(vViewPosition)))) * (1.0 + 0.25 * max(0.0, 0.5 * log2(max(dot(leafX, leafX), dot(leafY, leafY)))));`)
      .replace('#include <emissivemap_fragment>', GLOW);
  };
  m.customProgramCacheKey = () => 'leaves';
  return m;
}

const CORE = 0.54; // the size of a solid core, as a share of its part of the crown

/** Collects the corners of one tree. */
class Maker {
  p: number[] = []; n: number[] = []; c: number[] = []; index: number[] = [];
  /** Only for the solid mesh. */
  wood: number[] = []; mid: number[] = [];
  /** Only for leaves: where on the sheet, and when each card falls. */
  uv: number[] = []; pick: number[] = [];
  private x = new THREE.Vector3(); private y = new THREE.Vector3(); private t = new THREE.Vector3(); private q = new THREE.Vector3();
  constructor(private tall: number) {} // heights in half-widths, about: limbs are round in a real tree, not in these squashed units

  /** A limb through these points, thinning from r0 to r1. */
  limb(points: THREE.Vector3[], r0: number, r1: number, sides: number, pale: (y: number) => number) {
    const first = this.p.length / 3, T = this.tall; let up = 0;
    points.forEach((a, i) => {
      const b = points[Math.min(i + 1, points.length - 1)]!, before = points[Math.max(i - 1, 0)]!, f = i / (points.length - 1), r = r0 + (r1 - r0) * f;
      this.t.subVectors(b, before); this.t.y *= T; this.t.normalize();
      this.x.set(1, 0, 0); if (Math.abs(this.t.x) > 0.9) this.x.set(0, 0, 1);
      this.y.crossVectors(this.t, this.x).normalize(); this.x.crossVectors(this.y, this.t).normalize();
      if (i) up += Math.hypot(a.x - before.x, (a.y - before.y) * T, a.z - before.z);
      for (let k = 0; k <= sides; k++) {
        const g = (k / sides) * Math.PI * 2; this.q.set(0, 0, 0).addScaledVector(this.x, Math.cos(g)).addScaledVector(this.y, Math.sin(g));
        this.p.push(a.x + this.q.x * r, a.y + (this.q.y * r) / T, a.z + this.q.z * r); this.n.push(this.q.x, this.q.y, this.q.z);
        this.c.push(1, 1, 1); this.wood.push((k / sides) * 2, up * 3, pale(a.y), a.y < 0.45 ? 1 : 0.82); this.mid.push(0, 0, 0);
      }
      if (i) for (let k = 0; k < sides; k++) { const o = first + (i - 1) * (sides + 1) + k, e = o + sides + 1; this.index.push(o, o + 1, e, e, o + 1, e + 1); }
    });
  }

  /** One card of leaves at `at`, facing roughly `out`. */
  card(at: THREE.Vector3, out: THREE.Vector3, size: number, cell: number, pick: number, shade: number, r: () => number) {
    const { x, y, q } = this, T = this.tall, first = this.p.length / 3, face = this.t.copy(out).add(q.set(r() - 0.5, r() - 0.5, r() - 0.5).multiplyScalar(1.3)).normalize();
    x.set(-face.z, 0, face.x).normalize(); y.crossVectors(face, x);
    const turn = r() * Math.PI * 2, s = (size / 2) * (0.8 + r() * 0.4), warm = r(); // some of a tree turns before the rest
    for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
      const cu = (u * Math.cos(turn) - v * Math.sin(turn)) * s, cv = (u * Math.sin(turn) + v * Math.cos(turn)) * s, dx = x.x * cu + y.x * cv, dy = x.y * cu + y.y * cv, dz = x.z * cu + y.z * cv;
      this.p.push(at.x + dx, at.y + dy / T, at.z + dz); this.uv.push(((cell % 2) + (u + 1) / 2) / 2, ((cell >> 1) + (v + 1) / 2) / 2);
      q.set(out.x + dx * 0.5, out.y + dy * 0.5, out.z + dz * 0.5).normalize(); this.n.push(q.x, q.y, q.z);
      this.c.push(shade * (0.94 + warm * 0.14), shade * (1.1 - warm * 0.22), shade); this.pick.push(pick);
    }
    this.index.push(first, first + 1, first + 2, first, first + 2, first + 3);
  }

  /** A solid core inside one part of the crown. */
  core([x, y, z, wide, high]: Lump, size: number, cell: number) {
    const g = new THREE.IcosahedronGeometry(1, 0), p = g.getAttribute('position'), first = this.p.length / 3;
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i), b = p.getY(i), c = p.getZ(i); this.p.push(x + a * wide * size, y + b * high * size, z + c * wide * size); this.n.push(a, b, c);
      const shade = 0.9 * (0.76 + 0.24 * b), turn = i * 2.1 + Math.floor(i / 3) * 0.7; this.c.push(shade, shade * 0.97, shade * 0.94); // each face shows the thick middle of a cluster
      this.wood.push(((cell % 2) + 0.5 + Math.cos(turn) * 0.3) / 2, ((cell >> 1) + 0.5 + Math.sin(turn) * 0.3) / 2, -1, 0); this.mid.push(x, y, z); this.index.push(first + i);
    }
  }

  build() {
    const g = new THREE.BufferGeometry();
    for (const [name, list, size] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['wood', this.wood, 4], ['mid', this.mid, 3], ['uv', this.uv, 2], ['pick', this.pick, 1]] as const) if (list.length) g.setAttribute(name, new THREE.Float32BufferAttribute(list, size));
    g.setIndex(this.index); return g;
  }
}

/** One kind of tree as [wood, leaves], near by (0) or far off (1): 1 high, and 1 from the trunk to the widest leaves. */
export function treeGeometry(name: keyof typeof SHAPES, level: 0 | 1): [THREE.BufferGeometry, THREE.BufferGeometry] {
  const s = SHAPES[name], r = random(23 + s.leaf), T = 2.4, m = new Maker(T), leaves = new Maker(T), near = level === 0, V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const pale = (y: number) => (s.pale ? THREE.MathUtils.smoothstep(y, 0.12, 0.5) : 0), sides = near ? 7 : 4;
  // The trunk, a little wider at the ground
  if (s.leader) m.limb(near ? [V(0, 0, 0), V(0, 0.03, 0), V(0.006, s.fork, 0.004), V(-0.004, 0.5, 0.004), V(0, 0.72, 0), V(0, 0.92, 0)] : [V(0, 0, 0), V(0, 0.4, 0), V(0, 0.9, 0)], s.trunk, s.trunk * 0.12, sides, pale);
  else m.limb([V(0, 0, 0), V(0, 0.03, 0), V(0.006, s.fork * 0.6, 0.004), V(0, s.fork + 0.03, 0)], s.trunk, s.trunk * 0.9, sides, pale);
  // Limbs from the trunk to the first ring of the crown, curving the way this kind does. The other parts hang on boughs of those
  const main: THREE.Vector3[][] = [];
  s.lumps.forEach(([x, y, z, wide, high], i) => {
    const first = i < s.limbs, end = V(x * 0.98, y + high * 0.3, z * 0.98); let points: THREE.Vector3[], thick = s.trunk * (s.leader ? 0.42 - 0.3 * y : first ? 0.5 : 0.24) * (0.85 + r() * 0.3);
    if (!near && (!first || (s.leader && i % 2))) return;
    if (first) {
      const start = s.leader ? y + (0.5 - y) * 0.3 : s.fork * (0.82 + r() * 0.2), reach = end.y - start, sway = (r() - 0.5) * 0.22, f = (k: number, up: number) => V((x - z * sway) * k, start + reach * up, (z + x * sway) * k);
      points = near ? [V(0, start, 0), f(0.16, 0.12 + s.rise * 0.16), f(0.42, 0.3 + s.rise * 0.32), f(0.72, 0.62 + s.rise * 0.24), end] : [V(0, start, 0), f(0.4, 0.3 + s.rise * 0.32), end];
      main.push(points);
    } else {
      const from = main.reduce((a, l) => (l[2]!.distanceToSquared(end) < a.distanceToSquared(end) ? l[2]! : a), main[0]![2]!), mid = from.clone().lerp(end, 0.5); mid.y += (r() - 0.2) * 0.04; mid.x += (r() - 0.5) * 0.08; mid.z += (r() - 0.5) * 0.08;
      points = [from.clone(), mid, end];
    }
    m.limb(points, thick, thick * 0.25, near ? 5 : 3, pale);
    if (near) for (let k = 0; k < 4; k++) { // smaller boughs, out to the leaves
      const g = r() * Math.PI * 2, n = Math.min(points.length - 2, (first ? 2 : 0) + (k % 2)), from = points[n]!.clone().lerp(points[n + 1]!, r() * 0.8), to = V(x + Math.cos(g) * wide * 0.8, y + (r() - 0.2) * high * 0.9, z + Math.sin(g) * wide * 0.8), mid = from.clone().lerp(to, 0.5); mid.y += 0.02;
      m.limb([from, mid, to], thick * (first ? 0.3 : 0.45), thick * 0.08, 3, pale);
    }
  });
  // Leaves, spread evenly round each part, with a few darker ones inside
  const area = s.lumps.reduce((a, l) => a + l[3] * l[3], 0), at = V(0, 0, 0), dir = V(0, 0, 0), size = s.size[level];
  for (const l of s.lumps) m.core(l, CORE, s.leaf);
  for (const l of s.lumps) for (let i = 0, all = Math.max(3, Math.round((s.cards[level] * l[3] ** 2) / area)); i < all; i++) {
    const up = 1 - (2 * i + 1) / all, a = i * 2.39996 + r() * 0.5, flat = Math.sqrt(1 - up * up), inside = i % 5 === 2, k = (inside ? 0.4 : 0.8 + r() * 0.2) * (up > 0.6 ? 0.8 : 1) * (near ? 1 : 0.86); // nothing floats above the tree
    dir.set(Math.cos(a) * flat, up, Math.sin(a) * flat); at.set(l[0] + dir.x * l[3] * k, l[1] + dir.y * l[4] * k, l[2] + dir.z * l[3] * k);
    if (!inside && s.lumps.some((o) => o !== l && Math.hypot((at.x - o[0]) / o[3], (at.y - o[1]) / o[4], (at.z - o[2]) / o[3]) < 0.6)) continue; // hidden inside another part
    leaves.card(at, dir, size, s.leaf, r(), (inside ? (near ? 0.55 : 0.8) : 0.92 + r() * 0.16) * (0.66 + 0.34 * THREE.MathUtils.smoothstep(at.y, 0.36, 0.86)), r);
  }
  return [m.build(), leaves.build()];
}

// ---- The simple treetops of the plain look

/** The round parts of a simple treetop: middle and radius. */
const LUMPS = [[0, -0.12, 0, 0.62], [0.3, 0.3, 0.12, 0.44], [-0.3, 0.24, -0.2, 0.42], [0, 0.62, 0, 0.34]] as const;

/** All trees now loaded. The lists are refilled when a tile comes or goes, never in between. */
export class Trees {
  readonly group = new THREE.Group();
  /** Near and far: the meshes of each shape. Leafy: wood, leaves. Simple: trunk, top. */
  private levels: Map<string, THREE.InstancedMesh[]>[];
  private m = new THREE.Matrix4(); private q = new THREE.Quaternion(); private up = new THREE.Vector3(0, 1, 0); private p = new THREE.Vector3(); private s = new THREE.Vector3(); private tint = new THREE.Color(); private other = new THREE.Color();

  constructor(private most: number, private leafy: boolean) {
    const add = (g: THREE.BufferGeometry, material: THREE.Material, level: number) => {
      const mesh = new THREE.InstancedMesh(g, material, most);
      mesh.count = 0; mesh.frustumCulled = false; // they are spread all round the chair
      mesh.castShadow = mesh.receiveShadow = level === 0;
      this.group.add(mesh);
      return mesh;
    };
    if (leafy) {
      const sheet = leafSheet(), wood = woodMaterial(sheet), leaves = leafMaterial(sheet);
      this.levels = ([0, 1] as const).map((level) => new Map((Object.keys(SHAPES) as (keyof typeof SHAPES)[]).map((k) => {
        const full = new THREE.InstancedBufferAttribute(new Float32Array(most * 2), 2);
        const pair = treeGeometry(k, level).map((g, i) => { g.setAttribute('full', full); const mesh = add(g, i ? leaves : wood, level); mesh.renderOrder = i; return mesh; }); // leaves last: those hidden behind something are then skipped
        pair[1]!.instanceMatrix = pair[0]!.instanceMatrix; pair[1]!.instanceColor = pair[0]!.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(most * 3), 3);
        return [k, pair];
      })));
      return;
    }
    const round = (detail: number) => mergeGeometries(LUMPS.map(([x, y, z, r]) => new THREE.IcosahedronGeometry(r, detail).translate(x, y, z))), photo = barkPhoto();
    photo?.repeat.set(2, 3);
    const bark = new THREE.MeshLambertMaterial(photo ? { map: photo } : { color: 0x7d6552 }), plain = new THREE.MeshLambertMaterial({ flatShading: true });
    this.levels = [0, 1].map((level) => new Map([['simple', [add(new THREE.CylinderGeometry(0.7, 1, 1, level ? 4 : 8, 1, level > 0).translate(0, 0.5, 0), bark, level), add(round(1 - level), plain, level)]]]));
  }

  fill(near: Iterable<Tree[]>, far: Iterable<Tree[]>) {
    [near, far].forEach((lists, level) => {
      const meshes = this.levels[level]!;
      for (const pair of meshes.values()) for (const m of pair) m.count = 0;
      for (const list of lists) for (const tree of list) {
        const [x, y, z, h] = tree, d = dressed(tree), [trunk, top] = meshes.get(this.leafy ? d.shape : 'simple')! as [THREE.InstancedMesh, THREE.InstancedMesh], n = top.count;
        if (n >= this.most) continue;
        this.q.setFromAxisAngle(this.up, x * 12.9 + z * 7.3); // turned differently, but the same on every visit
        this.tint.setHex(d.from).lerp(this.other.setHex(d.to), d.mix);
        if (this.leafy) {
          this.m.compose(this.p.set(x, y - 0.12, z), this.q, this.s.set(d.wide, d.tall + 0.12, d.wide));
          (top.geometry.getAttribute('full') as THREE.InstancedBufferAttribute).setXY(n, d.full, trunkOf(h) / (SHAPES[d.shape].trunk * d.wide));
        } else {
          const thick = trunkOf(h), H = d.tall, wide = Math.min(7.5, Math.max(1.6, H * 0.34));
          trunk.setMatrixAt(n, this.m.compose(this.p.set(x, y - 0.2, z), this.q, this.s.set(thick, H * 0.55, thick)));
          this.m.compose(this.p.set(x, y + H * 0.64, z), this.q, this.s.set(wide, (H * 0.36) / 0.96, wide));
        }
        top.setMatrixAt(n, this.m); top.setColorAt(n, this.tint); trunk.count = top.count = n + 1;
      }
      for (const pair of meshes.values()) for (const m of pair) { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; const f = m.geometry.getAttribute('full'); if (f) f.needsUpdate = true; }
    });
  }
}
