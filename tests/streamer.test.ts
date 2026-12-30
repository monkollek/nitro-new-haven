// Loading and unloading tiles, with pretend downloads.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { LEVELS, Quality } from '../src/render/quality';
import type { Manifest } from '../src/world/street';
import { FAR, NEAR, REACH, Streamer, type Hooks } from '../src/world/streamer';
import type { Tile } from '../src/world/tile';

const m = JSON.parse(readFileSync('public/world/manifest.json', 'utf8')) as Manifest;
const settle = () => new Promise((r) => setTimeout(r, 0));

function setUp(over: Partial<Hooks> = {}) {
  const onScreen = new Map<object, boolean>(), asked: string[] = [];
  const s = new Streamer(m.tiles, m.tile, {
    download: async (f) => { asked.push(f); return new ArrayBuffer(8); },
    unpack: async () => ({ x: 0, z: 0, meshes: [], trees: [], buildings: [] }) as Tile,
    add: () => { const o = {}; onScreen.set(o, true); return { show: (on) => { onScreen.set(o, on); }, remove: () => { expect(onScreen.delete(o)).toBe(true); } }; },
    ...over,
  });
  const run = async (x: number, z: number, vx = 0, vz = 0, frames = 80) => { for (let i = 0; i < frames; i++) { s.update(x, z, vx, vz, 1e9); await settle(); } };
  return { s, run, onScreen, asked };
}
const O = m.junctions[0]!, E = m.junctions[2]!;

describe('streaming', () => {
  it('has near versions close by, far ones out to the haze, and shows only one of the two', async () => {
    const { s, run, onScreen } = setUp();
    await run(O.x, O.z);
    for (const t of s.slots) {
      if (t.distance <= REACH.near) expect(t.shown[NEAR]).not.toBeNull();
      if (t.distance <= REACH.far) expect(t.shown[FAR]).not.toBeNull();
    }
    const seen = [...onScreen.values()].filter(Boolean).length;
    expect(seen).toBe(s.have(FAR)); // a near version hides its far one
  });

  it('riding down the street and back loads ahead, unloads behind, and leaks nothing', async () => {
    const { s, run, onScreen } = setUp();
    await run(O.x, O.z);
    const start = s.have(NEAR) + s.have(FAR), first = { ...s.count };
    expect(onScreen.size).toBe(start);
    const [vx, vz] = [((E.x - O.x) / 278) * 20.1, ((E.z - O.z) / 278) * 20.1];
    for (const way of [1, -1]) for (let i = 0; i <= 40; i++) {
      const f = way > 0 ? i / 40 : 1 - i / 40, x = O.x + (E.x - O.x) * f, z = O.z + (E.z - O.z) * f;
      await run(x, z, vx * way, vz * way, 12);
      expect(s.drawnAt(x, z)).toBe(true);
      expect(onScreen.size).toBe(s.have(NEAR) + s.have(FAR));
    }
    expect(s.count.removed).toBeGreaterThan(10);
    expect(s.count.added).toBeGreaterThan(first.added + 10);
    await run(O.x, O.z);
    expect(s.count.failed).toBe(0);
  });

  it('downloads near files 300 m ahead of a nitro ride', async () => {
    const { s, run } = setUp();
    await run(O.x, O.z, 20.1 * 0.87, 20.1 * 0.49);
    for (const t of s.slots) if (t.distance < 300) expect(t.file !== null || t.shown[NEAR] !== null).toBe(true);
  });

  it('a missing or damaged tile is tried three times, then left out, and the rest still comes', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const bad = m.tiles.find((t) => Math.hypot(t.x - O.x, t.z - O.z) < 80)!, tries: string[] = [];
    const { s, run } = setUp({ download: async (f) => { if (f === bad.far.file || f === bad.near.file) { tries.push(f); throw new Error('gone'); } return new ArrayBuffer(8); } });
    const ready = s.first(25, 120);
    await run(O.x, O.z);
    await ready; // the start screen is not held up
    expect(tries.length).toBe(6);
    expect(s.count.failed).toBe(2);
    expect(s.have(FAR)).toBeGreaterThan(20);
    expect(s.drawnAt(bad.x, bad.z)).toBe(true); // so the chair is not slowed there for ever
    warn.mockRestore();
  });

  it('says when a picture is late, so the chair can slow down', async () => {
    const { s, run } = setUp({ download: () => new Promise(() => {}) });
    await run(O.x, O.z, 0, 0, 3);
    expect(s.drawnAt(O.x, O.z)).toBe(false);
    expect(s.drawnAt(9999, 0)).toBe(true);
  });

  it('keeps to its time budget, but always moves on', async () => {
    const { s, run } = setUp();
    for (let i = 0; i < 6; i++) { s.update(O.x, O.z, 0, 0, 0); await settle(); }
    let before = s.count.added;
    for (let i = 0; i < 10; i++) { s.update(O.x, O.z, 0, 0, 0); expect(s.count.added - before).toBeLessThanOrEqual(2); before = s.count.added; await settle(); }
    await run(O.x, O.z);
    expect(s.count.added).toBeGreaterThan(20);
  });
});

describe('picture quality', () => {
  const feed = (q: Quality, ms: (level: number) => number, seconds: number) => { for (let t = 0; t < seconds * 1000;) { const d = ms(q.level); q.add(d); t += d; } };
  it('stays sharp at 60 fps', () => { const q = new Quality(); feed(q, () => 16.7, 60); expect(q.level).toBe(0); });
  it('drops when pixels are what is slow', () => { const q = new Quality(); feed(q, (l) => 30 * LEVELS[l]! ** 2 + 3, 10); expect(q.level).toBeGreaterThan(0); });
  it('goes back to sharp if fewer pixels do not help, as in a 30 fps power-saving mode', () => { const q = new Quality(); feed(q, () => 33.3, 20); expect(q.level).toBe(0); });
  it('sharpens again when there is room', () => { const q = new Quality(); feed(q, (l) => 30 * LEVELS[l]! ** 2 + 3, 8); feed(q, () => 16.7, 90); expect(q.level).toBe(0); });
  it('ignores the pause when a window was hidden', () => { const q = new Quality(); q.add(9000); feed(q, () => 16.7, 3); expect(q.level).toBe(0); });
});
