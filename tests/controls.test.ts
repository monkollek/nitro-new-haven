import { beforeEach, describe, expect, it } from 'vitest';
import { Controls } from '../src/input/controls';
import { ACTIONS, DEFAULT_KEYS, defaults, load, rebind, save, type Action, type Settings } from '../src/input/settings';
import { Ride } from '../src/sim/ride';
import { START, yard } from '../src/world/testYard';

let settings: Settings, did: Action[], c: Controls;
beforeEach(() => { settings = defaults(false); did = []; c = new Controls(() => settings, (a) => did.push(a)); });
const read = (pads: unknown[] = [], out = false) => ({ ...c.read(pads as Gamepad[], out) });
const tap = (code: string) => { c.press(code); c.release(code); };
const pad = (axes: number[], pressed: number[] = []) => ({ connected: true, axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i), value: pressed.includes(i) ? 1 : 0 })) });

describe('one-handed play', () => {
  for (const [hand, slot] of [['left', 0], ['right', 1]] as const) {
    it(`the ${hand} hand has a key for everything`, () => {
      for (const a of ACTIONS) expect(DEFAULT_KEYS[a][slot], a).toBeTruthy();
    });

    it(`the ${hand} hand can ride with one key at a time, nitro included`, () => {
      settings.drive = 'toggle'; settings.nitro = 'tap';
      const k = (a: Action) => settings.keys[a][slot]!;
      const ride = new Ride(yard, START);
      const go = (s: number) => { for (let i = 0; i < s * 60; i++) ride.advance(1 / 60, c.read([], ride.chair.charge <= 0)); };
      tap(k('forward')); go(1.5);
      expect(ride.chair.forward).toBeGreaterThan(6);
      tap(k('nitro')); go(0.8);
      expect(ride.chair.forward).toBeGreaterThan(10);
      c.press(k('back')); go(1.2); c.release(k('back')); go(0.5);
      expect(ride.chair.forward).toBeLessThan(0.5);
    });
  }

  it('no key does two jobs', () => {
    const all = ACTIONS.flatMap((a) => DEFAULT_KEYS[a]).filter(Boolean);
    expect(new Set(all).size).toBe(all.length);
  });

  it('press once to go: again stops, and brake cancels it', () => {
    settings.drive = 'toggle';
    tap('KeyW'); expect(read().throttle).toBe(1);
    tap('KeyW'); expect(read().throttle).toBe(0);
    tap('ArrowUp'); c.press('ArrowDown'); expect(read().throttle).toBe(-1);
    c.release('ArrowDown'); expect(read().throttle).toBe(0);
  });

  it('holding a key down does not switch it on and off', () => {
    settings.drive = 'toggle';
    c.press('KeyW'); c.press('KeyW'); c.press('KeyW');
    expect(read().throttle).toBe(1);
  });

  it('a tapped nitro ends when the charge runs out and does not restart by itself', () => {
    settings.nitro = 'tap';
    tap('Space'); expect(read().nitro).toBe(true);
    expect(read([], true).nitro).toBe(false);
    expect(read().nitro).toBe(false);
  });
});

describe('gamepad and on-screen stick', () => {
  it('either stick drives', () => {
    for (const axes of [[0.9, -1, 0, 0], [0, 0, 0.9, -1]]) {
      const d = read([pad(axes)]);
      expect(d.throttle).toBeCloseTo(1); expect(d.steer).toBeGreaterThan(0.8);
    }
  });

  it('a stick that rests slightly off centre does nothing', () => {
    expect(read([pad([0.1, -0.1, 0.05, 0.12])])).toEqual({ throttle: 0, steer: 0, nitro: false, press: false });
  });

  it('either trigger fires nitro, and letting go stops it', () => {
    for (const b of [6, 7]) { expect(read([pad([0, 0, 0, 0], [b])]).nitro).toBe(true); expect(read([pad([0, 0, 0, 0])]).nitro).toBe(false); }
  });

  it('a gamepad button acts once per press', () => {
    for (let i = 0; i < 5; i++) read([pad([0, 0], [3])]);
    expect(did).toEqual(['camera']);
  });

  it('the on-screen nitro button works held or tapped, whatever the keys are set to', () => {
    settings.keys.nitro = ['', '', '', ''];
    c.fire('nitro'); c.nitroButton = true; expect(read().nitro).toBe(true);
    c.nitroButton = false; expect(read().nitro).toBe(false);
    settings.nitro = 'tap';
    c.fire('nitro'); expect(read().nitro).toBe(true);
    c.fire('nitro'); expect(read().nitro).toBe(false);
  });

  it('opening a menu lets go of everything', () => {
    settings.drive = 'toggle'; settings.nitro = 'tap';
    tap('KeyW'); tap('Space'); c.press('KeyA'); c.stick.y = 1;
    c.clear();
    expect(read()).toEqual({ throttle: 0, steer: 0, nitro: false, press: false });
  });
});

describe('changing keys', () => {
  it('every action can be changed, and the new key works at once', () => {
    for (const a of ACTIONS) { rebind(settings.keys, a, 0, 'KeyQ'); expect(c.actionFor('KeyQ')).toBe(a); }
  });

  it('taking a key from another action says so and leaves no doubles', () => {
    expect(rebind(settings.keys, 'nitro', 0, 'KeyW')).toBe('forward');
    expect(settings.keys.forward).toEqual(['', 'ArrowUp', 'Pad12', '']);
    expect(c.actionFor('KeyW')).toBe('nitro');
  });

  it('an empty slot never matches', () => {
    settings.keys.forward = ['', '', '', ''];
    expect(c.actionFor('')).not.toBe('forward');
    expect(read().throttle).toBe(0);
  });
});

describe('saving settings', () => {
  const box = (text: string | null = null) => { let v = text; return () => ({ getItem: () => v, setItem: (_: string, t: string) => { v = t; } }); };
  it('come back the same', () => {
    const s = box(); settings.drive = 'toggle'; settings.textScale = 1.5; rebind(settings.keys, 'nitro', 0, 'KeyF');
    save(s, settings);
    expect(load(s, false)).toEqual(settings);
  });

  it('new keys never take one that is already in use, and sliders stay in range', () => {
    const old = JSON.parse(JSON.stringify({ ...defaults(false), camTurn: 500, camHeight: 3 })); delete old.keys.comfort; old.keys.nitro[0] = 'KeyV';
    const s = load(box(JSON.stringify(old)), false);
    expect(s.keys.nitro[0]).toBe('KeyV'); expect(s.keys.comfort).toEqual(['', 'Comma', '', '']);
    expect([s.camTurn, s.camHeight, s.comfort]).toEqual([60, 3, true]);
  });

  it('the game works when storage is blocked', () => {
    const blocked = () => { throw new Error('denied'); };
    expect(() => save(blocked, settings)).not.toThrow();
    expect(load(blocked, false)).toEqual(defaults(false));
  });

  it('damaged settings fall back to the defaults', () => {
    for (const bad of ['{', '7', 'null', '[]', '{"drive":"fly","volume":"loud","textScale":99,"keys":{"forward":["KeyW"],"nitro":3}}']) expect(load(box(bad), false)).toEqual(defaults(false));
  });

  it('a computer set to reduced motion starts with shake, wide view and flicker off', () => {
    const s = load(box(), true);
    expect([s.shake, s.wideView, s.flashes]).toEqual([false, false, false]);
  });
});
