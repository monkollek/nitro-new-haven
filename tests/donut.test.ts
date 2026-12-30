// The donut: hold a turn until it is ready, then hold nitro too.
import { describe, expect, it } from 'vitest';
import { Bench, DEG } from './cameraBench';
import { TUNING as T } from '../src/config/tuning';
import { Controls } from '../src/input/controls';
import { defaults, rebind, type Settings } from '../src/input/settings';
import type { Pose } from '../src/sim/chair';
import { LOOP_CHARGE } from '../src/sim/donut';
import { isClear } from '../src/sim/mover';
import { CHAIR_SHAPE } from '../src/sim/chair';
import { PatchWorld, wall, type Patch, type World } from '../src/sim/world';
import { nitroCap, turnCap } from '../src/ui/keycaps';
import { yard } from '../src/world/testYard';
import { DonutFx } from '../src/render/donutFx';

const D = T.donut, open = () => new PatchWorld([], []), north: Pose = { x: 0, z: 0, heading: 0 };
const near = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

/** The real keys, chair and camera together, as in the game. */
class Game {
  readonly b: Bench; readonly s: Settings; readonly keys: Controls; t = 0; each?: () => void;
  constructor(world: World = open(), start = north, set: Partial<Settings> = {}, readonly fps = 60, mode: 'comfort' | 'fixed' | 'old' = 'comfort') {
    this.s = { ...defaults(false), ...set }; this.keys = new Controls(() => this.s, () => {});
    this.b = new Bench(world, start, mode); this.b.chase.seated = this.s.seated;
    Object.assign(this.c.donut, { readyAfter: this.s.donutHold, oneKey: this.s.oneKey, waits: this.s.seated });
    this.c.gentle = this.s.seated && mode !== 'old' ? this.s.seatTurn / DEG : 0; this.b.jump(start);
  }
  get c() { return this.b.ride.chair; }
  get d() { return this.c.donut; }
  go(seconds: number, pads: unknown[] = []) {
    for (let i = 0; i < Math.round(seconds * this.fps); i++) { this.b.frame(1 / this.fps, this.keys.read(pads as Gamepad[], this.c.charge <= 0, this.d.phase !== 'idle')); this.t += 1 / this.fps; this.each?.(); }
    return this;
  }
  down(...k: string[]) { k.forEach((q) => this.keys.press(q)); return this; }
  up(...k: string[]) { k.forEach((q) => this.keys.release(q)); return this; }
  /** Hold until ready, then press nitro. */
  start(dir = 'ArrowRight') { return this.down(dir).go(this.s.donutHold + 0.05).down('Space'); }
}

describe('getting ready', () => {
  for (const [key, dir] of [['ArrowLeft', -1], ['ArrowRight', 1], ['KeyA', -1], ['KeyD', 1]] as const) it(`${key}: ready after a second, then circles that way`, () => {
    const g = new Game().down(key).go(0.95); expect(g.d.phase).toBe('idle');
    g.go(0.1); expect([g.d.phase, g.d.dir]).toEqual(['ready', dir]); expect(Math.hypot(g.c.x, g.c.z)).toBeLessThan(0.01); // it has only turned on the spot
    g.down('Space').go(0.8); expect(g.d.phase).toBe('round'); expect(Math.sign(g.c.turn)).toBe(dir);
    expect(turnCap(g.s, dir < 0 ? 'left' : 'right', g.keys.turnBy)).toEqual(key.startsWith('Arrow') ? { label: dir < 0 ? '←' : '→', arrow: '', shape: 'key' } : { label: key.slice(3), arrow: dir < 0 ? '←' : '→', shape: 'key' });
  });
  it('the hold time can be 0.3 to 2 seconds', () => {
    for (const donutHold of [0.3, 2]) { const g = new Game(open(), north, { donutHold }).down('KeyA').go(donutHold - 0.05); expect(g.d.phase).toBe('idle'); expect(g.go(0.1).d.phase).toBe('ready'); }
  });
  it('is not offered without enough nitro for a loop, and comes when there is', () => {
    const g = new Game(); g.c.charge = LOOP_CHARGE - 0.3; g.down('KeyA').go(1.5); expect(g.d.phase).toBe('idle'); expect(g.d.glow).toBe(0);
    expect(g.go(2).d.phase).toBe('ready');
    g.down('Space').go(1.9); expect(g.d.phase).toBe('round'); // and it does last a loop
  });
  it('a lift shorter than 0.3 seconds is forgiven, a longer one is not', () => {
    const g = new Game().down('KeyA').go(0.6).up('KeyA').go(0.2).down('KeyA').go(0.45); expect(g.d.phase).toBe('ready');
    g.up('KeyA').go(0.2); expect(g.d.phase).toBe('ready'); g.go(0.15); expect(g.d.phase).toBe('idle');
  });
  it('changing direction starts the count again', () => { expect(new Game().down('KeyA').go(0.8).up('KeyA').down('KeyD').go(0.8).d.phase).toBe('idle'); });
  it('after a short pivot, nitro is just nitro', () => {
    const g = new Game().down('KeyA').go(0.5).down('Space'); let any = false; g.each = () => { any ||= g.d.phase !== 'idle'; }; g.go(1.5);
    expect(any).toBe(false); expect(g.c.forward).toBeGreaterThan(8);
  });
  it('nitro at speed in a corner is just nitro, and so is driving forward from a stop', () => {
    for (const first of [2, 0]) { const g = new Game().down('KeyW'); let any = false; g.each = () => { any ||= g.d.phase !== 'idle'; }; g.go(first).down('KeyD').go(1.5).down('Space').go(2); expect(any).toBe(false); expect(g.c.forward).toBeGreaterThan(8); }
  });
  it('ready, then forward: normal driving, with nitro', () => { const g = new Game().down('KeyA').go(1.2).down('KeyW').go(0.1).down('Space').go(1); expect(g.d.phase).toBe('idle'); expect(g.c.forward).toBeGreaterThan(8); });
});

describe('going round', () => {
  for (const dir of ['ArrowLeft', 'ArrowRight']) it(`${dir}: a circle with the numbers in tuning, nose in`, () => {
    const g = new Game().start(dir).go(1); const r: number[] = [], nose: number[] = []; let turned = 0, was = g.c.heading, from = g.t;
    g.each = () => { r.push(Math.hypot(g.c.x - g.d.cx, g.c.z - g.d.cz)); nose.push(near(g.c.heading - Math.atan2(g.c.vx, -g.c.vz)) * g.d.dir); turned += g.c.heading - was; was = g.c.heading; };
    g.go(1.5); expect(g.d.phase).toBe('round');
    for (const v of r) expect(v).toBeCloseTo(D.radius, 2);
    for (const v of nose) expect(Math.abs(v - D.noseIn)).toBeLessThan(0.02);
    expect(((Math.abs(turned) / (g.t - from)) * D.loopSeconds) / (2 * Math.PI)).toBeCloseTo(1, 3);
  });
  it('goes on while both are held, and uses nitro at the normal rate until it runs out', () => {
    const g = new Game().start(), full = g.c.charge; let s = 0; g.each = () => { if (g.d.burning) s += 1 / 60; }; g.go(2); expect(g.d.phase).toBe('round'); expect(full - g.c.charge).toBeCloseTo(2 / T.nitro.seconds, 2);
    g.go(1.1); expect(g.d.phase).toBe('end'); expect(s).toBeCloseTo(T.nitro.seconds, 1);
    let again = false; g.each = () => { again ||= g.d.moving || g.c.nitro; }; g.go(2.5); again = false; g.go(9); expect(again).toBe(false); // both still down: it does not start again by itself
    expect(g.up('Space').go(0.1).down('Space').go(0.2).d.phase).toBe('round');
  });
  for (const key of ['ArrowRight', 'Space']) it(`letting go of ${key} ends it, a slip does not, and it stops facing the way the camera looks`, () => {
    const g = new Game().start().go(1).up(key).go(0.2).down(key).go(0.3); expect(g.d.phase).toBe('round');
    g.up(key).go(0.35); expect(g.d.phase).toBe('end'); expect(g.c.nitro).toBe(false);
    g.up('ArrowRight', 'Space').go(2.4); expect(g.d.phase).toBe('idle'); expect(Math.hypot(g.c.vx, g.c.vz)).toBeLessThan(0.01);
    expect(Math.abs(near(g.c.heading - g.b.chase.rig.yaw))).toBeLessThan(0.01);
    g.down('KeyW').go(1); expect(g.c.forward).toBeGreaterThan(4);
  });
  it('turning goes the same way to the end, and slows without a jerk', () => {
    for (const secs of [0.5, 0.8, 1.1, 1.4, 1.7, 2]) for (const k of ['KeyA', 'KeyD']) {
      const g = new Game().start(k).go(secs).up('Space', k); let was = g.c.turn; g.each = () => { expect(g.c.turn * g.d.dir).toBeGreaterThan(-1e-6); expect(Math.abs(g.c.turn - was)).toBeLessThan((D.finishBrakeMost * 1.2) / 60 + 0.35); was = g.c.turn; }; g.go(3); expect(g.d.phase).toBe('idle');
    }
  });
  it('holding nitro on after it ends does not launch the chair', () => { const g = new Game().start().go(1).up('ArrowRight').go(5); expect(Math.hypot(g.c.vx, g.c.vz)).toBeLessThan(0.01); });
  for (const nitro of ['hold', 'tap'] as const) it(`a quick tap does not run a full donut, with nitro set to ${nitro}`, () => {
    const g = new Game(open(), north, { nitro }).start().go(1 / 60).up('Space'); let s = 0; g.each = () => { if (g.c.nitro) s += 1 / 60; }; g.go(3);
    expect(s).toBeLessThan(D.forgive + 0.05); expect(g.d.phase).not.toBe('round');
    const h = new Game(open(), north, { nitro }).start().go(1.5); expect(h.d.phase).toBe('round'); // held, it runs
  });
  it('reverse and reset end it at once', () => {
    const g = new Game().start().go(1).down('KeyS').go(1 / 60); expect(g.d.phase).toBe('idle'); expect(g.c.nitro).toBe(false);
    const h = new Game().start().go(1); h.b.ride.reset(); expect([h.d.phase, h.c.vx, h.c.turn]).toEqual(['idle', 0, 0]);
  });
  it('works with a gamepad and with the on-screen stick and button', () => {
    const pad = (x: number, b: number[] = []) => [{ connected: true, axes: [x, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: b.includes(i), value: +b.includes(i) })) }];
    const g = new Game().go(1.1, pad(-1)); expect(g.d.phase).toBe('ready'); expect(turnCap(g.s, 'left', g.keys.turnBy).label).toBe('Stick ←'); expect(nitroCap(g.s, g.keys.turnBy).label).toBe('Left trigger');
    expect(g.go(1, pad(-1, [7])).d.phase).toBe('round'); expect(nitroCap(g.s, g.keys.turnBy, g.keys.nitroBy).label).toBe('Right trigger');
    const h = new Game(); h.keys.stick.x = 1; h.go(1.1); expect(h.d.phase).toBe('ready'); expect(nitroCap(h.s, h.keys.turnBy).label).toBe('Nitro'); h.keys.fire('nitro'); h.keys.nitroButton = true; expect(h.go(1).d.phase).toBe('round');
  });
  it('shows the keys that were chosen', () => {
    const g = new Game(); rebind(g.s.keys, 'left', 0, 'KeyQ'); rebind(g.s.keys, 'nitro', 0, 'KeyG'); g.down('KeyQ').go(1.1);
    expect(turnCap(g.s, 'left', g.keys.turnBy)).toEqual({ label: 'Q', arrow: '←', shape: 'key' }); expect(nitroCap(g.s, g.keys.turnBy).label).toBe('G'); expect(g.down('KeyG').go(0.5).d.phase).toBe('round');
  });
});

describe('one key at a time', () => {
  const one = { oneKey: true };
  it('let go, press nitro once within 2 seconds, and it runs until nitro is empty', () => {
    const g = new Game(open(), north, one).down('KeyA').go(1.1).up('KeyA').go(1.8); expect(g.d.phase).toBe('ready');
    g.down('Space').up('Space'); let s = 0; g.each = () => { if (g.c.nitro) s += 1 / 60; }; g.go(2.8); expect(g.d.phase).toBe('round'); g.go(3); expect(g.d.phase).toBe('idle'); expect(s).toBeCloseTo(T.nitro.seconds, 1);
  });
  it('after 2 seconds the chance is gone, and nitro is just nitro', () => { const g = new Game(open(), north, one).down('KeyA').go(1.1).up('KeyA').go(2.1); expect(g.d.phase).toBe('idle'); expect(g.down('Space').go(1).c.forward).toBeGreaterThan(8); });
});

describe('space and kerbs', () => {
  const slab = (x: number): Patch => ({ points: [[x, -50], [x + 50, -50], [x + 50, 50], [x, 50]], plane: [0, 0, 0.15], kind: 'concrete' });
  it('beside a kerb it stays on its side: round away from it, on the spot towards it', () => {
    const kinds = new Set<string>();
    for (const x of [0.35, 0.6, 1, 2, 3]) for (const k of ['KeyA', 'KeyD']) for (const heading of [0, 1, 2.5]) {
      const w = new PatchWorld([slab(x)], []), g = new Game(w, { x: 0, z: 0, heading: x < 0.6 ? 0 : heading }).start(k);
      g.each = () => { expect(g.c.x).toBeLessThan(x); expect(isClear(w, CHAIR_SHAPE, g.c.x, g.c.z, g.c.heading, 2e-3)).toBe(true); if (g.d.burning) kinds.add(g.d.phase); }; g.go(5);
    }
    expect([...kinds].sort()).toEqual(['round', 'spin']);
  });
  it('on an 8 m road it always gets to go round, whichever way it faces at the start', () => {
    for (let i = 0; i < 24; i++) { const g = new Game(yard, { x: -24, z: 8, heading: (i * Math.PI) / 12 }).start(i % 2 ? 'KeyA' : 'KeyD').go(1.2); expect(g.d.phase).toBe('round'); }
  });
  it('in a narrow space it spins fast on the spot', () => {
    const w = new PatchWorld([], [wall(-1, -50, -1, 50, 3), wall(1, -50, 1, 50, 3)]), g = new Game(w).start().go(1); expect(g.d.phase).toBe('spin'); expect(Math.abs(g.c.turn)).toBeCloseTo((2 * Math.PI) / D.spinSeconds, 2); expect(Math.hypot(g.c.x, g.c.z)).toBeLessThan(0.05);
  });
  it('hitting something midway gives a soft bump and ends it', () => {
    const w = open() as PatchWorld, g = new Game(w).start().go(1), near0 = w.barriersNear.bind(w); expect(g.d.phase).toBe('round');
    const block = wall(-50, g.d.cz, 50, g.d.cz, 2); w.barriersNear = (x, z) => [...near0(x, z), block]; // a wall across the middle of the circle, as if a car had stopped there
    let bump = 0; const step = g.b.ride.onStep!; g.b.ride.onStep = (dt) => { bump = Math.max(bump, g.c.bump); step(dt); }; const side = Math.sign(g.c.z - g.d.cz);
    g.each = () => expect(Math.sign(g.c.z - block.az)).toBe(side); g.go(1.6); expect(bump).toBeGreaterThanOrEqual(D.bump); expect(g.d.burning).toBe(false);
  });
  it('never gets through anything in the test yard', () => {
    let round = 0, spin = 0; const steps = yard.heightAt.bind(yard);
    for (let i = 0; i < 60; i++) {
      const x = -80 + ((i * 37) % 160), z = -30 + ((i * 23) % 44), heading = i; if (!isClear(yard, CHAIR_SHAPE, x, z, heading)) continue;
      const g = new Game(yard, { x, z, heading }, { donutHold: 0.3 }, 30); g.down(i % 2 ? 'KeyA' : 'KeyD').go(0.4).down('Space'); let h = steps(g.c.x, g.c.z), px = g.c.x, pz = g.c.z;
      const on = g.b.ride.onStep!; g.b.ride.onStep = (dt) => { on(dt); const n = steps(g.c.x, g.c.z); expect(Math.abs(n - h)).toBeLessThan(0.05); h = n; expect(Math.hypot(g.c.x - px, g.c.z - pz)).toBeLessThan(0.3); px = g.c.x; pz = g.c.z; };
      g.go(2.5); if (g.d.phase === 'round') round++; if (g.d.phase === 'spin') spin++;
    }
    expect(round).toBeGreaterThan(10); expect(spin).toBeGreaterThan(1);
  });
});

describe('the view', () => {
  it('is the same at 30, 60 and 120 frames a second, chair and camera', () => {
    for (const seated of [false, true]) {
      const all = [30, 60, 120].map((fps) => { const g = new Game(yard, { x: -60, z: -14, heading: 0.4 }, { seated }, fps), rows: number[][] = []; let i = 0; g.each = () => { if (++i % (fps / 30) === 0) { const p = g.b.chase.camera.position; rows.push([g.c.x, g.c.z, g.c.heading, p.x, p.y, p.z, g.b.yaw, g.b.chase.fade]); } }; g.down('KeyD').go(1.1).down('Space').go(2).up('Space').go(3); return rows; });
      for (const o of all.slice(1)) o.forEach((r, i) => r.forEach((v, k) => expect(Math.abs(v - all[0]![i]![k]!)).toBeLessThan(1e-6)));
    }
  });
  for (const mode of ['comfort', 'fixed'] as const) it(`the ${mode} camera never turns, from the first pivot to the end, and moves over gently`, () => {
    const g = new Game(open(), north, {}, 60, mode).go(0.1), yaw = g.b.yaw; let p = g.b.chase.camera.position.clone(), v = 0, most = 0, jerk = 0;
    g.each = () => { const q = g.b.chase.camera.position, s = q.distanceTo(p) * 60; expect(Math.abs(g.b.yaw - yaw)).toBeLessThan(1e-6); expect(Math.abs(g.b.roll)).toBeLessThan(1e-6); most = Math.max(most, s); jerk = Math.max(jerk, Math.abs(s - v)); v = s; p = q.clone(); };
    g.start().go(1.9); const mid = g.b.chase.camera.position; expect(Math.hypot(mid.x - g.d.cx, mid.z - g.d.cz - T.camera.distance - D.cameraBack)).toBeLessThan(0.1); // over the middle, not the chair
    g.go(0.2).up('Space', 'ArrowRight').go(5); expect(g.d.phase).toBe('idle');
    expect(most).toBeLessThan(3); expect(jerk).toBeLessThan(0.6);
    expect(Math.hypot(g.b.chase.camera.position.x - g.c.x, g.b.chase.camera.position.z - g.c.z - T.camera.distance)).toBeLessThan(0.01); // back on the chair
  });
  it('the old camera holds still once the donut starts', () => { const g = new Game(open(), north, {}, 60, 'old').start().go(0.1), yaw = g.b.yaw; g.each = () => { if (g.d.moving) expect(Math.abs(near((g.b.yaw - yaw) / DEG))).toBeLessThan(0.002); }; g.go(1.2).up('Space', 'ArrowRight').go(3); expect(g.d.phase).toBe('idle'); });
  it('seated: fades to the view from behind before the chair spins, and back afterwards, with no fast turn in sight', () => {
    const g = new Game(open(), north, { seated: true }).go(0.1); let was = g.b.yaw, out = 0, cuts = 0, inside = true;
    g.each = () => { const c = g.b.chase, turn = Math.abs(near((g.b.yaw - was) / DEG)) * DEG * 60; was = g.b.yaw; if (c.inside !== inside) { cuts++; inside = c.inside; expect(c.fade).toBeGreaterThan(0.85); } else expect(turn).toBeLessThan(46); if (!c.inside) out++; if (g.d.burning) expect(c.inside).toBe(false); };
    g.start().go(2).up('Space', 'ArrowRight').go(4); expect(cuts).toBe(2); expect(out).toBeGreaterThan(60); expect([g.b.chase.inside, g.b.chase.fade]).toEqual([true, 0]);
  });
});

describe('smoke', () => {
  const shown = (f: DonutFx) => { const l = f.smoke.geometry.getAttribute('puffLook'); let n = 0; for (let i = 0; i < l.count; i++) if (l.getX(i) > 0) n++; return f.smoke.visible ? n : 0; };
  it('builds while holding, is thick going round, hangs in the air, and clears by itself', () => {
    const g = new Game(), f = new DonutFx(); g.each = () => f.update(g.c, 1 / 60, g.b.chase.inside, g.b.world);
    g.go(1); expect(shown(f)).toBe(0);
    g.down('ArrowRight').go(1.05); const ready = shown(f); expect(ready).toBeGreaterThan(5);
    g.down('Space').go(2); expect(shown(f)).toBeGreaterThan(120); expect(shown(f)).toBeLessThanOrEqual(D.smoke.most);
    g.up('Space', 'ArrowRight').go(1.5); expect(shown(f)).toBeGreaterThan(50);
    g.go(3); expect(shown(f)).toBeGreaterThan(50); // still there seconds later
    g.go(5); expect(shown(f)).toBe(0);
  });
  it('leaves uneven tyre marks without gaps, soft at both ends, that wear away by themselves', () => {
    const g = new Game(), f = new DonutFx(), M = D.marks; g.each = () => f.update(g.c, 1 / 60, g.b.chase.inside, g.b.world);
    const rub = f.marks.geometry.getAttribute('rub'), big = () => { const all: number[] = []; for (let i = 0; i < rub.count; i++) if (rub.getW(i) > 0) all.push(rub.getZ(i)); return all; };
    g.down('ArrowRight').go(1.05); expect(f.marks.visible).toBe(false); // none for only getting ready
    g.down('Space').go(2); expect(Math.max(...big())).toBeGreaterThan(0.8); expect(new Set(big().map((v) => v.toFixed(2))).size).toBeGreaterThan(20); // no two stretches the same
    const p = f.marks.geometry.getAttribute('position'); // a piece starts where an earlier one of the same wheel ended
    let joins = 0; for (let i = 20; i < 120; i++) for (let e = i - 1; e >= i - 12; e--) if (Math.hypot(p.getX(i * 4) - p.getX(e * 4 + 2), p.getZ(i * 4) - p.getZ(e * 4 + 2)) < 1e-4) { joins++; break; }
    expect(joins).toBe(100); expect(Math.min(...big())).toBe(0);
    g.up('Space', 'ArrowRight').go(6); expect(f.marks.visible).toBe(true);
    g.go(M.lasts + 1); expect(f.marks.visible).toBe(false);
  });
  it('has room for every puff, so none is cut short', () => { expect(D.smoke.most).toBeGreaterThanOrEqual(D.smoke.going * D.smoke.lasts); });
  it('does not start in front of your eyes in the seated view', () => {
    const g = new Game(open(), north, { seated: true }), f = new DonutFx(); g.each = () => { f.update(g.c, 1 / 60, g.b.chase.inside, g.b.world); if (g.d.phase !== 'end' && g.b.chase.inside, g.b.world) expect(shown(f)).toBe(0); }; g.start().go(0.2);
  });
});
