// Building fronts: the patterns are our guess, so the game must never mix them up or let them change the ride.
import { existsSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { MATERIALS, STYLES } from '../src/render/fronts';
import { readTile } from '../src/world/tile';

await MeshoptDecoder.ready;
const manifest = JSON.parse(readFileSync('public/world/manifest.json', 'utf8')) as { tiles: { near: { file: string }; far: { file: string } }[] };
const walls = (level: 'near' | 'far') => manifest.tiles.flatMap((t) => readTile(new Uint8Array(readFileSync(`public/world/${t[level].file}`)).buffer).meshes.filter((m) => m.name === 'front'));

it('every wall corner has a known style and sits inside its wall', () => {
  const near = walls('near');
  expect(near.length).toBeGreaterThan(0);
  for (const m of near) {
    expect(m.stride).toBe(20);
    const v = new Int16Array(m.vertices.buffer);
    for (let i = 0; i < m.count; i++) {
      const code = m.vertices[i * 20 + 11]!, floors = m.vertices[i * 20 + 18]!, along = v[i * 10 + 3]! / 128, up = v[i * 10 + 8]! / 128;
      expect(code >> 4).toBeLessThan(Object.keys(MATERIALS).length + (code & 7 ? 0 : 4)); // glass, slats, doors and tinted glass belong to the landmarks, which have no style
      if (!(code & 7)) expect(code >> 4).toBeGreaterThan(0); // a wall without windows is only here for its brick or stone
      expect(floors).toBeGreaterThan(0);
      expect(up).toBeGreaterThan(-20); // the wall goes on below the pavement
      if (code >> 4 < Object.keys(MATERIALS).length) expect(up).toBeLessThanOrEqual(floors + 1); // in a landmark's window this counts panes
      expect(along).toBeGreaterThanOrEqual(0); expect(along).toBeLessThan(250);
    }
  }
}, 20000);
it('far walls have the same windows as near ones, so nothing changes as you ride up', () => {
  // Landmarks are left out: their far version is simpler on purpose, and tests/landmarks.test.ts checks its height
  const count = (l: 'near' | 'far') => walls(l).reduce((s, m) => { for (let i = 0; i < m.count; i++) if (m.vertices[i * 20 + 11]! & 7) s++; return s; }, 0);
  expect(count('near')).toBeGreaterThan(10000);
  expect(count('far')).toBe(count('near'));
});
it.skipIf(!existsSync('data/build/fronts-state.json'))('the map tools and the game agree on the styles', () => {
  const f = JSON.parse(readFileSync('data/build/fronts-state.json', 'utf8')) as { styles: string[]; materials: string[]; buildings: Record<string, { status: string }> };
  expect(f.styles).toEqual([...STYLES]);
  expect(f.materials).toEqual(Object.keys(MATERIALS));
  expect(Object.values(f.buildings).every((b) => ['guessed', 'confirmed'].includes(b.status))).toBe(true);
});
type Wall = [string, string];
interface Source { url: string; recorded: number; kind: string }
interface Recorded { source: string; walls: string; front: Wall; sides: Wall; pieces: string[]; behind: string[] }
const records = JSON.parse(readFileSync('data/overrides/building-records.json', 'utf8')) as { sources: Record<string, Source>; buildings: Recorded[]; churches: Record<string, { source: string; walls: string; front: Wall }> };
it('every recorded wall names a source, its kind and its year', () => {
  for (const b of [...records.buildings, ...Object.values(records.churches)]) {
    const s = records.sources[b.source]!;
    expect(s.url).toMatch(/^https:/); expect(s.recorded).toBeGreaterThan(1890); expect(['official record', 'local page']).toContain(s.kind);
    if (b.front[0] === 'brick') expect(b.walls).toMatch(/brick/);
    if (b.front[0] === 'granite') expect(b.walls).toMatch(/granite|stone|concrete/); // concrete is drawn with the same plain photo
  }
  const ids = records.buildings.flatMap((b) => [...b.pieces, ...b.behind]);
  expect(new Set(ids).size).toBe(ids.length); // no shape belongs to two buildings
});
it.skipIf(!existsSync('data/build/fronts-state.json'))('a wall is either recorded or guessed, never both', () => {
  const f = JSON.parse(readFileSync('data/build/fronts-state.json', 'utf8')) as { buildings: Record<string, { record?: object; wall?: Wall; faces?: { material?: string }[][] }> };
  const ids = new Set(records.buildings.flatMap((b) => [...b.pieces, ...b.behind]));
  for (const id of ids) expect(f.buildings).toHaveProperty([id]);
  for (const [id, b] of Object.entries(f.buildings)) {
    expect(!!b.record).toBe(ids.has(id));
    if (b.faces) expect(!!b.wall).toBe(!b.record);
    expect(!!b.faces?.flat().some((w) => w.material)).toBe(!!b.record);
  }
});
