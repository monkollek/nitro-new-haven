// Everything on top of the picture: menus, gauge, on-screen stick, stats.

import earcut from '../../node_modules/earcut/LICENSE?raw';
import fflate from '../../node_modules/fflate/LICENSE?raw';
import meshoptimizer from '../../node_modules/meshoptimizer/LICENSE.md?raw';
import three from '../../node_modules/three/LICENSE?raw';
import './style.css';
import { APP_TITLE } from '../config/app';
import type { Controls } from '../input/controls';
import { TUNING as T } from '../config/tuning';
import { ACTIONS, DEFAULT_KEYS, keyName, rebind, SLIDERS, type Action, type Settings } from '../input/settings';
import type { Place } from '../world/place';
import { Whereabouts } from '../world/whereabouts';
import type { Donut } from '../sim/donut';
import { DonutPrompt, donutHelp } from './donutPrompt';
import { MiniMap } from './minimap';

type Child = Node | string;
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Partial<HTMLElementTagNameMap[K]> & { class?: string } = {}, ...kids: Child[]): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  const { class: c, ...rest } = props;
  if (c) e.className = c;
  Object.assign(e, rest);
  e.append(...kids);
  return e;
}

export type Screen = 'start' | 'pause' | 'settings' | 'keys' | 'credits' | null;
const LABELS: Record<Action, string> = {
  forward: 'Forward', back: 'Brake and reverse', left: 'Turn left', right: 'Turn right', nitro: 'Nitro',
  camera: 'Change view', behind: 'Look ahead', comfort: 'Comfort or old camera', reset: 'Back to safe spot', mute: 'Sound on or off', menu: 'Menu', stats: 'Debug display',
};

export interface Hooks {
  settings: Settings;
  controls: Controls;
  place: Pick<Place, 'intro' | 'list' | 'starts' | 'detail' | 'map'>;
  /** The donut works here, so the menus mention it. */
  changed(): void;
  resume(): void;
  /** Go to one of the places to start from. */
  goTo(n: number): void;
  pause(screen: Screen): void;
  action(a: Action): void;
}

export class Ui {
  screen: Screen = null;
  private before: Screen[] = [];
  private box: HTMLElement;
  private hud = el('div', { class: 'hud' });
  private speed = el('span', { class: 'speed' });
  private nitro = el('span');
  private fill = el('div', { class: 'fill' });
  private stats = el('pre', { class: 'stats', hidden: true });
  private said = el('div', { class: 'said', hidden: true }); private saying = 0;
  private menuKey = el('button', { type: 'button', class: 'menukey' });
  private street = el('div', { class: 'street' });
  private detail = el('div', { class: 'detail' });
  private prompt = new DonutPrompt();
  private gauge = el('div', { class: 'gauge' });
  private dark = el('div', { class: 'dark', hidden: true }); private darkness = 0;
  private words = el('div', {}, this.street, this.detail);
  private corner = el('div', { class: 'corner', hidden: true });
  private map: MiniMap | null = null;
  private where: Whereabouts | null = null;
  private whereX = NaN; private whereZ = NaN;
  private pad = el('div', { class: 'pad' });
  private knob = el('div', { class: 'knob' });
  private nitroButton = el('button', { type: 'button', textContent: 'Nitro' });
  private waiting: { action: Action; slot: number; button: HTMLButtonElement } | null = null;
  private startAt = 0;
  private lastSpeed = -1; private lastNitro = '';

  constructor(root: HTMLElement, private h: Hooks) {
    this.box = el('div', { class: 'screen', hidden: true });
    this.menuKey.onclick = () => { this.menuKey.blur(); h.action('menu'); };
    if (h.place.map) {
      this.map = new MiniMap(h.place.map); this.where = new Whereabouts(h.place.map);
      // The map licence asks for this credit in view
      this.words.append(el('button', { type: 'button', class: 'credit', textContent: '© OpenStreetMap', onclick: () => h.pause('credits') }));
      this.corner.append(this.map.canvas, this.words);
      window.addEventListener('resize', () => this.map!.resize());
    }
    this.hud.append(
      this.stats,
      this.menuKey, this.corner, this.said,
      this.gauge, this.pad, this.prompt.box,
    );
    this.gauge.append(el('div', { class: 'top' }, this.speed, this.nitro), el('div', { class: 'bar' }, this.fill));
    this.said.setAttribute('role', 'status');
    this.buildStick();
    root.append(this.dark, this.hud, this.box);
    this.refresh();
  }

  // ---- During a ride

  update(mph: number, charge: number, burning: boolean) {
    const s = Math.round(mph);
    if (s !== this.lastSpeed) { this.lastSpeed = s; this.speed.innerHTML = `${s} <small>mph</small>`; }
    const n = burning ? 'Nitro!' : charge > 0.995 ? 'Nitro full' : `Nitro ${Math.floor(charge * 100)}%`;
    if (n !== this.lastNitro) { this.lastNitro = n; this.nitro.textContent = n; }
    this.fill.style.transform = `scaleX(${charge.toFixed(3)})`;
  }

  /** The donut prompt takes the place of the speed and nitro bar for a moment, so it is clear of the chair. */
  donut(d: Donut) { this.gauge.classList.toggle('away', this.prompt.update(d, this.h.controls, this.h.settings)); }

  /** The short fade between the seated view and the view from behind. */
  fade(v: number) {
    if (v === this.darkness) return;
    this.darkness = v; this.dark.hidden = v === 0; this.dark.style.opacity = v.toFixed(3);
  }

  /** Move the corner map. It turns with the picture, so it is still when the picture is still. The words are worked out again after each half metre. */
  at(x: number, z: number, heading: number, facing: number) {
    if (!this.map || this.hud.hidden) return;
    const m = this.h.settings.map;
    if (m === 'off') return;
    this.map.draw(x, z, heading, m === 'north' ? 0 : facing);
    if (Math.hypot(x - this.whereX, z - this.whereZ) < 0.5) return;
    this.whereX = x; this.whereZ = z;
    if (this.where!.update(x, z)) { this.street.textContent = this.where!.street; this.detail.textContent = this.where!.detail; }
  }

  /** A word or two at the top for a moment, after a key that changes something you may not see. */
  say(text: string) {
    this.said.textContent = text; this.said.hidden = false;
    clearTimeout(this.saying); this.saying = window.setTimeout(() => { this.said.hidden = true; }, 1800);
  }

  showStats(text: string | null) { this.stats.hidden = text === null; if (text !== null) this.stats.textContent = text; }

  refresh() {
    const s = this.h.settings;
    document.documentElement.style.fontSize = `${16 * s.textScale}px`;
    const key = s.keys.menu[0] || s.keys.menu[1];
    this.menuKey.replaceChildren(...(key ? [el('kbd', {}, keyName(key))] : []), 'Menu');
    const touch = matchMedia('(pointer: coarse)').matches;
    this.pad.hidden = !(s.stick === 'on' || (s.stick === 'auto' && touch));
    this.pad.className = `pad ${s.stickSide}`;
    this.hud.hidden = this.screen === 'start';
    this.hud.classList.toggle('seated', s.seated && s.comfort); // the speed moves up, out of the way of the footplate
    // The map makes room for the on-screen stick, and leaves only its credit behind when it is off
    this.corner.hidden = !this.map; this.corner.classList.toggle('swap', !this.pad.hidden && s.stickSide === 'left');
    if (this.map) { this.map.canvas.hidden = this.street.hidden = this.detail.hidden = s.map === 'off'; this.map.resize(); }
  }

  /**
   * One pointer does everything: push up to go, sideways to turn, past the edge at the top for nitro.
   * With "press once to go", forward stays where you leave it, and a tap on the middle stops.
   */
  private buildStick() {
    const stick = el('div', { class: 'stick' }, el('div', { class: 'zone' }), el('div', { class: 'word', textContent: 'nitro' }), this.knob);
    const out = this.h.controls.stick;
    let id = -1, moved = false;
    const place = (x: number, y: number) => { this.knob.style.transform = `translate(${x * 3.3}rem, ${-y * 3.3}rem)`; };
    const move = (e: PointerEvent) => {
      const r = stick.getBoundingClientRect(), R = r.width / 2;
      const x = (e.clientX - r.left - R) / (R * 0.72), y = -(e.clientY - r.top - R) / (R * 0.72), d = Math.hypot(x, y);
      if (d > 0.25) moved = true;
      const k = d > 1 ? 1 / d : 1, dead = d < 0.16;
      const sx = x * k;
      out.x = dead || Math.abs(sx) < 0.1 ? 0 : Math.sign(sx) * Math.abs(sx) ** 1.35;
      out.y = dead || Math.abs(y * k) < 0.22 ? 0 : Math.max(-1, Math.min(1, y * k * 1.15));
      out.nitro = d > 1.12 && y > 0.75;
      place(sx, y * k);
    };
    const end = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = -1;
      const keep = this.h.settings.drive === 'toggle' && moved && out.y > 0.4;
      out.x = 0; out.nitro = false; out.y = keep ? 1 : 0;
      place(0, out.y);
    };
    stick.onpointerdown = (e) => { id = e.pointerId; moved = false; stick.setPointerCapture(id); move(e); e.preventDefault(); };
    stick.onpointermove = (e) => { if (e.pointerId === id) move(e); };
    stick.onpointerup = stick.onpointercancel = end;
    const n = this.nitroButton;
    const set = (v: boolean) => { n.classList.toggle('on', v); if (v) this.h.controls.fire('nitro'); this.h.controls.nitroButton = v; };
    n.onpointerdown = (e) => { n.setPointerCapture(e.pointerId); set(true); e.preventDefault(); };
    n.onpointerup = n.onpointercancel = () => set(false);
    this.pad.append(stick, n);
    this.resetStick = () => { id = -1; place(0, 0); set(false); };
  }
  resetStick = () => {};

  // ---- Menus

  open(s: Screen, back = false) {
    if (!back) { if (s === null) this.before = []; else this.before.push(this.screen); }
    this.screen = s;
    this.waiting = null;
    this.box.replaceChildren();
    this.box.hidden = s === null;
    if (s) {
      const p = el('div', { class: 'panel' });
      p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
      p.append(...this.build(s));
      const title = p.querySelector('h1, h2');
      if (title) p.setAttribute('aria-label', title.textContent ?? '');
      this.box.append(p);
      p.scrollTop = 0;
      (p.querySelector<HTMLElement>('.main') ?? p.querySelector<HTMLElement>('button, select, input'))?.focus({ preventScroll: true });
    }
    this.refresh();
  }

  /** One level back. From the pause menu, that means back to the ride. */
  back() {
    if (this.waiting) { this.stopWaiting(); return; }
    if (this.screen === 'start') return;
    const to = this.before.pop() ?? null;
    if (to === null) this.h.resume();
    else this.open(to, true);
  }

  /** Keys while a menu is open. Returns true when used up. */
  key(code: string): boolean {
    if (this.waiting) { this.take(code); return true; }
    const a = this.h.controls.actionFor(code);
    if (a === 'menu') { this.back(); return true; }
    if (a === 'forward' || a === 'back') { this.move(a === 'back' ? 1 : -1); return true; }
    if (a === 'left' || a === 'right') { this.sideways(a === 'right' ? 1 : -1); return true; }
    const e = document.activeElement;
    // Browsers tick a box with Space only. Enter is the right hand's key, so it works too.
    if (code === 'Enter' && e instanceof HTMLInputElement && e.type === 'checkbox') { e.click(); return true; }
    return false;
  }

  /** Left and right change a list or a slider. Anywhere else they move, like up and down. */
  private sideways(d: number) {
    const e = document.activeElement;
    if (e instanceof HTMLSelectElement) { e.selectedIndex = Math.max(0, Math.min(e.options.length - 1, e.selectedIndex + d)); e.dispatchEvent(new Event('change')); }
    else if (e instanceof HTMLInputElement && e.type === 'range') { if (d > 0) e.stepUp(); else e.stepDown(); e.dispatchEvent(new Event('input')); }
    else this.move(d);
  }

  /** Gamepad while a menu is open. */
  padPress(code: string) {
    if (this.waiting) { this.take(code); return; }
    const e = document.activeElement as HTMLElement | null;
    if (code === 'Pad12') this.move(-1);
    else if (code === 'Pad13') this.move(1);
    else if (code === 'Pad14') this.sideways(-1);
    else if (code === 'Pad15') this.sideways(1);
    else if (code === 'Pad0') e?.click();
    else if (code === 'Pad1' || code === 'Pad9') this.back();
  }

  private move(d: number) {
    const all = [...this.box.querySelectorAll<HTMLElement>('button, select, input, a')];
    const i = all.indexOf(document.activeElement as HTMLElement);
    all[(i + d + all.length) % all.length]?.focus();
  }

  private build(s: Exclude<Screen, null>): Child[] {
    const st = this.h.settings;
    const go = (label: string, to: Screen) => el('button', { type: 'button', textContent: label, onclick: () => this.open(to) });
    const done = () => el('div', { class: 'actions' }, el('button', { type: 'button', class: 'main', textContent: 'Back', onclick: () => this.back() }));
    const k = st.keys;
    const set = (i: number) => `${keyName(k.forward[i]!)} ${keyName(k.left[i]!)} ${keyName(k.back[i]!)} ${keyName(k.right[i]!)} to drive, ${keyName(k.nitro[i]!)} for nitro`;
    const help = (stick: string) => {
      const d = el('dl', { class: 'keys' });
      for (const [t, v] of [['Left hand', set(0)], ['Right hand', set(1)], ['Gamepad', 'Either stick to drive, either trigger for nitro'], ['Mouse or touch', stick]] as const) d.append(el('dt', {}, t), el('dd', {}, v));
      return d;
    };
    /** Things that also have a key of their own. The key is shown beside each. */
    const does = (label: string, a: Action, run: () => void) => {
      const key = k[a][0] || k[a][1];
      return el('button', { type: 'button', onclick: run }, label, ...(key ? [el('kbd', {}, keyName(key))] : []));
    };
    const ridden = (a: Action) => () => { this.h.resume(); this.h.action(a); };
    const quick = () => [
      this.check('Press once to go', 'Forward keeps going until you press it again, so you only ever need one key at a time.', st.drive === 'toggle', (v) => { st.drive = v ? 'toggle' : 'hold'; st.nitro = v ? 'tap' : 'hold'; }),
      this.check('On-screen stick', 'Drive with only a mouse or one finger.', st.stick === 'on' || (st.stick === 'auto' && matchMedia('(pointer: coarse)').matches), (v) => { st.stick = v ? 'on' : 'off'; }),
    ];
    const where = (label: string, first?: string) => {
      const list = this.h.place.starts;
      return list ? [this.pick(label, [...(first ? [['', first] as [string, string]] : []), ...list.map((p, i) => [String(i), p.name] as [string, string])], first ? '' : String(this.startAt), (v) => { if (v === '') return; this.startAt = Number(v); this.h.goTo(this.startAt); })] : [];
    };
    switch (s) {
      case 'start': return [
        el('h1', {}, APP_TITLE), el('p', {}, this.h.place.intro),
        help('Turn on the on-screen stick below'), ...where('Start at'), ...quick(),
        el('div', { class: 'actions' }, el('button', { type: 'button', class: 'main', textContent: 'Ride', onclick: () => this.h.resume() }), go('Settings', 'settings'), go('Credits', 'credits')),
      ];
      case 'pause': return [
        el('h2', {}, 'Paused'),
        el('div', { class: 'actions' }, el('button', { type: 'button', class: 'main', textContent: 'Carry on', onclick: () => this.h.resume() }), go('Settings', 'settings'), go('Keys and buttons', 'keys'), go('Credits', 'credits')),
        el('div', { class: 'actions' },
          does('Change view', 'camera', ridden('camera')), does('Look ahead', 'behind', ridden('behind')), does('Back to safe spot', 'reset', ridden('reset')),
          does(st.sound ? 'Turn sound off' : 'Turn sound on', 'mute', () => { this.h.action('mute'); this.open('pause', true); }), does('Debug display', 'stats', ridden('stats'))),
        ...where('Go to', 'Choose a place'),
        el('h3', {}, this.h.place.list.title), el('ol', { class: 'stations' }, ...this.h.place.list.items.map((q) => el('li', {}, q))),
        el('h3', {}, 'Controls'), help('Turn on the on-screen stick in Settings'),
        el('h3', {}, 'Donut'), donutHelp(st),
      ];
      case 'settings': return [
        el('h2', {}, 'Settings'),
        el('h3', {}, 'Driving'),
        this.pick('Forward', [['hold', 'Hold to go'], ['toggle', 'Press once to go, again to stop']], st.drive, (v) => { st.drive = v as Settings['drive']; }),
        this.pick('Nitro', [['hold', 'Hold'], ['tap', 'Press once to start or stop']], st.nitro, (v) => { st.nitro = v as Settings['nitro']; }),
        this.pick('On-screen stick', [['auto', 'On touch screens'], ['on', 'Always'], ['off', 'Never']], st.stick, (v) => { st.stick = v as Settings['stick']; }),
        this.pick('Stick side', [['right', 'Right'], ['left', 'Left']], st.stickSide, (v) => { st.stickSide = v as Settings['stickSide']; }),
        this.check('Donut prompt', 'Shows the two keys to hold when a donut is ready.', st.donutPrompt, (v) => { st.donutPrompt = v; }),
        el('div', { class: 'actions' }, go('Keys and buttons', 'keys')),
        el('h3', {}, 'Accessibility'),
        this.check('One key at a time', `For the donut. When it is ready, let go, then press nitro once within ${T.donut.oneKeyWindow} seconds. It runs until nitro is empty.`, st.oneKey, (v) => { st.oneKey = v; }),
        this.range('Hold time before a donut is ready', 'donutHold', (v) => `${v.toFixed(1)} seconds`),
        el('h3', {}, 'Comfort'),
        this.check('Comfort camera', 'Turns gently, holds still when you spin on the spot, and stays level. In the seated view the chair turns slowly too. Off: the old camera.', st.comfort, (v) => { st.comfort = v; }),
        this.check('Fixed direction', `The comfort camera never turns by itself. To look ahead, press ${keyName(k.behind[0] || k.behind[1]!)}.`, st.fixed, (v) => { st.fixed = v; }),
        this.range('Camera turn speed', 'camTurn', (v) => `${v}° a second`),
        this.range('Camera distance', 'camDistance', (v) => `${v.toFixed(1)} m`),
        this.range('Camera height', 'camHeight', (v) => `${v.toFixed(2)} m`),
        this.range('Field of view', 'camView', (v) => `${v}°`),
        this.range('Seated turn speed', 'seatTurn', (v) => `${v}° a second, chair and view together`),
        el('div', { class: 'actions' }, el('button', { type: 'button', textContent: 'Reset the five sliders', onclick: () => { for (const n of ['camTurn', 'camDistance', 'camHeight', 'camView', 'seatTurn'] as const) st[n] = T.camera.sliders[n][3]!; this.changed(); this.open('settings', true); } })),
        this.check('Camera shake', 'Old camera only.', st.shake, (v) => { st.shake = v; }),
        this.check('Wider view during nitro', 'Old camera only.', st.wideView, (v) => { st.wideView = v; }),
        this.check('Flickering flames', 'When off, the flames glow steadily.', st.flashes, (v) => { st.flashes = v; }),
        this.pick('Text size', [['1', 'Normal'], ['1.25', 'Large'], ['1.5', 'Larger'], ['1.8', 'Largest']], String(st.textScale), (v) => { st.textScale = Number(v); }),
        el('h3', {}, 'Picture'),
        this.check('Photo ground, walls and sky, leafy trees, windows', 'Turn off if the game runs slowly. Changes the next time you open the game.', st.photos, (v) => { st.photos = v; }),
        ...(this.h.place.detail ? [this.pick('Wear on the ground', [['full', 'Everything'], ['less', 'Less: no leaves, cracks, manholes or chipped paint'], ['off', 'None: plain ground']], st.surface, (v) => { st.surface = v as Settings['surface']; })] : []),
        this.check('Moving cars', 'They stop for you, and never drive into you. Turn off for quiet streets. Parked cars stay.', st.traffic, (v) => { st.traffic = v; }),
        ...(this.map ? [this.pick('Map in the corner', [['turn', 'Turns with the view'], ['north', 'North at the top'], ['off', 'Off']], st.map, (v) => { st.map = v as Settings['map']; })] : []),
        el('h3', {}, 'Sound'),
        this.check('Sound', '', st.sound, (v) => { st.sound = v; }),
        this.slide('Volume', st.volume, (v) => { st.volume = v; }),
        done(),
      ];
      case 'keys': return this.keysScreen(done);
      case 'credits': return credits(done);
    }
  }

  private changed() { this.h.changed(); this.refresh(); }

  private check(label: string, hint: string, value: boolean, set: (v: boolean) => void) {
    const i = el('input', { type: 'checkbox', checked: value });
    i.onchange = () => { set(i.checked); this.changed(); };
    return el('label', { class: 'field' }, el('span', {}, label, ...(hint ? [el('small', {}, hint)] : [])), i);
  }

  private pick(label: string, options: [string, string][], value: string, set: (v: string) => void) {
    const s = el('select', {}, ...options.map(([v, t]) => el('option', { value: v, textContent: t, selected: v === value })));
    s.onchange = () => { set(s.value); this.changed(); };
    return el('label', { class: 'field' }, el('span', {}, label), s);
  }

  private slide(label: string, value: number, set: (v: number) => void) {
    const i = el('input', { type: 'range', min: '0', max: '1', step: '0.1' });
    i.value = String(value);
    i.oninput = () => { set(Number(i.value)); this.changed(); };
    return el('label', { class: 'field' }, el('span', {}, label), i);
  }

  /** A slider with its value beside it. */
  private range(label: string, name: 'camTurn' | 'camDistance' | 'camHeight' | 'camView' | 'seatTurn' | 'donutHold', words: (v: number) => string) {
    const st = this.h.settings, [min, max, step] = SLIDERS[name]!, shown = el('small', {}, words(st[name])), i = el('input', { type: 'range', min: String(min), max: String(max), step: String(step) });
    i.value = String(st[name]); i.setAttribute('aria-valuetext', words(st[name]));
    i.oninput = () => { st[name] = Number(i.value); shown.textContent = words(st[name]); i.setAttribute('aria-valuetext', words(st[name])); this.changed(); };
    return el('label', { class: 'field' }, el('span', {}, label, shown), i);
  }

  private keysScreen(done: () => Child): Child[] {
    const st = this.h.settings;
    const t = el('table', {}, el('tr', {}, ...['Action', 'Key 1', 'Key 2', 'Pad 1', 'Pad 2'].map((x) => el('th', { scope: 'col' }, x))));
    for (const a of ACTIONS) {
      const row = el('tr', {}, el('th', { scope: 'row' }, LABELS[a]));
      for (let slot = 0; slot < 4; slot++) {
        const b = el('button', { type: 'button', textContent: keyName(st.keys[a][slot]!) });
        b.setAttribute('aria-label', `${LABELS[a]}, ${slot < 2 ? 'key' : 'gamepad button'} ${(slot % 2) + 1}: ${keyName(st.keys[a][slot]!)}`);
        // Wait a moment first, or the press that chose this slot would be taken as the answer
        b.onclick = () => { setTimeout(() => { this.stopWaiting(); this.waiting = { action: a, slot, button: b }; b.classList.add('wait'); b.textContent = slot < 2 ? 'Press a key' : 'Press a button'; this.note.textContent = ''; }, 60); };
        row.append(el('td', {}, b));
      }
      t.append(row);
    }
    this.note = el('p', { class: 'note' });
    this.note.setAttribute('aria-live', 'polite');
    const restore = el('button', { type: 'button', textContent: 'Restore defaults', onclick: () => { st.keys = structuredClone(DEFAULT_KEYS); this.changed(); this.open('keys', true); } });
    return [el('h2', {}, 'Keys and buttons'), el('p', {}, 'Choose a slot, then press what you want to use. Either stick on a gamepad always drives.'), t, this.note, el('div', { class: 'actions' }, restore), el('h3', {}, 'Donut'), donutHelp(st), done()];
  }
  private note: HTMLElement = el('p');

  private stopWaiting() {
    if (!this.waiting) return;
    const { action, slot, button } = this.waiting;
    button.classList.remove('wait');
    button.textContent = keyName(this.h.settings.keys[action][slot]!);
    this.waiting = null;
  }

  private take(code: string) {
    const w = this.waiting!;
    if (code.startsWith('Pad') !== w.slot >= 2) return;
    const lost = rebind(this.h.settings.keys, w.action, w.slot, code);
    this.waiting = null;
    this.changed();
    this.open('keys', true);
    const n = ACTIONS.indexOf(w.action) * 4 + w.slot;
    this.box.querySelectorAll<HTMLElement>('td button')[n]?.focus();
    this.note.textContent = `${LABELS[w.action]} is now ${keyName(code)}.${lost ? ` ${LABELS[lost]} no longer uses it.` : ''}`;
  }
}

const NOTICES = `three.js\n\n${three}\n\nearcut\n\n${earcut}\n\nmeshoptimizer\n\n${meshoptimizer}\n\nfflate\n\n${fflate}`;

function credits(done: () => Child): Child[] {
  const link = (t: string, href: string) => el('a', { href, target: '_blank', rel: 'noopener', textContent: t });
  return [
    el('h2', {}, 'Credits'),
    el('h3', {}, 'Map data'),
    el('p', {}, '© ', link('OpenStreetMap contributors', 'https://www.openstreetmap.org/copyright'), ', under the ', link('Open Database License', 'https://opendatacommons.org/licenses/odbl/1-0/'), '.'),
    el('p', {}, 'Buildings, ground heights and paved surfaces and aerial photos, 2023: Connecticut GIS Office, with Dewberry, Ecopia AI and CT ECO (University of Connecticut). Building ages and uses, 2025: the city assessor\'s records, published by the Connecticut GIS Office. Parking meters and bus stops, 2025: City of New Haven. Hydrants and which junctions have traffic lights: OpenStreetMap.'),
    el('p', {}, 'Changed or guessed by us: every kerb ramp, kerb heights, lowered kerbs at driveways, the space under the building between Temple and Church Streets, how high the buildings and walkways over Martin Luther King Jr Boulevard, Cedar Street, York Street, Congress Avenue and South Frontage Road are underneath, some trees, and nearly every window and shop front. Those are general styles, chosen by age, use and height. They do not show the real fronts. Center Church, United Church and City Hall are our own models, with sizes taken from measured drawings by the Historic American Buildings Survey (Library of Congress), made between 1934 and 1971. Trinity Church is our own model too, with sizes taken from photographs by Sean Dudley and Z3lvs (Wikimedia Commons, 2023, public domain and CC0) and an 1816 description by its architect. Phelps Hall is our own model as well, with sizes taken from two photographs by the Detroit Publishing Company (about 1900, public domain), so its street side may have changed since. The Public Library, the County Courthouse and Battell Chapel are our own models too. The library follows its architect\'s front drawing of 1908 (public domain) and photographs, one of them by ajay_suresh (2024, CC BY 2.0). The courthouse follows its National Register record, a photograph by ajay_suresh (2024, CC BY 2.0) and an old postcard by Tichnor Brothers (public domain). The chapel follows photographs by Z3lvs (2023, CC0) and an old one from the Rijksmuseum (CC0). Bingham, Welch, Lawrance and Farnam Halls are our own models as well. Their sizes and shapes were read from photographs by Gunnar Klack (CC BY-SA 4.0), Francisco Anzola (CC BY 2.0), Nick Allen (CC BY-SA 3.0), GK tramrunner229 (CC BY-SA 3.0) and the Detroit Publishing Company (about 1900), a photograph from the Rijksmuseum (CC0), and an old architects\' drawing. The street sides of Welch, Lawrance and Farnam come from pictures of about 1900, so they may have changed. The eight halls round Old Campus are our own models too: Vanderbilt, Connecticut, McClellan, Linsly-Chittenden, Dwight, Lanman-Wright, Durfee and Street Halls. Connecticut Hall has its sizes from measured drawings of 1934 by the Historic American Buildings Survey (public domain). The others follow photographs by Nick Allen, GK tramrunner229 and Roman Eugeniusz (CC BY-SA 3.0; one by GK tramrunner229 is CC BY 2.5), Kenneth C. Zirkel (2025, CC BY-SA 4.0), Pascal Walschots and m10229 (CC BY 2.0), Jdbrandt (public domain and CC BY-SA 3.0) and Z3lvs (2023, CC0), and old ones from the Rijksmuseum (CC0), the Detroit Publishing Company, the Gill Engineering Company and Yale University Manuscripts & Archives (public domain). Their sides on Elm and High Streets are guessed. The Shubert Theatre, the Palace Theater, and 100 and 101 College Street are our own models too. The theaters follow photographs by ajay_suresh (2024, CC BY 2.0) and, for the Palace\'s upper floors, one of 1926 shared by CharmaineZoe\'s Marvelous Melange (CC BY 2.0). The two towers follow photographs by Kenneth C. Zirkel (2025, CC BY-SA 4.0), Wobbanight (2025, CC0) and ajay_suresh (2024, CC BY 2.0). Their signs are left blank. Sterling Hall of Medicine follows photographs by Raf2016 (2007 and 2012, CC BY-SA 4.0), ajay_suresh (2024, CC BY 2.0) and Wobbanight (2025, CC0). The names on its walls and arches are left out. The Anlyan Center and the hospital\'s main front follow photographs by ajay_suresh (2024, CC BY 2.0). The other sides of the Anlyan Center follow an aerial photograph by Emilie Foyer (2011, CC BY-SA 3.0). The public health laboratory follows a photograph by Kenneth C. Zirkel (2025, CC BY-SA 4.0), which shows the side away from South Frontage Road, and aerial photographs by YNHHEditor (2010, CC BY-SA 3.0) and Emilie Foyer (2011). Its side towards the road is guessed. The Brady Laboratory follows a photograph printed in a book of 1922 (no known copyright restrictions), so later changes are not shown. Four more on and near York Street are our own models. Rudolph Hall and the Loria Center follow photographs by ajay_suresh (2024, CC BY 2.0) and Kenneth C. Zirkel (2025, CC BY-SA 4.0). The Repertory Theatre and the art gallery follow photographs by ajay_suresh (2024, CC BY 2.0). Harkness Tower follows photographs by Ragesoss (2006, public domain), Carol M. Highsmith (2011, public domain) and Z3lvs (2023, CC0). Names, signs and logos are left out. None of these pictures are in the game. The colours, small details and unrecorded sides of all thirty-three are guessed. On Old Campus, the paths, benches, statues and lamps stand where OpenStreetMap has them, but their shapes are ours. The statues are plain figures of nobody in particular. We do not know when the real gates are open. Brick and stone come from National Register of Historic Places forms and local history pages for about 40 buildings round the Green and on College Street. We found no such record for the buildings of the medical school. Sterling Hall of Medicine\'s stone front and brick wings are as its photographs show them, and so are the brick and stone of the Anlyan Center, the hospital\'s main front, the Brady Laboratory, Harkness Memorial Hall and the four buildings on and near York Street. Every other wall is our guess from age and use, and so is every colour. Fronts may have changed since they were described. Meters, hydrants and bus stops were moved to the nearest kerb. Where traffic lights, street names, one-way signs and parking signs stand is our guess, and so are their designs and the timing of the lights. Most road lines and arrows, and some street trees, are traced from the state\'s 2023 aerial photos, so they may have changed. Some are guessed, and so is the size of nearly every parking space. All the cars and buses are made up, parked and moving, and so is how they drive. Only the lanes, directions and parking spaces come from records and the photo. The manhole covers, cracks, repairs, stains, dirt and leaves on the ground are made up. The test yard is invented.'),
    el('h3', {}, 'Cars and their sounds'),
    el('p', {}, 'Cars and buses: this work is based on ', link('Generic passenger car pack', 'https://sketchfab.com/3d-models/generic-passenger-car-pack-20f9af9b8a404d5cb022ac6fe87f21f5'), ' and ', link('Generic civil service vehicles pack', 'https://sketchfab.com/3d-models/generic-civil-service-vehicles-pack-8ff2a13f30914932a70c7950cfa58465'), ' by ', link('Comrade1280', 'https://sketchfab.com/comrade1280'), ', licensed under ', link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'), '. We simplified the shapes, changed the colours and left out the lettering.'),
    el('p', {}, 'Sounds from Freesound, cut into short loops: ', link('Cars in motion, random car passby 2', 'https://freesound.org/s/425527/'), ' and ', link('Renault Kangoo exterior passby', 'https://freesound.org/s/425649/'), ' by Soundholder (', link('CC BY 3.0', 'https://creativecommons.org/licenses/by/3.0/'), '), ', link('Bus Idle 1', 'https://freesound.org/s/165281/'), ' by Rylius (', link('CC BY 4.0', 'https://creativecommons.org/licenses/by/4.0/'), '), and ', link('traffic.wav', 'https://freesound.org/s/319184/'), ' by jjjeahh (CC0).'),
    el('h3', {}, 'Photos of ground, walls and sky'),
    el('p', {}, 'Asphalt, concrete, grass, bark, brick and leaves: created using Asphalt015, Asphalt031, Concrete016, Concrete034, Grass004, Bark001, Bricks059, LeafSet008 and LeafSet021 from ', link('ambientCG.com', 'https://ambientcg.com/'), ', by Lennart Demes, licensed under the Creative Commons CC0 1.0 Universal License.'),
    el('p', {}, 'Sky: Kloofendal 48d Partly Cloudy (Pure Sky), by Greg Zaal and Jarod Guest. Cut stone: Sandstone Blocks 08, by Rob Tuytel. Both from ', link('Poly Haven', 'https://polyhaven.com/'), ', CC0. The photos show other places, not New Haven. We changed their size, colour and light.'),
    el('h3', {}, 'Software'),
    el('p', {}, 'three.js (MIT), earcut (ISC), meshoptimizer (MIT), fflate (MIT).'),
    el('details', {}, el('summary', { textContent: 'Full software notices' }), el('pre', { textContent: NOTICES })),
    el('h3', {}, 'Please note'),
    el('p', {}, 'Not for navigation or accessibility planning. Records may be out of date, and some details are guessed.'),
    el('p', {}, 'Not affiliated with or endorsed by the City of New Haven, Yale University or anyone else named here.'),
    done(),
  ];
}
