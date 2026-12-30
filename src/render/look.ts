// The photo look: small pictures of real ground and a real sky, made by pipeline/looks.py. If they are switched off,
// or do not arrive in time, the game draws its own plain ground and sky instead.

import { unzlibSync } from 'fflate';
import * as THREE from 'three';
import { readGuide, type Guide } from './wear';

export const PHOTOS = ['asphalt', 'concrete', 'grass', 'ramp', 'bark', 'sky', 'walls', 'road', 'slab', 'wear'] as const;
export type Photo = (typeof PHOTOS)[number];
export type Photos = Partial<Record<Photo, THREE.Texture>> & { guide?: Guide };
/** plain: all drawn by us. surfaces and sky: one half of the photo look, for comparing. */
export type LookName = 'photo' | 'surfaces' | 'sky' | 'plain';

const PATIENCE = 4000; // milliseconds to wait for the pictures

export async function loadPhotos(base: string, look: LookName): Promise<Photos> {
  // The worn ground has taken the place of three older ground pictures. They are only for ?look=surfaces
  const old = ['asphalt', 'concrete', 'ramp'], worn = ['road', 'slab', 'wear'];
  const names = PHOTOS.filter((n) => (look === 'photo' ? !old.includes(n) : look === 'sky' ? n === 'sky' : look === 'surfaces' && n !== 'sky' && !worn.includes(n)));
  if (!names.length) return {};
  try {
    const signal = AbortSignal.timeout(PATIENCE);
    /** A dropped connection gets a second try, or one lost picture would take the whole look with it. */
    const get = (file: string) => fetch(base + file, { signal }).catch(() => fetch(base + file, { signal }));
    const guide = look === 'photo' ? get('slabs.bin').then(async (r) => { if (!r.ok) throw new Error('no slab guide'); return readGuide(unzlibSync(new Uint8Array(await r.arrayBuffer()))); }) : undefined;
    const all = await Promise.all(names.map(async (n) => {
      const r = await get(`${n}.webp`);
      if (!r.ok) throw new Error(`no picture for ${n}`);
      const picture = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none' }); // unpacked off the main thread
      if (n === 'walls') return [n, layers(picture)] as const;
      const t = new THREE.Texture(picture);
      t.flipY = false; t.anisotropy = 8;
      if (n !== 'road' && n !== 'slab') t.colorSpace = THREE.SRGBColorSpace; // those two hold brightness, not colour
      if (n !== 'sky' && n !== 'wear') t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.needsUpdate = true;
      return [n, t] as const;
    }));
    return { ...Object.fromEntries(all), ...(guide && { guide: await guide }) };
  } catch { return {}; } // the plain look needs no pictures
}

/** Brick, cut stone and granite come one above the other in one picture. The graphics chip gets them as separate layers. */
function layers(p: ImageBitmap): THREE.Texture {
  const canvas = document.createElement('canvas'), size = p.width; canvas.width = size; canvas.height = p.height;
  const g = canvas.getContext('2d', { willReadFrequently: true })!; g.drawImage(p, 0, 0); p.close();
  const t = new THREE.DataArrayTexture(new Uint8Array(g.getImageData(0, 0, size, canvas.height).data.buffer), size, size, canvas.height / size);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}

/** Looks up the sky photo in a direction. It is a round picture seen from below, so no trigonometry is needed. */
export const SKY_GLSL = `
uniform sampler2D skyPhoto;
vec3 skyTowards(vec3 d) {
  vec2 p = d.y > 0.0 ? d.xz / (1.0 + d.y) : normalize(d.xz);
  // Below the horizon there is no sky, only haze: a blurred horizon, or every cloud would leave a streak
  return textureLod(skyPhoto, p * ${(0.5 / 1.02).toFixed(5)} + 0.5, clamp(-d.y * 60.0, 0.0, 6.0)).rgb * 2.0;
}`;
