// Sends tile files to two background workers. If workers are not available, unpacks here instead: slower, but it works.

import type { Tile } from './tile';
import type { Answer } from './tileWorker';

const WORKERS = 2;

async function here(file: ArrayBuffer): Promise<Tile> {
  const [{ MeshoptDecoder }, { readTile }] = await Promise.all([import('meshoptimizer/decoder'), import('./tile')]);
  await MeshoptDecoder.ready;
  return readTile(file);
}

export function makeUnpacker(): (file: ArrayBuffer) => Promise<Tile> {
  const waiting = new Map<number, { done: (t: Tile) => void; fail: (e: Error) => void }>();
  let workers: Worker[] = [], next = 0;
  try {
    workers = Array.from({ length: WORKERS }, () => new Worker(new URL('./tileWorker.ts', import.meta.url), { type: 'module' }));
  } catch { /* use `here` */ }
  for (const w of workers) {
    w.onmessage = (e: MessageEvent<Answer>) => {
      const a = e.data, p = waiting.get(a.id);
      waiting.delete(a.id);
      if ('tile' in a) p?.done(a.tile); else p?.fail(new Error(a.error));
    };
    // The worker itself did not start. Tiles in hand fail and are asked for again, then unpacked here.
    w.onerror = () => { workers = []; for (const p of waiting.values()) p.fail(new Error('The background worker stopped')); waiting.clear(); };
  }
  return (file) => {
    if (!workers.length) return here(file);
    const id = next++;
    return new Promise((done, fail) => {
      waiting.set(id, { done, fail });
      workers[id % workers.length]!.postMessage({ id, file }, [file]);
    });
  };
}
