// Thins the cars from pipeline/cars.py and packs them into public/traffic/cars.bin. Usage: node scripts/build-cars.mjs
//
// Every car has three versions: near, middle and far. All use the same picture, so they match. Sizes are in millimetres.
import { readFileSync, writeFileSync } from 'node:fs';
import { zlibSync } from 'fflate';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';

const TARGET = { car: [2600, 1200, 320], bus: [3200, 1100, 320] };
const STRIDE = 20;
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const cars = JSON.parse(readFileSync('data/car-sizes.json', 'utf8')), all = readFileSync('data/build/cars.bin');
const header = [], parts = []; let at = 0;
const add = (b) => { const r = [at, b.length]; parts.push(b); at += b.length; return r; };
for (const { from, corners, triangles, ...car } of cars) {
  const W = 11, v = new Float32Array(all.buffer.slice(all.byteOffset + from, all.byteOffset + from + corners * W * 4)), i0 = from + corners * W * 4, index = new Uint32Array(all.buffer.slice(all.byteOffset + i0, all.byteOffset + i0 + triangles * 12));
  const levels = TARGET[car.name === 'bus' ? 'bus' : 'car'].map((want, level) => {
    // What a corner looks like counts too: which way it faces, where it is in the picture, and what it belongs to
    const looks = new Float32Array(corners * 6); for (let k = 0; k < corners; k++) { for (let j = 0; j < 5; j++) looks[k * 6 + j] = v[k * W + 3 + j]; looks[k * 6 + 5] = v[k * W + 8]; }
    const weights = level === 0 ? [0.35, 0.35, 0.35, 3, 3, 1] : level === 1 ? [0.15, 0.15, 0.15, 3, 3, 3] : [0.08, 0.08, 0.08, 1.5, 1.5, 3];
    const [few, error] = MeshoptSimplifier.simplifyWithAttributes(index, v, W, looks, 6, weights, null, want * 3, level === 0 ? 0.02 : 0.3, level === 0 ? ['Prune'] : ['Prune', 'Permissive']);
    const packed = new DataView(new ArrayBuffer(few.length * STRIDE)), seen = new Map(), list = []; let n = 0; const out = new Uint32Array(few.length);
    // A triangle whose corners are far apart in the picture would show a smear of it. It takes the colour of one corner instead: of the paintwork if it can
    for (let t = 0; t < few.length; t += 3) {
      const c = [few[t], few[t + 1], few[t + 2]], wide = (j) => Math.max(...c.map((k) => v[k * W + j])) - Math.min(...c.map((k) => v[k * W + j]));
      const smear = level > 0 && (wide(8) > 0 || wide(6) > 0.12 || wide(7) > 0.12);
      const like = c.find((k) => v[k * W + 8] === 0) ?? c[0];
      c.forEach((k, j) => { const key = smear ? `${k} as ${like}` : k; if (!seen.has(key)) { seen.set(key, n++); list.push([k, smear ? like : k]); } out[t + j] = seen.get(key); });
    }
    list.forEach(([k, like], m) => {
      const o = m * STRIDE, g = (j) => v[k * W + j], mm = (j) => Math.round(g(j) * 1000);
      for (let j = 0; j < 3; j++) { packed.setInt16(o + j * 2, mm(j), true); packed.setInt8(o + 12 + j, Math.round(g(3 + j) * 127)); }
      packed.setInt16(o + 6, mm(9), true); packed.setInt16(o + 8, mm(10), true); packed.setUint8(o + 10, v[like * W + 8]);
      packed.setUint16(o + 16, Math.round(v[like * W + 6] * 65535), true); packed.setUint16(o + 18, Math.round(v[like * W + 7] * 65535), true);
    });
    const [remap, unique] = MeshoptEncoder.reorderMesh(out, true, true), bytes = new Uint8Array(packed.buffer, 0, n * STRIDE), sorted = new Uint8Array(unique * STRIDE);
    for (let k = 0; k < n; k++) if (remap[k] !== 0xffffffff) sorted.set(bytes.subarray(k * STRIDE, (k + 1) * STRIDE), remap[k] * STRIDE);
    console.log(car.name.padEnd(10), ['near', 'middle', 'far'][level].padEnd(7), `${triangles} -> ${few.length / 3} triangles, off by at most ${(error * Math.max(car.long, car.high) * 100).toFixed(1)} cm`);
    return { count: unique, indices: out.length, v: add(MeshoptEncoder.encodeVertexBuffer(sorted, unique, STRIDE)), i: add(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(out.buffer), out.length, 4)) };
  });
  header.push({ ...car, levels });
}
const h = Buffer.from(JSON.stringify(header)), size = Buffer.alloc(4); size.writeUInt32LE(h.length);
const file = zlibSync(Buffer.concat([size, h, ...parts]), { level: 9 });
writeFileSync('public/traffic/cars.bin', file); console.log(`public/traffic/cars.bin ${(file.length / 1000).toFixed(0)} KB`);
