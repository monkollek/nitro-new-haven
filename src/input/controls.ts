// Turns keys, gamepads and the on-screen stick into one drive input.
// Everything can be done one thing at a time: with "press once to go", steering needs a single key.

import type { DriveInput } from '../sim/chair';
import { ACTIONS, type Action, type Settings } from './settings';

const MOVES = new Set<Action>(['forward', 'back', 'left', 'right', 'nitro']);

export class Controls {
  readonly drive: DriveInput = { throttle: 0, steer: 0, nitro: false, press: false };
  /** What is steering and what is pressing nitro: a key, a gamepad button, or one of these. For pictures of the controls. */
  turnBy = ''; nitroBy = '';
  /** The on-screen stick writes here. x right, y forward, both -1 to 1. */
  readonly stick = { x: 0, y: 0, nitro: false };
  /** The on-screen nitro button. */
  nitroButton = false;
  private down = new Set<string>();
  private padDown = new Set<string>();
  private going = false;
  private burning = false;
  /** Nitro was pressed since the last look, even if it was let go again at once. */
  private struck = false;

  constructor(private settings: () => Settings, private onAction: (a: Action) => void) {}

  actionFor(code: string): Action | undefined {
    const k = this.settings().keys;
    return code ? ACTIONS.find((a) => k[a].includes(code)) : undefined; // some keyboards send keys with no name
  }

  /** Returns true when the key belongs to the game. */
  press(code: string, into = this.down): boolean {
    const a = this.actionFor(code);
    if (!a) return false;
    if (into.has(code)) return true; // key repeat
    into.add(code);
    this.fire(a);
    return true;
  }

  release(code: string) { this.down.delete(code); }

  /** The on-screen buttons use this too. */
  fire(a: Action) {
    if (!MOVES.has(a)) { this.onAction(a); return; }
    const s = this.settings();
    if (s.drive === 'toggle') {
      if (a === 'forward') this.going = !this.going;
      if (a === 'back') { this.going = false; this.stick.y = 0; }
    }
    if (a === 'back') this.burning = false; // braking always wins over a tapped nitro
    if (a === 'nitro') this.struck = true;
    if (a === 'nitro' && s.nitro === 'tap') this.burning = !this.burning;
  }

  /** Forget "press once to go" and a running nitro. Keys still held keep working. */
  stop() {
    this.going = this.burning = this.struck = false;
    this.stick.x = this.stick.y = 0; this.stick.nitro = this.nitroButton = false;
  }

  clear() {
    this.down.clear(); this.padDown.clear();
    this.stop();
  }

  /** Whether a key does something while riding. */
  uses(code: string) { const k = this.settings().keys; for (const a in k) if (k[a as Action].includes(code)) return true; return false; }
  private heldBy(a: Action): string {
    const k = this.settings().keys[a];
    for (let i = 0; i < k.length; i++) if (k[i] && (this.down.has(k[i]!) || this.padDown.has(k[i]!))) return k[i]!;
    return '';
  }
  private held(a: Action) { return this.heldBy(a) !== ''; }

  /** Call once a frame. `nitroOut` tells a tapped nitro that the charge has run out. `donut`: one is ready or running, so nitro counts only while it is held. */
  read(pads: readonly (Gamepad | null)[], nitroOut: boolean, donut = false): DriveInput {
    const s = this.settings(), d = this.drive;
    let ax = 0, ay = 0;
    for (const pad of pads) {
      if (!pad?.connected) continue;
      for (let i = 0; i < pad.buttons.length; i++) {
        const code = `Pad${i}`, on = pad.buttons[i]!.pressed || pad.buttons[i]!.value > 0.4;
        if (on) this.press(code, this.padDown);
        else this.padDown.delete(code);
      }
      // Either stick drives, so either hand will do
      for (let i = 0; i + 1 < Math.min(4, pad.axes.length); i += 2) {
        const x = pad.axes[i]!, y = pad.axes[i + 1]!;
        if (Math.hypot(x, y) > Math.hypot(ax, ay)) { ax = x; ay = y; }
      }
    }
    const dead = (v: number) => (Math.abs(v) < 0.15 ? 0 : Math.sign(v) * ((Math.abs(v) - 0.15) / 0.85));
    const back = this.held('back');
    let throttle = 0;
    if (s.drive === 'toggle') throttle = this.going ? 1 : back ? -1 : 0;
    else throttle = (this.held('forward') ? 1 : 0) - (back ? 1 : 0);
    let steer = (this.held('right') ? 1 : 0) - (this.held('left') ? 1 : 0);
    const sx = dead(ax), sy = -dead(ay);
    if (Math.abs(sy) > 0) throttle = sy;
    if (Math.abs(this.stick.y) > 0) throttle = this.stick.y;
    let by = steer ? this.heldBy(steer > 0 ? 'right' : 'left') : '';
    if (Math.abs(sx) > Math.abs(steer)) { steer = sx; by = 'PadStick'; }
    if (Math.abs(this.stick.x) > Math.abs(steer)) { steer = this.stick.x; by = 'Touch'; }
    if (by) this.turnBy = by;
    if (nitroOut || donut) this.burning = false;
    this.nitroBy = this.nitroButton || this.stick.nitro ? 'Touch' : this.heldBy('nitro');
    d.press = this.nitroBy !== '' || this.struck; this.struck = false;
    d.throttle = Math.max(-1, Math.min(1, throttle));
    d.steer = Math.max(-1, Math.min(1, steer));
    d.nitro = this.stick.nitro || (donut ? d.press : s.nitro === 'tap' ? this.burning : this.nitroButton || this.held('nitro'));
    return d;
  }
}

/** Menus on a gamepad: d-pad or stick moves, A chooses, B goes back. Reports each press once. */
export class PadMenu {
  private was = new Set<string>();
  read(pads: readonly (Gamepad | null)[]): string | null {
    const now = new Set<string>();
    for (const p of pads) {
      if (!p?.connected) continue;
      p.buttons.forEach((b, i) => { if (b.pressed) now.add(`Pad${i}`); });
      for (const i of [1, 3]) { const v = p.axes[i] ?? 0; if (v < -0.6) now.add('Pad12'); if (v > 0.6) now.add('Pad13'); }
      for (const i of [0, 2]) { const v = p.axes[i] ?? 0; if (v < -0.6) now.add('Pad14'); if (v > 0.6) now.add('Pad15'); }
    }
    const fresh = [...now].find((c) => !this.was.has(c)) ?? null;
    this.was = now;
    return fresh;
  }
}
