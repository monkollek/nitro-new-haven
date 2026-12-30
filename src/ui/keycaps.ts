// Drawings of keys and buttons, made in code. A pressed key sits down on its base, so it does not depend on colour.

import type { Settings } from '../input/settings';
import { keyName } from '../input/settings';

export type Side = 'left' | 'right';
export interface Cap { label: string; /** A small arrow above the label, for keys that do not show one. */ arrow: string; shape: 'key' | 'round' }

const ARROW: Record<Side, string> = { left: '←', right: '→' };
const escape = (t: string) => t.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** The turn control in use. `by` is a key or button code, or 'PadStick' or 'Touch'. */
export function turnCap(s: Settings, side: Side, by: string): Cap {
  if (by === 'PadStick' || by === 'Touch') return { label: `Stick ${ARROW[side]}`, arrow: '', shape: 'round' };
  const label = keyName(by || s.keys[side].find((c) => c && !c.startsWith('Pad')) || '');
  return { label, arrow: label.includes(ARROW[side]) ? '' : ARROW[side], shape: by.startsWith('Pad') ? 'round' : 'key' };
}

/** The nitro control that goes with it: the one being pressed, or the first that is set for the same device. */
export function nitroCap(s: Settings, turnBy: string, pressed = ''): Cap {
  if (turnBy === 'Touch') return { label: 'Nitro', arrow: '', shape: 'round' };
  const pad = turnBy.startsWith('Pad'), same = (c: string) => !!c && c.startsWith('Pad') === pad;
  const code = same(pressed) && pressed !== 'Touch' ? pressed : s.keys.nitro.find(same) ?? '';
  return { label: code === 'Space' ? 'SPACE' : keyName(code), arrow: '', shape: pad ? 'round' : 'key' };
}

/** One key as SVG, 64 units high. */
export function capSvg(c: Cap, down: boolean, wide = 0): string {
  const long = c.label.length, w = Math.max(wide, 58, long > 2 ? 24 + long * 11 : 58), y = down ? 9 : 1, r = c.shape === 'round' ? 24 : 9, mid = w / 2 + 2;
  const size = long > 2 ? 19 : 28, text = c.arrow ? y + 43 : y + 25 + size * 0.36;
  return `<svg class="cap ${down ? 'down' : 'up'}" viewBox="0 0 ${w + 4} 64" style="width:${((w + 4) / 16).toFixed(2)}em" aria-hidden="true">`
    + `<rect class="base" x="2" y="11" width="${w}" height="51" rx="${r}"/><rect class="top" x="2" y="${y}" width="${w}" height="50" rx="${r}"/>`
    + (c.arrow ? `<text x="${mid}" y="${y + 18}" font-size="19">${c.arrow}</text>` : '')
    + `<text x="${mid}" y="${text.toFixed(1)}" font-size="${size}">${escape(c.label)}</text></svg>`;
}
