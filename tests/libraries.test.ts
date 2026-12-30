// Checks that the pinned libraries load and work together.
import { describe, expect, it } from 'vitest';
import earcut, { deviation, flatten } from 'earcut';
import { strFromU8, strToU8, unzlibSync, zlibSync } from 'fflate';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { BufferAttribute, BufferGeometry, REVISION } from 'three';

// A 10 x 10 square with a 4 x 4 courtyard: 84 square metres.
const outline = [
  [[0, 0], [10, 0], [10, 10], [0, 10]],
  [[3, 3], [3, 7], [7, 7], [7, 3]],
];

describe('libraries', () => {
  const { vertices, holes, dimensions } = flatten(outline);
  const triangles = earcut(vertices, holes, dimensions);

  it('earcut: triangle area matches outline area, with a hole', () => {
    expect(deviation(vertices, holes, dimensions, triangles)).toBeLessThan(1e-12);
    let area = 0;
    const p = (i: number) => [vertices[2 * i]!, vertices[2 * i + 1]!] as const;
    for (let i = 0; i < triangles.length; i += 3) {
      const [a, b, c] = [p(triangles[i]!), p(triangles[i + 1]!), p(triangles[i + 2]!)];
      area += Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;
    }
    expect(area).toBeCloseTo(84, 9);
  });

  it('meshoptimizer: vertices and triangles survive a round trip into three.js', async () => {
    await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
    const count = vertices.length / 2;
    const position = new Int16Array(count * 4); // 8 bytes a vertex, 16-bit positions
    for (let i = 0; i < count; i++) position.set([vertices[2 * i]! * 100, 0, vertices[2 * i + 1]! * 100, 0], i * 4);
    const index = new Uint32Array(triangles);
    const v = MeshoptEncoder.encodeVertexBuffer(new Uint8Array(position.buffer), count, 8);
    const t = MeshoptEncoder.encodeIndexBuffer(new Uint8Array(index.buffer), index.length, 4);
    const v2 = new Uint8Array(count * 8);
    const t2 = new Uint8Array(index.byteLength);
    MeshoptDecoder.decodeVertexBuffer(v2, count, 8, v);
    MeshoptDecoder.decodeIndexBuffer(t2, index.length, 4, t);
    expect(new Int16Array(v2.buffer)).toEqual(position);
    const tri = (a: Uint32Array) =>
      Array.from({ length: a.length / 3 }, (_, k) => [...a.slice(3 * k, 3 * k + 3)].sort((x, y) => x - y).join()).sort();
    expect(tri(new Uint32Array(t2.buffer))).toEqual(tri(index)); // corners may be rotated within a triangle

    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(new Int16Array(v2.buffer)), 4));
    g.setIndex(new BufferAttribute(new Uint32Array(t2.buffer), 1));
    g.computeBoundingBox();
    expect(g.boundingBox!.max.x).toBe(1000);
  });

  it('fflate: data survives a round trip', () => {
    const text = JSON.stringify({ tile: '0_0', barriers: [] });
    expect(strFromU8(unzlibSync(zlibSync(strToU8(text))))).toBe(text);
  });

  it('three.js is the pinned release', () => {
    expect(REVISION).toBe('186');
  });
});
