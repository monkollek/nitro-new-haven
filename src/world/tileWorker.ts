// Unpacks tiles away from the main thread, so riding never waits for it. Buffers are handed over, not copied.

import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { readTile, type Tile } from './tile';

export type Answer = { id: number; tile: Tile } | { id: number; error: string };

self.onmessage = async (e: MessageEvent<{ id: number; file: ArrayBuffer }>) => {
  const { id, file } = e.data;
  const post = (a: Answer, give: Transferable[] = []) => (self as unknown as Worker).postMessage(a, give);
  try {
    await MeshoptDecoder.ready;
    const tile = readTile(file);
    post({ id, tile }, tile.meshes.flatMap((m) => [m.vertices.buffer as ArrayBuffer, m.index.buffer as ArrayBuffer]));
  } catch (err) {
    post({ id, error: String(err) });
  }
};
