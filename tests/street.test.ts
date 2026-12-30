// Checks on the real street: the built files, and riding them with the same chair as the yard.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { MeshoptDecoder } from 'meshoptimizer/decoder';
import { beforeAll, describe, expect, it } from 'vitest';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { readTile } from '../src/world/tile';
import { DIR, EAST, L, O, along, at, bytes, follow, j, manifest, wander, world } from './onStreet';

describe('the built street', () => {
  beforeAll(() => MeshoptDecoder.ready);

  it('has every tile, and each one opens', () => {
    expect(manifest.tiles.length).toBeGreaterThan(30);
    for (const t of manifest.tiles) for (const { file, bytes: size } of [t.near, t.far]) {
      const tile = readTile(bytes(file));
      for (const m of tile.meshes) expect(m.index.every((i) => i < m.count), `${file} ${m.name}`).toBe(true);
      expect(bytes(file).byteLength).toBe(size);
    }
    expect(readdirSync(DIR).filter((f) => /^(near|far|tile)-/.test(f)).length).toBe(manifest.tiles.length * 2); // nothing left over
  });

  it('far versions have the same buildings, plain ground everywhere the near ones do, and far fewer triangles', () => {
    let near = 0, far = 0;
    /** Which spots of a 1 m grid lie under a face that points up. Ledges over the ground count once. */
    const cover = (meshes: { vertices: Uint8Array; stride: number; index: ArrayLike<number> }[]) => {
      const N = 160, seen = new Uint8Array(N * N), at = 0.37 - N / 2;
      for (const m of meshes) {
        const v = new Int16Array(m.vertices.buffer), k = m.stride / 2;
        for (let i = 0; i < m.index.length; i += 3) {
          const [ax, az, bx, bz, cx, cz] = [0, 1, 2].flatMap((n) => { const o = m.index[i + n]! * k; return [v[o]! * manifest.step - at, v[o + 2]! * manifest.step - at]; }) as [number, number, number, number, number, number];
          const area = (bz - az) * (cx - ax) - (bx - ax) * (cz - az); if (area <= 0) continue;
          for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= Math.min(N - 1, Math.max(ax, bx, cx)); x++) for (let z = Math.max(0, Math.ceil(Math.min(az, bz, cz))); z <= Math.min(N - 1, Math.max(az, bz, cz)); z++) {
            if (!seen[x * N + z] && (bz - az) * (x - ax) - (bx - ax) * (z - az) >= 0 && (cz - bz) * (x - bx) - (cx - bx) * (z - bz) >= 0 && (az - cz) * (x - cx) - (ax - cx) * (z - cz) >= 0) seen[x * N + z] = 1;
          }
        }
      }
      return seen;
    };
    for (const t of manifest.tiles) {
      const n = readTile(bytes(t.near.file)), f = readTile(bytes(t.far.file));
      expect(f.buildings).toEqual(n.buildings); expect(f.trees).toEqual(n.trees);
      expect(f.meshes.map((m) => m.name)).toEqual(n.meshes.some((m) => m.name === 'front') ? ['far', 'front'] : ['far']);
      for (const m of n.meshes) near += m.index.length / 3;
      far += f.meshes[0]!.index.length / 3;
      const want = cover(n.meshes.filter((m) => m.name !== 'paint')), got = cover(f.meshes); let covered = 0, missing = 0;
      for (let i = 0; i < want.length; i++) if (want[i]) { covered++; if (!got[i]) missing++; }
      expect(covered, t.near.file).toBeGreaterThan(0); expect(missing, `${t.far.file}: ${missing} of ${covered} m2`).toBeLessThan(10 + covered * 0.005);
    }
    expect(far).toBeLessThan(near / 8);
  });

  it('a damaged tile is refused, not drawn', () => {
    const good = bytes(manifest.tiles[0]!.near.file);
    expect(() => readTile(good.slice(0, good.byteLength / 2))).toThrow();
    expect(() => readTile(new ArrayBuffer(0))).toThrow();
    expect(() => readTile(new TextEncoder().encode('<html>not a tile</html>').buffer as ArrayBuffer)).toThrow();
  });

  it('gives every building one name', () => {
    const names = manifest.tiles.flatMap((t) => readTile(bytes(t.near.file)).buildings);
    expect(names.length).toBeGreaterThan(400);
    expect(new Set(names).size).toBe(names.length);
    for (const c of ['trinity', 'center', 'united']) expect(names).toContain(`church-${c}`);
  });

  it('draws the ground where the chair feels it', () => {
    let worst = 0, n = 0;
    for (const t of manifest.tiles) for (const m of readTile(bytes(t.near.file)).meshes) {
      if (!['asphalt', 'concrete', 'grass', 'ramp'].includes(m.name)) continue;
      const v = new Int16Array(m.vertices.buffer);
      for (let i = 0; i < m.index.length; i += 3) {
        let x = 0, y = 0, z = 0;
        for (let k = 0; k < 3; k++) { const o = (m.index[i + k]! * m.stride) / 2; x += v[o]! / 3; y += v[o + 1]! / 3; z += v[o + 2]! / 3; }
        x = x * manifest.step + t.x; z = z * manifest.step + t.z;
        const p = along(x, z);
        if (p.a < -44 || p.a > L + 44 || p.v < -322 || p.v > 44 || world.kindAt(x, z) !== m.name) continue;
        worst = Math.max(worst, Math.abs(y * manifest.step - world.heightAt(x, z))); n++;
      }
    }
    expect(n).toBeGreaterThan(5000);
    expect(worst).toBeLessThan(0.012); // rounding only
  });

  it.skipIf(!existsSync('data/build/street-state.json'))('the same map data gives the same files', () => {
    const out = mkdtempSync(join(tmpdir(), 'tiles-'));
    execFileSync('node', ['scripts/build-tiles.mjs', out]);
    const again = readdirSync(out).sort();
    rmSync(out, { recursive: true });
    expect(again).toEqual(readdirSync(DIR).filter((f) => /^(near|far|ride|map|manifest)/.test(f)).sort());
  }, 60000);
});

describe('riding Chapel Street', () => {
  it('falls about 5.7 m from College to Church, as measured', () => {
    expect(world.terrainAt(O.x, O.z) - world.terrainAt(j[2]!.x, j[2]!.z)).toBeCloseTo(5.7, 0);
  });

  const south = [at(20, 9.6), at(148, 9.8), at(153, 9), at(166.5, 8.6), at(172, 9.4), at(262, 9.6), at(268, 9.2)];
  const north = [at(16, -10.6), at(60, -10.6), at(145, -10.6), at(151, -9.6), at(168.5, -10), at(175, -10.6), at(262, -10.2)];
  for (const [side, points] of [['south', south], ['north', north]] as const) for (const back of [false, true]) {
    it(`the ${side} sidewalk, ${back ? 'Church to College' : 'College to Church'}, over Temple Street`, () => {
      const way = back ? [...points].reverse() : points;
      const { ride, arrived } = follow({ ...way[0]!, heading: EAST + (back ? Math.PI : 0) }, way.slice(1));
      const p = along(ride.chair.x, ride.chair.z);
      expect(arrived, `stopped at ${p.a.toFixed(1)}, ${p.v.toFixed(1)}`).toBe(true);
    });
  }

  it('goes under the building between Temple and Church Streets', () => {
    for (let a = 180; a <= 255; a += 5) { const p = at(a, 9.6); expect(isClear(world, CHAIR_SHAPE, p.x, p.z, EAST), `at ${a} m`).toBe(true); expect(world.kindAt(p.x, p.z)).toBe('concrete'); }
  });

  it('kerbs hold at cruise and nitro, head-on and at an angle, from both sides', () => {
    for (const nitro of [false, true]) for (const angle of [0, 0.6, -0.6, 1.1]) for (const a of [40, 90, 120, 190, 215, 240]) {
      // From the road towards the shops, and from the sidewalk back to the road
      for (const [v, heading] of [[0, EAST + Math.PI / 2 + angle], [9, EAST - Math.PI / 2 + angle]] as const) {
        const ride = new Ride(world, { ...at(a, v), heading }), before = world.kindAt(ride.chair.x, ride.chair.z);
        let h = ride.chair.ground, drop = 0; ride.onStep = () => { drop = Math.max(drop, Math.abs(ride.chair.ground - h)); h = ride.chair.ground; };
        for (let i = 0; i < 150; i++) ride.advance(1 / 60, { throttle: 1, steer: 0, nitro });
        expect(drop, `from ${a}, ${v}, angle ${angle}, nitro ${nitro}: over a kerb`).toBeLessThan(0.045);
        const p = along(ride.chair.x, ride.chair.z);
        if (p.a > 64 && p.a < 80 || nitro && Math.abs(ride.chair.x - at(a, v).x) > 15) continue; // slid along to the driveway, or on nitro as far as a corner: real ways up and down
        expect(world.kindAt(ride.chair.x, ride.chair.z), `from ${a}, ${v}, angle ${angle}, nitro ${nitro}`).toBe(before);
      }
    }
  });

  it('fifteen minutes of random driving never crosses a kerb, enters a building or leaves the area', () => {
    const spots = [[24, 9.6], [90, 0], [150, -11], [170, 0], [220, 9.6], [270, 0], [0, -30], [60, -40], [230, -40], [-20, 9.6]] as const;
    expect(spots.map((p, i) => wander(p, 90, 5 + i)).filter(Boolean)).toEqual([]);
  }, 60000);
});
