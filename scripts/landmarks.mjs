// Landmarks, modelled one by one: three from the measured drawings of the Historic American Buildings Survey (Library of
// Congress), the others from photographs, records and one old drawing. Only sizes were read from them: every shape here is
// ours. data/overrides/landmarks.json says where each one stands and how its sizes compare with the 2023 heights.
//
// Everything is in metres. Plans use the street's own lines: a along Chapel Street, v across it (minus is north).
// h is the height above the ground at the building. A `face` is one upright side: s to the right as you look at it, d outwards.
// Each building is made twice, near and far. The far one leaves out what is too small to see from 120 m.

import { campusHall } from './oldcampus.mjs';
import { collegeStreet } from './college.mjs';
import { medicalSchool } from './medical.mjs';
import { medicalFour } from './medical-four.mjs';
import { yorkFour } from './york-four.mjs';

const RED = [0xa9, 0x8a, 0x7c], WHITE = [0xee, 0xea, 0xe0], SLATE = [0x66, 0x6a, 0x70], STONE = [0xb9, 0xa8, 0x95], WOOD = [0x5b, 0x48, 0x3b], DARK = [0x33, 0x36, 0x3a];
const tone = (c, k) => c.map((v) => Math.min(255, Math.round(v * k)));
const area = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;

/** A window or door shape, anticlockwise. `rise` is the height of the arch: as much as `half` is a half circle, 0 is flat. */
function shape({ s, half, sill, spring, rise = 0, pointed = false }, seg) {
  const r = [[s - half, sill], [s + half, sill], [s + half, spring]], n = Math.max(2, seg);
  if (rise > 0 && pointed) {
    const R = (half * half + rise * rise) / (2 * half), end = Math.asin(rise / R), m = Math.max(2, Math.ceil(n / 2));
    for (let i = 1; i <= m; i++) { const t = (end * i) / m; r.push([s + half - R + R * Math.cos(t), spring + R * Math.sin(t)]); }
    for (let i = m - 1; i > 0; i--) { const t = (end * i) / m; r.push([s - half + R - R * Math.cos(t), spring + R * Math.sin(t)]); }
  } else if (rise > 0) {
    const R = (half * half + rise * rise) / (2 * rise), end = Math.asin(Math.min(1, half / R)), full = rise > half * 0.999 ? Math.PI / 2 : end;
    for (let i = 1; i < n; i++) { const t = full - (2 * full * i) / n; r.push([s + R * Math.sin(t), spring + rise - R + R * Math.cos(t)]); }
  }
  r.push([s - half, spring]);
  return r;
}
const disc = (s, h, r, seg) => Array.from({ length: seg }, (_, i) => { const t = (2 * Math.PI * i) / seg; return [s + r * Math.cos(t), h + r * Math.sin(t)]; });
const oblong = (s0, s1, h0, h1) => [[s0, h0], [s1, h0], [s1, h1], [s0, h1]];

/**
 * `put(points, colour, material, panes)` stores one flat piece, its corners given as [a, h, v].
 * `cut(rings)` turns an outline with holes into triangles, `clip(poly, x, y, c)` keeps the side where x*s + y*h + c >= 0.
 */
export function landmark(id, { put, cut, clip, near, low }) {
  const seg = near ? 12 : 6;
  // ---- Tools
  const face = (na, nv, a, v) => ({ o: [a, v], n: [na, nv], r: [nv, -na] });
  const at = (F, s, h, d) => [F.o[0] + F.r[0] * s + F.n[0] * d, h, F.o[1] + F.r[1] * s + F.n[1] * d];
  function sheet(F, rings, d, c, o = {}) {
    for (let t of cut(rings)) {
      if (area(t) < 0) t = [...t].reverse();
      const lay = (p, col) => p.length > 2 && put(p.map(([s, h]) => at(F, s, h, d)), col, o.made, o.panes && p.map(([s, h]) => o.panes(s, h)));
      if (!o.bands) { lay(t, c); continue; }
      const hs = t.map((p) => p[1]);
      for (const [h0, h1, col] of o.bands) if (h1 > Math.min(...hs) && h0 < Math.max(...hs)) lay(clip(clip(t, 0, 1, -h0), 0, -1, h1), col);
    }
  }
  /** The edge of a ring, from depth d0 out to d1. Faces away from the ring, or into it when `inside`. */
  function rim(F, ring, d0, d1, c, inside = false, made = null) {
    ring.forEach((p, i) => { const q = ring[(i + 1) % ring.length], k = [at(F, ...p, d0), at(F, ...q, d0), at(F, ...q, d1), at(F, ...p, d1)]; put(inside ? k.reverse() : k, c, made); });
  }
  function slab(F, rings, d0, d1, c, o = {}) { sheet(F, rings, d1, c, o); rim(F, rings[0], d0, d1, tone(c, 0.94), false, o.made); for (const r of rings.slice(1)) rim(F, r, d0, d1, tone(c, 0.85), true, o.made); }
  const bar = (F, s0, s1, h0, h1, d0, d1, c, o) => slab(F, [oblong(s0, s1, h0, h1)], d0, d1, c, o);
  /** A straight block. */
  function block(a0, a1, v0, v1, h0, h1, c, { made = null, top = c, under = false } = {}) {
    const a = (a0 + a1) / 2, v = (v0 + v1) / 2, x = (a1 - a0) / 2, y = (v1 - v0) / 2;
    for (const [F, w] of [[face(1, 0, a1, v), y], [face(-1, 0, a0, v), y], [face(0, 1, a, v1), x], [face(0, -1, a, v0), x]]) sheet(F, [oblong(-w, w, h0, h1)], 0, c, { made });
    const lid = (h) => [[a0, h, v0], [a0, h, v1], [a1, h, v1], [a1, h, v0]];
    if (top) put(lid(h1), top, null); if (under) put(lid(h0).reverse(), tone(c, 0.8), null);
  }
  /** Something round or many-sided, as [height, radius] from the bottom up. */
  function turned(a, v, rows, sides, c, turn = 0) {
    const p = ([h, r], i) => { const t = turn + (2 * Math.PI * i) / sides; return [a + r * Math.cos(t), h, v + r * Math.sin(t)]; };
    for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < sides; i++) {
      const q = [p(rows[k], i + 1), p(rows[k], i), p(rows[k + 1], i), p(rows[k + 1], i + 1)];
      put(rows[k][1] < 0.001 ? [q[0], q[2], q[3]] : rows[k + 1][1] < 0.001 ? [q[0], q[1], q[2]] : q, rows[k + 1][2] ?? c, null);
    }
  }
  /** A square roof or stage whose sides shrink: [height, half along a, half along v]. */
  function shrink(a, v, rows, c) {
    const ring = ([h, x, y]) => [[a - x, h, v - y], [a - x, h, v + y], [a + x, h, v + y], [a + x, h, v - y]];
    for (let k = 0; k + 1 < rows.length; k++) { const p = ring(rows[k]), q = ring(rows[k + 1]); for (let i = 0; i < 4; i++) put([p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i]], c, null); }
    put(ring(rows.at(-1)), c, null);
  }
  /** A wall with openings: windows, doors, slats, and shallow panels that hold openings of their own. */
  let lamp = 0;
  function wall(F, outline, openings, c, o = {}, d = 0) {
    const holes = openings.map((w) => w.ring ?? (w.round ? disc(w.s, w.sill, w.half, near ? 16 : 8) : shape(w, w.kind === 'panel' ? seg : near ? 10 : 4)));
    sheet(F, [outline, ...holes.map((r) => [...r].reverse())], d, c, o);
    openings.forEach((w, i) => {
      const r = holes[i], deep = near ? w.deep ?? 0.18 : 0, trim = w.trim ?? WHITE;
      if (deep) rim(F, r, d - deep, d, tone(w.kind === 'panel' ? c : trim, 0.88), true, w.kind === 'panel' ? o.made : null);
      if (w.kind === 'open') return; // nothing behind it: you can see through
      if (w.kind === 'panel') return wall(F, r, w.inner, c, o, d - deep);
      const hs = r.map((p) => p[1]), h0 = Math.min(...hs), h1 = Math.max(...hs), [across, up] = w.panes ?? [4, 6];
      if (w.kind === 'solid') sheet(F, [r], d - deep, w.c ?? trim);
      else sheet(F, [r], d - deep, w.kind === 'door' ? w.c ?? WOOD : w.tint ?? trim, { made: w.kind === 'slats' ? 'slats' : w.kind === 'door' ? 'door' : w.tint ? 'tinted' : 'glass', panes: ((id) => (s, h) => [((s - w.s + w.half) / (2 * w.half)) * across, ((h - h0) / (h1 - h0)) * up, id])(++lamp % 100) });
      if (!near || w.plain) return;
      if (w.hood) { const big = shape({ ...w, half: w.half + w.hood, rise: w.rise * ((w.half + w.hood) / w.half), sill: w.spring }, 10), small = shape({ ...w, half: w.half + 0.02, rise: w.rise * ((w.half + 0.02) / w.half), sill: w.spring }, 10); arch(F, small, big, d, d + 0.1, w.hoodColour ?? trim); }
      if (!w.round && w.kind !== 'door') bar(F, w.s - w.half - 0.12, w.s + w.half + 0.12, w.sill - 0.16, w.sill, d - 0.02, d + 0.1, tone(w.sillColour ?? STONE, 1.1));
      if (w.round) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = w.half + 0.22, k = 0.13; bar(F, w.s + x * m - (x ? 0.24 : k), w.s + x * m + (x ? 0.24 : k), w.sill + y * m - (y ? 0.24 : k), w.sill + y * m + (y ? 0.24 : k), d, d + 0.08, tone(STONE, 1.15)); }
    });
  }
  /** The ring between two arches, standing proud of the wall. */
  function arch(F, small, big, d0, d1, c) {
    const a = small.slice(2), b = big.slice(2);
    for (let i = 0; i + 1 < a.length; i++) {
      put([a[i], b[i], b[i + 1], a[i + 1]].map((p) => at(F, ...p, d1)), c, null);
      put([b[i], b[i + 1]].flatMap((p, k) => (k ? [at(F, ...p, d0), at(F, ...p, d1)] : [at(F, ...p, d1), at(F, ...p, d0)])).reverse(), tone(c, 0.9), null);
      put([at(F, ...a[i], d1), at(F, ...a[i + 1], d1), at(F, ...a[i + 1], d0), at(F, ...a[i], d0)], tone(c, 0.7), null);
    }
  }
  const column = (a, v, h0, h1, r, c = WHITE) => turned(a, v, near ? [[h0, r * 1.32], [h0 + r * 0.5, r * 1.32], [h0 + r * 0.55, r], [h0 + (h1 - h0) * 0.35, r], [h1 - r * 0.9, r * 0.86], [h1 - r * 0.8, r * 1.1], [h1 - r * 0.35, r * 1.28], [h1, r * 1.28]] : [[h0, r], [h1, r * 0.9]], near ? 14 : 6, c);
  const urn = (a, v, h, k = 1, c = WHITE) => turned(a, v, near ? [[h, 0.26 * k], [h + 0.2 * k, 0.26 * k], [h + 0.3 * k, 0.1 * k], [h + 0.45 * k, 0.12 * k], [h + 0.75 * k, 0.34 * k], [h + 1.1 * k, 0.36 * k], [h + 1.2 * k, 0.24 * k], [h + 1.4 * k, 0.2 * k], [h + 1.72 * k, 0]] : [[h, 0.2 * k], [h + 0.95 * k, 0.34 * k], [h + 1.7 * k, 0]], near ? 8 : 4, c);
  /** A roof with a gable at each end, running along a. Its sloping white edges stand proud at both ends. */
  function gable(a0, a1, v, half, eave, ridge, roof, { ends = [1, -1], thick = 0.45, deep = 0.7, edge = WHITE } = {}) {
    for (const k of [1, -1]) { const p = [[a0, eave, v + k * half], [a1, eave, v + k * half], [a1, ridge, v], [a0, ridge, v]]; put(k > 0 ? p : p.reverse(), roof, null); }
    for (const e of ends) for (const k of [1, -1]) slab(face(e, 0, e > 0 ? a1 : a0, v), [k > 0 ? [[0, ridge - thick], [half, eave - thick * 0.55], [half, eave], [0, ridge]] : [[-half, eave - thick * 0.55], [0, ridge - thick], [0, ridge], [-half, eave]]], -deep, 0, edge);
  }
  /** White bands that run round a building, each [from, to, how far out]. `teeth` hang under the last one. */
  function cornice(a0, a1, v0, v1, rows, c = WHITE, teeth) {
    for (const [h0, h1, out] of rows) block(a0 - out, a1 + out, v0 - out, v1 + out, h0, h1, c, { under: true });
    if (!teeth || !near) return;
    const [h0, h1, out, gap, wide] = teeth, a = (a0 + a1) / 2, v = (v0 + v1) / 2, x = (a1 - a0) / 2, y = (v1 - v0) / 2;
    for (const [F, w] of [[face(1, 0, a1, v), y], [face(-1, 0, a0, v), y], [face(0, 1, a, v1), x], [face(0, -1, a, v0), x]]) { const n = Math.floor((2 * w) / gap); for (let i = 0; i < n; i++) { const s = (i + 0.5 - n / 2) * gap; bar(F, s - wide / 2, s + wide / 2, h0, h1, 0, out, tone(c, 0.93)); } }
  }
  /** Eight upright sides, each with the same openings. */
  function eight(a, v, h0, h1, flat, openings, c) { const w = flat * Math.tan(Math.PI / 8); for (let i = 0; i < 8; i++) { const t = (Math.PI / 4) * i, n = [Math.round(Math.cos(t) * 1e6) / 1e6, Math.round(Math.sin(t) * 1e6) / 1e6]; wall(face(n[0], n[1], a + n[0] * flat, v + n[1] * flat), oblong(-w, w, h0, h1), openings, c); } }
  const OCT = Math.PI / 8, wide = 1 / Math.cos(OCT); // turns a distance to a flat side into one to a corner
  /** Steps on three sides in front of a church, the top one first. Each: how far out, and half the width. */
  function steps(a0, v, top, rows) { rows.forEach(([a, half], i) => block(a0, a, v - half, v + half, i + 1 === rows.length ? low : top * (1 - (i + 1) / rows.length) - 0.02, top * (1 - i / rows.length), tone(STONE, i % 2 ? 1.08 : 1.16))); }
  const brick = { made: 'brick' };

  /** The side bays both brick churches share: a tall shallow arch, a low window and a high one. */
  const bay = (s, k) => ({ kind: 'panel', s, half: k.half, sill: k.base, spring: k.spring, rise: k.half, deep: 0.14, inner: [{ s, half: k.glass, sill: k.low, spring: k.lowTop, rise: 0.2, panes: [4, 6] }, { s, half: k.glass, sill: k.high, spring: k.highTop, rise: k.glass, panes: [4, 6] }] });
  const imposts = (F, spots, w, k) => { if (near) for (let i = 0; i <= spots.length; i++) { const s0 = i ? spots[i - 1] + k.half : -w, s1 = i < spots.length ? spots[i] - k.half : w; bar(F, s0, s1, k.spring - 0.2, k.spring, 0, 0.06, tone(STONE, 1.12)); } };

  // ---- Center Church. HABS CT-109, sheets 2 to 5
  if (id === 'church-center') {
    const V = -143.4, W = 11.03, A0 = 104.05, A1 = 132.2, PW = 8.95, PA = 135.9, k = { base: 0.95, half: 1.54, spring: 8.27, glass: 0.71, low: 1.9, lowTop: 4.0, high: 6.2, highTop: 8.35 };
    const mid = (A0 + A1) / 2, len = (A1 - A0) / 2, bays = [-11, -6.6, -2.2, 2.2, 6.6, 11];
    for (const F of [face(0, 1, mid, V + W), face(0, -1, mid, V - W)]) {
      wall(F, oblong(-len, len, k.base, 11.4), bays.map((s) => bay(s, k)), RED, brick); imposts(F, bays, len, k); bar(F, -len, len, low, k.base, -0.1, 0.08, STONE);
    }
    // The back, towards College Street
    const back = face(-1, 0, A0, V);
    wall(back, oblong(-W, W, k.base, 10.35), [bay(-5.87, k), { ...bay(0, { ...k, half: 1.73, spring: 7.3 }), inner: [{ s: 0, half: 0.95, sill: 4.3, spring: 7.1, rise: 0.95, panes: [4, 7] }] }, bay(5.87, k)], RED, brick);
    bar(back, -W, W, low, k.base, -0.1, 0.45, STONE); for (const s of [-10.5, -8.7, -2.95, 2.95, 8.7, 10.5]) column(A0 - 0.12, V + s, k.base, 10.35, 0.5);
    wall(back, [[-11.9, 12.1], [11.9, 12.1], [0, 18.35]], [{ round: true, s: 0, half: 0.95, sill: 15, panes: [5, 5] }], RED, brick, 0.1);
    // The front, under the porch
    const front = face(1, 0, A1, V), doors = [-5.95, 0, 5.95];
    wall(front, oblong(-W, W, 1.0, 10.4), doors.map((s) => ({ kind: 'panel', s, half: 1.66, sill: 1.0, spring: 8.2, rise: 1.66, deep: 0.16, inner: [{ kind: 'door', s, half: 0.77, sill: 1.0, spring: 3.56, rise: 0.7, panes: [4, 5], deep: 0.3 }, { s, half: 0.71, sill: 6.0, spring: 8.0, rise: 0.71, panes: [4, 6] }] })), RED, brick);
    for (const s of doors) { const F = front, k2 = -0.16; for (const e of [-1, 1]) bar(F, s + e * 1.13 - 0.3, s + e * 1.13 + 0.3, 1.0, 4.75, k2, 0.12, WHITE); if (near) arch(F, shape({ s, half: 0.8, sill: 3.56, spring: 3.56, rise: 0.73 }, 10), shape({ s, half: 1.05, sill: 3.56, spring: 3.56, rise: 0.98 }, 10), k2, 0.02, WHITE); bar(F, s - 1.5, s + 1.5, 4.75, 5.15, k2, 0.16, WHITE); bar(F, s - 1.75, s + 1.75, 5.15, 5.45, k2, 0.4, WHITE); }
    imposts(front, doors, W, { half: 1.66, spring: 8.2 });
    for (const s of [-10.29, 10.29]) column(A1 + 0.1, V + s, 1.0, 10.4, 0.52);
    for (const s of [-8.6, -3.26, 3.26, 8.6]) column(135.35, V + s, 1.0, 10.4, 0.52);
    steps(A1, V, 1.0, [[136.26, 9.75], [136.65, 10.08], [137.03, 10.4], [137.42, 10.74], [137.8, 11.05]]);
    // The white band under the roof, all round, and the wall above it with its urns
    for (const [a0, a1, w] of [[A0, A1, W], [A1 - 0.5, PA, PW]]) cornice(a0, a1, V - w, V + w, [...(w === PW ? [[10.4, 11.4, 0.05]] : []), [11.4, 11.72, 0.35], [11.72, 12.1, 1.05]], WHITE, [11.2, 11.72, 0.75, 0.9, 0.35]);
    bar(back, -W - 0.05, W + 0.05, 10.35, 11.4, 0, 0.5, WHITE); bar(front, -W, W, 10.4, 11.4, 0, 0.08, WHITE);
    const rail = (a0, a1, v, along) => {
      const x = along ? [a0, a1, v - 0.18, v + 0.18] : [v - 0.18, v + 0.18, a0, a1];
      block(...x, 12.1, 14.1, tone(WHITE, 0.96)); for (const [h0, h1] of [[12.1, 12.6], [14.02, 14.26]]) block(x[0] - 0.09, x[1] + 0.09, x[2] - 0.09, x[3] + 0.09, h0, h1, WHITE, { under: true });
    };
    const post = (a, v) => { block(a - 0.42, a + 0.42, v - 0.3, v + 0.3, 12.1, 14.3, WHITE); urn(a, v, 14.3); };
    for (const e of [-1, 1]) {
      const v = V + e * (W - 0.1), p = V + e * (PW - 0.1);
      rail(A0 + 0.3, A1, v, true); rail(Math.min(v, p), Math.max(v, p), A1 - 0.1, false); rail(A1, PA, p, true);
      for (const a of [0.75, 5.4, 9.8, 14.2, 18.6, 23]) post(A0 + a, v); post(A1 - 0.3, v); post(A1 - 0.2, p); post(PA - 0.4, p);
      if (near) for (const a of [3.05, 7.6, 12, 16.4, 20.8, 25.3]) for (const f of [-1, 1]) bar(face(0, e, A0 + a, v + e * 0.18), f * 0.95 - 0.55, f * 0.95 + 0.55, 12.85, 13.8, 0, 0.05, tone(WHITE, 0.88));
    }
    gable(103.05, 132.6, V, 12.1, 12.1, 18.6, SLATE, { ends: [-1] }); gable(130.5, 137.1, V, 10, 12.1, 16.85, SLATE, { ends: [1], deep: 1.3 });
    sheet(face(1, 0, 132.6, V), [[[-12.1, 12.1], [12.1, 12.1], [0, 18.6]]], 0, SLATE);
    wall(face(1, 0, PA, V), [[-9.6, 12.1], [9.6, 12.1], [0, 16.55]], [], tone(WHITE, 0.93), {}, 0.15);
    // The tower: a brick stage, a clock, bells, an eight-sided lantern and the spire
    const T = 131.7, half = 3.41, sides = [[1, 0], [0, 1], [-1, 0], [0, -1]], on = (x) => sides.map(([p, q]) => face(p, q, T + p * x, V + q * x));
    for (const F of on(half)) { wall(F, oblong(-half, half, 12, 22.1), [{ kind: 'panel', s: 0, half: 1.85, sill: 16.2, spring: 19.5, rise: 1.85, deep: 0.14, inner: [{ s: 0, half: 0.75, sill: 17.4, spring: 19.5, rise: 0.75, panes: [4, 6] }] }], RED, brick); imposts(F, [0], half, { half: 1.85, spring: 19.5 }); }
    cornice(T - half, T + half, V - half, V + half, [[22.1, 22.4, 0.15], [22.4, 22.8, 0.57]], WHITE, [22.1, 22.4, 0.4, 0.42, 0.2]);
    shrink(T, V, [[22.8, 3.98, 3.98], [23.05, 3.5, 3.5], [23.05, 3.25, 3.25], [23.6, 3.2, 3.2]], WHITE);
    for (const F of on(3.0)) {
      wall(F, oblong(-3.0, 3.0, 23.6, 26.2), [{ round: true, s: 0, half: 1.12, sill: 24.85, kind: 'solid', c: tone(WHITE, 1.05), plain: true, deep: 0.08 }], WHITE);
      if (near) clock(F, 24.85, 1.12, -0.07);
      slab(F, [disc(0, 24.85, 1.34, near ? 20 : 8), disc(0, 24.85, 1.12, near ? 20 : 8).reverse()], 0, 0.12, WHITE);
      if (near) for (const s of [-1.72, 1.72]) bar(F, s - 0.17, s + 0.17, 24.2, 26, 0, 0.22, WHITE);
      slab(F, [[[-1.75, 26], [1.75, 26], [1.45, 26.45], [0.75, 26.75], [0, 26.85], [-0.75, 26.75], [-1.45, 26.45]]], -0.3, 0.5, WHITE);
    }
    cornice(T - 3, T + 3, V - 3, V + 3, [[26.05, 26.4, 0.42]]); shrink(T, V, [[26.4, 3.1, 3.1], [27.6, 3.05, 3.05], [27.8, 2.95, 2.95]], WHITE);
    for (const F of on(2.1)) wall(F, oblong(-2.1, 2.1, 27.8, 32.1), [{ kind: 'slats', s: 0, half: 0.8, sill: 28.05, spring: 30.7, rise: 0.8, panes: [1, 14], hood: 0.26, deep: 0.25 }], WHITE);
    for (const [p, q] of sides) for (const s of [-2.2, -1.3, 1.3, 2.2]) if (Math.abs(s) < 2 || p) column(T + p * 2.3 + q * s, V + q * 2.3 + p * s, 27.9, 32.05, 0.28);
    cornice(T - 2.3, T + 2.3, V - 2.3, V + 2.3, [[32.05, 32.7, 0.3], [32.7, 33.05, 0.75]]);
    for (const F of on(2.9)) slab(F, [[[-1.7, 33.05], [1.7, 33.05], [0, 33.9]]], -1, 0.1, WHITE);
    shrink(T, V, [[33.05, 2.6, 2.6], [33.75, 2.55, 2.55]], WHITE); for (const e of [-1, 1]) for (const f of [-1, 1]) urn(T + e * 2.2, V + f * 2.2, 33.75, 0.75);
    turned(T, V, [[33.7, 2.45 * wide], [34.9, 2.4 * wide], [34.9, 2.6 * wide], [35.15, 2.6 * wide], [35.15, 0.5]], 8, WHITE, OCT);
    eight(T, V, 35.15, 39.4, 1.75, [{ s: 0, half: 0.4, sill: 35.5, spring: 37.35, rise: 0.4, panes: [3, 6], hood: 0.12, deep: 0.12 }], WHITE);
    for (let i = 0; i < 8; i++) { const t = OCT + (i * Math.PI) / 4; column(T + 2.13 * Math.cos(t), V + 2.13 * Math.sin(t), 35.15, 39.35, 0.24); urn(T + 1.95 * Math.cos(t), V + 1.95 * Math.sin(t), 42.35, 0.75); }
    turned(T, V, [[39.35, 1.6], [39.35, 2.2 * wide], [40, 2.2 * wide], [40, 2.7 * wide], [40.3, 2.75 * wide], [40.65, 2.1 * wide], [40.65, 2 * wide], [42.1, 1.98 * wide], [42.1, 2.05 * wide], [42.35, 2.05 * wide], [42.35, 1.3 * wide], [42.9, 1.28 * wide], [52.9, 0.4 * wide], [53, 0.62], [53.25, 0.62], [53.5, 0.3], [54.2, 0.36], [54.7, 0.45], [54.8, 0.12], [55.3, 0.12], [55.45, 0.27], [55.75, 0.27], [55.9, 0.09], [56.5, 0.09], [56.6, 0.2], [56.8, 0.2], [57, 0]], 8, WHITE, OCT);
    if (near) { block(T - 0.03, T + 0.03, V - 1.6, V + 1.5, 57.2, 57.45, DARK, { under: true }); turned(T, V, [[56.9, 0.035], [58.2, 0.02]], 4, DARK); }
  }

  // ---- United Church. HABS CT-3-1, sheets 1 to 8, with the sizes written on them
  if (id === 'church-united') {
    const V = -239.7, W = 10.41, A0 = 104.65, A1 = 131.6, PA = 134.35, PW = 6.45, BA = 102.65, BW = 5.96, mid = (A0 + A1) / 2, len = (A1 - A0) / 2;
    const k = { base: 0.99, half: 1.46, spring: 9.26, glass: 0.76, low: 2.1, lowTop: 4.45, high: 6.86, highTop: 9.2 }, bays = [-10.675, -6.405, -2.135, 2.135, 6.405, 10.675], top = 12.35;
    const plinth = (F, w) => bar(F, -w, w, low, k.base, -0.1, 0.06, tone(STONE, 0.72));
    for (const F of [face(0, 1, mid, V + W), face(0, -1, mid, V - W)]) { wall(F, oblong(-len, len, k.base, top), bays.map((s) => bay(s, k)), RED, brick); imposts(F, bays, len, k); plinth(F, len); keys(F, bays, k); }
    const back = face(-1, 0, A0, V), front = face(1, 0, A1, V), kb = { ...k, half: 1.28 };
    for (const [F, s] of [[back, 7.94], [front, 8.1]]) { wall(F, oblong(-W, W, k.base, top), [bay(-s, kb), bay(s, kb)], RED, brick); plinth(F, W); imposts(F, [-s, s], W, kb); keys(F, [-s, s], kb); wall(F, [[-10.9, 12.6], [10.9, 12.6], [0, 18.3]], [], RED, brick, 0.05); }
    // The back part, added in 1850
    const apse = face(-1, 0, BA, V); wall(apse, oblong(-BW, BW, k.base, 11.1), [{ ...bay(0, { ...k, half: 1.46 }) }], RED, brick); plinth(apse, BW); keys(apse, [0], k);
    for (const s of [-5.35, -2.2, 2.2, 5.35]) { bar(apse, s - 0.46, s + 0.46, 1.0, 11.1, 0, 0.2, WHITE); if (near) for (const [h0, h1] of [[1, 1.5], [10.6, 11.1]]) bar(apse, s - 0.56, s + 0.56, h0, h1, 0, 0.28, WHITE); }
    for (const [a0, a1, w] of [[BA, A0, BW], [A1, PA, PW]]) for (const e of [1, -1]) { const F = face(0, e, (a0 + a1) / 2, V + e * w); wall(F, oblong((a0 - a1) / 2, (a1 - a0) / 2, k.base, top), [], RED, brick); plinth(F, (a1 - a0) / 2); }
    // The front: three doors, windows over them, and four columns half sunk in the wall
    const porch = face(1, 0, PA, V), d = [-4.22, 0, 4.22];
    wall(porch, oblong(-PW, PW, k.base, 11.3), d.map((s) => ({ kind: 'panel', s, half: s ? 1.12 : 1.95, sill: k.base, spring: s ? 8.8 : 9.0, rise: s ? 1.12 : 1.95, deep: 0.12, inner: [{ kind: 'door', s, half: s ? 0.95 : 0.88, sill: k.base, spring: s ? 3.65 : 3.76, rise: s ? 0.9 : 0.85, panes: [4, 5], deep: 0.3, hood: 0.14 }, { s, half: 0.76, sill: 6.6, spring: 8.8, rise: 0.76, panes: [4, 6] }] })), RED, brick);
    for (const e of [-1, 1]) bar(porch, e * 1.55 - 0.32, e * 1.55 + 0.32, 1.0, 4.85, -0.12, 0.2, WHITE); bar(porch, -2.0, 2.0, 4.85, 5.2, -0.12, 0.24, WHITE); bar(porch, -2.15, 2.15, 5.2, 5.45, -0.12, 0.45, WHITE);
    for (const s of [-5.83, -2.57, 2.57, 5.83]) column(PA + 0.12, V + s, 1.0, 11.15, 0.47);
    steps(PA, V, 0.99, [[135.7, 5.7], [136.06, 6.0], [136.42, 6.3], [136.78, 6.6], [137.14, 6.75], [137.5, 6.9]]);
    // White bands under the roof
    cornice(PA - 1, PA + 0.35, V - PW, V + PW, [[11.15, 11.9, 0.1]]); cornice(BA - 0.1, A0, V - BW, V + BW, [[11.1, 11.9, 0.1]]);
    for (const [a0, a1, w] of [[A0, A1, W], [A1 - 0.4, PA + 0.35, PW], [BA, A0 + 0.4, BW]]) cornice(a0, a1, V - w, V + w, [[11.9, 12.35, 0.25], [12.35, 12.65, 0.72]], WHITE, [12.12, 12.35, 0.5, 0.6, 0.25]);
    gable(A0 - 0.76, A1 + 0.76, V, 11.17, 12.65, 18.6, SLATE); gable(A1, PA + 1.1, V, 7.1, 12.65, 16.3, SLATE, { ends: [1] }); gable(BA - 0.78, A0, V, 6.7, 12.65, 16.0, SLATE, { ends: [-1] });
    wall(face(1, 0, PA, V), [[-6.8, 12.6], [6.8, 12.6], [0, 16.05]], [], tone(WHITE, 0.94), {}, 0.4); wall(apse, [[-6.4, 12.6], [6.4, 12.6], [0, 15.75]], [], tone(WHITE, 0.94), {}, 0.1);
    // The tower, 20 feet square, then white wood stages
    const T = 131.25, half = 3.05, sides = [[1, 0], [0, 1], [-1, 0], [0, -1]], on = (x) => sides.map(([p, q]) => face(p, q, T + p * x, V + q * x));
    for (const F of on(half)) { wall(F, oblong(-half, half, 12.4, 21.9), [{ round: true, s: 0, half: 0.98, sill: 19.6, panes: [5, 5] }], RED, brick); if (near) { slab(F, [disc(0, 19.6, 1.35, 20), disc(0, 19.6, 1.0, 20).reverse()], 0, 0.04, tone(RED, 0.92)); bar(F, -half, half, 17.1, 17.35, 0, 0.08, STONE); } }
    cornice(T - half, T + half, V - half, V + half, [[21.9, 22.15, 0.12], [22.15, 22.48, 0.65]], WHITE, [21.95, 22.15, 0.45, 0.5, 0.22]);
    shrink(T, V, [[22.48, 3.02, 3.02], [23.0, 3.02, 3.02], [23.0, 2.85, 2.85], [23.4, 2.85, 2.85]], WHITE);
    for (const F of on(2.2)) wall(F, oblong(-2.2, 2.2, 23.4, 27.5), [{ kind: 'slats', s: 0, half: 0.775, sill: 23.4, spring: 25.9, rise: 0.775, panes: [1, 16], hood: 0.27, deep: 0.25 }], WHITE);
    for (const [p, q] of sides) for (const s of [-2.35, -1.28, 1.28, 2.35]) if (Math.abs(s) < 2 || p) column(T + p * 2.35 + q * s, V + q * 2.35 + p * s, 23.4, 27.5, 0.22);
    cornice(T - 2.35, T + 2.35, V - 2.35, V + 2.35, [[27.5, 28.0, 0.35], [28.0, 28.32, 0.74]], WHITE, [27.85, 28.0, 0.55, 0.3, 0.15]);
    shrink(T, V, [[28.32, 2.65, 2.65], [28.75, 2.6, 2.6]], WHITE);
    for (const F of on(2.4)) {
      wall(F, oblong(-2.4, 2.4, 28.75, 30.5), [{ round: true, s: 0, half: 0.86, sill: 29.62, kind: 'solid', c: tone(WHITE, 0.95), plain: true, deep: 0.08 }, ...[-1.75, 1.75].map((s) => ({ s, half: 0.34, sill: 29.1, spring: 29.7, rise: 0.4, panes: [2, 3], plain: true, deep: 0.06 }))], WHITE);
      slab(F, [disc(0, 29.62, 1.04, near ? 20 : 8), disc(0, 29.62, 0.86, near ? 20 : 8).reverse()], 0, 0.12, WHITE); if (near) for (const s of [-1.22, 1.22]) bar(F, s - 0.12, s + 0.12, 28.85, 30.3, 0, 0.2, WHITE);
      slab(F, [[[-1.4, 30.3], [1.4, 30.3], [1.15, 30.7], [0.6, 30.95], [0, 31], [-0.6, 30.95], [-1.15, 30.7]]], -0.3, 0.42, WHITE);
    }
    cornice(T - 2.4, T + 2.4, V - 2.4, V + 2.4, [[30.4, 30.62, 0.3]]); shrink(T, V, [[30.62, 2.66, 2.66], [31, 2.6, 2.6]], WHITE); for (const e of [-1, 1]) for (const f of [-1, 1]) urn(T + e * 2.62, V + f * 2.62, 28.4, 0.8);
    turned(T, V, [[31, 2.1 * wide], [31.35, 2.1 * wide], [31.35, 1.95 * wide], [31.95, 1.95 * wide], [31.95, 2.05 * wide], [32.08, 2.05 * wide], [32.08, 0.5]], 8, WHITE, OCT);
    eight(T, V, 32.08, 35.3, 1.45, [{ s: 0, half: 0.37, sill: 32.56, spring: 34.17, rise: 0.37, panes: [3, 5], hood: 0.12, deep: 0.12 }], WHITE);
    for (let i = 0; i < 8; i++) { const t = OCT + (i * Math.PI) / 4; column(T + 1.75 * Math.cos(t), V + 1.75 * Math.sin(t), 32.08, 35.25, 0.18); urn(T + 1.72 * Math.cos(t), V + 1.72 * Math.sin(t), 36.25, 0.64); }
    const dome = Array.from({ length: near ? 7 : 3 }, (_, i, l) => { const t = ((i + 1) / (l?.length ?? (near ? 7 : 3))) * (Math.PI / 2); return [38.32 + 1.2 * Math.sin(t), Math.max(0.26, 1.1 * Math.cos(t)), tone(WHITE, 0.9)]; });
    turned(T, V, [[35.25, 1.3], [35.25, 1.98], [35.8, 1.98], [35.8, 2.2], [36.04, 2.3], [36.04, 1.98], [36.25, 1.98], [36.25, 1.36], [37.45, 1.36], [37.45, 1.5], [37.56, 1.5], [37.56, 1.2], [37.8, 1.16], [38.2, 1.1], [38.2, 1.16], [38.32, 1.16], [38.32, 1.1], ...dome, [39.54, 0.2], [39.8, 0.42], [40.1, 0.45], [40.35, 0.3], [40.35, 0.12], [40.8, 0.1], [40.85, 0.18], [41.04, 0.24], [41.25, 0.18], [41.3, 0.1], [42.4, 0.05], [42.45, 0.13], [42.57, 0.16], [42.72, 0]], near ? 16 : 8, WHITE, OCT);
    if (near) { block(T - 0.03, T + 0.03, V - 1.2, V + 1.1, 43.35, 43.55, DARK, { under: true }); turned(T, V, [[42.6, 0.03], [44.4, 0.015]], 4, DARK); }
  }

  // ---- Trinity Church. No measured drawing was found: the front, back and tower are scaled from photographs of 2023, the
  // sides from the architect's description of 1816, and every height is checked against the 2023 ones
  if (id === 'church-trinity') {
    const TRAP = [0xa0, 0x88, 0x6a], PINK = [0xb8, 0xa2, 0x95], FRAME = [0x8c, 0x80, 0x72], CLAY = [0x9c, 0x66, 0x50], RED_DOOR = [0xb4, 0x46, 0x42], TREAD = [0xa0, 0x82, 0x74], ROOF = [0x92, 0x90, 0x8c], LEAD = [0x7c, 0x7e, 0x80];
    const V = -31.3, W = 11.35, A0 = 101.3, A1 = 133.4, floor = 0.7, eave = 12.6, trap = { made: 'stone' }, mid = (A0 + A1) / 2, len = (A1 - A0) / 2;
    const tall = (s, sill, o = {}) => ({ s, half: 1.27, sill, spring: 7.6, rise: 2.65, pointed: true, trim: FRAME, hood: 0.42, sillColour: PINK, deep: 0.35, panes: [2, 6], ...o });
    const foil = (s, h, r, lobes, n) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n, k = r * (1 - 0.16 * (1 - Math.abs(Math.sin((lobes * t) / 2)))); return [s + k * Math.sin(-t), h + k * Math.cos(t)]; });
    const mullion = (F, s, h0, h1, d, w = 0.07) => { if (near) bar(F, s - w, s + w, h0, h1, d, d + 0.1, FRAME); };
    const plinth = (F, w, out = 0.1) => bar(F, -w, w, low, 0.55, -0.1, out, tone(PINK, 0.8));

    // The two long sides: five tall windows each, from the description. The rest of them is our guess
    for (const e of [1, -1]) {
      const F = face(0, e, mid, V + e * W), five = [-12.2, -6.1, 0, 6.1, 12.2];
      wall(F, oblong(-len, len, low, eave), five.map((s) => tall(s, 2.4, { panes: [2, 7] })), TRAP, trap); plinth(F, len);
      for (const s of five) mullion(F, s, 2.4, 8.9, -0.33); bar(F, -len, len, eave - 0.55, eave, -0.02, 0.2, CLAY); bar(F, -len - 0.2, len + 0.2, eave, eave + 0.3, -0.2, 0.42, tone(CLAY, 0.85));
      if (near) for (const x of [-len + 0.4, len - 0.4]) bar(F, x - 0.4, x + 0.4, low, eave - 0.55, 0, 0.06, PINK, trap);
    }
    // The front: a red door under a tall window on each side of the tower
    const front = face(1, 0, A1, V), slope = [[-W, low], [W, low], [W, eave], [0, 19.0], [-W, eave]];
    wall(front, slope, [-7.45, 7.45].flatMap((s) => [tall(s, 3.95), { kind: 'door', s, half: 1.3, sill: floor, spring: 3.6, c: RED_DOOR, trim: FRAME, panes: [4, 3], deep: 0.35 }]), TRAP, trap);
    for (const s of [-7.45, 7.45]) { mullion(front, s, 3.95, 9.2, -0.33); if (near) { bar(front, s - 1.72, s + 1.72, 3.6, 3.95, 0, 0.14, FRAME); for (const e of [-1, 1]) bar(front, s + e * 1.5 - 0.2, s + e * 1.5 + 0.2, floor, 7.6, 0, 0.1, FRAME); } }
    for (const e of [-1, 1]) bar(front, e * (W - 0.35) - 0.35, e * (W - 0.35) + 0.35, low, eave - 0.2, 0, 0.08, PINK, trap);
    sheet(face(-1, 0, A0, V), [slope], 0, TRAP, trap); // the back of the big roof, over the lower parts
    gable(A0 - 0.4, A1 + 0.45, V, W + 0.42, eave + 0.3, 19.35, ROOF, { thick: 0.75, edge: CLAY });

    // The back, towards College Street: the tall part of 1884 with its big window, and the two lower wings of 1961
    const BA = 95.2, H = 6.55, back = face(-1, 0, BA, V), lights = [-2.56, -1.28, 0, 1.28, 2.56];
    const plate = { made: 'stone' }, outer = { kind: 'panel', s: 0, half: 3.2, sill: 4.45, spring: 9.0, rise: 5.3, pointed: true, deep: 0.55 };
    wall(back, [[-H, low], [H, low], [H, 11.9], [0, 19.6], [-H, 11.9]], [{ ring: disc(0, 16.75, 0.42, near ? 14 : 6), s: 0, half: 0.42, trim: FRAME, plain: true, deep: 0.3, panes: [2, 2] }, { ...outer, inner: [] }], TRAP, trap);
    // The stone plate that fills the arch, and the openings cut in it
    wall(back, shape(outer, seg), [...lights.map((s) => ({ s, half: 0.47, sill: 4.6, spring: 9.4, rise: 0.8, pointed: true, trim: FRAME, plain: true, deep: 0.18, panes: [1, 5] })), { ring: foil(0, 11.75, 1.32, 10, near ? 40 : 10), s: 0, half: 1.32, trim: FRAME, plain: true, deep: 0.18, panes: [4, 4] },
      ...(near ? [-1.95, 1.95].map((s) => ({ ring: foil(s, 10.65, 0.44, 5, 15), s, half: 0.44, trim: FRAME, plain: true, deep: 0.18, panes: [1, 1] })) : [])], PINK, plate, near ? -0.28 : 0.02);
    if (near) { arch(back, shape({ ...outer, sill: 9, half: 3.22 }, 14), shape({ ...outer, sill: 9, half: 3.65, rise: 5.95 }, 14), 0, 0.14, tone(PINK, 0.8)); arch(back, [0, 0, ...disc(0, 16.75, 0.45, 16), disc(0, 16.75, 0.45, 16)[0]], [0, 0, ...disc(0, 16.75, 0.72, 16), disc(0, 16.75, 0.72, 16)[0]], 0, 0.1, tone(PINK, 0.8)); bar(back, -3.6, 3.6, 4.15, 4.45, 0, 0.2, PINK); }
    for (const s of [-H + 0.75, H - 0.75]) { bar(back, s - 0.78, s + 0.78, low, 8.4, 0, 0.3, tone(TRAP, 0.93), trap); bar(back, s - 0.78, s + 0.78, 8.4, 8.9, 0, 0.16, tone(PINK, 0.85)); }
    for (const e of [1, -1]) { sheet(face(0, e, (BA + A0) / 2, V + e * H), [oblong(-(A0 - BA) / 2, (A0 - BA) / 2, 9.5, 11.9)], 0, TRAP, trap); bar(back, e * (H - 0.1) - 0.35, e * (H - 0.1) + 0.35, 11.6, 12.2, -0.5, 0.12, PINK); }
    gable(BA + 0.3, A0 + 0.2, V, H + 0.15, 11.9, 18.45, ROOF, { ends: [] }); // the wall at the end stands above this roof
    for (const k of [1, -1]) slab(back, [k > 0 ? [[0, 19.35], [H, 11.75], [H, 12.15], [0, 19.85]] : [[-H, 11.75], [0, 19.35], [0, 19.85], [-H, 12.15]]], -0.45, 0.1, tone(PINK, 0.9));
    if (near) { const C = face(-1, 0, BA + 0.17, V), r = disc(0, 21.2, 0.62, 18); bar(C, -0.16, 0.16, 19.6, 20.65, -0.16, 0.16, PINK); slab(C, [r, disc(0, 21.2, 0.44, 18).reverse()], -0.08, 0.08, PINK); bar(C, -0.5, 0.5, 21.12, 21.28, -0.07, 0.07, PINK); bar(C, -0.08, 0.08, 20.7, 21.7, -0.07, 0.07, PINK); }
    for (const e of [1, -1]) {
      const slot = (x, sill, spring) => ({ s: x, half: 0.32, sill, spring, trim: FRAME, plain: true, deep: 0.25, panes: [1, 2] });
      const wing = face(-1, 0, BA, V), r = wing.r[1] * e > 0 ? 1 : -1, x = r * 8.95; // which way is right, seen from behind
      wall(wing, r > 0 ? oblong(H, W, low, 9.3) : oblong(-W, -H, low, 9.3), [slot(x, 4.4, 6.9), slot(x, 1.7, 3.2)], TRAP, trap);
      const side = face(0, e, (BA + A0) / 2, V + e * W), l = (A0 - BA) / 2;
      // A red door shows on the side towards Center Church. Nobody has a clear picture of the other side, so it stays blank
      wall(side, oblong(-l, l, low, 9.3), [slot(-e * 1.9, 5.4, 6.7), ...(e < 0 ? [{ kind: 'door', s: 0.6, half: 0.55, sill: 0.35, spring: 2.6, c: RED_DOOR, trim: FRAME, panes: [2, 3], deep: 0.25 }] : [])], TRAP, trap);
      const F = [[wing, r > 0 ? H : -W, r > 0 ? W : -H], [side, -l, l]]; for (const [G, a, b] of F) { bar(G, a, b, 7.75, 8.05, 0, 0.06, PINK); bar(G, a, b, low, 0.5, -0.1, 0.07, tone(PINK, 0.8)); }
      const v0 = Math.min(V + e * H, V + e * W), v1 = Math.max(V + e * H, V + e * W); block(BA - 0.3, A0, v0 - (e < 0 ? 0.3 : 0), v1 + (e > 0 ? 0.3 : 0), 9.3, 9.75, tone(CLAY, 0.8), { top: LEAD, under: true });
    }

    // The tower: half sunk in the front, brownstone in front and trap rock behind, with a bell stage of 1871 on top
    const X = 3.68, T = 136.85 - X, N = 3.5, sides = [[1, 0], [0, 1], [-1, 0], [0, -1]], on = (x) => sides.map(([p, q]) => face(p, q, T + p * x, V + q * x));
    on(X).forEach((F, i) => {
      if (i) { wall(F, oblong(-X, X, i === 2 ? 15 : low, 22.1), [], TRAP, trap); for (const s of [-X + 0.45, X - 0.45]) bar(F, s - 0.45, s + 0.45, i === 2 ? 15 : low, 22.1, 0, 0.07, PINK, trap); return; }
      const slim = [-1.52, 0, 1.52].map((s) => ({ kind: 'panel', s, half: 0.43, sill: 13.9, spring: 21.6, deep: 0.14, inner: s ? [] : [{ s, half: 0.14, sill: 14.5, spring: 19.8, rise: 0.3, pointed: true, trim: DARK, plain: true, deep: 0.3, panes: [1, 6] }] }));
      wall(F, oblong(-X, X, low, 22.1), [{ kind: 'panel', s: 0, half: 2.05, sill: floor, spring: 11.5, deep: 0.3, inner: [tall(0, 4.35, { half: 1.23, rise: 2.55, hood: 0.62, panes: [3, 7] }), { kind: 'door', s: 0, half: 0.97, sill: floor, spring: 3.8, c: RED_DOOR, trim: FRAME, panes: [2, 4], deep: 0.4 }] }, ...slim], PINK, trap);
      for (const s of [-0.41, 0.41]) mullion(F, s, 4.35, 8.7, -0.62); if (near) { bar(F, -1.85, 1.85, 3.8, 4.3, -0.3, -0.12, FRAME); for (const e of [-1, 1]) bar(F, e * 1.55 - 0.3, e * 1.55 + 0.3, floor, 7.6, -0.3, -0.16, FRAME); }
      for (const s of [-X + 0.55, X - 0.55]) { bar(F, s - 0.55, s + 0.55, low, 12.3, 0, 0.12, PINK, trap); bar(F, s - 0.55, s + 0.55, 12.3, 12.6, 0, 0.18, tone(PINK, 1.05)); bar(F, s - 0.5, s + 0.5, 12.6, 22.1, 0, 0.08, PINK, trap); }
      if (near) for (const c of [-1.52, 0, 1.52]) for (const k of [-0.27, 0, 0.27]) sheet(F, [[[c + k - 0.13, 21.6], [c + k, 21.25], [c + k + 0.13, 21.6]]], -0.02, tone(PINK, 0.8));
    });
    cornice(T - X, T + X, V - X, V + X, [[22.1, 22.45, 0.16]], tone(PINK, 0.96)); shrink(T, V, [[22.45, X + 0.12, X + 0.12], [23.0, N + 0.04, N + 0.04]], PINK);
    for (const F of on(N)) {
      const bells = [-1.55, 0, 1.55];
      wall(F, oblong(-N, N, 22.9, 34.0), bells.map((s) => ({ kind: 'slats', s, half: 0.52, sill: 24.0, spring: 30.4, rise: 1.45, pointed: true, trim: [0xa8, 0x70, 0x58], sillColour: PINK, hood: 0.24, hoodColour: tone(PINK, 1.08), deep: 0.4, panes: [1, 7] })), PINK, trap);
      for (const s of [-N + 0.42, N - 0.42]) { bar(F, s - 0.42, s + 0.42, 23.0, 34.0, 0, 0.1, PINK, trap); bar(F, s - 0.44, s + 0.44, 30.6, 30.8, 0, 0.17, tone(PINK, 0.9)); }
      if (near) for (const s of [-0.775, 0.775]) { bar(F, s - 0.2, s + 0.2, 23.2, 30.1, 0, 0.12, PINK); bar(F, s - 0.25, s + 0.25, 30.1, 30.35, 0, 0.18, tone(PINK, 0.9)); }
      // A row of small arches under the cornice, then a low wall with round holes, and a cross in the middle
      wall(F, oblong(-N, N, 34.0, 35.5), near ? [-2.05, -1.45, -0.85, 0.85, 1.45, 2.05].map((s) => ({ kind: 'solid', c: DARK, s, half: 0.19, sill: 34.25, spring: 34.8, rise: 0.25, pointed: true, trim: PINK, plain: true, deep: 0.2 })) : [], PINK);
      wall(F, oblong(-N, N, 35.9, 36.9), near ? [-2.3, -1.65, -1.0, 1.0, 1.65, 2.3].map((s) => ({ kind: 'solid', c: DARK, ring: disc(s, 36.42, 0.24, 8), s, half: 0.24, trim: PINK, plain: true, deep: 0.12 })) : [], tone(PINK, 0.88));
      bar(F, -0.48, 0.48, 34.0, 37.2, -0.35, 0.08, PINK);
      if (near) { const c = disc(0, 38.05, 0.42, 12); bar(F, -0.13, 0.13, 37.2, 38.75, -0.24, 0, PINK); bar(F, -0.66, 0.66, 37.92, 38.18, -0.24, 0, PINK); slab(F, [c, disc(0, 38.05, 0.27, 12).reverse()], -0.2, -0.04, PINK); }
    }
    cornice(T - N, T + N, V - N, V + N, [[33.75, 34.02, 0.17], [35.5, 35.92, 0.32]], tone(PINK, 0.9), [35.28, 35.5, 0.2, 0.42, 0.2]);
    block(T - N + 0.35, T + N - 0.35, V - N + 0.35, V + N - 0.35, 35.8, 36.85, tone(PINK, 0.8), { top: null }); put([[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([p, q]) => [T + p * (N - 0.3), 35.95, V + q * (N - 0.3)]), LEAD, null);
    for (const e of [-1, 1]) for (const f of [-1, 1]) {
      const a = T + e * (N - 0.42), v = V + f * (N - 0.42); block(a - 0.48, a + 0.48, v - 0.48, v + 0.48, 35.9, 37.2, PINK);
      turned(a, v, near ? [[37.2, 0.68], [37.4, 0.62], [37.8, 0.5], [39.25, 0.1], [39.25, 0.17], [39.45, 0.21], [39.7, 0]] : [[37.2, 0.64], [39.6, 0]], 4, PINK, Math.PI / 4);
    }

    // The steps: one flight in front of the tower door, and a landing at each side door
    for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const v = [V + e * 3.6, V + e * (9.4 + i * 0.06)].sort((p, q) => p - q); block(A1, 135.28 + i * 0.27, ...v, i === 6 ? low : floor - (i + 1) * 0.19 - 0.02, floor - i * 0.19, tone(TREAD, i % 2 ? 0.98 : 1.08)); }
    for (let i = 0; i < 7; i++) block(136.8, 137.75 + i * 0.33, V - 4.4 - i * 0.1, V + 4.4 + i * 0.1, i === 6 ? low : floor - (i + 1) * 0.2 - 0.02, floor - i * 0.2, tone(TREAD, i % 2 ? 0.98 : 1.08));
  }
  // ---- Phelps Hall. Photographs of about 1900 for the street side, with both cameras worked out; the courtyard side follows
  // photographs of 2014 and 2024. Heights are above the ground at the street front
  if (id === 'phelps-hall') {
    const SAND = [0xba, 0x95, 0x81], TRIM = tone(SAND, 0.92), SASH = [0x4a, 0x3e, 0x39], COPPER = [0x86, 0xb5, 0xa2], IRON = [0x24, 0x26, 0x28], LEAD = [0x8b, 0x88, 0x83];
    const V = -132.75, FA = -13.66, BA = -34.7, W = 5.65, Y = 7.5, turrets = [[-14.35, 1], [-14.35, -1], [-34.0, 1], [-34.0, -1]], TV = 7.4, R = 1.8, L = 1.68, stone = { made: 'stone' };
    const floors = [[9.4, 12.15], [13.68, 16.9], [18.6, 21.75], [23.47, 26.6]], front = face(1, 0, FA, V), back = face(-1, 0, BA, V), long = (FA - BA) / 2, mid = (FA + BA) / 2;
    const pane = (s, half, sill, spring, panes) => ({ s, half, sill, spring, panes, trim: SASH, sillColour: SAND, deep: 0.32 }), bars = (F, w, d = 0) => { if (near) for (let i = 1; i < w.panes[0]; i++) { const s = w.s - w.half + (2 * w.half * i) / w.panes[0]; bar(F, s - 0.07, s + 0.07, w.sill, w.spring, d - 0.3, d - 0.08, TRIM); } };
    const course = (F, half, h0, h1, out) => bar(F, -half, half, h0, h1, -0.02, out, TRIM);
    // The arch: three steps inwards, then a passage right through the building
    const gate = { kind: 'panel', s: 0, half: 3.05, sill: 0.1, spring: 4.7, rise: 3.05, deep: 0.35, inner: [{ kind: 'panel', s: 0, half: 2.6, sill: 0.1, spring: 4.7, rise: 2.6, deep: 0.35, inner: [{ kind: 'open', s: 0, half: 2.15, sill: 0.1, spring: 4.7, rise: 2.15, deep: 0.3, trim: SAND }] }] };
    const hole = shape({ s: 0, half: 2.15, sill: 0.1, spring: 4.7, rise: 2.15 }, near ? 10 : 4), end = FA - BA - 0.7, cuts = [near ? 1.0 : 0.7, 5, end - 5, near ? end - 0.3 : end];
    [0.62, 0.45, 0.6].forEach((k, i) => rim(front, hole, -cuts[i + 1], -cuts[i], tone(SAND, k), true));
    // The street and the courtyard side
    for (const F of [front, back]) {
      const street = F === front, open = [gate], groups = [];
      for (const [h0, h1] of floors) { for (const e of [-1, 1]) open.push(pane(e * 4.97, 0.58, h0, h1, [1, 2])); if (!street || h0 > 23) for (const e of [-1, 1]) groups.push(pane(e * 1.55, 1.4, h0, h1, [3, 2])); }
      for (const e of [-1, 1]) if (street) open.push(pane(e * 4.97, 0.46, 5.45, 7.27, [1, 2]), pane(e * 4.97, 0.46, 2.5, 4.14, [1, 2])); else open.push(pane(e * 4.97, 0.5, 2.9, 5.5, [1, 2]));
      wall(F, oblong(-W, W, low, 28.5), [...open, ...groups], SAND, stone); for (const g of groups) bars(F, g);
      for (const e of [-1, 1]) {
        const at0 = (d0, d1, h0, h1, out, c = SAND, o = stone) => bar(F, ...[e * d0, e * d1].sort((p, q) => p - q), h0, h1, 0, out, c, o);
        at0(3.1, W, 2.35, 2.55, 0.12, TRIM, {}); at0(3.1, W, low, 2.35, 0.08); at0(3.1, W, 4.5, 4.66, 0.1, TRIM, {});
        if (street) { // piers beside the arch, each with an urn
          at0(3.05, 3.9, low, 4.62, 0.75); at0(3.0, 3.95, 4.62, 4.8, 0.8, TRIM, {}); at0(3.1, 3.8, 4.8, 8.25, 0.62); at0(3.02, 3.88, 8.25, 8.45, 0.72, TRIM, {}); at0(3.12, 3.78, 8.45, 9.15, 0.6); at0(3.02, 3.88, 9.15, 9.3, 0.7, TRIM, {});
          turned(FA + 0.33, V - e * 3.45, near ? [[9.3, 0.34], [9.45, 0.42], [9.95, 0.34], [10.05, 0.2], [10.15, 0.3], [10.45, 0.32], [10.6, 0.16], [10.65, 0]] : [[9.3, 0.38], [10.6, 0.2], [10.65, 0]], near ? 8 : 4, SAND, OCT);
        } else { at0(2.95, 3.7, low, 8.3, 0.7); at0(3.0, 3.65, 8.3, 18.0, 0.5); const F2 = F, m = e * 3.325; slab(F2, [[[m - 0.42, 18.0], [m + 0.42, 18.0], [m, 19.6]]], 0, 0.55, SAND); }
      }
      for (const [h0, h1, out] of [[7.85, 8.0, 0.1], [8.62, 8.85, 0.16], [17.2, 17.4, 0.12], [27.05, 27.3, 0.14]]) course(F, W, h0, h1, out);
      if (near) { // a row of small blind arches under the cornice
        for (let i = -3; i <= 3; i++) bar(F, i * 1.46 - 0.09, i * 1.46 + 0.09, 27.35, 28.5, 0, 0.14, SAND);
        for (let i = -4; i < 4; i++) for (const x of [0.46, 1.0]) if (Math.abs(i * 1.46 + x) < W - 0.3) sheet(F, [shape({ s: i * 1.46 + x, half: 0.2, sill: 27.5, spring: 28.0, rise: 0.2 }, 6)], 0.015, tone(SAND, 0.68));
      }
      // The crest in the middle: a blank panel under a small arch. The real one has a coat of arms, which is left out
      bar(F, -0.85, 0.85, 29.5, 31.3, 0, 0.12, SAND); if (near) bar(F, -0.6, 0.6, 29.75, 31.05, 0.1, 0.14, tone(SAND, 0.75)); slab(F, [shape({ s: 0, half: 0.95, sill: 31.3, spring: 31.4, rise: 0.8 }, near ? 10 : 4)], -0.45, 0.16, TRIM);
      turned(F.o[0] - F.n[0] * 0.15, V, near ? [[32.15, 0.1], [32.5, 0.08], [32.6, 0.2], [32.78, 0.22], [32.95, 0]] : [[32.15, 0.15], [32.95, 0]], near ? 8 : 4, SAND);
    }
    // The bay window over the arch, three floors high
    const plan = [[-3.05, 0], [-2.15, 0.9], [2.15, 0.9], [3.05, 0]], spot = ([s, d], h, k = 0) => at(front, s * (1 + k * 0.05), h, d + (d ? k * 0.14 : 0.02)), q = Math.SQRT1_2;
    const bayFaces = [[face(1, 0, FA + 0.9, V), 2.15], [face(q, q, FA + 0.45, V + 2.6), 0.636], [face(q, -q, FA + 0.45, V - 2.6), 0.636]];
    bayFaces.forEach(([F, half], i) => {
      const open = [[9.42, 12.0], [13.66, 16.75], [18.45, 21.55]].flatMap(([h0, h1]) => i ? [pane(0, 0.42, h0, h1, [1, 2])] : [pane(-1.09, 0.88, h0, h1, [2, 2]), pane(1.09, 0.88, h0, h1, [2, 2])]);
      wall(F, oblong(-half, half, 8.8, 22.1), open, SAND, stone); for (const w of open) bars(F, w);
      if (near) wall(F, i ? oblong(-half, half, 22.1, 22.6) : [[-half, 22.1], [half, 22.1], [half, 23.0], [1.5, 23.0], [1.5, 22.6], [0.5, 22.6], [0.5, 23.0], [-0.5, 23.0], [-0.5, 22.6], [-1.5, 22.6], [-1.5, 23.0], [-half, 23.0]], [], SAND);
    });
    const ring = (rows, c) => { for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < 3; i++) { const [h0, k0] = rows[k], [h1, k1] = rows[k + 1]; put([spot(plan[i], h0, k0), spot(plan[i + 1], h0, k0), spot(plan[i + 1], h1, k1), spot(plan[i], h1, k1)], c, null); } };
    ring([[8.02, -4], [8.3, -1.6], [8.62, 0], [8.62, 1], [8.85, 1], [8.85, 0]], TRIM); ring([[17.05, 0], [17.05, 1], [17.25, 1], [17.25, 0]], TRIM); ring([[21.75, 0], [21.95, 1.2], [22.1, 1.2], [22.1, 0]], TRIM); put(plan.map((p) => spot(p, 22.12)), LEAD, null);
    // The long sides. The halls next door hide most of them, and nobody drew them: their windows are a guess
    for (const e of [1, -1]) {
      const F = face(0, e, mid, V + e * Y), open = floors.slice(2).flatMap(([h0, h1]) => [-6, 0, 6].map((s) => pane(s, 1.4, h0, h1, [3, 2])));
      wall(F, oblong(-long, long, low, 28.5), open, SAND, stone); for (const w of open) bars(F, w); course(F, long, 17.2, 17.4, 0.12); course(F, long, 27.05, 27.3, 0.14);
    }
    // Cornice and stepped parapet, all round
    const skyline = (F, w, spots) => {
      course(F, w, 28.5, 28.95, 0.2); course(F, w, 28.95, 29.4, 0.38);
      const top = [[-w, 30.6]]; for (const [c, a, b] of spots) for (const [x, h] of [[-b, 30.6], [-b, 31.22], [-a, 31.22], [-a, 31.75], [a, 31.75], [a, 31.22], [b, 31.22], [b, 30.6]]) top.push([c + x, h]);
      const cut0 = top.filter(([x]) => x > -w && x < w), hAt = (x) => { let h = 30.6; for (const [c, a, b] of spots) if (Math.abs(x - c) < a) h = 31.75; else if (Math.abs(x - c) < b) h = 31.22; return h; };
      slab(F, [[[-w, 29.3], [w, 29.3], [w, hAt(w - 0.01)], ...cut0.reverse(), [-w, hAt(-w + 0.01)]]], -0.45, 0, SAND); sheet({ ...F, n: F.n.map((x) => -x), r: F.r.map((x) => -x) }, [[[-w, 28.9], [w, 28.9], [w, 30.6], [-w, 30.6]]], 0.45, tone(SAND, 0.85));
    };
    const even = [-3.15, 3.15].map((c) => [c, 0.58, 0.95]), ends = (w) => [[-w - 0.2, 0.65, 0.95], [w + 0.2, 0.65, 0.95]];
    for (const F of [front, back]) skyline(F, W, [...ends(W), ...even, [0, 1.24, 1.57]].sort((p, k) => p[0] - k[0]));
    for (const e of [1, -1]) skyline(face(0, e, mid, V + e * Y), 8.05, [...ends(8.05), ...[-4.2, 0, 4.2].map((c) => [c, 0.7, 1.05])].sort((p, k) => p[0] - k[0]));
    put([[FA - 0.4, 29.0, V - Y + 0.4], [BA + 0.4, 29.0, V - Y + 0.4], [BA + 0.4, 29.0, V + Y - 0.4], [FA - 0.4, 29.0, V + Y - 0.4]], LEAD, null);
    // Four eight-sided turrets with copper domes
    for (const [a, e] of turrets) {
      const v = V + e * TV, street = a > -20, sides = (flat, h0, h1, openings, o) => { const w = flat * Math.tan(OCT); for (let i = 0; i < 8; i++) { const t = (Math.PI / 4) * i, n = [Math.round(Math.cos(t) * 1e6) / 1e6, Math.round(Math.sin(t) * 1e6) / 1e6], F = face(n[0], n[1], a + n[0] * flat, v + n[1] * flat); wall(F, oblong(-w, w, h0, h1), openings(i), SAND, o); if (near && flat === L) bar(F, -0.5, 0.5, 31.45, 31.62, -0.16, -0.02, TRIM); } };
      sides(R, low, 28.6, (i) => (street && i === (e > 0 ? 1 : 7) ? [pane(0, 0.32, 5.5, 7.2, [1, 2]), pane(0, 0.32, 2.7, 4.1, [1, 2])] : []), stone);
      sides(L, 29.3, 34.75, () => [{ kind: 'panel', s: 0, half: 0.48, sill: 29.7, spring: 32.85, rise: 0.35, deep: 0.16, inner: [] }, ...(near ? [{ round: true, kind: 'solid', plain: true, s: 0, half: 0.17, sill: 34.1, c: tone(SAND, 0.6), trim: SAND, deep: 0.1 }] : [])], {});
      const belt = (flat, rows) => turned(a, v, rows.map(([h, out]) => [h, (flat + out) * wide]), 8, TRIM, OCT);
      for (const [h0, h1, out] of [[2.35, 2.55, 0.1], [7.85, 8.0, 0.08], [8.62, 8.85, 0.14], [17.2, 17.4, 0.1], [27.05, 27.3, 0.12]]) if (near) belt(R, [[h0, 0], [h0, out], [h1, out], [h1, 0]]);
      belt(R, [[28.55, 0], [28.9, 0.3], [29.2, 0.36], [29.4, -0.12]]); belt(L, [[33.55, 0], [33.65, 0.12], [33.8, 0.12], [33.8, 0]]); belt(L, [[34.55, 0], [34.7, 0.25], [34.95, 0.27], [34.95, 0]]);
      turned(a, v, near ? [[34.95, 1.9 * wide], [35.4, 1.86 * wide], [35.9, 1.68 * wide], [36.4, 1.35 * wide], [36.8, 0.92 * wide], [37.1, 0.42 * wide], [37.5, 0.2], [37.9, 0.12], [37.93, 0.17], [38.05, 0.2], [38.17, 0.17], [38.2, 0.09], [39.7, 0]] : [[34.95, 1.9 * wide], [35.9, 1.68 * wide], [36.8, 0.92 * wide], [37.3, 0.25], [39.7, 0]], 8, COPPER, OCT);
    }
    // The iron gate stands open against the walls, as in the photograph. Its pattern is simplified
    if (near) for (const e of [-1, 1]) { const G = face(0, -e, FA - 2.3, V + e * 2.13); for (let i = 0; i <= 8; i++) bar(G, -1 + i * 0.25 - 0.018, -1 + i * 0.25 + 0.018, 0.35, 3.3 + (e * (i - 4)) * 0.09, 0.01, 0.05, IRON); for (const h of [0.45, 1.5, 2.8]) bar(G, -1.02, 1.02, h, h + 0.06, 0.01, 0.06, IRON); }
  }

  /** Pale stones at the top of the arches. */
  // ---- Shared by the library, the courthouse and Battell Chapel
  const MARBLE = [0xea, 0xe5, 0xda], SASH_D = [0x4a, 0x42, 0x3c];
  /** A gabled roof that runs across Chapel Street's line, along v. */
  function gableV(v0, v1, a, half, eave, ridge, roof, { ends = [1, -1], thick = 0.45, deep = 0.7, edge = WHITE } = {}) {
    for (const k of [1, -1]) { const p = [[a + k * half, eave, v1], [a + k * half, eave, v0], [a, ridge, v0], [a, ridge, v1]]; put(k > 0 ? p : p.reverse(), roof, null); }
    for (const e of ends) for (const k of [1, -1]) slab(face(0, e, a, e > 0 ? v1 : v0), [k > 0 ? [[0, ridge - thick], [half, eave - thick * 0.55], [half, eave], [0, ridge]] : [[-half, eave - thick * 0.55], [0, ridge - thick], [0, ridge], [-half, eave]]], -deep, 0, edge);
  }
  /** Straight steps down from a face. The top one is level with `top` and starts at depth d0; each is `tread` deep. */
  function flight(F, s0, s1, d0, top, bottom, n, tread, c) { const r = (top - bottom) / n; for (let i = 0; i < n; i++) bar(F, s0, s1, near ? top - r * (i + 1) - 0.03 : low, top - r * i, d0 + i * tread, d0 + (i + 1) * tread, tone(c, i % 2 ? 0.95 : 1.02)); for (const e of near ? [s0, s1] : []) { const p = [at(F, e, low, d0), at(F, e, low, d0 + n * tread), at(F, e, bottom + r, d0 + n * tread), at(F, e, top, d0 + tread)]; put(e === s1 ? p.reverse() : p, tone(c, 0.9), null); } }
  /** A flat pillar on a wall, with a foot and a head. */
  function pilaster(F, s0, s1, h0, h1, c, d = 0.2, o) { bar(F, s0, s1, h0, h1, 0, d, c, o); if (near) for (const [a, b, x] of [[h0, h0 + 0.35, 0.1], [h1 - 0.62, h1 - 0.42, 0.06], [h1 - 0.3, h1, 0.14]]) bar(F, s0 - x, s1 + x, a, b, 0, d + x, c); }
  /** A stone railing: a base, a rail and little round posts between. */
  function railing(F, s0, s1, h0, h1, d, c) {
    const w = 0.17, foot = h0 + (h1 - h0) * 0.2, cap = h1 - 0.16, len = s1 - s0, B = { ...F, o: [F.o[0] + F.n[0] * d, F.o[1] + F.n[1] * d] }, back = { o: B.o, n: F.n.map((x) => -x), r: F.r.map((x) => -x) };
    for (const [a, b, x] of [[h0, foot, 0.03], [cap, h1, 0.07]]) { bar(B, s0, s1, a, b, 0, w + x, c); bar(back, -s1, -s0, a, b, 0, w + x, c); }
    if (!near) { for (const [G, a, b] of [[B, s0, s1], [back, -s1, -s0]]) sheet(G, [oblong(a, b, foot, cap)], 0.05, tone(c, 0.8)); return; }
    const n = Math.max(1, Math.round(len / 0.34)); for (let i = 0; i < n; i++) { const p = at(B, s0 + ((i + 0.5) * len) / n, 0, 0), h = cap - foot; turned(p[0], p[2], [[foot, 0.07], [foot + h * 0.3, 0.12], [foot + h * 0.75, 0.055], [cap, 0.08]], 5, c); }
  }
  const foilRing = (s, h, r, lobes, n, dip) => Array.from({ length: n }, (_, i) => { const t = (2 * Math.PI * i) / n, k = r * (1 - dip * (1 - Math.abs(Math.cos((lobes * t) / 2)))); return [s - k * Math.sin(t), h + k * Math.cos(t)]; });

  // ---- The public library. The architect's front drawing of 1908, and photographs of about 1987 and 2024
  if (id === 'public-library') {
    const BRICK = [0xa3, 0x74, 0x66], A0 = 169.55, A1 = 201.2, C = 185.35, V0 = -300.2, V1 = -297.1, VB = -332.1, H = 15.85, P = 8.1, G = 2.85, top = 12.9, stone = { made: 'stone' };
    const south = face(0, 1, C, V0), west = face(-1, 0, A0, (V0 + VB) / 2), east = face(1, 0, A1, (V0 + VB) / 2), L = (V0 - VB) / 2;
    const tall = (s) => ({ s, half: 0.95, sill: 3.1, spring: 6.9, rise: 0.95, panes: [6, 9], trim: SASH_D, hood: 0.26, hoodColour: MARBLE, sillColour: MARBLE, deep: 0.22 });
    const upper = (s, half = 0.86) => ({ s, half, sill: 10.1, spring: 12.3, panes: [4, 6], trim: SASH_D, sillColour: MARBLE, deep: 0.16 });
    const lowWin = (s) => ({ s, half: 1.0, sill: 0.35, spring: 1.65, panes: [4, 3], trim: SASH_D, plain: true, deep: 0.25 });
    const frame = (F, s, half = 0.86) => { if (!near) return; for (const e of [-1, 1]) bar(F, s + e * (half + 0.12) - 0.12, s + e * (half + 0.12) + 0.12, 10.1, 12.3, 0, 0.07, MARBLE); bar(F, s - half - 0.24, s + half + 0.24, 12.3, 12.55, 0, 0.1, MARBLE); };
    const arched = (F, s) => { if (near) { bar(F, s - 0.17, s + 0.17, 7.8, 8.45, 0, 0.16, MARBLE); for (const e of [-1, 1]) bar(F, s + e * 1.2 - 0.24, s + e * 1.2 + 0.24, 6.75, 7.0, 0, 0.13, MARBLE); bar(F, s - 1.2, s + 1.2, 2.85, 3.05, 0, 0.2, MARBLE); } };
    const base = (F, s0, s1, wins) => { wall(F, oblong(s0 - 0.12, s1 + 0.12, low, 2.43), wins.map(lowWin), MARBLE, stone, 0.12); bar(F, s0 - 0.3, s1 + 0.3, 2.43, G, 0, 0.3, MARBLE); };
    // The front, either side of the middle
    for (const e of [-1, 1]) {
      const s0 = Math.min(e * P, e * H), s1 = Math.max(e * P, e * H), w = e * 11.45;
      wall(south, oblong(s0, s1, G, top), [tall(w), upper(w)], BRICK, brick); arched(south, w); frame(south, w); base(south, s0, s1, [w]);
      for (const [a, b] of [[8.15, 9.1], [13.5, 14.55], [14.75, 15.85]]) pilaster(south, Math.min(e * a, e * b), Math.max(e * a, e * b), G, top, MARBLE, 0.2, stone);
    }
    // The two long sides. On the east a low wing hides the tall windows
    for (const [F, open] of [[west, true], [east, false]]) {
      const spots = [-11.6, -3.9, 0, 3.9, 11.6]; // s = -11.6 on the east is the bay beside the front
      wall(F, oblong(-L, L, G, top), spots.flatMap((s) => (open || (F === east && s < -9) ? [tall(s), upper(s)] : [upper(s)])), BRICK, brick);
      for (const s of spots) { frame(F, s); if (open || s < -9) arched(F, s); } base(F, -L, L, open ? spots : []);
      for (const x of [7.0, 8.4, 14.2]) for (const e of [-1, 1]) pilaster(F, Math.min(e * x, e * (x + 1.1)), Math.max(e * x, e * (x + 1.1)), G, top, MARBLE, 0.2, stone);
    }
    // The middle: a wall set back behind four columns
    const back = face(0, 1, C, -298.75), pod = face(0, 1, C, V1 + 0.45), floor = 2.4;
    wall(back, oblong(-6.8, 6.8, floor, top), [{ kind: 'door', s: 0, half: 0.95, sill: floor, spring: 5.7, panes: [4, 5], c: [0xc9, 0xc4, 0xb8], deep: 0.4 }, upper(0, 0.8), ...[-4.4, 4.4].flatMap((s) => [upper(s, 0.62), { kind: 'solid', s, half: 0.68, sill: 2.55, spring: 5.55, rise: 0.68, c: tone(MARBLE, 0.8), trim: MARBLE, plain: true, deep: 0.45 }])], BRICK, brick);
    frame(back, 0, 0.8); for (const s of [-4.4, 4.4]) { frame(back, s, 0.62); if (near) bar(back, s - 0.72, s + 0.72, 7.35, 8.85, 0, 0.05, MARBLE); }
    for (const e of [-1, 1]) pilaster(back, e * 1.35 - 0.28, e * 1.35 + 0.28, floor, 6.4, MARBLE, 0.25); bar(back, -1.75, 1.75, 6.4, 6.85, 0, 0.35, MARBLE); slab(back, [[[-2.05, 6.85], [2.05, 6.85], [0, 7.85]]], 0, 0.55, MARBLE); if (near) { bar(back, -1.25, 1.25, 12.45, 12.75, 0, 0.35, MARBLE); bar(back, -0.95, 0.95, 8.9, 9.5, 0, 0.05, MARBLE); }
    for (const e of [-1, 1]) { block(C + Math.min(e * 6.75, e * P), C + Math.max(e * 6.75, e * P), V0 - 0.1, V1, 2.35, top, MARBLE, stone); const S = face(0, 1, C, V1); pilaster(S, Math.min(e * 6.95, e * 8), Math.max(e * 6.95, e * 8), 2.4, top, MARBLE, 0.12); }
    for (const s of [-6.07, -2.68, 2.68, 6.07]) { const a = C + s, v = V1 - 0.62; column(a, v, 2.6, top, 0.5, MARBLE); if (near) { block(a - 0.66, a + 0.66, v - 0.66, v + 0.66, 2.4, 2.66, MARBLE); for (const e of [-1, 1]) turned(a + e * 0.55, v + 0.38, [[top - 0.62, 0], [top - 0.62, 0.2], [top - 0.22, 0.2], [top - 0.22, 0]], 8, tone(MARBLE, 0.93)); } }
    block(C - P - 0.15, C + P + 0.15, V0 - 0.1, V1 + 0.45, low, 2.4, MARBLE, stone); for (const e of [-1, 1]) bar(pod, Math.min(e * 2.2, e * 8.3), Math.max(e * 2.2, e * 8.3), 2.0, 2.4, 0, 0.14, MARBLE);
    // The band under the roof, the railing over it, and the roof
    const rows = [[top, 13.45, 0.12], [13.45, 14.0, 0.05], [14.0, 14.45, 0.8]], teeth = [13.82, 14.0, 0.55, 0.62, 0.28];
    cornice(A0, A1, VB, V0, rows, MARBLE, teeth); cornice(C - P, C + P, V0 - 1, V1, rows, MARBLE, teeth); block(A0 + 0.5, A1 - 0.5, VB + 0.5, V0 - 0.5, 14.4, 14.65, [0x9a, 0x98, 0x92]);
    const parapet = (F, d, runs) => { for (const [s0, s1, solid] of runs) { if (solid) { const m = { ...F, o: [F.o[0] + F.n[0] * d, F.o[1] + F.n[1] * d] }, bk = { o: m.o, n: m.n.map((x) => -x), r: m.r.map((x) => -x) }; for (const [G, a, b] of [[m, s0, s1], [bk, -s1, -s0]]) { bar(G, a, b, 14.45, 15.5, 0, 0.22, MARBLE); bar(G, a - 0.04, b + 0.04, 15.5, 15.7, 0, 0.3, MARBLE); } } else railing(F, s0, s1, 14.45, 15.7, d, MARBLE); } };
    parapet(south, -0.35, [[-15.85, -13.4, true], [-13.4, -9.3, false], [-9.3, -8.1, true], [8.1, 9.3, true], [9.3, 13.4, false], [13.4, 15.85, true]]);
    parapet(face(0, 1, C, V1), -0.35, [[-8.1, -6.9, true], [-6.9, -4.2, false], [-4.2, 4.2, true], [4.2, 6.9, false], [6.9, 8.1, true]]); for (const e of [-1, 1]) parapet(face(e, 0, C + e * P, (V0 + V1) / 2), -0.35, [[-1.3, 1.3, false]]);
    for (const F of [west, east]) parapet(F, -0.35, [[-15.9, -13.7, true], [-13.7, -9.6, false], [-9.6, -6.9, true], [-6.9, 6.9, false], [6.9, 9.6, true], [9.6, 13.7, false], [13.7, 15.9, true]]);
    // The terrace, its two flights of steps, and the railing along the sidewalk
    const ter = 0.92, walk = -0.12; block(179.1, 191.5, V1 + 0.4, -289.5, low, ter, MARBLE, { top: tone(STONE, 1.15) }); block(177.9, 192.6, -295.4, -290.9, low, ter - 0.01, MARBLE, { top: tone(STONE, 1.15) });
    flight(pod, -2.2, 2.2, 0, 2.4, ter, 9, 0.32, MARBLE); flight(face(0, 1, C, -289.5), -4.7, 4.5, 0, ter, walk, 6, 0.34, MARBLE);
    for (const e of [-1, 1]) { const a = C + e * 2.95; block(a - 0.75, a + 0.75, V1 + 0.45, -294.2, low, 1.75, MARBLE); block(a - 0.85, a + 0.85, V1 + 0.45, -294.1, 1.75, 1.95, MARBLE, { under: true }); turned(a, -294.95, near ? [[1.95, 0.42], [2.3, 0.4], [2.4, 0.26], [3.7, 0.2], [3.75, 0.32], [3.9, 0.32], [3.95, 0.1], [4.1, 0.2], [4.27, 0.25], [4.45, 0.2], [4.55, 0]] : [[1.95, 0.3], [4.5, 0.2]], near ? 10 : 5, MARBLE); }
    for (const a of [179.85, 190.75]) { block(a - 0.7, a + 0.7, -289.6, -287.45, low, 1.7, MARBLE); block(a - 0.78, a + 0.78, -289.68, -287.37, 1.7, 1.88, MARBLE, { under: true }); }
    const post = (a, v, h = 1.85) => { block(a - 0.35, a + 0.35, v - 0.35, v + 0.35, low, h - 0.15, MARBLE); block(a - 0.42, a + 0.42, v - 0.42, v + 0.42, h - 0.15, h, MARBLE, { under: true }); }, dark = tone(STONE, 0.95);
    const line = (F, s0, s1) => { const back2 = { o: F.o, n: F.n.map((x) => -x), r: F.r.map((x) => -x) }; bar(F, s0, s1, low, 0.42, 0, 0.27, dark); bar(back2, -s1, -s0, low, 0.42, 0, 0.27, dark); railing(F, s0, s1, 0.42, 1.8, 0, MARBLE); };
    const street = face(0, 1, 0, -287.95), temple = face(-1, 0, 165.55, 0);
    for (const [a0, a1] of [[165.9, 172.3], [173, 179.15], [191.45, 199.6], [200.3, 208.4], [209.1, 216.4]]) line(street, a0, a1); for (const a of [165.55, 172.65, 199.95, 208.75, 216.75]) post(a, -287.95);
    for (const [v0, v1] of [[-296.9, -288.3], [-319.6, -307.2]]) line(temple, v0, v1); for (const v of [-297.3, -306.8]) post(165.55, v, 2.7); post(165.55, -320);
  }

  // ---- The county courthouse. Its National Register record, and one photograph of 2024
  if (id === 'county-courthouse') {
    const CREAM = [0xe6, 0xdd, 0xcd], PALE = tone(CREAM, 0.95), GRANITE = [0xc4, 0xbd, 0xb0], BRONZE = [0x2e, 0x2c, 0x2a], C = 244.95, W = 16.2, VF = -300.45, VR = -301.75, VM = -317.2, VN = -360, VE = -378.4, stone = { made: 'stone' }, top = 16.15;
    const EA = 263.05, WA = 223.35, one = (s, half = 0.62) => ({ s, half, sill: 4.0, spring: 5.95, panes: [2, 3], trim: SASH_D, plain: true, deep: 0.35 }), two = (s) => ({ s, half: 0.56, sill: 7.85, spring: 10.0, panes: [2, 3], trim: SASH_D, plain: true, deep: 0.35 }), three = (s) => ({ s, half: 0.56, sill: 12.0, spring: 14.2, panes: [2, 3], trim: SASH_D, plain: true, deep: 0.35 });
    const windows = (s) => [one(s), two(s), three(s)];
    const key = (F, s, half) => { bar(F, s - half, s + half, 6.4, 7.05, 0, 0.05, tone(CREAM, 0.9)); if (near) { for (let i = 0; i < 5; i++) { const x = s + (i - 2) * half * 0.38; bar(F, x - half * 0.12, x + half * 0.12, 6.52, 6.92, 0.05, 0.09, CREAM); } bar(F, s - half - 0.05, s + half + 0.05, 7.3, 7.5, 0, 0.2, CREAM); } };
    const dress = (F, s, half = 0.98, roof = true) => { key(F, s, half); if (!near) return; bar(F, s - 0.8, s + 0.8, 7.62, 7.85, 0, 0.12, CREAM); bar(F, s - 0.75, s + 0.75, 11.8, 12.0, 0, 0.08, CREAM); if (roof) { bar(F, s - 0.98, s + 0.98, 10.62, 10.82, 0, 0.3, CREAM); slab(F, [[[-0.98 + s, 10.82], [0.98 + s, 10.82], [s, 11.5]]], 0, 0.32, CREAM); for (const e of [-1, 1]) bar(F, s + e * 0.68 - 0.1, s + e * 0.68 + 0.1, 7.85, 10.62, 0, 0.1, CREAM); } };
    const foot = (F, s0, s1, vents = []) => { wall(F, oblong(s0 - 0.3, s1 + 0.3, low, 2.5), vents.map((s) => ({ kind: 'solid', c: BRONZE, s, half: 0.55, sill: 1.0, spring: 2.0, trim: GRANITE, plain: true, deep: 0.25 })), GRANITE, stone, 0.3); bar(F, s0 - 0.4, s1 + 0.4, 2.5, 2.9, 0, 0.4, CREAM); };
    const plan = (F, s0, s1, spots, pil) => { wall(F, oblong(s0, s1, 2.9, top), spots.flatMap(windows), CREAM, stone); for (const s of spots) dress(F, s); for (const [a, b] of pil) pilaster(F, a, b, 2.9, top, CREAM, 0.24, stone); foot(F, s0, s1, spots); };
    // Elm Street: an end bay each side, and five bays set back behind the columns
    const S = face(0, 1, C, VF), R = face(0, 1, C, VR), floor = 2.45;
    for (const e of [-1, 1]) { const o = (a, b) => [Math.min(e * a, e * b), Math.max(e * a, e * b)]; plan(S, ...o(9.6, W), [e * 13.7], [o(14.55, W), o(11.35, 12.4), o(9.6, 11.25)]); block(C + o(9.35, 9.6)[0], C + o(9.35, 9.6)[1], VR - 0.1, VF, floor, top, PALE, stone); }
    wall(R, oblong(-9.6, 9.6, floor, top), [{ kind: 'door', s: 0, half: 1.15, sill: floor, spring: 10.2, panes: [4, 7], c: [0x6a, 0x46, 0x3a], deep: 0.5 }, three(0), ...[-7.48, -3.74, 3.74, 7.48].flatMap((s) => [one(s, 0.55), { ...two(s), half: 0.55 }, { ...three(s), half: 0.75, spring: 15.6 }])], PALE, stone);
    for (const s of [-7.48, -3.74, 3.74, 7.48]) dress(R, s, 0.9, false); for (const s of [-9.1, -5.6, -1.95, 1.95, 5.6, 9.1]) pilaster(R, s - 0.42, s + 0.42, floor, top, PALE, 0.2);
    for (const e of [-1, 1]) bar(R, e * 1.4 - 0.22, e * 1.4 + 0.22, floor, 10.9, 0, 0.16, CREAM); bar(R, -1.75, 1.75, 10.9, 11.45, 0, 0.3, CREAM); bar(R, -2.15, 2.15, 11.45, 11.75, 0, 0.75, CREAM); if (near) for (const e of [-1, 1]) { bar(R, e * 1.85 - 0.15, e * 1.85 + 0.15, 10.2, 11.45, 0, 0.5, CREAM); turned(C + e * 3.74 - e * 1.9, VR + 0.55, [[6.6, 0], [6.8, 0.2], [7.0, 0.3], [8.1, 0.3], [8.3, 0.36], [8.7, 0.12], [8.95, 0]], 6, BRONZE); }
    for (const s of [-9.35, -5.61, -1.87, 1.87, 5.61, 9.35]) { const a = C + s, v = -297.45; column(a, v, 2.5, top, 0.78, CREAM); block(a - 1.05, a + 1.05, v - 1.05, v + 1.05, low, 2.5, near ? GRANITE : PALE); if (near) for (const e of [-1, 1]) for (const f of [-1, 1]) turned(a + e * 0.86, v + f * 0.62, [[top - 0.98, 0], [top - 0.98, 0.32], [top - 0.35, 0.32], [top - 0.35, 0]], 9, tone(CREAM, 0.94)); }
    block(C - 10.6, C + 10.6, VF - 0.2, -296.4, low, floor, GRANITE);
    // The front block, the long middle and the north end
    for (const F of [face(1, 0, C + W, (VF + VM) / 2), face(-1, 0, C - W, (VF + VM) / 2)]) { const l = (VF - VM) / 2, f = (v) => (F.r[1] < 0 ? -1 : 1) * (v - (VF + VM) / 2), spots = [-303.25, -306.95, -310.65, -314.35].map(f), pil = [-301.2, -305.1, -308.8, -312.5, -316.3].map((v, i) => [f(v) - (i ? 0.6 : 0.75), f(v) + (i ? 0.6 : 0.75)]); plan(F, -l, l, spots, pil); }
    for (const e of [1, -1]) {
      const X = e > 0 ? EA : WA, m = (VM + VN) / 2, l = (VM - VN) / 2, F = face(e, 0, X, m), q = 14.7, set = face(e, 0, X - e * 2.3, m), bays = [-12.3, -8.2, -4.1, 0, 4.1, 8.2, 12.3];
      for (const k of [-1, 1]) { const s0 = Math.min(k * q, k * l), s1 = Math.max(k * q, k * l), s = (s0 + s1) / 2; wall(F, oblong(s0, s1, 2.9, top), [one(s, 0.8), { ...two(s), half: 0.85 }, { ...three(s), sill: 12.95, spring: 13.7 }], CREAM, stone); foot(F, s0, s1, [s]); key(F, s, 1.1); bar(F, s - 1.9, s + 1.9, 12.05, 12.45, 0, 0.8, CREAM); if (near) { bar(F, s - 1.7, s + 1.7, 11.75, 12.05, 0, 0.5, CREAM); for (const j of [-1, 1]) { bar(F, s + j * 1.45 - 0.2, s + j * 1.45 + 0.2, 10.6, 11.75, 0, 0.45, CREAM); bar(F, s + j * 1.05 - 0.14, s + j * 1.05 + 0.14, 3.6, 10.5, 0, 0.1, CREAM); } }
        block(Math.min(X, X - e * 2.4), Math.max(X, X - e * 2.4), m + k * q - 0.05, m + k * q + 0.05, 2.9, top, PALE); }
      wall(set, oblong(-q, q, 2.9, top), bays.flatMap((s) => (Math.abs(s) < 5 && e > 0 ? [{ kind: 'door', c: [0x6a, 0x46, 0x3a], s, half: 0.75, sill: 2.9, spring: 6.0, panes: [2, 4], deep: 0.3 }, two(s), three(s)] : windows(s))), PALE, stone); for (const s of bays) key(set, s, 0.95);
      for (const s of [-10.25, -6.15, -2.05, 2.05, 6.15, 10.25]) { const p = at(F, s, 0, e > 0 ? -0.95 : -2.0); column(p[0], p[2], 2.9, top, 0.78, CREAM); if (near) for (const j of [-1, 1]) turned(p[0] + e * 0.62, p[2] + j * 0.86, [[top - 0.98, 0], [top - 0.98, 0.32], [top - 0.35, 0.32], [top - 0.35, 0]], 8, tone(CREAM, 0.94)); }
      block(Math.min(X, X - e * 2.4), Math.max(X, X - e * 2.4), m - q, m + q, low, 2.9, GRANITE, stone);
      for (const k of [1, -1]) { const G = face(0, k, X - e * 3, k > 0 ? VM : VN); wall(G, oblong(-3, 3, 2.9, top), [], CREAM, stone); foot(G, -3, 3); }
      { const Y = e > 0 ? C + W : 227.8, M = (VN + VE) / 2, k = (VN - VE) / 2, E = face(e, 0, Y, M), sp = [-6.2, -2.1, 2.1, 6.2]; plan(E, -k, k, sp, [[-9.2, -7.7], [-4.7, -3.6], [-0.55, 0.55], [3.6, 4.7], [7.7, 9.2]]); }
    }
    plan(face(0, -1, C, VE), -17.1, W, [-14, -9.3, -4.65, 0, 4.65, 9.3, 14], [[-W, -15], [15, W]]);
    // The band all round, with the lions' heads as plain bosses
    const round = (a0, a1, v0, v1) => cornice(a0, a1, v0, v1, [[top, 16.9, 0.18], [16.9, 17.62, 0.24], [17.62, 17.8, 0.34], [17.8, 19.2, 0.15], [19.2, 19.5, 0.5], [19.5, 20.0, 0.88]], CREAM);
    round(C - W, C + W, VM - 0.5, VF); round(C - 10.35, C + 10.35, VF - 0.3, -296.55); round(WA, EA, VN, VM); round(227.8, C + W, VE, VN + 0.5);
    if (near) for (const [F, s0, s1] of [[face(1, 0, EA + 0.88, (VM + VN) / 2), -20, 20], [face(1, 0, C + W + 0.88, -308.8), -7, 7], [face(1, 0, C + W + 0.88, -369.2), -7, 7], [face(0, 1, C + 13.7, VF + 0.88), -1.6, 1.6], [face(0, 1, C - 13.7, VF + 0.88), -1.6, 1.6]]) { const n = Math.max(1, Math.round((s1 - s0) / 4)); for (let i = 0; i <= n; i++) { const p = at(F, s0 + ((s1 - s0) * i) / n, 0, 0); turned(p[0], p[2], [[19.45, 0], [19.55, 0.26], [19.95, 0.3], [20.2, 0]], 6, tone(CREAM, 0.88)); } }
    // The carved gable over the columns. Its figures are plain lumps, highest in the middle
    const gab = 11.45, T = face(0, 1, C, -296.6); sheet(T, [[[-gab, 20], [gab, 20], [0, 22.75]]], 0.05, tone(CREAM, 0.8)); gableV(-301, -295.7, C, gab, 20.0, 22.9, tone(CREAM, 0.82), { ends: [1], thick: 0.55, deep: 0.95, edge: CREAM });
    if (near) for (let i = -8; i <= 8; i++) { const s = i * 0.92, h = 1.95 * (1 - Math.abs(s) / 9.2) + 0.05, p = at(T, s, 0, 0.22); turned(p[0], p[2], [[20, 0.3], [20 + h * 0.5, 0.33], [20 + h * 0.74, 0.17], [20 + h * 0.8, 0.17], [20 + h * 0.92, 0.19], [20 + h, 0]], 6, tone(CREAM, i % 2 ? 0.78 : 0.88)); }
    for (const [a, h, k] of [[C, 22.75, 1], [C - 11.3, 19.95, 0.8], [C + 11.3, 19.95, 0.8]]) { const F = face(0, 1, a, -296.1); slab(F, [shape({ s: 0, half: 0.62 * k, sill: h, spring: h + 0.55 * k, rise: 0.8 * k, pointed: true }, near ? 10 : 4)], -0.45, 0, tone(CREAM, 0.88)); }
    // Roofs: the front block, the higher walls set back behind the edge, and the long marble top
    block(235, 254.5, -318, VF - 0.15, 19.9, 22.2, CREAM, { made: 'stone', top: [0xa8, 0xa4, 0x9a] }); block(224.3, 262.45, -358.8, -318.4, 19.9, 22.2, CREAM, { made: 'stone', top: [0xa8, 0xa4, 0x9a] });
    if (near) { for (const [a0, a1, v0, v1] of [[235, 254.5, -318, VF - 0.15], [224.3, 262.45, -358.8, -318.4]]) block(a0 - 0.12, a1 + 0.12, v0 - 0.12, v1 + 0.12, 21.95, 22.28, CREAM, { top: null }); }
    const RT = [237.7, 253, -358.6, -318.3], half = (RT[1] - RT[0]) / 2, mid = (RT[0] + RT[1]) / 2; block(...RT, 22.1, 27.0, CREAM, stone); block(RT[0] - 0.3, RT[1] + 0.3, RT[2] - 0.3, RT[3] + 0.3, 26.7, 27.15, CREAM, { under: true });
    gableV(RT[2] - 0.3, RT[3] + 0.3, mid, half + 0.3, 27.15, 28.7, [0x9f, 0xa8, 0xa6], { thick: 0.4, deep: 0.6, edge: CREAM }); for (const e of [1, -1]) sheet(face(0, e, mid, e > 0 ? RT[3] : RT[2]), [[[-half, 27.1], [half, 27.1], [0, 28.5]]], 0, PALE);
    if (near) for (const e of [1, -1]) { const F = face(e, 0, e > 0 ? RT[1] : RT[0], (RT[2] + RT[3]) / 2); for (let i = 0; i < 9; i++) sheet(F, [oblong((i - 4) * 4.4 - 1.5, (i - 4) * 4.4 + 1.5, 23.6, 26)], 0.02, SASH_D, { made: 'glass', panes: (s, h) => [((s - (i - 4) * 4.4 + 1.5) / 3) * 4, ((h - 23.6) / 2.4) * 3, i + 3] }); for (let i = 0; i <= 9; i++) slab(face(e, 0, (e > 0 ? RT[1] : RT[0]) + e * 0.3, (RT[2] + RT[3]) / 2 + (i - 4.5) * 4.4), [shape({ s: 0, half: 0.28, sill: 27.1, spring: 27.35, rise: 0.4, pointed: true }, 8)], -0.2, 0, tone(CREAM, 0.88)); }
    // Granite steps: up from the sidewalk to a landing, then up between the columns. Two seated figures in plain shapes
    const walk = -0.55, land = 0.5; block(229.2, 260.9, VF - 0.1, -289.4, low, land, GRANITE, { top: tone(GRANITE, 1.05) });
    for (let i = 0; i < 6; i++) { const h = land - ((i + 1) * (land - walk)) / 6 + 0.175, o = (i + 1) * 0.36; if (i < 5) block(229.2 - o * 0.8, 260.9 + o * 0.8, VF - 0.1, -289.4 + o, low, h - 0.175, tone(GRANITE, i % 2 ? 1.02 : 0.95)); }
    flight(face(0, 1, C, -296.4), -11.9, 11.9, 0, 2.35, land, 11, 0.32, GRANITE); for (const e of [-1, 1]) block(C + Math.min(e * 10.6, e * 11.9), C + Math.max(e * 10.6, e * 11.9), VF - 0.1, -296.4, low, 2.35, GRANITE);
    for (const e of [-1, 1]) {
      const a = C + e * 7.5, g = [0xa6, 0xa4, 0x9d]; block(a - 1.25, a + 1.25, -294.1, -290.9, low, 2.65, CREAM); block(a - 1.4, a + 1.4, -294.25, -290.75, 2.65, 2.95, CREAM, { under: true });
      block(a - 0.7, a + 0.7, -293.9, -292.5, 2.95, 3.9, g); block(a - 0.7, a + 0.7, -293.95, -293.6, 3.9, 4.55, g);
      shrink(a, -292.0, [[2.95, 0.58, 0.5], [3.2, 0.5, 0.42], [4.0, 0.46, 0.4], [4.2, 0.42, 0.3]], tone(g, 1.08)); block(a - 0.44, a + 0.44, -293.2, -292.0, 3.85, 4.2, tone(g, 1.08));
      turned(a, -293.15, near ? [[4.1, 0.46], [4.5, 0.43], [4.85, 0.5], [5.02, 0.36], [5.08, 0.14], [5.16, 0.13], [5.24, 0.2], [5.42, 0.2], [5.55, 0]] : [[4.1, 0.46], [4.9, 0.46], [5.55, 0]], near ? 9 : 5, tone(g, 1.08));
      if (near) for (const x of [-1, 1]) { shrink(a + x * 0.47, -293.05, [[4.15, 0.13, 0.2], [4.9, 0.12, 0.15]], g); block(a + x * 0.47 - 0.11, a + x * 0.47 + 0.11, -293.0, -292.2, 4.15, 4.38, g); }
    }
    // Lamps on stone blocks along Church Street
    for (const v of [-301.5, -313.5, -321, -332, -344.8, -355.8, -363.3, -375.3]) {
      const a = 264.1, x = v < VM && v > VN ? 0.6 : 1.2; block(a - x - 0.3, a + 0.95, v - 1.0, v + 1.0, low, 2.7, CREAM); block(a - x - 0.3, a + 1.08, v - 1.12, v + 1.12, 2.7, 3.0, [0xa9, 0xbf, 0xae], { under: true });
      turned(a, v, near ? [[3.0, 0.5], [3.2, 0.48], [3.25, 0.34], [5.0, 0.3], [5.1, 0.46], [5.3, 0.42], [5.4, 0.12], [5.75, 0.1]] : [[3.0, 0.36], [5.6, 0.3]], near ? 6 : 4, BRONZE);
      for (const [x2, y2, h] of near ? [[0.42, 0, 5.62], [-0.42, 0, 5.62], [0, 0.42, 5.62], [0, -0.42, 5.62], [0, 0, 6.05]] : [[0, 0, 5.75]]) { const r = near ? 0.2 : 0.4; turned(a + x2, v + y2, [[h - r, 0], [h - r * 0.6, r * 0.8], [h, r], [h + r * 0.6, r * 0.8], [h + r, 0]], near ? 7 : 5, [0xf4, 0xf1, 0xe6]); }
    }
  }

  // ---- Battell Chapel. Photographs of about 1890 and 2023
  if (id === 'battell-chapel') {
    const BROWN = [0xb0, 0x8e, 0x7c], BUFF = [0xc8, 0xb0, 0x90], MOSS = [0x8d, 0x7c, 0x6b], TILE = [0x5c, 0x66, 0x74], LEAD = [0x55, 0x50, 0x48], rough = { made: 'stone' }, V = -253.85, bar2 = (F, s0, s1) => { for (const [h0, h1] of [[8.2, 8.75], [15.4, 16.0]]) band(F, s0, s1, h0, h1); };
    function band(F, s0, s1, h0, h1, c = BUFF) { bar(F, s0, s1, h0, h1, 0, 0.16, c); bar(F, s0 - 0.06, s1 + 0.06, h1, h1 + 0.14, 0, 0.32, tone(c, 0.8)); if (near) { const n = Math.floor((s1 - s0) / 0.42); for (let i = 0; i < n; i++) { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; bar(F, s - 0.12, s + 0.12, h0 + 0.12, h1 - 0.1, 0.16, 0.25, tone(c, 0.92)); } } }
    const lancet = (s, half = 0.62) => ({ s, half, sill: 9.0, spring: 12.9, rise: half * 1.55, pointed: true, panes: [2, 7], trim: LEAD, hood: 0.3, hoodColour: BUFF, sillColour: BUFF, deep: 0.35 });
    const jambs = (F, s, half = 0.62) => { if (near) { for (const e of [-1, 1]) { bar(F, s + e * (half + 0.15) - 0.15, s + e * (half + 0.15) + 0.15, 9.0, 12.9, 0, 0.09, BUFF); for (const h of [9.6, 11.2]) bar(F, s + e * (half + 0.42) - 0.16, s + e * (half + 0.42) + 0.16, h, h + 0.4, 0, 0.05, BUFF); } } };
    /** A row of small three-lobed arches on thin columns, with rough wall behind. `glass` are the ones with windows. */
    function arcade(F, s0, s1, n, glass = [], sides = 0) {
      const p = (s1 - s0) / n, half = p / 2 - 0.11, mid = (i) => s0 + (i + 0.5) * p, ring = (s) => { const r = half * 0.7, o = [[s - half, 3.75], [s + half, 3.75], [s + half, 6.75], [s + half * 0.97, 6.95], [s + half * 0.8, 7.12], [s + r * 0.98, 7.16]], m = near ? 7 : 3; for (let i = 0; i <= m; i++) { const t = (Math.PI * i) / m; o.push([s + r * Math.cos(t), 7.2 + r * Math.sin(t)]); } return [...o, [s - r * 0.98, 7.16], [s - half * 0.8, 7.12], [s - half * 0.97, 6.95], [s - half, 6.75]]; };
      wall(F, oblong(s0 - sides, s1 + sides, 3.7, 8.2), Array.from({ length: n }, (_, i) => ({ kind: 'open', ring: ring(mid(i)), s: mid(i), half, trim: BUFF, deep: 0.32 })), BUFF, rough);
      wall(F, oblong(s0 - 0.1, s1 + 0.1, 3.6, 8.2), glass.map((i) => ({ s: mid(i), half: half * 0.62, sill: 4.4, spring: 6.75, panes: [2, 5], trim: LEAD, plain: true, deep: 0.1 })), tone(BROWN, 0.95), rough, -0.32);
      if (near) for (let i = 0; i <= n; i++) { const q = at(F, s0 + i * p, 0, 0.05); turned(q[0], q[2], [[3.75, 0.2], [3.95, 0.2], [4.0, 0.11], [6.4, 0.1], [6.5, 0.14], [6.75, 0.2], [6.85, 0.2]], 6, BUFF); }
      bar(F, s0 - sides, s1 + sides, 3.5, 3.72, 0, 0.3, tone(BUFF, 0.82));
    }
    const lower = (F, s0, s1) => { wall(F, oblong(s0, s1, low, 3.5), [], BROWN, rough); bar(F, s0, s1, low, 2.2, 0, 0.28, MOSS, rough); };
    /** A doorway under a small steep gable. */
    function porch(F, s, sill, out) { const o = [[s - 1.5, low], [s + 1.5, low], [s + 1.5, 5.9], [s, 8.6], [s - 1.5, 5.9]]; wall(F, o, [{ kind: 'door', s, half: 0.85, sill, spring: 4.9, rise: 1.25, pointed: true, panes: [2, 4], c: [0x4e, 0x36, 0x2c], trim: BUFF, hood: 0.32, hoodColour: tone(BUFF, 0.85), deep: 0.45 }], BUFF, rough, out); rim(F, o, 0, out, tone(BUFF, 0.85)); if (near) { for (const e of [-1, 1]) { const q = at(F, s + e * 1.15, 0, out + 0.05); turned(q[0], q[2], [[sill, 0.17], [sill + 0.2, 0.1], [4.6, 0.1], [4.9, 0.2]], 6, BUFF); } slab(F, [foilRing(s, 7.25, 0.32, 3, 12, 0.3)], out, out + 0.08, tone(BUFF, 0.8)); } }
    // The two cross gables. The one on Elm Street has the round window
    const TA = -26.85, half = 6.2;
    for (const [vv, e] of [[-265.6, -1], [-242.25, 1]]) {
      const F = face(0, e, TA, vv), street = e < 0;
      const rose = { kind: 'open', ring: disc(0, 11.9, 1.88, near ? 28 : 10), s: 0, half: 1.88, trim: BUFF, deep: 0.16 };
      wall(F, [[-half, 8.2], [half, 8.2], [half, 16.2], [0, 23.05], [-half, 16.2]], street ? [rose, ...[-0.31, 0.31].map((s) => ({ s, half: 0.17, sill: 17.7, spring: 19.35, panes: [1, 4], trim: LEAD, plain: true, deep: 0.2 })), { ring: foilRing(0, 20.55, 0.47, 4, near ? 20 : 8, 0.35), s: 0, half: 0.47, panes: [2, 2], trim: LEAD, plain: true, deep: 0.2 }] : [lancet(-1.6), lancet(1.6)], BROWN, rough);
      if (street) {
        const small = near ? Array.from({ length: 16 }, (_, i) => { const t = ((i + 0.5) * Math.PI) / 8; return { ring: disc(1.47 * Math.cos(t), 11.9 + 1.47 * Math.sin(t), 0.21, 8), s: 1.47 * Math.cos(t), half: 0.21, panes: [1, 1], trim: LEAD, plain: true, deep: 0.12 }; }) : [];
        wall(F, disc(0, 11.9, 1.9, near ? 28 : 10), [{ ring: foilRing(0, 11.9, 0.9, 4, near ? 24 : 8, 0.3), s: 0, half: 0.9, panes: [4, 4], trim: LEAD, plain: true, deep: 0.14 }, ...small], BUFF, {}, -0.1);
        slab(F, [disc(0, 11.9, 2.08, near ? 28 : 10), disc(0, 11.9, 1.88, near ? 28 : 10).reverse()], 0, 0.12, tone(BUFF, 1.03));
        if (near) { slab(F, [disc(0, 11.9, 1.12, 24), disc(0, 11.9, 0.98, 24).reverse()], -0.1, 0, BUFF); for (const s of [-3.82, 3.82]) { bar(F, s - 0.44, s + 0.44, 10.2, 13.35, 0, 0.07, BUFF); bar(F, s - 0.27, s + 0.27, 10.55, 13, 0.07, 0.12, tone(BUFF, 0.8)); for (const h of [10.05, 13.2]) bar(F, s - 0.65, s + 0.65, h, h + 0.35, 0, 0.09, BUFF); } for (const s of [-0.62, 0, 0.62]) bar(F, s - 0.13, s + 0.13, 17.7, 19.35, 0, 0.06, BUFF); bar(F, -0.85, 0.85, 19.35, 19.65, 0, 0.08, BUFF); bar(F, -0.85, 0.85, 17.4, 17.7, 0, 0.1, BUFF); slab(F, [foilRing(0, 20.55, 0.62, 4, 20, 0.35), foilRing(0, 20.55, 0.47, 4, 20, 0.35).reverse()], 0, 0.07, BUFF); }
        arcade(F, -5.1, 5.1, 6, [2, 3], 0.1);
      } else wall(F, oblong(-half, half, 3.5, 8.2), [], BROWN, rough);
      bar2(F, -half, half); lower(F, -half, half);
      for (const k of [-1, 1]) { const a = TA + k * (half - 0.45), v = vv - e * 0.4; block(a - 0.58, a + 0.58, v - 0.62, v + 0.62, low, 15.4, BROWN, rough); block(a - 0.66, a + 0.66, v - 0.7, v + 0.7, 15.4, 16.1, BUFF, { under: true }); block(a - 0.5, a + 0.5, v - 0.5, v + 0.5, 16.1, 18.3, BROWN, rough); block(a - 0.6, a + 0.6, v - 0.6, v + 0.6, 18.3, 18.45, MOSS, { under: true }); turned(a, v, [[18.45, 0.8], [19.55, 0.1], [19.8, 0]], 4, MOSS, Math.PI / 4); }
      turned(TA, vv - e * 0.2, [[23.1, 0.14], [23.5, 0.1], [23.55, 0]], 4, BUFF);
    }
    gableV(-265.75, -242.1, TA, half + 0.2, 15.95, 23.2, TILE, { thick: 0.3, deep: 0.5, edge: tone(BROWN, 0.85) });
    for (const e of [1, -1]) for (const [v0, v1] of [[-265.6, -261.9], [-246, -242.25]]) { const F = face(e, 0, TA + e * half, (v0 + v1) / 2), l = (v1 - v0) / 2; wall(F, oblong(-l, l, 8.2, 15.4), [lancet(0, 0.55)], BROWN, rough); jambs(F, 0, 0.55); wall(F, oblong(-l, l, 3.5, 8.2), [], BROWN, rough); bar2(F, -l, l); lower(F, -l, l); }
    porch(face(1, 0, TA + half, -262.95), 0, 1.75, 1.1);
    // The long body, with four tall windows on each side
    const NA = -41.5, NE = -33.05, NW = -50, x = (a) => NA - a, N = face(0, -1, NA, -261.9), U = face(0, 1, NA, -245.95), tall = [-34.9, -39, -43.1, -47.2];
    wall(N, oblong(x(NE), x(NW), 8.2, 15.4), tall.map((a) => lancet(x(a))), BROWN, rough); for (const a of tall) jambs(N, x(a)); arcade(N, x(-33.7), x(-43.9), 6, [0, 2], 0.6); wall(N, oblong(x(-44.5), x(NW), 3.5, 8.2), [], BROWN, rough); lower(N, x(NE), x(NW)); bar2(N, x(NE), x(NW));
    porch(N, x(-46.9), 1.9, 0.9); for (const a of [-44.75, -49]) { bar(N, x(a) - 0.4, x(a) + 0.4, low, 7.4, 0, 0.7, tone(BROWN, 0.92), rough); }
    for (let i = 0; i < 5; i++) block(-48.6, -45.2, -262.7 - 0.5 * (i + 1), -262.4, low, 1.9 - 0.32 * (i + 1) + 0.16, tone(STONE, i % 2 ? 0.9 : 0.98));
    wall(U, oblong(NW - NA, NE - NA, low, 15.4), tall.map((a) => lancet(a - NA)), BROWN, rough); band(U, NW - NA, NE - NA, 15.4, 16.0);
    gable(-51.2, -20.6, V, 8.35, 15.95, 25.7, TILE, { ends: [], edge: BROWN });
    for (const [a, e] of [[-20.75, 1], [-50.9, -1]]) { const F = face(e, 0, a, V); wall(F, [[-8.1, e > 0 ? 14 : low], [8.1, e > 0 ? 14 : low], [8.1, 16.2], [0, 25.95], [-8.1, 16.2]], e > 0 ? [] : [lancet(0, 1.2)], BROWN, rough, 0.12); for (const k of [-1, 1]) slab(F, [k > 0 ? [[0, 25.7], [8.4, 15.6], [8.4, 16.05], [0, 26.15]] : [[-8.4, 15.6], [0, 25.7], [0, 26.15], [-8.4, 16.05]]], -0.35, 0.24, tone(BUFF, 0.75)); }
    // The round end towards College Street: five flat sides
    const AC = -20.1, R = 6.5, flat = R * Math.tan(Math.PI / 10), corner = R / Math.cos(Math.PI / 10);
    for (let i = -2; i <= 2; i++) { const t = (i * Math.PI) / 5, n = [Math.cos(t), Math.sin(t)], F = face(n[0], n[1], AC + n[0] * R, V + n[1] * R); wall(F, oblong(-flat, flat, 8.2, 15.1), [lancet(0, 0.68)], BROWN, rough); jambs(F, 0, 0.68); arcade(F, -flat + 0.12, flat - 0.12, 2, [], 0.12); lower(F, -flat, flat); band(F, -flat, flat, 8.2, 8.75); band(F, -flat, flat, 14.95, 15.5); }
    { const p = (i, r, h) => { const t = ((i - 2.5) * Math.PI) / 5; return [AC + r * Math.cos(t), h, V + r * Math.sin(t)]; }; for (let i = 0; i < 5; i++) put([p(i + 1, corner + 0.35, 15.6), p(i, corner + 0.35, 15.6), [AC - 0.4, 21.6, V]], TILE, null); }
    for (const e of [-1, 1]) { const F = face(0, e, AC - 0.4, V + e * R); wall(F, oblong(-0.5, 0.5, low, 15.5), [], BROWN, rough); wall(face(1, 0, -20.7, V + e * 7.2), oblong(-0.95, 0.95, low, 16.3), [], BROWN, rough); }
    turned(AC - 0.3, V, near ? [[21.4, 0.25], [21.8, 0.12], [21.95, 0.32], [22.15, 0.32], [22.3, 0.09], [22.9, 0.07], [23.0, 0.2], [23.1, 0.07], [23.5, 0.06], [23.6, 0.16], [23.7, 0]] : [[21.4, 0.2], [23.7, 0]], 6, [0x86, 0xa8, 0x94]);
    // Two eight-sided towers at the west end, and the low entrance between them
    const TW = 2.5, B = 2.3, sidesOf = (a, v, f, h0, h1, holes, c, o, d = 0) => { const w = f * Math.tan(OCT); for (let i = 0; i < 8; i++) { const t = (Math.PI / 4) * i, n = [Math.round(Math.cos(t) * 1e6) / 1e6, Math.round(Math.sin(t) * 1e6) / 1e6]; wall(face(n[0], n[1], a + n[0] * f, v + n[1] * f), oblong(-w, w, h0, h1), holes(i), c, o, d); } };
    for (const [v, e] of [[-259.8, -1], [-247.5, 1]]) {
      const a = -51.7, slit = (sill, h) => ({ s: 0, half: 0.18, sill, spring: sill + h, rise: 0.14, panes: [1, 4], trim: LEAD, plain: true, deep: 0.25 });
      sidesOf(a, v, TW, low, 20.7, (i) => (i % 2 ? [] : [slit(8.9, 1.9), slit(17.5, 1.7)]), BROWN, rough); for (const [h0, h1, o] of [[low, 2.2, 0.2], [8.2, 8.75, 0.12], [8.75, 8.9, 0.25], [15.4, 16, 0.12], [16, 16.15, 0.28], [20.6, 20.85, 0.22]]) turned(a, v, [[h0, TW * wide], [h0, (TW + o) * wide], [h1, (TW + o) * wide], [h1, TW * 0.98 * wide]], 8, h0 === low ? MOSS : BUFF, OCT);
      sidesOf(a, v, B, 20.85, 27.0, () => near ? [{ kind: 'panel', s: 0, half: 0.62, sill: 21.5, spring: 25.0, rise: 1.0, pointed: true, deep: 0.16, inner: [{ kind: 'slats', s: 0, half: 0.2, sill: 22.5, spring: 23.35, panes: [1, 5], trim: LEAD, plain: true, deep: 0.15 }, { kind: 'slats', s: 0, half: 0.2, sill: 23.55, spring: 24.4, panes: [1, 5], trim: LEAD, plain: true, deep: 0.15 }, ...[22.0, 24.95].map((h) => ({ kind: 'solid', c: LEAD, ring: disc(0, h, 0.15, 8), s: 0, half: 0.15, trim: BUFF, plain: true, deep: 0.1 }))] }] : [{ kind: 'slats', s: 0, half: 0.24, sill: 22.4, spring: 24.5, panes: [1, 10], trim: LEAD }], BUFF);
      if (near) sidesOf(a, v, B + 0.02, 26.7, 27.05, () => [], tone(BUFF, 0.9));
      const spire = [[27.0, B * wide], [27.0, (B + 0.18) * wide], [27.2, (B + 0.18) * wide], [34.0, 0.34 * wide]]; turned(a, v, spire, 8, tone(BUFF, 0.82), OCT);
      if (near) for (const h of [28.6, 30.1, 31.6]) { const r = B + 0.18 - ((h - 27.2) / 6.8) * (B - 0.16); turned(a, v, [[h, r * wide], [h, (r + 0.07) * wide], [h + 0.16, (r + 0.04) * wide], [h + 0.16, r * 0.95 * wide]], 8, tone(BUFF, 0.95), OCT); for (let i = 0; i < 8; i++) { const t = OCT + (i * Math.PI) / 4, q = (r + 0.05) * wide; turned(a + q * Math.cos(t), v + q * Math.sin(t), [[h + 0.1, 0.1], [h + 0.3, 0.13], [h + 0.42, 0]], 4, tone(BUFF, 0.9)); } }
      turned(a, v, near ? [[33.9, 0.42], [34.1, 0.42], [34.2, 0.2], [34.8, 0.15], [34.95, 0.32], [35.1, 0.32], [35.2, 0.13], [35.55, 0.2], [35.8, 0.18], [35.95, 0]] : [[34.0, 0.3], [35.95, 0]], near ? 8 : 4, tone(BUFF, 0.75));
      { const p = [a + 2.55, v + e * 1.75]; block(p[0] - 0.55, p[0] + 0.55, p[1] - 0.62, p[1] + 0.62, low, 20.6, BROWN, rough); block(p[0] - 0.63, p[0] + 0.63, p[1] - 0.7, p[1] + 0.7, 20.6, 20.85, BUFF, { under: true }); turned(...p, [[20.85, 0.56], [25.0, 0.54], [25.0, 0.66], [25.2, 0.66], [27.2, 0.12]], 8, BROWN, OCT); turned(...p, near ? [[27.1, 0.14], [27.3, 0.3], [27.5, 0.12], [27.7, 0.16], [27.85, 0]] : [[27.1, 0.14], [27.8, 0]], 4, BUFF); }
    }
    { const F = face(-1, 0, -53.6, V); wall(F, oblong(-4.4, 4.4, low, 8.2), [{ kind: 'door', s: 0, half: 1.1, sill: 1.9, spring: 4.6, rise: 1.6, pointed: true, panes: [4, 4], c: [0x4e, 0x36, 0x2c], trim: BUFF, hood: 0.35, hoodColour: BUFF, deep: 0.4 }], BROWN, rough); band(F, -4.4, 4.4, 8.2, 8.75); block(-53.55, -50.5, V - 4.4, V + 4.4, 8.6, 8.95, TILE); }
    // The small square turret beside Durfee Hall, seen from College Street
    { const a = -20.6, v = -241.7; block(a - 1.3, a + 1.3, v - 1.2, v + 1.2, low, 17.6, BROWN, rough); for (const F of [face(1, 0, a + 1.3, v), face(0, -1, a, v - 1.2), face(-1, 0, a - 1.3, v), face(0, 1, a, v + 1.2)]) wall(F, oblong(-1.2, 1.2, 17.6, 20.6), [-0.68, 0, 0.68].map((s) => ({ kind: 'slats', s, half: 0.24, sill: 18.1, spring: 19.8, rise: 0.24, panes: [1, 8], trim: BUFF, plain: true, deep: 0.2 })), BUFF); block(a - 1.5, a + 1.5, v - 1.4, v + 1.4, 20.6, 20.85, BUFF, { under: true }); shrink(a, v, [[20.85, 1.45, 1.35], [25.9, 0.1, 0.1], [26.1, 0.02, 0.02]], MOSS); }
    // The stone wall that holds up the lawn along both sidewalks
    // Its corner is cut back: a kerb ramp we only guessed points straight at it, and a guess must not leave the chair stuck.
    for (const run of [[[-45.6, -267.1], [-14.3, -267.1], [-12, -264.8], [-12, -246.6]], [[-54, -267.1], [-49.3, -267.1]]]) for (let i = 0; i + 1 < run.length; i++) {
      const [p, q] = [run[i], run[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]) / 2, n = [(q[1] - p[1]) / 2 / l, (p[0] - q[0]) / 2 / l], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      const F = face(...n, ...m), B = face(-n[0], -n[1], m[0] - n[0] * 0.45, m[1] - n[1] * 0.45);
      bar(F, -l, l, low, 1.1, -0.45, 0, tone(MOSS, 0.95), rough); sheet(B, [oblong(-l, l, low, 1.1)], 0, tone(MOSS, 0.95), rough); bar(F, -l - 0.05, l + 0.05, 1.1, 1.24, -0.5, 0.06, tone(MOSS, 1.1)); sheet(B, [oblong(-l, l, 1.1, 1.24)], 0.05, tone(MOSS, 1.1));
    }
  }

  function keys(F, spots, k) { if (near) for (const s of spots) bar(F, s - 0.16, s + 0.16, k.spring + k.half - 0.08, k.spring + k.half + 0.42, 0, 0.1, tone(STONE, 1.15)); }
  /** A clock with two hands. It always says ten past ten. */
  function clock(F, h, r, d) {
    for (let i = 0; i < 12; i++) { const t = (Math.PI / 6) * i, c = [Math.sin(t), Math.cos(t)], w = 0.03 * r, p = [-c[1], c[0]]; sheet(F, [[[0.78, 1], [0.94, 1], [0.94, -1], [0.78, -1]].map(([k, e]) => [c[0] * r * k + p[0] * w * e, h + c[1] * r * k + p[1] * w * e])], d + 0.02, DARK); }
    for (const [t, long, w] of [[Math.PI * 1.69, 0.5, 0.05], [Math.PI / 3, 0.76, 0.035]]) { const c = [Math.sin(t), Math.cos(t)], p = [-c[1], c[0]]; sheet(F, [[[-0.12, 1], [long, 1], [long, -1], [-0.12, -1]].map(([k, e]) => [c[0] * r * k + p[0] * w * r * e, h + c[1] * r * k + p[1] * w * r * e])], d + 0.035, DARK); }
  }

  // ---- Shared by the four halls beside Phelps Hall
  /** One upright side for each step of a plan, walked so that the outside is on the left hand. */
  function around(plan, side) { for (let i = 0; i + 1 < plan.length; i++) { const [p, q] = [plan[i], plan[i + 1]], l = Math.hypot(q[0] - p[0], q[1] - p[1]); side(face(-(q[1] - p[1]) / l, (q[0] - p[0]) / l, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2), l / 2, i); } }
  /** A window in the wall and its little roof, running back into the big one. */
  function dormer(F, s, half, h0, eave, peak, back, c, roof, openings, o = {}, d = 0, cheek = c) {
    const r = [[s - half, h0], [s + half, h0], [s + half, eave], [s, peak], [s - half, eave]]; wall(F, r, openings, c, o, d);
    [[1, 2, cheek], [2, 3, roof], [3, 4, roof], [4, 0, cheek]].forEach(([i, j, col]) => put([at(F, ...r[i], d - back), at(F, ...r[j], d - back), at(F, ...r[j], d), at(F, ...r[i], d)], col, null));
    if (near) for (const e of [1, -1]) slab(F, [e > 0 ? [[s, peak], [s + half + 0.12, eave - 0.08], [s + half + 0.12, eave + 0.12], [s, peak + 0.22]] : [[s - half - 0.12, eave - 0.08], [s, peak], [s, peak + 0.22], [s - half - 0.12, eave + 0.12]]], d - 0.3, d + 0.08, tone(roof, 0.85));
  }
  /** A roof in slopes, along v: [height, how far in from both walls]. Its ends are closed with wall. */
  function slopes(v0, v1, aF, aB, rows, roof, ends, o) {
    for (let k = 0; k + 1 < rows.length; k++) { const [[h0, i0], [h1, i1]] = [rows[k], rows[k + 1]], col = Array.isArray(roof[0]) ? roof[k] : roof; put([[aF - i0, h0, v1], [aF - i0, h0, v0], [aF - i1, h1, v0], [aF - i1, h1, v1]], col, null); put([[aB + i0, h0, v0], [aB + i0, h0, v1], [aB + i1, h1, v1], [aB + i1, h1, v0]], col, null); }
    const [h, i] = rows.at(-1), A = (aF + aB) / 2; if (aF - i - (aB + i) > 0.05) put([[aB + i, h, v0], [aB + i, h, v1], [aF - i, h, v1], [aF - i, h, v0]], Array.isArray(roof[0]) ? roof.at(-1) : roof, null);
    const x = (aF - aB) / 2, half = [...rows.map(([y, k]) => [x - k, y]), ...[...rows].reverse().map(([y, k]) => [k - x, y])]; for (const [e, v] of [[1, v1], [-1, v0]]) sheet(face(0, e, A, v), [half], 0, ends, o);
  }
  /** Stone uprights and one crosspiece, which split a wide window into lights. */
  const lights = (F, list, c, d = 0) => { if (near) for (const w of list) if (w.lights) { const top = w.spring + (w.rise ?? 0) * 0.55; for (let i = 1; i < w.lights; i++) { const s = w.s - w.half + (2 * w.half * i) / w.lights; bar(F, s - 0.06, s + 0.06, w.sill, w.lights === 2 ? w.spring + (w.rise ?? 0) * 0.9 : top, d - 0.24, d - 0.05, c); } if (w.cross) bar(F, w.s - w.half, w.s + w.half, w.cross - 0.05, w.cross + 0.05, d - 0.24, d - 0.06, c); } };
  /** A chimney with a wider top. */
  const chimney = (a, v, x, y, h0, h1, c, o = brick) => { block(a - x, a + x, v - y, v + y, h0, h1 - 0.5, c, o); block(a - x - 0.12, a + x + 0.12, v - y - 0.12, v + y + 0.12, h1 - 0.5, h1, tone(c, 0.85), { under: true }); };

  // ---- Welch Hall. The street side from a photograph of about 1900; the courtyard side is simplified
  if (id === 'welch-hall') {
    const BROWN = [0xb8, 0x96, 0x82], TRIM = tone(BROWN, 0.88), SASH = [0x46, 0x3c, 0x38], CHIM = [0xa8, 0x84, 0x74], rough = { made: 'stone' }, FA = -17.1, BA = -30.9, C = -99.85, L = 25.75, G = 21.15, GW = 4.6, street = face(1, 0, FA, C), court = face(-1, 0, BA, C);
    const win = (s, half, sill, spring, o = {}) => ({ s, half, sill, spring, panes: [half > 0.6 ? 4 : 2, 2], trim: SASH, sillColour: TRIM, deep: 0.28, ...o });
    for (const F of [street, court]) {
      const front = F === street, mid = [];
      for (const e of [-1, 1]) {
        for (const [s, half, round] of [[13.45, 0.83, 0], [9.65, 0.98, 1], [6.0, 0.78, 0]]) {
          mid.push(win(e * s, half, 2.5, round ? 4.15 : 4.25, { lights: 2, cross: 3.55, ...(round ? { rise: 0.95 } : {}) }), win(e * s, half, 6.15, 7.65, { lights: 2 }));
          for (const k of [-0.5, 0.5]) mid.push(win(e * s + k * 1.06, 0.42, 9.55, 11.1, { rise: 0.42, hood: 0.16, hoodColour: TRIM }));
        }
      }
      if (!front) for (const [h0, h1] of [[2.5, 4.25], [6.15, 7.65], [9.6, 11.3]]) mid.push(win(0, 0.9, h0, h1, { lights: 2 }));
      wall(F, oblong(-16.6, 16.6, low, 12.1), mid, BROWN, rough); lights(F, mid, TRIM);
      for (const [s0, s1] of front ? [[-16.6, -2.6], [2.6, 16.6]] : [[-16.6, 16.6]]) bar(F, s0, s1, low, 2.05, 0, 0.3, tone(BROWN, 0.94), rough); bar(F, -16.6, 16.6, 8.85, 9.1, 0, 0.12, TRIM); bar(F, -16.6, 16.6, 12.1, 12.55, 0, 0.22, TRIM); bar(F, -16.6, 16.6, 12.55, 13.0, 0, 0.4, tone(TRIM, 1.05)); bar(F, -16.6, 16.6, 13.0, 13.9, -0.5, 0.05, BROWN, rough);
      if (near && front) for (const s of [14.4, 12.5, 9.2, 10.1, 6.4, 5.6]) for (const e of [-1, 1]) sheet(F, [oblong(e * s - 0.5, e * s + 0.5, 0.75, 1.25)], 0.31, DARK, { made: 'glass', panes: (x, y) => [(x - e * s + 0.5) * 2, (y - 0.75) * 2, 7] });
      // Dormers behind the low wall
      for (const e of [-1, 1]) { for (const [s, half, peak] of [[13.45, 0.8, 15.9], [9.9, 1.15, 16.45], [6.1, 0.9, 15.8]]) dormer(F, e * s, half, 13.0, 14.5, peak, 3.4, BROWN, SLATE, [win(e * s, half * 0.62, 13.1, 14.35, { lights: 2, plain: true })], rough, -0.12); }
      dormer(F, 0, 1.95, 13.0, 14.6, 16.75, 3.6, BROWN, SLATE, [-1.05, 0, 1.05].map((s) => win(s, 0.36, 13.1, 14.4, { plain: true })), rough, -0.05);
      // The gable at each end
      for (const e of [-1, 1]) {
        const P = { ...F, o: [F.o[0] + F.n[0] * 0.2, F.o[1] - e * F.n[0] * G] }, open = [-3.4, 3.4].flatMap((s) => [win(s, 0.5, 2.4, 4.2), win(s, 0.5, 6.1, 7.75), win(s, 0.43, 9.5, 11.1, { rise: 0.43, hood: 0.15, hoodColour: TRIM }), win(s, 0.5, 13.0, 14.2)]);
        const big = win(0, 0.95, 2.4, 4.05, { lights: 2, cross: 3.4, rise: 0.8, hood: 0.18, hoodColour: TRIM }), top = win(0, 0.82, 12.95, 14.45, { lights: 2, rise: 0.8, hood: 0.18, hoodColour: TRIM });
        const flatMid = front ? [] : [win(0, 0.95, 6.1, 7.75, { lights: 2 }), win(0, 0.95, 9.6, 11.3, { lights: 2 })];
        wall(P, [[-GW, low], [GW, low], [GW, 14.0], [0, 19.5], [-GW, 14.0]], [...open.map((w) => (Math.abs(w.s) > 3 && w.sill > 12.9 ? { ...w, s: w.s * 0.86 } : w)), big, top, ...flatMid], BROWN, rough); lights(P, [big, top, ...flatMid], TRIM);
        bar(P, -GW, GW, low, 2.05, 0, 0.25, tone(BROWN, 0.94), rough); bar(P, -GW, GW, 8.85, 9.1, 0, 0.12, TRIM); bar(P, -GW, GW, 12.4, 12.6, 0, 0.12, TRIM);
        for (const k of [-1, 1]) slab(P, [k > 0 ? [[0, 19.4], [GW + 0.15, 13.8], [GW + 0.15, 14.25], [0, 19.9]] : [[-GW - 0.15, 13.8], [0, 19.4], [0, 19.9], [-GW - 0.15, 14.25]]], -0.4, 0.14, TRIM);
        { const q = at(P, 0, 0, -0.15); turned(q[0], q[2], near ? [[19.8, 0.16], [20.0, 0.1], [20.1, 0.24], [20.3, 0.28], [20.5, 0]] : [[19.8, 0.2], [20.5, 0]], near ? 8 : 4, TRIM); }
        if (front) { // the bay window: two floors, rounded underneath
          const c0 = P.o, bay = [[c0[0], c0[1] + 1.7], [c0[0] + 0.75, c0[1] + 1.0], [c0[0] + 0.75, c0[1] - 1.0], [c0[0], c0[1] - 1.7]];
          around(bay, (B, w, i) => { const g = [[6.1, 7.75], [9.55, 11.3]].map(([h0, h1]) => win(0, i === 1 ? 0.78 : 0.34, h0, h1, i === 1 ? { lights: 2, plain: true } : { plain: true })); wall(B, oblong(-w, w, 5.5, 12.0), g, TRIM); lights(B, g, TRIM); if (near) { bar(B, -w, w, 8.6, 8.8, 0, 0.1, TRIM); bar(B, -w, w, 11.75, 11.95, 0, 0.12, TRIM); } });
          put(bay.map(([a, v]) => [a, 12.0, v]).reverse(), tone(TRIM, 0.8), null);
          for (let i = 0; i < 3; i++) put([[c0[0], 4.95, c0[1]], ...[bay[i], bay[i + 1]].map(([a, v]) => [a, 5.5, v])].reverse(), tone(TRIM, 0.7), null);
          if (near) around(bay, (B, w) => { for (const s of w > 0.8 ? [-0.75, 0, 0.75] : [0]) bar(B, s - 0.22, s + 0.22, 12.0, 12.35, -0.15, 0, TRIM); });
        }
      }
    }
    // The porch: one arch, a room above it
    { const P = face(1, 0, FA + 0.75, C), hole = { kind: 'open', s: 0, half: 1.2, sill: 1.5, spring: 3.2, rise: 1.3, trim: TRIM, deep: 0.5 }, up = win(0, 1.15, 6.4, 7.95, { lights: 3 }), three = [-1.15, 0, 1.15].map((s, i) => (i === 1 ? { kind: 'panel', s, half: 0.42, sill: 9.75, spring: 11.0, rise: 0.42, inner: [], deep: 0.1 } : win(s, 0.42, 9.7, 11.05, { rise: 0.42 })));
      wall(P, oblong(-3.1, 3.1, low, 8.8), [hole, up], BROWN, rough); lights(P, [up], TRIM); arch(P, shape({ s: 0, half: 1.22, sill: 3.2, spring: 3.2, rise: 1.32 }, 10), shape({ s: 0, half: 1.6, sill: 3.2, spring: 3.2, rise: 1.72 }, 10), 0, 0.1, TRIM);
      sheet(P, [oblong(-2.4, 2.4, 1.4, 5.6)], -0.72, tone(WOOD, 0.9), { made: 'door', panes: (s, h) => [(s + 2.4) * 0.62, (h - 1.4) * 1.2, 5] }); bar(P, -1.2, 1.2, low, 1.5, -0.7, 0, STONE);
      for (const e of [-1, 1]) { sheet(face(0, -e, FA + 0.35, C - e * 3.1), [oblong(-0.4, 0.4, low, 8.8)], 0, BROWN, rough); for (const s of [1.95, 2.85]) pilaster(P, e * s - 0.2, e * s + 0.2, 1.9, 5.3, TRIM, 0.14); bar(P, Math.min(e * 1.6, e * 3.15), Math.max(e * 1.6, e * 3.15), low, 1.9, 0, 0.2, tone(BROWN, 0.94), rough); }
      bar(P, -3.15, 3.15, 5.3, 5.55, 0, 0.16, TRIM); bar(P, -3.15, 3.15, 5.8, 6.05, 0, 0.26, TRIM); bar(P, -3.2, 3.2, 8.4, 8.8, 0, 0.2, TRIM); put([[FA, 8.8, C - 3.1], [FA, 8.8, C + 3.1], [FA + 0.75, 8.8, C + 3.1], [FA + 0.75, 8.8, C - 3.1]], TRIM, null);
      if (near) for (let i = -3; i <= 3; i++) bar(P, i * 0.9 - 0.25, i * 0.9 + 0.25, 8.8, 9.3, -0.2, 0, TRIM); wall(street, oblong(-2.1, 2.1, 9.35, 11.75), three, TRIM, {}, 0.12); rim(street, oblong(-2.1, 2.1, 9.35, 11.75), 0, 0.12, TRIM);
      flight(P, -1.5, 1.5, 0, 1.5, low + 0.4, near ? 11 : 4, near ? 0.27 : 0.7425, STONE); }
    for (const e of [-1, 1]) { const F = face(0, e, (FA + BA) / 2, C + e * L), w = (FA - BA) / 2, open = [-3.6, 0, 3.6].flatMap((s) => [[2.5, 4.25], [6.15, 7.65], [9.55, 11.3]].map(([h0, h1]) => win(s, 0.5, h0, h1, { plain: true }))); wall(F, oblong(-w - 0.2, w + 0.2, low, 14.0), open, BROWN, rough); bar(F, -w - 0.2, w + 0.2, 8.85, 9.1, 0, 0.12, TRIM); bar(F, -w - 0.2, w + 0.2, 13.7, 14.0, 0, 0.2, TRIM); bar(F, -w - 0.2, w + 0.2, low, 2.05, 0, 0.12, tone(BROWN, 0.94), rough); }
    gableV(C - G, C + G, -24, 7.3, 13.7, 20, SLATE, { ends: [] }); for (const e of [-1, 1]) sheet(face(0, e, -24, C + e * G), [[[-0.7, 19.35], [0.7, 19.35], [0, 20]]], 0, SLATE); for (const e of [-1, 1]) gable(BA - 0.2, FA + 0.2, C - e * G, GW + 0.15, 14.0, 19.55, SLATE, { ends: [] });
    for (const v of [-115, -102.4, -96.8, -84]) for (const a of [-27, -21]) chimney(a, v, 0.55, 0.95, 15, 22.4, CHIM); for (const v of [-121, -78.7]) chimney(-24, v, 0.6, 1.0, 17, 22.4, CHIM);
  }

  // ---- Lawrance Hall. Floors, window spots and turrets from a distant street view of about 1900, window shapes from the courtyard side
  if (id === 'lawrance-hall') {
    const BRICK = [0xb0, 0x84, 0x72], BAND = [0xc6, 0xb4, 0x9c], SASH = [0x3f, 0x3a, 0x38], ROOF = [0x5e, 0x62, 0x6a], FA = -18.95, BA = -29.8, C = -164.55, L = 23.5, x = (v) => C - v, F = face(1, 0, FA, C), B = face(-1, 0, BA, C);
    const spots = [-149.6, -154.9, -161.9, -166.6, -173.7, -179.0], floors = [[2.1, 3.75], [6.0, 7.85], [9.5, 11.3], [13.3, 14.7]], flat = (s, half, h0, h1, o) => ({ s, half, sill: h0, spring: h1, panes: [half > 0.5 ? 4 : 2, 2], trim: SASH, sillColour: BAND, deep: 0.26, ...o });
    const rows = (list) => list.flatMap((s) => [flat(s, 0.88, 2.1, 3.7, { rise: 1.25, pointed: true, lights: 2, hood: 0.3, hoodColour: BAND }), ...[-0.62, 0.62].flatMap((k) => [flat(s + k, 0.42, 6.0, 7.75, { rise: 0.65, pointed: true, hood: 0.2, hoodColour: BAND }), flat(s + k, 0.42, 9.5, 11.3, { rise: 0.2, hood: 0.2, hoodColour: BAND })]), ...[-0.8, 0, 0.8].map((k) => flat(s + k, 0.3, 13.3, 14.75))]);
    for (const [G, list] of [[F, spots.map(x)], [B, [-20, -15, -9.5, -3.2, 3.2, 9.5, 15, 20]]]) {
      const open = rows(list); if (G === F) for (const [h0, h1] of floors) open.push(flat(x(-159.95) + 0.05, 0.3, h0 + 0.3, h1, {})); wall(G, oblong(-L, L, low, 15.7), open.filter((w) => w.half > 0.29), BRICK, brick); lights(G, open, BAND);
      bar(G, -L, L, low, 1.5, 0, 0.28, tone(BAND, 0.9), { made: 'stone' }); for (const h of [5.35, 9.0, 12.45]) bar(G, -L, L, h, h + 0.26, 0, 0.1, BAND); bar(G, -L, L, 15.3, 15.7, 0, 0.22, BAND); bar(G, -L, L, 15.7, 16.05, -0.3, 0.45, tone(BAND, 0.92));
      if (near) { const n = Math.floor((2 * L) / 0.7); for (let i = 0; i < n; i++) { const s = (i + 0.5 - n / 2) * 0.7; bar(G, s - 0.11, s + 0.11, 14.98, 15.3, 0, 0.18, BRICK); } }
      for (const s of list) if (Math.abs(s) < 17) dormer(G, s, 0.95, 16.0, 18.1, 19.7, 2.6, tone(BRICK, 0.95), ROOF, [flat(s, 0.62, 16.4, 18.1, { lights: 2, plain: true })], brick, -0.15);
    }
    slopes(C - L, C + L, FA, BA, [[16.05, 0], [19.5, 0.95], [22.3, 3.6]], [ROOF, tone(ROOF, 1.08)], BRICK, brick);
    for (const e of [-1, 1]) { const E = face(0, e, (FA + BA) / 2, C + e * L), w = (FA - BA) / 2; wall(E, oblong(-w, w, low, 16.05), floors.flatMap(([h0, h1]) => [-2.7, 2.7].map((s) => flat(s, 0.45, h0, h1, { plain: true }))), BRICK, brick); bar(E, -w, w, low, 1.5, 0, 0.12, tone(BAND, 0.9), { made: 'stone' }); }
    // Two chimney breasts, which the 2023 heights still show standing above the roof
    for (const v of [-157.9, -170.0]) { bar(F, x(v) - 1.2, x(v) + 1.2, low, 19.6, 0, 0.42, BRICK, brick); bar(F, x(v) - 1.3, x(v) + 1.3, low, 1.5, 0.28, 0.6, tone(BAND, 0.9), { made: 'stone' }); for (const h of [5.35, 9.0, 12.45]) bar(F, x(v) - 1.24, x(v) + 1.24, h, h + 0.26, 0.42, 0.5, BAND); chimney(FA - 0.2, v, 0.62, 1.1, 19.6, 21.9, BRICK); }
    // A slim turret near each end of the street side, carried on the wall
    for (const v of [-145.4, -184.2]) {
      const a = FA + 0.35, R = 1.2; for (let i = 0; i < 8; i++) { const t = (Math.PI / 4) * i, n = [Math.round(Math.cos(t) * 1e6) / 1e6, Math.round(Math.sin(t) * 1e6) / 1e6], w = R * Math.tan(OCT); wall(face(n[0], n[1], a + n[0] * R, v + n[1] * R), oblong(-w, w, 5.4, 19.2), i === 0 ? [[6.6, 8.1], [10.0, 11.5], [13.4, 14.8], [16.9, 18.3]].map(([h0, h1]) => flat(0, 0.24, h0, h1, { plain: true })) : [], BRICK, brick); }
      turned(a, v, [[4.0, 0.12], [4.2, 0.32], [4.6, 0.75], [5.0, 1.02], [5.4, R * wide]], 8, BAND, OCT); for (const h of [9.0, 12.45, 16.0]) turned(a, v, [[h, R * wide], [h, (R + 0.09) * wide], [h + 0.26, (R + 0.09) * wide], [h + 0.26, R * wide]], 8, BAND, OCT);
      turned(a, v, [[19.0, R * wide], [19.2, (R + 0.3) * wide], [19.45, (R + 0.34) * wide], [23.2, 0.08]], 8, ROOF, OCT); turned(a, v, near ? [[23.1, 0.1], [23.4, 0.09], [23.5, 0.2], [23.7, 0.2], [23.85, 0]] : [[23.1, 0.1], [23.85, 0]], near ? 6 : 4, BAND);
    }
    for (const v of [-143.5, -185.6]) { const a = -28.8; block(a - 1.7, a + 1.7, v - 1.8, v + 1.8, 15.6, 20.2, BRICK, brick); block(a - 1.9, a + 1.9, v - 2, v + 2, 20.2, 20.6, BAND, { under: true }); shrink(a, v, [[20.6, 2.0, 2.1], [23.9, 0.15, 0.15]], ROOF); } // the corner towers on the courtyard, simplified
    for (const v of [-151, -165, -177.5]) chimney(-26.6, v, 0.55, 0.9, 20, 23, BRICK);
  }

  // ---- Farnam Hall. Floors from photographs of the courtyard side and the architects' drawing, window spots from the distant street view
  if (id === 'farnam-hall') {
    const BRICK = [0xb4, 0x82, 0x6e], BAND = [0xb2, 0xa8, 0x98], PALE = [0xcf, 0xc2, 0xaa], SASH = [0x3a, 0x36, 0x34], ROOF = [0x63, 0x68, 0x6e], COPPER = [0x92, 0x9a, 0x90], TIMBER = [0x94, 0x7e, 0x70], FA = -18.95, BA = -30.15, V0 = -242.4, V1 = -188.05, C = (V0 + V1) / 2, L = (V1 - V0) / 2, x = (v) => C - v, F = face(1, 0, FA, C), B = face(-1, 0, BA, C);
    const base = { trim: SASH, sillColour: BAND, deep: 0.25 }, broad = (s, sill, top) => ({ ...base, s, half: 0.88, sill, spring: top, panes: [4, 2] }), slim = (s, sill, top) => ({ ...base, s, half: 0.4, sill, spring: top, rise: 0.4, panes: [2, 4] });
    const wide2 = [-199, -203, -207, -220, -224.1, -228.2].map(x), thin = [-196.7, -210.4, -217.6, -230.7, -239.3].map(x), rear = [-22.5, -17, -11.5, -6, 0, 6, 11.5, 17, 22.5];
    for (const [G, big, small] of [[F, wide2, thin], [B, rear, []]]) {
      const open = []; for (const s of big) { open.push(broad(s, 1.75, 3.45), broad(s, 5.2, 6.95)); for (const k of [-0.75, 0.75]) open.push(slim(s + k, 8.75, 10.15)); } for (const s of small) for (const [h0, h1] of [[1.75, 3.5], [5.2, 6.95], [8.75, 10.15]]) open.push(slim(s, h0, h1));
      wall(G, oblong(-L, L, low, 11.7), open, BRICK, brick);
      // Pale stone fills the pointed arch over each broad window
      for (const s of big) for (const h of [3.47, 6.97]) { const r = shape({ s, half: 0.9, sill: h, spring: h + 0.02, rise: 1.15, pointed: true }, near ? 10 : 4); if (near) slab(G, [r], 0, 0.05, PALE); else sheet(G, [r], 0.03, PALE); if (near) arch(G, shape({ s, half: 0.9, sill: h, spring: h + 0.02, rise: 1.15, pointed: true }, 10), shape({ s, half: 1.13, sill: h, spring: h + 0.02, rise: 1.42, pointed: true }, 10), 0, 0.07, tone(BRICK, 0.86)); }
      if (near) for (const w of open) if (w.half < 0.5) { const o = oblong(w.s - 0.56, w.s + 0.56, w.spring - 0.55, w.spring + 0.62); slab(G, [o, [...shape({ ...w, sill: w.spring - 0.55, half: 0.42, rise: 0.42 }, 8)].reverse()], 0, 0.05, BAND); }
      bar(G, -L, L, low, 1.5, 0, 0.25, tone(BAND, 0.92), { made: 'stone' }); for (const h of [4.85, 8.25]) bar(G, -L, L, h, h + 0.24, 0, 0.1, BAND); bar(G, -L, L, 11.3, 11.6, 0, 0.18, BAND); bar(G, -L, L, 11.7, 12.05, -0.3, 0.42, COPPER);
      if (near) { const n = Math.floor((2 * L) / 0.62); for (let i = 0; i < n; i++) { const s = (i + 0.5 - n / 2) * 0.62; bar(G, s - 0.1, s + 0.1, 11.05, 11.3, 0, 0.14, tone(BRICK, 0.9)); } }
      const dorm = (s, half, eave, peak) => dormer(G, s, half, 12.05, eave, peak, 3.2, TIMBER, COPPER, [{ ...base, s, half: half * 0.62, sill: 12.3, spring: 14.35, panes: [half > 1 ? 4 : 2, 2], lights: 2, plain: true }], {}, -0.1);
      for (const s of big) if (Math.abs(s) > 0.5 && Math.abs(Math.abs(s) - 17) > 0.1) dorm(s, 0.85, 14.6, 15.9); for (const s of small) if (s !== x(-217.6)) dorm(s, 0.55, 14.5, 15.3); for (const s of G === B ? [-17, 0, 17] : [x(-214.4)]) dorm(s, 1.75, 15.0, 18.4);
    }
    slopes(V0, V1, FA, BA, [[12.05, 0], [15.5, 0.85], [17.65, 5.45]], [[0x74, 0x78, 0x74], ROOF], BRICK, brick); bar(face(1, 0, (FA + BA) / 2, C), -L, L, 17.6, 17.8, -0.12, 0.12, COPPER);
    for (const [e, v] of [[1, V1], [-1, V0]]) { const E = face(0, e, (FA + BA) / 2, v), w = (FA - BA) / 2; wall(E, oblong(-w, w, low, 12.05), [], BRICK, brick); }
    block(-21.5, -18.95, -242.9, V0, low, 12, BRICK, brick);
    // Two stair bays on the street: a square one to the south and one with cut corners to the north
    const stair = (plan, a, v, xa, yv, lit) => { around(plan, (G, w, i) => { wall(G, oblong(-w, w, low, 15.6), i === lit ? [2.4, 6.6, 9.9, 13.2].map((h) => slim(0, h, h + 1.35)) : [], BRICK, brick); if (w < 0.05) return; bar(G, -w - 0.03, w + 0.03, low, 1.5, 0, 0.2, tone(BAND, 0.92), { made: 'stone' }); for (const h of [4.85, 8.25, 11.7]) bar(G, -w - 0.05, w + 0.05, h, h + 0.24, 0, 0.1, BAND); bar(G, -w - 0.1, w + 0.1, 15.3, 15.65, 0, 0.25, BAND); }); shrink(a, v, [[15.6, xa + 0.25, yv + 0.25], [18.1, 0.5, 0.6]], ROOF); };
    stair([[-20.5, -191.95], [-17.5, -191.95], [-17.5, -195.6], [-20.5, -195.6]], -19.0, -193.77, 1.5, 1.82, 1); stair([[-20.5, -232.2], [-17.95, -232.2], [-17.2, -233.0], [-17.2, -235.4], [-17.95, -236.25], [-20.5, -236.25]], -18.85, -234.22, 1.65, 2.03, 2);
    for (const v of [-201, -222.5]) chimney(-26.8, v, 0.5, 0.9, 16, 20, BRICK);
  }

  // ---- Bingham Hall, on the corner of Chapel Street. The tower was read from a photograph of 2014; the long wings are simplified
  if (id === 'bingham-hall') {
    const PINK = [0xb8, 0x93, 0x84], TRIM = tone(PINK, 0.9), SASH = [0x45, 0x40, 0x40], ROOF = [0x68, 0x68, 0x6c], LEAD = [0x82, 0x86, 0x84], stone = { made: 'stone' }, A0 = -31.85, A1 = -17.05, V0 = -32.15, V1 = -17.05, A = (A0 + A1) / 2, V = (V0 + V1) / 2;
    const win = (s, half, sill, spring, n = 2, o = {}) => ({ s, half, sill, spring, panes: [n * 2, 4], lights: n, trim: SASH, sillColour: TRIM, deep: 0.26, ...o }), label = (F, w, d = 0) => { if (near) { bar(F, w.s - w.half - 0.2, w.s + w.half + 0.2, w.spring + 0.1, w.spring + 0.24, d, d + 0.13, TRIM); for (const e of [-1, 1]) bar(F, w.s + e * (w.half + 0.13) - 0.07, w.s + e * (w.half + 0.13) + 0.07, w.spring - 0.25, w.spring + 0.1, d, d + 0.13, TRIM); } };
    /** A wall top with gaps. */
    const battle = (F, w, h0, h1, h2, d0, d1, c, n) => { if (!near) { bar(F, -w, w, h0, (h1 + h2) / 2, d0, d1, c, stone); return; } const top = [], m = 2 * n + 1; for (let i = 0; i < m; i++) { const s0 = -w + (2 * w * i) / m, s1 = -w + (2 * w * (i + 1)) / m, h = i % 2 ? h1 : h2; top.push([s1, h], [s0, h]); } const up = []; for (let i = m - 1; i >= 0; i--) up.push(top[2 * i], top[2 * i + 1]); slab(F, [[[-w, h0], [w, h0], ...up]], d0, d1, c, stone); const K = { o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }; sheet(K, [oblong(-w, w, h0, h1)], -d0, tone(c, 0.85)); };
    // The tower: four sides, three tall bays each
    for (const [F, w, off, shown] of [[face(1, 0, A1, V), 7.55, 3.8, true], [face(0, 1, A, V1), 7.4, 3.1, true], [face(-1, 0, A0, V), 7.55, 3.8, false], [face(0, -1, A, V0), 7.4, 3.1, false]]) {
      const from = shown ? low : 13, half = off > 3.5 ? 1.42 : 1.2, g = off > 3.5 ? 0.92 : 0.74, open = [], inner = [];
      for (const s of [-off, 0, off]) {
        const list = [[11.75, 13.05], [14.75, 16.05], [17.85, 19.1], [20.75, 22.2]].filter(([h]) => shown || h > 14).map(([h0, h1]) => win(s, g, h0, h1, 3)); list.push(win(s, g, 23.75, 26.3, 3, { rise: 1.15, pointed: true, cross: 25.1 })); inner.push(...list);
        open.push({ kind: 'panel', s, half, sill: shown ? 11.4 : 14.2, spring: 27.3, rise: 1.5, deep: 0.3, inner: list }, { ...win(s, 0.72, 30.0, 0, 1), round: true, panes: [3, 3], plain: true });
        if (shown) { open.push(win(s, g, 2.1, 3.5, 2, { rise: 0.85, pointed: true, hood: 0.2, hoodColour: TRIM })); if (s || off < 3.5) for (const [h0, h1] of [[5.4, 6.85], [8.6, 10.05]]) open.push(win(s, g * 0.78, h0, h1, 2)); }
      }
      wall(F, oblong(-w, w, from, 32.0), open, PINK, stone); lights(F, inner, TRIM, -0.3); lights(F, open.filter((o) => o.lights > 1), TRIM); for (const o of open) if (o.lights === 2 && !o.rise) label(F, o);
      if (near) for (const s of [-off, 0, off]) { slab(F, [disc(s, 30, 0.95, 16), disc(s, 30, 0.72, 16).reverse()], 0, 0.12, TRIM); for (const h of [13.5, 16.5, 19.55, 22.65]) if (shown || h > 14) for (const k of [-1, 0, 1]) bar(F, s + k * g * 0.66 - g * 0.28, s + k * g * 0.66 + g * 0.28, h, h + 0.7, -0.3, -0.2, TRIM); }
      if (shown) { bar(F, -w, w, low, 0.95, 0, 0.32, PINK, stone); bar(F, -w, w, 0.95, 1.85, 0, 0.18, PINK, stone); for (const [h, o] of [[1.85, 0.24], [4.85, 0.14], [11.05, 0.18]]) bar(F, -w, w, h, h + 0.2, 0, o, TRIM); }
      bar(F, -w, w, 31.75, 32.0, 0, 0.26, TRIM); battle(F, w, 32.0, 33.0, 34.0, -0.45, 0.05, PINK, 6);
    }
    put([[A0, 31.8, V0], [A0, 31.8, V1], [A1, 31.8, V1], [A1, 31.8, V0]], LEAD, null);
    // A bay window on the College Street side, with a small railing on top
    { const q = [[A1, V + 1.55], [A1 + 0.7, V + 0.95], [A1 + 0.7, V - 0.95], [A1, V - 1.55]]; around(q, (B, w, i) => { const g = [[5.4, 6.95], [8.6, 10.05]].slice(0, 2).map(([h0, h1]) => win(0, i === 1 ? 0.75 : 0.26, h0, h1, i === 1 ? 3 : 1, { plain: true })); wall(B, oblong(-w, w, 4.9, 10.5), g, TRIM); lights(B, g, TRIM); battle(B, w, 10.5, 10.7, 11.05, -0.12, 0.08, TRIM, i === 1 ? 3 : 1); }); for (let i = 0; i < 3; i++) put([[A1, 4.1, V], ...[q[i], q[i + 1]].map(([a, v]) => [a, 4.9, v])].reverse(), tone(TRIM, 0.7), null); put(q.map(([a, v]) => [a, 10.52, v]).reverse(), LEAD, null); }
    // Stepped piers at three corners, each with an eight-sided turret
    for (const [a, v, na, nv] of [[A1, V1, 1, 1], [A0, V1, -1, 1], [A0, V0, -1, -1]]) {
      const ground = nv > 0 && (na > 0 || true) && !(na < 0 && nv < 0); for (const [h0, h1, long, out] of [[ground ? low : 13, 11.1, 2.15, 0.42], [ground ? 11.1 : 13, 21.8, 2.0, 0.3], [21.8, 27.3, 1.85, 0.2], [27.3, 31.8, 1.75, 0.1]]) if (h1 > h0) { const p = [a + na * out, a - na * long].sort((m, n) => m - n), q = [v + nv * out, v - nv * long].sort((m, n) => m - n); block(...p, ...q, h0, h1, PINK, stone); if (near) block(p[0] - 0.05, p[1] + 0.05, q[0] - 0.05, q[1] + 0.05, h1 - 0.12, h1 + 0.05, TRIM); }
      if (ground) { const p = [a + na * 0.62, a - na * 2.2].sort((m, n) => m - n), q = [v + nv * 0.62, v - nv * 2.2].sort((m, n) => m - n); block(...p, ...q, low, 1.0, PINK, stone); }
      const ta = a - na * 0.85, tv = v - nv * 0.85, R = 1.22; eight(ta, tv, 31.8, 34.7, R, near ? [{ kind: 'panel', s: 0, half: 0.3, sill: 32.4, spring: 33.8, rise: 0.35, pointed: true, deep: 0.12, inner: [] }] : [], PINK); turned(ta, tv, [[34.5, R * wide], [34.7, (R + 0.16) * wide], [34.95, (R + 0.16) * wide], [34.95, 0.9]], 8, TRIM, OCT);
      for (let i = 0; i < 8; i += near ? 1 : 2) { const t = (i * Math.PI) / 4; turned(ta + 1.2 * Math.cos(t), tv + 1.2 * Math.sin(t), [[34.95, 0.28], [35.6, 0.26], [35.75, 0]], 4, PINK, t + Math.PI / 4); } put(Array.from({ length: 8 }, (_, i) => [ta + 0.95 * Math.cos(-i * Math.PI / 4), 34.97, tv + 0.95 * Math.sin(-i * Math.PI / 4)]), LEAD, null);
    }
    // The tall stair turret on College Street, with an open lantern
    { const a = -16.3, v = -32.0, R = 2.0, ring = (h0, h1, r, o) => turned(a, v, [[h0, r * wide], [h0 + 0.05, (r + o) * wide], [h1, (r + o) * wide], [h1 + 0.12, r * wide]], 8, TRIM, OCT), W = (r) => r * Math.tan(OCT), side = (r, h0, h1, open, o) => { for (let i = 0; i < 8; i++) { const t = (Math.PI / 4) * i, n = [Math.round(Math.cos(t) * 1e6) / 1e6, Math.round(Math.sin(t) * 1e6) / 1e6]; wall(face(n[0], n[1], a + n[0] * r, v + n[1] * r), oblong(-W(r), W(r), h0, h1), open(i), PINK, o); } };
      const slit = (h) => win(0, 0.16, h, h + 1.3, 1, { plain: true, panes: [1, 3] });
      side(R + 0.22, low, 1.85, () => [], stone); side(R, 1.85, 14.1, (i) => (i === 0 ? [slit(5.6), slit(10.0)] : i === 1 || i === 7 ? [slit(3.4), slit(7.8), slit(12.2)] : []), stone); side(R - 0.12, 14.1, 27.3, (i) => (i === 0 ? [slit(16.4), slit(20.8), slit(25)] : i === 1 || i === 7 ? [slit(18.6), slit(23)] : []), stone); side(R - 0.2, 27.3, 32.7, (i) => (near ? [{ kind: 'panel', s: 0, half: 0.45, sill: 29.6, spring: 31.0, rise: 0.4, pointed: true, deep: 0.12, inner: [] }] : []), stone);
      ring(1.75, 1.95, R, 0.3); for (const [h, r] of [[11.1, R], [14.05, R], [27.2, R - 0.12], [29.2, R - 0.2], [31.4, R - 0.2]]) ring(h, h + 0.2, r, 0.14); ring(32.6, 32.95, R - 0.2, 0.24);
      side(R - 0.25, 32.95, 38.0, () => [{ kind: 'slats', s: 0, half: 0.4, sill: 34.6, spring: 36.7, rise: 0.6, pointed: true, panes: [1, 9], trim: tone(PINK, 0.7), plain: true, deep: 0.3 }], stone); ring(37.8, 38.1, R - 0.25, 0.18);
      for (let i = 0; i < 8; i++) { const t = OCT + (i * Math.PI) / 4, q = (R - 0.2) * wide; turned(a + q * Math.cos(t), v + q * Math.sin(t), [[38.1, 0.32], [39.0, 0.28], [39.2, 0]], 4, PINK, t); } put(Array.from({ length: 8 }, (_, i) => [a + 1.85 * Math.cos(OCT - i * Math.PI / 4), 38.2, v + 1.85 * Math.sin(OCT - i * Math.PI / 4)]), LEAD, null); }
    // What stands on the tower's roof
    block(-29.9, -22.5, -25.5, -21, 31.8, 36.4, tone(PINK, 0.92), stone); block(-30.1, -22.3, -25.7, -20.8, 36.4, 36.9, LEAD, { under: true });
    // The wing along College Street
    const floors = [[2.1, 3.5, 0.85], [5.4, 6.85, 0], [8.6, 10.05, 0], [11.6, 13.0, 0]], long = (F, s0, s1, spots, top = 14) => { const open = spots.flatMap((s) => floors.filter(([, h]) => h < top).map(([h0, h1, r]) => win(s, 0.85, h0, h1, 2, r ? { rise: r, pointed: true } : {}))); wall(F, oblong(s0, s1, low, top), open, PINK, stone); lights(F, open, TRIM); for (const w of open) if (!w.rise) label(F, w); bar(F, s0, s1, low, 0.95, 0, 0.32, PINK, stone); for (const [h, o] of [[1.85, 0.2], [4.85, 0.14], [11.0, 0.14]]) bar(F, s0, s1, h, h + 0.2, 0, o, TRIM); bar(F, s0, s1, top - 0.35, top, 0, 0.24, TRIM); };
    { const M = -43.7, S = face(1, 0, -18.65, M), R = face(-1, 0, -28.3, M), w = 11.6, bays = [-5.6, 5.6]; long(S, -w, w, [-9.6, -2.6, 0.05, 2.7, 9.0], 11.6); long(R, -w, w, [-9, -5, 0, 5, 9]); gableV(-59.4, M + w, -23.5, 5.15, 12, 18.1, ROOF, { ends: [] });
      for (const s of bays) { const c0 = [-18.65, M - s], q = [[c0[0], c0[1] + 1.8], [c0[0] + 0.85, c0[1] + 1.15], [c0[0] + 0.85, c0[1] - 1.15], [c0[0], c0[1] - 1.8]]; around(q, (B, k, i) => { const g = floors.slice(0, 3).map(([h0, h1]) => win(0, i === 1 ? 0.95 : 0.32, h0, h1, i === 1 ? 3 : 1, { plain: true })); wall(B, oblong(-k, k, low, 11.0), g, TRIM, stone); lights(B, g, TRIM); battle(B, k, 11.0, 11.2, 11.6, -0.15, 0.08, TRIM, i === 1 ? 3 : 1); }); put(q.map(([a, v]) => [a, 11.05, v]).reverse(), LEAD, null);
        dormer(S, s, 2.0, 11.0, 13.6, 16.4, 3.6, PINK, ROOF, [win(s, 0.85, 12.0, 13.6, 3, { plain: true })], stone, 0.02); }
      for (const s of [-9.6, -1.3, 1.6, 9.2]) { const d = 0.8; wall(S, oblong(s - d, s + d, 11.6, 14.0), [win(s, 0.62, 12.1, 13.6, 2, { plain: true })], ROOF, {}, -0.4); for (const e of [-1, 1]) put(e > 0 ? [at(S, s + d, 11.6, -0.4), at(S, s + d, 14, -3), at(S, s + d, 14, -0.4)] : [at(S, s - d, 11.6, -0.4), at(S, s - d, 14, -0.4), at(S, s - d, 14, -3)], ROOF, null); put([at(S, s - d, 14, -0.4), at(S, s + d, 14, -0.4), at(S, s + d, 14, -3), at(S, s - d, 14, -3)], LEAD, null); } }
    /** A wing that ends in a gable. */
    const ending = (F, w, ridge, bayed) => { const open = [...(bayed ? [] : floors.slice(1, 3).map(([h0, h1]) => win(0, 1.1, h0, h1, 3))), win(0, 1.1, 2.1, 3.5, 3, { rise: 0.85, pointed: true }), win(0, 1.0, 11.9, 13.4, 3), ...[-w + 1.25, w - 1.25].flatMap((s) => floors.slice(1, 3).map(([h0, h1]) => win(s, 0.36, h0, h1, 1)))]; wall(F, [[-w, low], [w, low], [w, 13.9], [0, ridge], [-w, 13.9]], open, PINK, stone); lights(F, open, TRIM); for (const o of open) if (!o.rise) label(F, o);
      bar(F, -w, w, low, 0.95, 0, 0.3, PINK, stone); for (const [h, o] of [[1.85, 0.2], [4.85, 0.14], [11.0, 0.14]]) bar(F, -w, w, h, h + 0.2, 0, o, TRIM); for (const e of [-1, 1]) { slab(F, [e > 0 ? [[0, ridge - 0.1], [w + 0.1, 13.7], [w + 0.1, 14.2], [0, ridge + 0.45]] : [[-w - 0.1, 13.7], [0, ridge - 0.1], [0, ridge + 0.45], [-w - 0.1, 14.2]]], -0.4, 0.12, TRIM); bar(F, e * (w - 0.3) - 0.3, e * (w - 0.3) + 0.3, low, 12.6, 0, 0.35, PINK, stone); } };
    { const v = -59.85, w = 4.5; ending(face(1, 0, -17.15, v), w, 19, false); ending(face(-1, 0, -33.1, v), w, 19, false); for (const e of [1, -1]) { const F = face(0, e, -25.1, v + e * w); long(F, -7.9, 7.9, e < 0 ? [-5.5, -1.8, 1.8, 5.5] : [], 13.9); } gable(-33.1, -17.15, v, w + 0.1, 13.9, 19, ROOF, { ends: [] }); for (const a of [-28.5, -21]) chimney(a, -62.9, 0.9, 0.5, 14, 22, PINK, stone); }
    for (const v of [-52, -40.5]) chimney(-23.5, v, 0.55, 1.0, 16, 22, PINK, stone);
    // The wing along Chapel Street
    { const a = -44.6, w = 4.1; ending(face(0, 1, a, -17.5), w, 19, true); ending(face(0, -1, a, -32.2), w, 19, false); for (const e of [1, -1]) long(face(e, 0, a + e * w, -24.85), -7.35, 7.35, e < 0 ? [-5, -1.7, 1.7, 5] : [], 13.9); gableV(-32.2, -17.5, a, w + 0.1, 13.9, 19, ROOF, { ends: [] });
      const q = [[a - 1.7, -17.5], [a - 1.1, -16.8], [a + 1.1, -16.8], [a + 1.7, -17.5]]; around(q, (B, k, i) => { const g = [[5.4, 6.85], [8.6, 10.05]].map(([h0, h1]) => win(0, i === 1 ? 0.92 : 0.3, h0, h1, i === 1 ? 3 : 1, { plain: true })); wall(B, oblong(-k, k, 4.9, 10.4), g, TRIM, stone); lights(B, g, TRIM); battle(B, k, 10.4, 10.7, 11.1, -0.15, 0.1, TRIM, i === 1 ? 3 : 1); }); put(q.map(([m, v]) => [m, 10.45, v]).reverse(), LEAD, null); for (let i = 0; i < 3; i++) put([[a, 4.2, -17.5], ...[q[i], q[i + 1]].map(([m, v]) => [m, 4.9, v])].reverse(), tone(TRIM, 0.7), null);
      const m = -36.15, F = face(0, 1, m, -18.75), G = face(0, -1, m, -28.75), k = 4.35; long(F, -k, k, [-2.7, 0, 2.7], 11.6); long(G, -k, k, [-2.7, 0, 2.7], 11.6); gable(-44.2, m + k, -23.75, 5.2, 11.9, 17.5, ROOF, { ends: [] }); for (const s of [-1.6, 1.6]) dormer(F, s, 0.85, 11.6, 13.4, 14.8, 3.2, PINK, ROOF, [win(s, 0.55, 12.0, 13.4, 2, { plain: true })], stone, -0.3);
      for (const [p, v] of [[-47.3, -29], [-36, -24.2], [-47.3, -21]]) chimney(p, v, 0.55, 0.85, 14.5, 22, PINK, stone); }
    // The low stone edge that holds up the lawn along both sidewalks
    { const run = [[-48.5, -8.05], [-14.4, -8.05], [-12.45, -10.0], [-12.45, -54.5]]; around(run, (F, w) => { slab(F, [oblong(-w, w, low - 0.5, 0)], -0.32, 0, tone(PINK, 0.85), stone); sheet({ o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }, [oblong(-w, w, low, 0)], 0.32, tone(PINK, 0.8), stone); }); }
  }

  campusHall(id, { put, near, low, tone, face, at, sheet, rim, slab, bar, block, turned, wall, eight, gable, gableV, slopes, dormer, chimney, around, lights, flight, arch, shape, disc, oblong, OCT, wide, shrink });
  collegeStreet(id, { put, cut, near, low, tone, face, sheet, slab, bar, block, turned, wall, around, oblong, flight });
  medicalSchool(id, { put, cut, near, low, tone, face, at, sheet, slab, bar, block, turned, wall, eight, around, flight, shape, disc, oblong, OCT, wide });
  medicalFour(id, { put, cut, near, low, tone, face, at, sheet, slab, bar, block, turned, wall, eight, around, flight, shape, disc, oblong, OCT, wide });
  yorkFour(id, { put, cut, near, low, tone, face, at, sheet, slab, bar, block, turned, shrink, wall, shape, disc, oblong });

  // ---- City Hall. HABS CT-281: sheets 3 to 11 for the plans and tower, the photographs for the front
  if (id === 'city-hall') {
    const LIGHT = [0xc6, 0xb3, 0x98], BROWN = [0xa8, 0x8c, 0x76], bands = []; // the record says dark and light sandstone in bands. How they alternate is ours
    for (let h = low; h < 27; h += 1.02) bands.push([h, h + 0.68, LIGHT], [h + 0.68, h + 1.02, BROWN]);
    const stone = { made: 'stone', bands }, frame = tone(WOOD, 1.05), g = (w) => ({ trim: frame, sillColour: LIGHT, hood: 0.22, hoodColour: tone(BROWN, 1.12), deep: 0.35, panes: [2, 3], ...w });
    const post = (F, s, h0, h1, d = -0.33) => { if (near) bar(F, s - 0.09, s + 0.09, h0, h1, d, d + 0.14, LIGHT); };
    const course = (F, w, h0, h1, out = 0.14) => bar(F, -w, w, h0, h1, -0.02, out, tone(LIGHT, 0.95));
    // The clock tower
    const TA = 297.35, TV = -175.9, X = 4.75, Y = 4.35;
    for (const [F, w, full] of [[face(-1, 0, TA - X, TV), Y, true], [face(0, -1, TA, TV - Y), X, true], [face(1, 0, TA + X, TV), Y, false], [face(0, 1, TA, TV + Y), X, false]]) {
      const small = [-2.5, -1.1, 1.1, 2.5].map((s) => ({ s, half: 0.3, sill: 24.5, spring: 25.15, panes: [2, 1], trim: frame, plain: true, deep: 0.2 }));
      wall(F, oblong(-w, w, low, 25.7), [...(full ? [...[-1.8, 1.8].map((s) => g({ s, half: 0.85, sill: 1.5, spring: 3.1, rise: 0.45, panes: [2, 2] })), ...[-1.8, 0, 1.8].map((s) => g({ s, half: 0.55, sill: 5.6, spring: 7.9, rise: 1.1, pointed: true })), ...[-1.95, 1.95].map((s) => g({ s, half: 1.15, sill: 11.6, spring: 20.2, rise: 2.6, pointed: true, hood: 0.42, deep: 0.5, panes: [4, 10] }))] : []), ...small], LIGHT, stone);
      if (full) { course(F, w, 0.3, 1.0, 0.18); course(F, w, 10.7, 11.0); for (const s of [-1.95, 1.95]) { post(F, s, 11.6, 21.6, -0.48); if (near) bar(F, s - 1.15, s + 1.15, 15.6, 17.7, -0.48, -0.36, tone(WOOD, 1.25)); } }
    }
    cornice(TA - X, TA + X, TV - Y, TV + Y, [[25.7, 26.0, 0.12], [26.25, 26.55, 0.42], [26.55, 26.8, 0.55]], LIGHT, [25.95, 26.25, 0.34, 0.62, 0.34]); block(TA - X, TA + X, TV - Y, TV + Y, 26, 26.3, BROWN);
    shrink(TA, TV, [[26.8, 5.1, 4.7], [27.2, 4.72, 4.4], [28.3, 4.15, 4.05], [31.8, 3.24, 3.24], [35.8, 2.24, 2.24]], SLATE);
    for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      // A dormer with a pair of open pointed arches, and over it the clock
      const F = face(p, q, TA + p * 4.3, TV + q * 4.3), body = [[-1.45, 28.25], [1.45, 28.25], [1.45, 31.9], [0, 34], [-1.45, 31.9]];
      wall(F, body, [{ kind: 'slats', s: 0, half: 0.98, sill: 28.5, spring: 31.2, rise: 1.35, pointed: true, panes: [1, 12], trim: tone(WOOD, 0.9), deep: 0.3, plain: true }], LIGHT); rim(F, body, -2.6, 0, tone(LIGHT, 0.9)); post(F, 0, 28.5, 32.2, -0.28);
      slab(F, [[[-1.95, 31.35], [-1.6, 31.35], [0, 34], [1.6, 31.35], [1.95, 31.35], [0, 34.75]]], -3, 0.3, SLATE);
      const C = face(p, q, TA + p * 2.3, TV + q * 2.3); bar(C, -2.24, 2.24, 35.7, 37.3, -0.5, 0.03, LIGHT); bar(C, -2.5, 2.5, 37.2, 37.4, -0.5, 0.22, LIGHT);
      const plate = shape({ s: 0, half: 1.58, sill: 35.2, spring: 36.6, rise: 2.2, pointed: true }, seg), dial = disc(0, 36.55, 1.26, near ? 24 : 10);
      sheet(C, [plate, [...dial].reverse()], 0.32, LIGHT); rim(C, plate, -1.2, 0.32, tone(LIGHT, 0.9)); sheet(C, [dial], near ? 0.24 : 0.32, [0xf2, 0xef, 0xe4]); if (near) { rim(C, dial, 0.24, 0.32, DARK, true); clock(C, 36.55, 1.26, 0.24); arch(C, shape({ s: 0, half: 1.6, sill: 36.6, spring: 36.6, rise: 2.23, pointed: true }, 10), shape({ s: 0, half: 1.85, sill: 36.6, spring: 36.6, rise: 2.55, pointed: true }, 10), 0, 0.45, tone(BROWN, 1.1)); }
    }
    shrink(TA, TV, [[37.4, 2.5, 2.5], [38.8, 1.55, 1.55], [38.85, 1.65, 1.65], [39.1, 1.65, 1.65], [39.4, 1.32, 1.32], [39.9, 1.32, 1.32]], SLATE);
    for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) wall(face(p, q, TA + p * 1.25, TV + q * 1.25), oblong(-1.25, 1.25, 39.9, 41.6), [-0.76, 0, 0.76].map((s) => ({ s, half: s ? 0.26 : 0.32, sill: 39.95, spring: 40.6, rise: s ? 0.45 : 0.6, pointed: true, panes: [1, 1], trim: frame, plain: true, deep: 0.1 })), LIGHT);
    shrink(TA, TV, [[41.55, 1.4, 1.4], [41.8, 1.62, 1.62], [41.9, 1.6, 1.6], [42.5, 1.14, 1.14], [45.85, 0.46, 0.46], [45.95, 0.52, 0.52], [46.05, 0.41, 0.41], [46.8, 0.41, 0.41]], SLATE);

    // The middle, with three doors, an arcade and three tall windows, and the south end with its two turrets
    const roofed = (a, v0, v1, back = 303) => { // a steep slate roof behind the cornice
      for (const [p, c] of [[[[a, 19.3, v1], [a, 19.3, v0], [a + 2.7, 24.1, v0], [a + 2.7, 24.1, v1]], SLATE], [[[a + 2.7, 24.1, v1], [a + 2.7, 24.1, v0], [back, 24.1, v0], [back, 24.1, v1]], tone(SLATE, 0.9)], [[[back, low, v0], [back, low, v1], [back, 24.1, v1], [back, 24.1, v0]], RED]]) put([...p].reverse(), c, null);
      for (const [v, e] of [[v0, -1], [v1, 1]]) { const p = [[a, 19.3, v], [back, 19.3, v], [back, 24.1, v], [a + 2.7, 24.1, v]]; put(e > 0 ? p : p.reverse(), SLATE, null); }
    };
    const dormer = (a, v, half, eave, peak) => {
      const F = face(-1, 0, a + 0.2, v), body = [[-half, 19.2], [half, 19.2], [half, eave], [0, peak], [-half, eave]];
      wall(F, body, [g({ s: 0, half: half * 0.45, sill: 19.75, spring: 21, rise: 0.9, pointed: true, hood: 0.16, deep: 0.25 })], LIGHT); rim(F, body, -3, 0, SLATE);
      slab(F, [[[-half - 0.3, eave - 0.35], [-half, eave - 0.35], [0, peak], [half, eave - 0.35], [half + 0.3, eave - 0.35], [0, peak + 0.5]]], -0.35, 0.16, BROWN);
    };
    const crown = (F, w) => { course(F, w, 18.2, 18.45, 0.16); if (near) for (let i = 0; i < Math.floor((2 * w) / 0.6); i++) { const s = (i + 0.5 - Math.floor((2 * w) / 0.6) / 2) * 0.6; bar(F, s - 0.15, s + 0.15, 18.45, 18.8, 0, 0.32, LIGHT); } bar(F, -w, w, 18.8, 19.3, -0.3, 0.45, tone(LIGHT, 0.97)); };
    const MV = -165.98, M = face(-1, 0, 293.9, MV), mw = 5.58, eight8 = Array.from({ length: 8 }, (_, i) => (i - 3.5) * 1.36);
    wall(M, oblong(-mw, mw, low, 19.0), [...[-3.6, 0, 3.6].map((s) => g({ kind: 'door', s, half: s ? 1.1 : 1.35, sill: 1.0, spring: 3.3, rise: s ? 1.95 : 2.5, pointed: true, hood: 0.34, deep: 0.7, panes: [4, 4] })), ...eight8.map((s) => g({ s, half: 0.42, sill: 5.95, spring: 7.55, rise: 0.75, pointed: true, hood: 0.14, deep: 0.4, panes: [1, 2] })), ...[-3.57, 0, 3.57].map((s) => g({ s, half: 1.0, sill: 12.0, spring: 15.1, rise: 1.75, pointed: true, hood: 0.3, panes: [4, 4] }))], LIGHT, stone);
    course(M, mw, 10.55, 11.05, 0.3); crown(M, mw); for (const s of [-3.57, 0, 3.57]) post(M, s, 12, 16.2);
    if (near) for (const s of eight8) slab(M, [disc(s, 9.65, 0.55, 14), disc(s, 9.65, 0.34, 14).reverse()], 0, 0.12, LIGHT);
    if (near) for (let i = 0; i <= 8; i++) turned(293.86, MV + (i - 4) * 1.36, [[5.95, 0.13], [7.35, 0.11], [7.45, 0.19], [7.6, 0.19]], 6, LIGHT);
    roofed(293.9, MV - mw, MV + mw); dormer(293.9, MV, 1.5, 21.3, 23.5);
    const SV = -156.35, sw = 4.05, SA = 293.0, two = [-1.85, 1.85], S = face(-1, 0, SA, SV), side = face(0, 1, (SA + 303) / 2, SV + sw), long = (303 - SA) / 2;
    const rows = [...two.map((s) => g({ s, half: 0.88, sill: 1.5, spring: 3.1, rise: 0.45, panes: [2, 2] })), ...two.map((s) => g({ s, half: 0.88, sill: 5.9, spring: 8.4, rise: 0.6, panes: [2, 3] })), ...[-1.45, 0, 1.45].map((s) => g({ s, half: 0.5, sill: 12.2, spring: 15.0, rise: 1.1, pointed: true, hood: 0.18 }))];
    for (const [F, w] of [[S, sw], [side, long]]) { wall(F, oblong(-w, w, low, 19.0), rows, LIGHT, stone); course(F, w, 0.3, 1.0, 0.18); course(F, w, 10.7, 11.0); crown(F, w); }
    wall(face(0, -1, SA + 0.45, SV - sw), oblong(-0.45, 0.45, low, 19.0), [], LIGHT, stone); roofed(SA, SV - sw, SV + sw); dormer(SA, SV, 1.2, 21.1, 23.0);
    for (const v of [SV - sw + 0.15, SV + sw - 0.3]) {
      const a = SA + 0.2; turned(a, v, [[10.1, 0.15], [10.6, 0.42, BROWN], [10.6, 0.5, BROWN], [11.05, 0.62], [11.05, 0.74, BROWN], [11.35, 0.78, BROWN], [11.35, 0.66], [14.6, 0.66], [14.6, 0.74, BROWN], [14.9, 0.74, BROWN], [14.9, 0.66], [18.3, 0.66], [18.4, 0.85], [18.8, 0.85], [18.9, 0.66], [22.0, 0.66], [22.6, 0.68, BROWN], [22.9, 0.95], [23.5, 0.95], [23.5, 0.2]], near ? 8 : 6, LIGHT, OCT);
      if (near) for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4; block(a + 0.76 * Math.cos(t) - 0.14, a + 0.76 * Math.cos(t) + 0.14, v + 0.76 * Math.sin(t) - 0.14, v + 0.76 * Math.sin(t) + 0.14, 23.5, 24.1, LIGHT); }
    }
    block(302.5, 311.4, -171.5, -158.9, low, 21.4, RED, { made: 'brick', top: tone(SLATE, 1.1) }); // what stands behind, as the state's outline has it
  }
}
