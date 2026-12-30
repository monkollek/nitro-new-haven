// Meters, hydrants, signs and lights: what the chair bumps into, and what the lamps do.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lampAt } from '../src/sim/lamps';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { isClear } from '../src/sim/mover';
import { Ride } from '../src/sim/ride';
import { manifest, world } from './onStreet';

interface Built { solid: { id: string; kind: string; x: number; z: number; r: number; turn: number; status: string }[]; poles: { x: number; z: number; status: string }[] }
const files = ['city', 'osm'].map((n) => `data/build/fixtures-${n}.json`), ready = files.every((f) => existsSync(f));
const built = ready ? files.map((f) => JSON.parse(readFileSync(f, 'utf8')) as Built) : [];
const solid = built.flatMap((b) => b.solid), poles = built.flatMap((b) => b.poles);
const posts = world.barriers.filter((b) => b.ax === b.bx && b.az === b.bz);

describe('street fixtures', () => {
  it.skipIf(!ready)('recorded ones are solid, and stop the chair even with nitro', () => {
    expect(solid.length).toBeGreaterThan(200);
    let tried = 0;
    for (const s of solid) {
      expect(s.status).toBe('mapped');
      // Along the sidewalk, straight at it
      const ux = Math.cos(s.turn), uz = Math.sin(s.turn), from = { x: s.x - ux * 1.6, z: s.z - uz * 1.6, heading: Math.atan2(ux, -uz) };
      if (!isClear(world, CHAIR_SHAPE, from.x, from.z, from.heading)) continue;
      for (const nitro of [false, true]) {
        const ride = new Ride(world, from); let nearest = Infinity;
        for (let i = 0; i < 60; i++) { ride.advance(1 / 60, { throttle: 1, steer: 0, nitro }); nearest = Math.min(nearest, Math.hypot(ride.chair.x - s.x, ride.chair.z - s.z)); }
        expect(nearest, `${s.id}, nitro ${nitro}`).toBeGreaterThan(0.3);
      }
      tried++;
    }
    expect(tried).toBeGreaterThan(150);
  });

  it.skipIf(!ready)('guessed poles never stop the chair', () => {
    expect(poles.length).toBeGreaterThan(50);
    for (const p of poles) { expect(p.status).toBe('guessed'); expect(posts.some((b) => Math.hypot(b.ax - p.x, b.az - p.z) < 0.05)).toBe(false); }
  });

  it('two crossing streets are never both let through, and every light goes through all three colours', () => {
    const seen = new Set<number>();
    for (let t = 0; t < 200; t += 0.25) for (let j = 0; j < 12; j++) { const a = lampAt(t, 0, j), b = lampAt(t, 1, j); seen.add(a); expect(Math.min(a, b)).toBe(0); }
    expect([...seen].sort()).toEqual([0, 1, 2]);
  });

  it('signs only say what is on record', () => {
    const { faces, signs, lights } = manifest.fixtures;
    expect(new Set(faces.map((f) => f.kind))).toEqual(new Set(['bus', 'parking', 'street', 'one way', 'stop']));
    expect(faces.filter((f) => f.kind === 'street').map((f) => f.text).sort()).toEqual(['Cedar St', 'Chapel St', 'Church St', 'College St', 'Congress Ave', 'Crown St', 'Elm St', 'George St', 'Gilbert St', 'High St', 'Howard Ave', 'ML King Jr Blvd', 'S Frontage Rd', 'Temple St', 'York St']);
    expect(signs.every((s) => faces[s[4]])).toBe(true);
    expect(lights.length).toBe(110);
  });
});
