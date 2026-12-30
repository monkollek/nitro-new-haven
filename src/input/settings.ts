// Player settings. Saved in this browser only. The game works the same if saving is not possible.

import { TUNING as T } from '../config/tuning';
import type { Detail } from '../render/wear';

export const ACTIONS = ['forward', 'back', 'left', 'right', 'nitro', 'camera', 'behind', 'comfort', 'reset', 'mute', 'menu', 'stats'] as const;
export type Action = (typeof ACTIONS)[number];
/** Two keys and two gamepad buttons for each action. Empty slots are ''. */
export type Bindings = Record<Action, string[]>;

export const DEFAULT_KEYS: Bindings = {
  //         left hand   right hand    gamepad
  forward: ['KeyW', 'ArrowUp', 'Pad12', ''],
  back: ['KeyS', 'ArrowDown', 'Pad13', ''],
  left: ['KeyA', 'ArrowLeft', 'Pad14', ''],
  right: ['KeyD', 'ArrowRight', 'Pad15', ''],
  nitro: ['Space', 'Enter', 'Pad6', 'Pad7'],
  camera: ['KeyC', 'Slash', 'Pad3', 'Pad4'],
  behind: ['KeyF', 'Period', 'Pad10', 'Pad11'],
  comfort: ['KeyV', 'Comma', '', ''],
  reset: ['KeyR', 'Backspace', 'Pad2', 'Pad5'],
  mute: ['KeyX', 'KeyM', '', ''],
  menu: ['Escape', 'KeyP', 'Pad9', 'Pad8'],
  stats: ['Backquote', 'Backslash', '', ''],
};

export interface Settings {
  keys: Bindings;
  /** hold: drive while pressed. toggle: press once to go, again to stop. */
  drive: 'hold' | 'toggle';
  nitro: 'hold' | 'tap';
  stick: 'auto' | 'on' | 'off';
  stickSide: 'left' | 'right';
  /** The comfort camera. Off: the old camera. */
  comfort: boolean;
  /** With the comfort camera: never turn by itself. */
  fixed: boolean;
  /** Sliders for the comfort camera: fastest turn (degrees a second), distance and height (m), field of view (degrees). */
  camTurn: number; camDistance: number; camHeight: number; camView: number;
  /** And for the seated view: fastest turn, degrees a second. */
  seatTurn: number;
  /** The old camera's shake and wider view during nitro. */
  shake: boolean;
  wideView: boolean;
  flashes: boolean;
  sound: boolean;
  volume: number;
  textScale: number;
  /** The map in the corner: turns with you, stays north up, or off. */
  map: 'turn' | 'north' | 'off';
  seated: boolean;
  /** Photos of real ground and sky, instead of our own drawings. */
  photos: boolean;
  /** Wear on the road and sidewalk: everything, only the calm larger things, or none. */
  surface: Detail;
  /** Show how when a donut is ready. */
  donutPrompt: boolean;
  /** Donut with one key at a time, for people who cannot hold two. */
  oneKey: boolean;
  /** Seconds of holding before a donut is ready. */
  donutHold: number;
  /** Moving cars. Parked cars are always there. */
  traffic: boolean;
}

export const SLIDERS: Record<string, readonly number[]> = { ...T.camera.sliders, donutHold: T.donut.readyAfter };

export function defaults(reducedMotion: boolean): Settings {
  return {
    keys: structuredClone(DEFAULT_KEYS), drive: 'hold', nitro: 'hold', stick: 'auto', stickSide: 'right',
    comfort: true, fixed: false, camTurn: SLIDERS.camTurn![3]!, camDistance: SLIDERS.camDistance![3]!, camHeight: SLIDERS.camHeight![3]!, camView: SLIDERS.camView![3]!, seatTurn: SLIDERS.seatTurn![3]!,
    shake: !reducedMotion, wideView: !reducedMotion, flashes: !reducedMotion,
    sound: true, volume: 0.6, textScale: 1, map: reducedMotion ? 'north' : 'turn', seated: false, photos: true, surface: 'full', traffic: true, donutPrompt: true, oneKey: false, donutHold: SLIDERS.donutHold![3]!,
  };
}

const KEY = 'nitro-settings-1';
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void }

/** Saved settings over defaults, ignoring anything damaged. */
export function load(store: () => Store, reducedMotion: boolean): Settings {
  const d = defaults(reducedMotion);
  let saved: unknown;
  try { saved = JSON.parse(store().getItem(KEY) ?? 'null'); } catch { return d; }
  if (typeof saved !== 'object' || saved === null) return d;
  const s = saved as Record<string, unknown>;
  const allowed: Partial<Record<keyof Settings, readonly unknown[]>> = { drive: ['hold', 'toggle'], nitro: ['hold', 'tap'], stick: ['auto', 'on', 'off'], stickSide: ['left', 'right'], map: ['turn', 'north', 'off'], surface: ['full', 'less', 'off'] };
  for (const k of Object.keys(d) as (keyof Settings)[]) {
    const v = s[k];
    if (k === 'keys') {
      if (typeof v !== 'object' || v === null) continue;
      const kept = v as Record<string, unknown>;
      // Actions added since the settings were saved must not take a key that is already in use
      const used = new Set(ACTIONS.flatMap((a) => (Array.isArray(kept[a]) ? (kept[a] as unknown[]) : [])));
      for (const a of ACTIONS) if (!(a in kept)) d.keys[a] = d.keys[a].map((c) => (used.has(c) ? '' : c));
      for (const a of ACTIONS) {
        const list = (v as Record<string, unknown>)[a];
        if (Array.isArray(list) && list.length === 4 && list.every((q) => typeof q === 'string')) d.keys[a] = list as string[];
      }
    } else if (typeof v === typeof d[k] && (!allowed[k] || allowed[k].includes(v))) {
      const [lo, hi] = SLIDERS[k] ?? [0, 3];
      if (typeof v === 'number' && !(v >= lo! && v <= hi!)) continue;
      (d as unknown as Record<string, unknown>)[k] = v;
    }
  }
  return d;
}

export function save(store: () => Store, s: Settings) {
  try { store().setItem(KEY, JSON.stringify(s)); } catch { /* private window or storage off: carry on */ }
}

/** Give a key to an action. If another action had it, that slot is emptied, and its name is returned. */
export function rebind(keys: Bindings, action: Action, slot: number, code: string): Action | null {
  let from: Action | null = null;
  for (const a of ACTIONS) keys[a].forEach((c, i) => {
    if (c === code && !(a === action && i === slot)) { keys[a][i] = ''; if (a !== action) from = a; }
  });
  keys[action][slot] = code;
  return from;
}

const NAMES: Record<string, string> = {
  Space: 'Space', Enter: 'Enter', Backspace: 'Delete', Escape: 'Esc', Slash: '/', Backslash: '\\', Backquote: '`', Minus: '-', Equal: '=',
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Comma: ',', Period: '.', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']',
};
const PAD = ['A / ✕', 'B / ○', 'X / □', 'Y / △', 'Left bumper', 'Right bumper', 'Left trigger', 'Right trigger', 'View', 'Menu', 'Left stick press', 'Right stick press', 'D-pad ↑', 'D-pad ↓', 'D-pad ←', 'D-pad →', 'Home'];
export function keyName(code: string): string {
  if (!code) return 'None';
  if (code.startsWith('Pad')) return PAD[Number(code.slice(3))] ?? `Button ${code.slice(3)}`;
  return NAMES[code] ?? code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Numpad ').replace(/(Left|Right)$/, ' ($1)');
}
