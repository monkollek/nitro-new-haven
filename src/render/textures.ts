// Small ground textures drawn in code, so nothing is downloaded. They repeat, and give a sense of speed.

import * as THREE from 'three';
import type { SurfaceKind } from '../sim/world';
import type { Photos } from './look';

interface Look { base: string; size: number; draw: (g: CanvasRenderingContext2D, n: number, rnd: () => number) => void }

function speckle(g: CanvasRenderingContext2D, n: number, rnd: () => number, count: number, light: number, dark: number, size = 2) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${light * rnd()})` : `rgba(0,0,0,${dark * rnd()})`;
    const s = 0.5 + rnd() * size;
    g.fillRect(rnd() * n, rnd() * n, s, s);
  }
}

const slabs = (joint: string) => (g: CanvasRenderingContext2D, n: number, rnd: () => number) => {
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '255,255,255' : '60,50,40'},${0.05 * rnd()})`;
    g.fillRect((i * n) / 2, (j * n) / 2, n / 2, n / 2);
  }
  speckle(g, n, rnd, 2600, 0.16, 0.1);
  g.strokeStyle = joint; g.lineWidth = 3;
  g.strokeRect(0, 0, n / 2, n / 2); g.strokeRect(n / 2, 0, n / 2, n / 2);
  g.strokeRect(0, n / 2, n / 2, n / 2); g.strokeRect(n / 2, n / 2, n / 2, n / 2);
};

/** The average colour of each kind of ground. */
export const baseColour = (kind: SurfaceKind) => new THREE.Color(LOOKS[kind].base);

const LOOKS: Record<SurfaceKind, Look> = {
  asphalt: { base: '#70747a', size: 4, draw: (g, n, r) => speckle(g, n, r, 7000, 0.16, 0.2) },
  concrete: { base: '#cfcac0', size: 3, draw: slabs('rgba(90,82,72,0.42)') },
  broken: {
    base: '#bdb5a8', size: 3, draw: (g, n, r) => {
      slabs('rgba(60,52,44,0.6)')(g, n, r);
      g.strokeStyle = 'rgba(50,42,36,0.6)'; g.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        let x = r() * n, y = r() * n;
        g.beginPath(); g.moveTo(x, y);
        for (let k = 0; k < 5; k++) g.lineTo((x += (r() - 0.5) * 60), (y += (r() - 0.5) * 60));
        g.stroke();
      }
    },
  },
  brick: {
    base: '#b88f7b', size: 1.6, draw: (g, n, r) => {
      const rows = 16, h = n / rows, w = n / 8;
      for (let j = 0; j < rows; j++) for (let i = -1; i < 9; i++) {
        const v = 0.86 + r() * 0.24;
        g.fillStyle = `rgb(${186 * v},${142 * v},${120 * v})`;
        g.fillRect(i * w + (j % 2 ? w / 2 : 0) + 1, j * h + 1, w - 2, h - 2);
      }
    },
  },
  ramp: {
    base: '#ddd6c8', size: 3, draw: (g, n, r) => {
      speckle(g, n, r, 1800, 0.2, 0.08);
      g.strokeStyle = 'rgba(110,100,88,0.28)'; g.lineWidth = 1.5;
      for (let i = 0; i < n; i += n / 24) { g.beginPath(); g.moveTo(0, i); g.lineTo(n, i); g.stroke(); }
    },
  },
  grass: { base: '#86a06a', size: 4, draw: (g, n, r) => speckle(g, n, r, 9000, 0.16, 0.18, 3) },
};

/** Metres across one photo. */
const ACROSS = { asphalt: 3, concrete: 6, grass: 2.4, ramp: 3 };
let photos: Photos = {};
/** Call before anything is drawn. */
export function usePhotos(p: Photos) { photos = p; made.clear(); }
export const barkPhoto = () => photos.bark;
export const wallPhotos = () => photos.walls;

const made = new Map<SurfaceKind, THREE.MeshLambertMaterial>();

/** One shared material for each kind of ground. Texture coordinates are in metres. */
export function groundMaterial(kind: SurfaceKind): THREE.MeshLambertMaterial {
  const old = made.get(kind);
  if (old) return old;
  const photo = kind in ACROSS ? photos[kind as keyof typeof ACROSS] : undefined;
  if (photo) {
    photo.repeat.setScalar(1 / ACROSS[kind as keyof typeof ACROSS]);
    const m = new THREE.MeshLambertMaterial({ map: photo });
    made.set(kind, m);
    return m;
  }
  const look = LOOKS[kind], n = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n;
  const g = canvas.getContext('2d')!;
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.fillStyle = look.base; g.fillRect(0, 0, n, n);
  look.draw(g, n, rnd);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1 / look.size, 1 / look.size);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const m = new THREE.MeshLambertMaterial({ map });
  made.set(kind, m);
  return m;
}
