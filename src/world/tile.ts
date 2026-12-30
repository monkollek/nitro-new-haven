// Reads one tile file. The layout is written by scripts/build-tiles.mjs: packed with fflate, meshes packed with meshoptimizer.

import { unzlibSync } from 'fflate';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

export interface TileMesh { name: string; count: number; stride: number; vertices: Uint8Array; index: Uint16Array | Uint32Array }
export interface Tile { x: number; z: number; meshes: TileMesh[]; trees: [x: number, y: number, z: number, h: number, kind?: number][]; buildings: string[] }

interface Header extends Omit<Tile, 'meshes'> { meshes: { name: string; count: number; stride: number; indices: number; v: [number, number]; i: [number, number] }[] }

/** Throws if the file is damaged. Call after `MeshoptDecoder.ready`. */
export function readTile(packed: ArrayBuffer): Tile {
  const file = unzlibSync(new Uint8Array(packed));
  const size = new DataView(file.buffer, file.byteOffset, file.byteLength).getUint32(0, true);
  if (size > file.byteLength - 4) throw new Error('Damaged tile: it is cut short');
  const h = JSON.parse(new TextDecoder().decode(file.subarray(4, 4 + size))) as Header;
  const part = ([at, length]: [number, number]) => {
    if (4 + size + at + length > file.byteLength) throw new Error('Damaged tile: it is cut short');
    return file.subarray(4 + size + at, 4 + size + at + length);
  };
  return {
    ...h,
    meshes: h.meshes.map((m) => {
      const vertices = new Uint8Array(m.count * m.stride), long = new Uint32Array(m.indices);
      MeshoptDecoder.decodeVertexBuffer(vertices, m.count, m.stride, part(m.v));
      MeshoptDecoder.decodeIndexBuffer(new Uint8Array(long.buffer), m.indices, 4, part(m.i));
      return { name: m.name, count: m.count, stride: m.stride, vertices, index: m.count < 65536 ? new Uint16Array(long) : long };
    }),
  };
}
