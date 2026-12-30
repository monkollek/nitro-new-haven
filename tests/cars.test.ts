// The packed car shapes.
import { readFileSync } from 'node:fs';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { expect, it } from 'vitest';
import { readCars } from '../src/render/cars';

it('every car has three lighter and lighter versions of the right size, each part in one place of the picture', async () => {
  await MeshoptDecoder.ready;
  const kinds = readCars(new Uint8Array(readFileSync('public/traffic/cars.bin')));
  expect(kinds.map((k) => k.name).sort()).toEqual(['bus', 'compact', 'coupe', 'hatchback', 'minivan', 'pickup', 'sedan', 'suv', 'wagon']);
  for (const k of kinds) {
    let before = Infinity;
    for (const g of k.levels) {
      const p = g.getAttribute('position'), part = g.getAttribute('part'), uv = g.getAttribute('uv'), i = g.index!; expect(i.count).toBeLessThan(before); before = i.count;
      g.computeBoundingBox(); const b = g.boundingBox!;
      expect(Math.abs(b.max.z - b.min.z - k.long)).toBeLessThan(0.4); expect(Math.abs(b.max.x - b.min.x - k.wide)).toBeLessThan(0.4); expect(Math.abs(b.min.y)).toBeLessThan(0.1);
      for (let n = 0; n < i.count; n++) expect(i.getX(n)).toBeLessThan(p.count);
      for (let n = 0; n < i.count; n += 3) {
        const c = [i.getX(n), i.getX(n + 1), i.getX(n + 2)], u = c.map((j) => uv.getX(j)), v = c.map((j) => uv.getY(j));
        expect(new Set(c.map((j) => part.getX(j))).size).toBe(1);
        if (g !== k.levels[0]) expect(Math.max(...u) - Math.min(...u) + Math.max(...v) - Math.min(...v)).toBeLessThan(0.25); // no smears
      }
    }
  }
});
