// The photo look must never get in the way of the ride: no pictures means the plain look.
import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { loadPhotos, PHOTOS } from '../src/render/look';
import { dressed, KINDS, SHAPES, treeGeometry, trunkOf, type Tree } from '../src/render/trees';
import { defaults, load } from '../src/input/settings';

const guide = readFileSync('public/looks/slabs.bin'), picture = { ok: true, blob: async () => new Blob(), arrayBuffer: async () => new Uint8Array(guide).buffer };
const OLD = ['asphalt', 'concrete', 'ramp']; // the worn ground took their place
const answer = (f: (url: string) => unknown) => { vi.stubGlobal('fetch', vi.fn(async (u: string) => f(u))); vi.stubGlobal('createImageBitmap', async () => ({ width: 4, height: 12, close() {} })); vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: (_x: number, _y: number, w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }) }) }) }); };
afterEach(() => vi.unstubAllGlobals());

it('loads each half of the photo look on its own', async () => {
  answer(() => picture);
  expect(Object.keys(await loadPhotos('/', 'photo')).sort()).toEqual([...PHOTOS.filter((p) => !OLD.includes(p)), 'guide'].sort());
  expect((await loadPhotos('/', 'photo')).walls!.image).toMatchObject({ width: 4, height: 4, depth: 3 }); // brick, stone and granite
  expect(Object.keys(await loadPhotos('/', 'sky'))).toEqual(['sky']);
  const half = await loadPhotos('/', 'surfaces'); expect(half).not.toHaveProperty('sky'); for (const p of OLD) expect(half).toHaveProperty(p);
});
it('downloads nothing for the plain look', async () => {
  answer(() => picture);
  expect(await loadPhotos('/', 'plain')).toEqual({});
  expect(fetch).not.toHaveBeenCalled();
});
it('tries once more when the connection drops', async () => {
  let lost = false;
  answer((u) => { if (u.includes('road') && !lost) { lost = true; throw new TypeError('dropped'); } return picture; });
  expect(await loadPhotos('/', 'photo')).toHaveProperty('road'); expect(lost).toBe(true);
});
it('goes back to the plain look when a picture is missing, or is really a web page', async () => {
  answer((u) => (u.includes('grass') ? { ...picture, ok: false } : picture));
  expect(await loadPhotos('/', 'photo')).toEqual({});
  answer(() => picture);
  vi.stubGlobal('createImageBitmap', async () => { throw new Error('not a picture'); });
  expect(await loadPhotos('/', 'photo')).toEqual({});
});
it('remembers the choice', () => {
  expect(defaults(false).photos).toBe(true);
  expect(load(() => ({ getItem: () => '{"photos":false}', setItem() {} }), false).photos).toBe(false);
});
it('keeps every picture small, 1.5 MB in all', () => {
  const sizes = PHOTOS.map((n) => readFileSync(`public/looks/${n}.webp`).length);
  expect(sizes.reduce((a, b) => a + b)).toBeLessThan(1.5e6);
});
it('every kind of tree fits its space: on the ground, as tall as it should be, and leaves above the trunk', () => {
  for (const k of Object.keys(SHAPES) as (keyof typeof SHAPES)[]) for (const level of [0, 1] as const) {
    const [wood, leaves] = treeGeometry(k, level); wood.computeBoundingBox(); leaves.computeBoundingBox();
    const w = wood.boundingBox!, l = leaves.boundingBox!;
    expect(w.min.y).toBeGreaterThan(-0.01); expect(w.max.y).toBeLessThan(1.02);
    expect(l.max.y, k).toBeGreaterThan(0.88); expect(l.max.y, k).toBeLessThan(1.12); expect(l.min.y, k).toBeGreaterThan(k === 'evergreen' ? 0.06 : 0.2); // only an evergreen has branches near the ground
    for (const b of [w, l]) for (const v of [b.min.x, b.min.z, b.max.x, b.max.z]) expect(Math.abs(v), k).toBeLessThan(1.45);
    for (const g of [wood, leaves]) { expect([...g.getAttribute('position').array].every(Number.isFinite)).toBe(true); expect([...g.getAttribute('normal').array].every(Number.isFinite)).toBe(true); }
    expect((wood.index!.count + leaves.index!.count) / 3).toBeLessThan(level ? 700 : 2400);
    // Below the fork there is only the trunk, no wider than it says, so what you see is what the chair bumps into
    const p = wood.getAttribute('position'), mark = wood.getAttribute('wood');
    for (let i = 0; i < p.count; i++) if (mark.getZ(i) >= 0 && p.getY(i) < 0.15) expect(Math.hypot(p.getX(i), p.getZ(i)), k).toBeLessThan(SHAPES[k].trunk * 1.2);
  }
  expect([4, 12, 30].map((h) => +trunkOf(h).toFixed(3))).toEqual([0.148, 0.244, 0.32]);
});
it('a tree looks the same on every visit, and the Green has a mix of colours', () => {
  const t: Tree = [12.3, 0, -45.6, 18, 1]; expect(dressed(t)).toEqual(dressed([...t]));
  expect(dressed([1, 0, 2, 12]).shape).toBe('maple'); // no kind known: a general round tree
  const colours = new Set(Array.from({ length: 60 }, (_, i) => dressed([i * 7.7, 0, i * 3.3, 15, KINDS.indexOf('elm')]).from)); expect(colours.size).toBeGreaterThan(4);
  const small = KINDS.indexOf('small'); expect(dressed([1, 0, 2, 17, small]).tall).toBe(7); expect(dressed([1, 0, 2, 8, small]).tall).toBe(8); // 17 m is the building behind it
  for (let h = 2; h < 35; h += 3) for (let k = 0; k < KINDS.length; k++) { const d = dressed([h, 0, h, h, k]); expect(d.wide).toBeLessThanOrEqual(9); expect(d.full).toBeGreaterThan(0.35); expect(d.full).toBeLessThanOrEqual(1); }
});
