// "Donut ready!", with the two keys to hold. It teaches a control. Settings can turn it off.

import { TUNING as T } from '../config/tuning';
import type { Controls } from '../input/controls';
import type { Settings } from '../input/settings';
import { LOOP_CHARGE, type Donut } from '../sim/donut';
import { capSvg, nitroCap, turnCap, type Side } from './keycaps';

const D = T.donut;

export class DonutPrompt {
  readonly box = document.createElement('div');
  private title = document.createElement('div');
  private keys = document.createElement('div');
  private hint = document.createElement('div');
  private drawn = ''; private seen = -1; private last = 0;

  constructor() {
    this.box.className = 'donut'; this.box.hidden = true;
    this.title.className = 'title'; this.title.textContent = 'Donut ready!'; this.title.setAttribute('role', 'status');
    this.keys.className = 'caps'; this.hint.className = 'hint';
    this.box.append(this.title, this.keys, this.hint);
  }

  /** Call once a frame. Returns true while it shows. */
  update(d: Donut, c: Controls, s: Settings): boolean {
    // Full while it is ready. Once started, it stays a moment and then fades
    const started = d.moving && d.phase !== 'end';
    let show = !s.donutPrompt ? 0 : d.phase === 'ready' ? 1 : started && this.last > 0 ? Math.max(0, Math.min(1, 1 - (d.shown - D.promptFor) / D.promptFade)) : 0;
    show = Math.round(show * 20) / 20; this.last = show;
    if (show !== this.seen) { this.seen = show; this.box.hidden = show === 0; this.box.style.opacity = String(show); }
    if (show === 0) { this.drawn = ''; return false; }
    const side: Side = d.dir < 0 ? 'left' : 'right', turned = Math.abs(c.drive.steer) >= D.steerFrom, pressed = !!c.nitroBy;
    const way = `${side}${turned}${pressed}${c.turnBy}${c.nitroBy}${s.oneKey}${JSON.stringify(s.keys.nitro)}`;
    if (way === this.drawn) return true;
    this.drawn = way;
    const turn = turnCap(s, side, c.turnBy), nitro = nitroCap(s, c.turnBy, c.nitroBy), wide = nitro.label === 'SPACE' ? 168 : 0;
    this.keys.innerHTML = `${capSvg(turn, s.oneKey ? turned : true)}<span class="and">${s.oneKey ? 'then' : '+'}</span>${capSvg(nitro, pressed, wide)}`;
    this.hint.textContent = s.oneKey ? (started ? 'Let go. It runs by itself' : 'Let go, then press once') : 'Hold both down';
    return true;
  }
}

/** The picture and the steps for the menu, with the player's own keys. */
export function donutHelp(s: Settings): HTMLElement {
  const k = s.keys, box = document.createElement('div'); box.className = 'donuthelp';
  // The arrow keys and the first nitro key, or whatever is set instead
  const pick = (a: 'left' | 'right' | 'nitro', first: number) => k[a][first] || k[a][1 - first] || '', left = pick('left', 1), right = pick('right', 1), nitro = pick('nitro', 0);
  const L = turnCap(s, 'left', left), R = turnCap(s, 'right', right), N = nitroCap(s, left || 'key', nitro), n = N.label === 'SPACE' ? 'space' : N.label;
  const seconds = `${Number(s.donutHold.toFixed(1))} second${s.donutHold === 1 ? '' : 's'}`;
  const pic = document.createElement('div'); pic.className = 'caps'; pic.setAttribute('role', 'img');
  pic.setAttribute('aria-label', s.oneKey ? `${L.label} or ${R.label}, then ${n}` : `${L.label} or ${R.label}, together with ${n}, both held down`);
  pic.innerHTML = `${capSvg(L, true)}<span class="and">or</span>${capSvg(R, true)}<span class="and">${s.oneKey ? 'then' : '+'}</span>${capSvg(N, true, N.label === 'SPACE' ? 168 : 0)}`;
  const list = document.createElement('ol');
  const steps = s.oneKey
    ? [`Stop, then hold ${L.label} or ${R.label} for ${seconds}.`, `When you see "Donut ready!", let go. Press ${n} once within ${D.oneKeyWindow} seconds.`, 'It runs until nitro is empty. To stop sooner, reverse.']
    : [`Stop, then hold ${L.label} or ${R.label} for ${seconds}.`, `When you see "Donut ready!", hold ${n} too. Keep both down.`, 'Let go of either key to stop.'];
  for (const t of steps) { const li = document.createElement('li'); li.textContent = t; list.append(li); }
  const others = [turnCap(s, 'left', k.left[0]!), turnCap(s, 'right', k.right[0]!), nitroCap(s, 'key', k.nitro[1]!)].map((c) => c.label), more = document.createElement('p');
  const extra = others.filter((o) => o !== 'None' && ![L.label, R.label, N.label].includes(o));
  more.textContent = `${extra.length ? `Also: ${extra.join(', ')}. ` : ''}On a gamepad: either stick sideways${s.oneKey ? ', then' : ' +'} ${nitroCap(s, 'PadStick').label}. On screen: the stick sideways${s.oneKey ? ', then' : ' +'} the Nitro button. It needs at least ${Math.ceil(LOOP_CHARGE * 20) * 5}% nitro.`;
  box.append(pic, list, more);
  return box;
}
