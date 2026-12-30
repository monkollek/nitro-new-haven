import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { defaults, load } from '../src/input/settings';
import { facing, latLon, Whereabouts, type MapData } from '../src/world/whereabouts';
import { at, DIR, L, manifest } from './onStreet';

const map = JSON.parse(readFileSync(join(DIR, manifest.map.file), 'utf8')) as MapData;
const say = (a: number, v: number) => { const w = new Whereabouts(map), p = at(a, v); w.update(p.x, p.z); return `${w.street}, ${w.detail}`; };

describe('the map in the corner', () => {
  it('names the street and the crossings, on either sidewalk', () => {
    expect(say(80, 9)).toBe('Chapel Street, between College and Temple Streets');
    expect(say(80, -9)).toBe('Chapel Street, between College and Temple Streets');
    expect(say(210, 9)).toBe('Chapel Street, between Temple and Church Streets');
    expect(say(-9, -100)).toMatch(/^College Street, between (Elm and Chapel|Chapel and Elm) Streets$/);
    expect(say(L, -100)).toMatch(/^Church Street, between /);
    expect(say(60, -274)).toMatch(/^Elm Street, between /);
  });
  it('says when you are at a corner, or out on the Green', () => {
    expect(say(8, 9)).toMatch(/^(Chapel Street, at College|College Street, at Chapel) Street$/);
    expect(say(60, -100)).toMatch(/^New Haven Green, near \w+ Street$/);
    expect(say(210, -90)).toMatch(/^New Haven Green, near \w+ Street$/);
  });
  it('has words for everywhere on the ride, and they do not flicker', () => {
    const w = new Whereabouts(map);
    const seen: string[] = [];
    for (let a = 0; a <= L; a += 0.5) { const p = at(a, 9.5); w.update(p.x, p.z); expect(w.street).not.toBe(''); expect(w.detail).not.toBe(''); if (w.street !== seen.at(-1)) seen.push(w.street); }
    expect(seen).toEqual(['College Street', 'Chapel Street', 'Temple Street', 'Chapel Street', 'Church Street']);
    for (const s of manifest.starts) { w.update(s.x, s.z); expect(w.street).not.toBe(''); }
  });
  it('gives coordinates and a compass direction', () => {
    // The corner of Chapel and College in OpenStreetMap, and the map origin
    expect(latLon(0, 0)[0]).toBeCloseTo(41.30801, 4); expect(latLon(0, 0)[1]).toBeCloseTo(-72.926, 4);
    expect(latLon(0, -100)[0]).toBeGreaterThan(latLon(0, 0)[0]); expect(latLon(100, 0)[1]).toBeGreaterThan(latLon(0, 0)[1]);
    expect([0, Math.PI / 2, Math.PI, -Math.PI / 2, -0.001].map(facing)).toEqual(['N (0°)', 'E (90°)', 'S (180°)', 'W (270°)', 'N (0°)']);
  });
  it('stays still for people who ask for less motion, and old saved settings still load', () => {
    expect(defaults(true).map).toBe('north'); expect(defaults(false).map).toBe('turn');
    const store = (v: object) => () => ({ getItem: () => JSON.stringify(v), setItem() {} });
    expect(load(store({ sound: false }), false).map).toBe('turn');
    expect(load(store({ map: 'off' }), false).map).toBe('off'); expect(load(store({ map: 'spin' }), false).map).toBe('turn');
  });
});
