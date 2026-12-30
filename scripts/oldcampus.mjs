// The halls round Old Campus, west of the College Street row. Called from landmarks.mjs, which lends its tools.
// Connecticut Hall comes from measured drawings; the other sizes from photographs and the state's 2023 heights and outlines.
// Carving, shields, name plates and lettering are left out. data/overrides/landmarks.json says what is guessed.

const SASH = [0x3c, 0x3a, 0x3c], SHUT = [0x2b, 0x35, 0x31], COPPER = [0x7f, 0xb3, 0x9d], LEAD = [0x86, 0x88, 0x86], DARK2 = [0x2c, 0x2e, 0x30], WHITE = [0xee, 0xea, 0xe0], SLATE = [0x6a, 0x6c, 0x74];

export function campusHall(id, t) {
  const { put, near, low, tone, face, at, sheet, rim, slab, bar, block, turned, wall, eight, gable, gableV, slopes, dormer, chimney, around, lights, flight, arch, shape, disc, oblong, OCT, wide, shrink } = t;
  const stone = { made: 'stone' }, brick = { made: 'brick' }, flip = (F) => ({ o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) });
  /** A window of n lights, each `one` wide. */
  const win = (s, n, sill, spring, c, o = {}) => ({ s, half: (n * (o.one ?? 0.72)) / 2, sill, spring, panes: [n * 2, 4], lights: n > 1 ? n : 0, trim: SASH, sillColour: c, deep: 0.26, ...o });
  /** The small stone roof over a window. */
  const label = (F, w, c, d = 0) => { if (near) { const h = w.spring + (w.rise ?? 0); bar(F, w.s - w.half - 0.2, w.s + w.half + 0.2, h + 0.1, h + 0.24, d, d + 0.13, c); for (const e of [-1, 1]) bar(F, w.s + e * (w.half + 0.13) - 0.07, w.s + e * (w.half + 0.13) + 0.07, w.spring - 0.25, h + 0.1, d, d + 0.13, c); } };
  /** A wall top with gaps: n raised parts. */
  function battle(F, w, h0, h1, h2, d0, d1, c, n, o = stone) {
    if (!near) { bar(F, -w, w, h0, (h1 + h2) / 2, d0, d1, c, o); return; }
    const m = 2 * n - 1, up = []; for (let i = m - 1; i >= 0; i--) { const h = i % 2 ? h1 : h2; up.push([-w + (2 * w * (i + 1)) / m, h], [-w + (2 * w * i) / m, h]); }
    slab(F, [[[-w, h0], [w, h0], ...up]], d0, d1, c, o); sheet(flip(F), [oblong(-w, w, h0, h1)], -d0, tone(c, 0.85));
  }
  /** One long stone or brick wall: groups [s, lights] on every floor [sill, top, rise], with a foot and bands. */
  function range(F, s0, s1, groups, floors, top, c, trim, { made = stone, foot = 1.9, bands = [], extra = [], from = low, hood = true, one = 0.72 } = {}) {
    const open = [...extra]; for (const [s, n, skip = []] of groups) floors.forEach(([h0, h1, rise = 0], i) => { if (!skip.includes(i)) open.push(win(s, n, h0, h1, trim, { one, ...(rise ? { rise } : {}) })); });
    wall(F, oblong(s0, s1, from, top), open, c, made); lights(F, open, trim); if (hood) for (const w of open) if (w.lights || w.hooded) label(F, w, trim);
    if (foot > from) bar(F, s0, s1, from, foot, 0, 0.16, tone(c, 0.93), made); for (const h of bands) bar(F, s0, s1, h, h + 0.22, 0, 0.13, trim);
  }
  /** An eight-sided stair turret with a battlemented or domed top. */
  function turret(a, v, R, h0, h1, c, trim, { rings = [], slits = [], dome = 0, seen = () => true } = {}) {
    eight8(a, v, h0, h1, R, (i) => (near && seen(i) ? slits.map((h) => ({ s: 0, half: 0.17, sill: h, spring: h + 1.2, panes: [1, 3], trim: SASH, plain: true, deep: 0.2 })) : []), c);
    for (const h of [...rings, h1 - 0.25]) turned(a, v, [[h, R * wide], [h + 0.05, (R + 0.16) * wide], [h + 0.22, (R + 0.16) * wide], [h + 0.3, R * wide]], 8, trim, OCT);
    if (dome) { turned(a, v, [[h1, (R + 0.3) * wide], [h1 + 0.35, (R + 0.32) * wide], [h1 + 0.45, (R + 0.02) * wide], [h1 + dome * 0.45, (R - 0.05) * wide], [h1 + dome * 0.68, R * 0.72], [h1 + dome * 0.78, 0.22], [h1 + dome * 0.88, 0.42], [h1 + dome, 0]], 8, COPPER, OCT); return; }
    put(Array.from({ length: 8 }, (_, i) => [a + (R - 0.05) * wide * Math.cos(OCT - (i * Math.PI) / 4), h1 + 0.05, v + (R - 0.05) * wide * Math.sin(OCT - (i * Math.PI) / 4)]), LEAD, null);
    for (let i = 0; i < 8; i++) { const q = (R - 0.08) * wide, k = OCT + (i * Math.PI) / 4; turned(a + q * Math.cos(k), v + q * Math.sin(k), [[h1, 0.3], [h1 + 0.75, 0.28], [h1 + 0.9, 0]], 4, c, k); }
  }
  function eight8(a, v, h0, h1, flat, open, c) { const w = flat * Math.tan(OCT); for (let i = 0; i < 8; i++) { const k = (Math.PI / 4) * i, n = [Math.round(Math.cos(k) * 1e6) / 1e6, Math.round(Math.sin(k) * 1e6) / 1e6]; wall(face(n[0], n[1], a + n[0] * flat, v + n[1] * flat), oblong(-w, w, h0, h1), open(i), c, stone); } }
  /** A bay window hung on a wall at s: two floors or more, rounded underneath. */
  function oriel(F, s, half, out, h0, h1, floors, c, trim, n = 3) {
    const p = (x, d) => { const q = at(F, s + x, 0, d); return [q[0], q[2]]; }, plan = [p(-half - out * 0.75, 0), p(-half, out), p(half, out), p(half + out * 0.75, 0)];
    around([...plan].reverse(), (B, w, i) => { const g = floors.map(([a, b]) => (i === 1 ? win(0, n, a, b, trim, { one: Math.min(0.66, (2 * w - 0.4) / n), plain: true }) : win(0, 1, a, b, trim, { one: Math.min(0.5, 2 * w - 0.3), plain: true }))); wall(B, oblong(-w, w, h0, h1), g, c); lights(B, g, trim); if (near) for (const [, b] of floors) bar(B, -w, w, b + 0.3, b + 0.45, 0, 0.1, trim); bar(B, -w, w, h1 - 0.2, h1, 0, 0.12, trim); });
    const down = [...plan].reverse(); put(down.map(([a, v]) => [a, h1, v]).reverse(), tone(trim, 0.85), null);
    if (h0 > 2.5) { const q = at(F, s, h0 - 0.9, 0); for (let i = 0; i < 3; i++) put([q, ...[down[i], down[i + 1]].map(([a, v]) => [a, h0, v])].reverse(), tone(trim, 0.7), null); }
  }
  /** A plain panelled door in a frame, level with the ground outside. */
  const door = (s, half, sill, spring, o = {}) => ({ kind: 'door', s, half, sill, spring, panes: [2, 4], c: [0x4a, 0x3a, 0x30], deep: 0.3, ...o });

  // ---- Connecticut Hall. HABS CONN-5-NEWHA-6A, sheets 1 to 11: every size below is in feet, as written there
  if (id === 'connecticut-hall') {
    const RED = [0xb4, 0x85, 0x74], ARCH = tone(RED, 0.84), BROWN = [0x9c, 0x7e, 0x70], ROOF = [0xa3, 0xa5, 0xa0], DOOR = [0x2c, 0x3a, 0x38];
    const ft = 0.3048, y = (h) => 0.1 + h * ft, A = -61.12, C = -78.46, W = 20 * ft, L = 50 * ft; // y: feet above the first floor, which is 4 inches above the ground
    const floors = [[2.42, 8.42], [11.25, 17.5], [20.17, 26.17]], spots = [-40.73, -33.29, -24.85, -16.42, -8.98, -2.33, 2.33, 8.98, 16.42, 24.85, 33.29, 40.73], doors = [-24.85, 24.85];
    const pane = (s, h0, h1, wide, panes) => ({ s: s * ft, half: (wide * ft) / 2, sill: y(h0), spring: y(h1), panes, trim: WHITE, sillColour: WHITE, deep: 0.1 });
    const shutter = (F, w, e) => { const s = w.s + e * (w.half + 0.24); if (near) bar(F, s - 0.235, s + 0.235, w.sill, w.spring, 0, 0.06, SHUT); else sheet(F, [oblong(s - 0.235, s + 0.235, w.sill, w.spring)], 0.02, SHUT); };
    /** The front has flat stones over its openings, each with a keystone; the back and the north end have low brick arches, the south end flat ones. */
    const lintel = (F, w, h = 0.3) => { slab(F, [[[w.s - w.half, w.spring], [w.s + w.half, w.spring], [w.s + w.half + 0.14, w.spring + h], [w.s - w.half - 0.14, w.spring + h]]], 0, 0.02, BROWN); slab(F, [[[w.s - 0.1, w.spring - 0.02], [w.s + 0.1, w.spring - 0.02], [w.s + 0.15, w.spring + h + 0.06], [w.s - 0.15, w.spring + h + 0.06]]], 0, 0.05, tone(BROWN, 1.08)); };
    const flat = (F, w) => slab(F, [[[w.s - w.half, w.spring], [w.s + w.half, w.spring], [w.s + w.half + 0.1, w.spring + 0.3], [w.s - w.half - 0.1, w.spring + 0.3]]], 0, 0.02, ARCH);
    const brow = (F, w) => { arch(F, shape({ s: w.s, half: w.half, sill: 0, spring: w.spring + 0.02, rise: 0.09 }, 8), shape({ s: w.s, half: w.half + 0.09, sill: 0, spring: w.spring + 0.24, rise: 0.12 }, 8), 0, 0.02, ARCH); };
    for (const [F, front] of [[face(1, 0, A + W, C), true], [face(-1, 0, A - W, C), false]]) {
      const open = spots.flatMap((s) => floors.flatMap(([a, b], i) => (!i && doors.includes(s) ? [] : [pane(s, a, b, Math.abs(s) < 3 ? 2.25 : 3.71, Math.abs(s) < 3 ? [2, 4] : [3, 4])])));
      const ways = doors.map((s) => door(s * ft, 2 * ft, y(0), y(7.63), { c: DOOR, trim: WHITE, deep: 0.16 }));
      wall(F, oblong(-L, L, low, y(28.3)), [...open, ...ways], RED, brick);
      for (const w of open) { for (const e of Math.abs(w.s) < 1 ? [Math.sign(w.s)] : [-1, 1]) shutter(F, w, e); if (near && w.sill < y(20)) (front ? lintel : brow)(F, w); }
      for (const w of ways) {
        for (const e of [-1, 1]) bar(F, w.s + e * (w.half + 0.114) - 0.114, w.s + e * (w.half + 0.114) + 0.114, y(0), y(8.42), 0, 0.07, WHITE); bar(F, w.s - w.half, w.s + w.half, w.spring, y(8.42), 0, 0.07, WHITE);
        bar(F, w.s - 0.88, w.s + 0.88, low, y(0), 0, 0.13, [0xb8, 0xb4, 0xae]); if (near) (front ? lintel : brow)(F, { s: w.s, half: 0.84, spring: y(8.42) }, 0.36);
      }
      bar(F, -L - 0.1, L + 0.1, low, y(0.9), 0, 0.1, BROWN, stone); for (const h of [9.83, 18.75]) bar(F, -L - 0.05, L + 0.05, y(h), y(h + 0.67), 0, 0.05, tone(RED, 0.88), brick);
      // The wooden cornice: a plain board, small blocks, then mouldings that reach 1 foot 10 inches out
      bar(F, -L, L, y(26.17), y(27), 0, 0.06, WHITE); if (near) for (let i = 0; i < 100; i++) bar(F, -L + 0.08 + i * 0.3048, -L + 0.23 + i * 0.3048, y(26.75), y(27.05), 0.06, 0.16, WHITE);
      bar(F, -L - 0.2, L + 0.2, y(27.05), y(27.6), 0, 0.24, WHITE); bar(F, -L - 0.457, L + 0.457, y(27.6), y(28.45), 0, 0.56, WHITE);
      if (near) for (const e of [-1, 1]) { const s = e * 20.5 * ft; bar(F, s - 0.05, s + 0.05, low, y(27), 0.03, 0.13, SHUT); bar(F, s - 0.15, s + 0.15, y(24.6), y(25.7), 0.02, 0.24, SHUT); }
      for (const s of [-40.73, -33.29, -24.85, -16.42, -8.98, 0, 8.98, 16.42, 24.85, 33.29, 40.73]) {
        const mid = !s, half = (mid ? 2.92 : 2.21) * ft, peak = y(mid ? 37.3 : 36.95), x = s * ft, eave = y(35.6);
        dormer(F, x, half, y(30.2), eave, peak, 1.95, near ? WHITE : tone(WHITE, 0.94), ROOF, mid ? [-1.28, 1.28].map((k) => ({ ...pane(k, 30.54, 34.75, 1.7, [2, 4]), plain: true })) : [{ ...pane(s, 30.54, 34.75, 3.2, [3, 4]), plain: true }], {}, 0.05, tone(ROOF, 0.9));
        if (near) { bar(F, x - half - 0.12, x + half + 0.12, eave - 0.12, eave, 0.05, 0.19, WHITE); for (const e of [1, -1]) { const r = [[x, peak - 0.02], [x + e * (half + 0.14), eave - 0.02], [x + e * (half + 0.14), eave + 0.1], [x, peak + 0.12]]; slab(F, [e > 0 ? r : r.reverse()], 0.05, 0.19, WHITE); } bar(F, x - half - 0.05, x + half + 0.05, y(30.2), y(30.5), 0.05, 0.14, WHITE); }
      }
    }
    // The roof: steep to half way up, then low, and 18 inches past the end walls
    const roof = [[21.6, 28.6], [11.75, 40.75], [0, 46.58]].map(([a, h]) => [a * ft, y(h)]), O = L + 0.457;
    for (const e of [1, -1]) for (let k = 0; k < 2; k++) { const [[x0, h0], [x1, h1]] = [roof[k], roof[k + 1]], q = [[A + e * x0, h0, C + O], [A + e * x0, h0, C - O], [A + e * x1, h1, C - O], [A + e * x1, h1, C + O]]; put(e > 0 ? q : q.reverse(), k ? tone(ROOF, 1.06) : ROOF, null); }
    for (const e of [1, -1]) {
      const F = face(0, e, A, C + e * L), attic = [[28.6, 32.85]], cols = [[-14.06, 13.75], [-4.44, 4.44], [4.44, 4.44], [14.06, 13.75]];
      const open = cols.flatMap(([s, top]) => [...[[2.42, 8.42], [11.25, 17.4], [20.1, 25.2]].map(([a, b]) => pane(s, a, b, 3.71, [4, 6])), ...attic.map(([a, b]) => pane(Math.sign(s) * top, a, b, top > 5 ? 3.08 : 3.71, top > 5 && e < 0 ? [3, 4] : [4, 4]))]);
      const eye = { round: true, s: 0, half: 1.5 * ft, sill: y(39.1), panes: [4, 4], trim: WHITE, plain: true, deep: 0.1 };
      wall(F, [[-W, low], [W, low], [W, y(30.3)], [11.6 * ft, y(40.4)], [0, y(46.2)], [-11.6 * ft, y(40.4)], [-W, y(30.3)]], [...open, eye], RED, brick);
      for (const w of open) { for (const k of [-1, 1]) shutter(F, w, k); if (near) (e > 0 ? flat : brow)(F, w); }
      if (near) { slab(F, [disc(0, y(39.1), 2.1 * ft, 16), disc(0, y(39.1), 1.8 * ft, 16).reverse()], 0, 0.02, ARCH); slab(F, [disc(0, y(39.1), 1.8 * ft, 16), disc(0, y(39.1), 1.5 * ft, 16).reverse()], 0, 0.05, WHITE); }
      bar(F, -W - 0.1, W + 0.1, low, y(0.9), 0, 0.1, BROWN, stone); for (const [h, t, w] of [[9.83, 0.67, 20], [18.75, 0.67, 20], [26.4, 0.4, 17], [35.4, 0.4, 15]]) bar(F, -w * ft - (w > 19 ? 0.05 : 0), w * ft + (w > 19 ? 0.05 : 0), y(h), y(h + t), 0, 0.05, tone(RED, 0.88), brick);
      // Sloping white boards along the roof edge, and the ends of the cornice turned round the corner
      for (const k of [1, -1]) {
        for (const [p, q] of [[roof[0], roof[1]], [roof[1], roof[2]]]) { const r = [[k * p[0], p[1] - 0.36], [k * p[0], p[1] - 0.02], [k * q[0], q[1] - 0.02], [k * q[0], q[1] - 0.34]]; slab(F, [k > 0 ? r : [...r].reverse()], 0, 0.45, WHITE); }
        const [s0, s1] = k > 0 ? [17.4 * ft, 21.6 * ft] : [-21.6 * ft, -17.4 * ft]; bar(F, s0, s1, y(27.6), y(28.45), 0, 0.457, WHITE); if (near) bar(F, k > 0 ? s0 + 0.2 : -W - 0.2, k > 0 ? W + 0.2 : s1 - 0.2, y(26.17), y(27.6), 0, 0.2, WHITE);
      }
    }
    // Six chimneys, 6 feet 1 inch across: a pair at each end and a thicker pair in the middle
    for (const s of [-2.673, 2.673]) for (const [v, half] of [[-48.65 * ft, 0.305], [0, 0.5], [48.65 * ft, 0.305]]) {
      const a = A + s, x = 0.927, m = C + v; block(a - x, a + x, m - half, m + half, y(38), y(50.33), RED, { ...brick, top: tone(RED, 0.5) });
      for (const [h0, h1, d] of near ? [[48.35, 48.65, 0.06], [49.15, 49.75, 0.12]] : [[49.1, 49.8, 0.12]]) block(a - x - d, a + x + d, m - half - d, m + half + d, y(h0), y(h1), tone(RED, 0.88), { under: true });
    }
  }

  // ---- McClellan Hall, built in the 1920s to match Connecticut Hall. From a photograph
  if (id === 'mcclellan-hall') {
    const RED = [0xae, 0x78, 0x68], SILL = [0xa8, 0x8c, 0x7c], ROOF = [0xa3, 0xa5, 0xa0];
    const [A0, A1, V0, V1] = [-110.1, -97.5, -93.35, -63.0], A = (A0 + A1) / 2, C = (V0 + V1) / 2, L = (V1 - V0) / 2, W = (A1 - A0) / 2;
    const floors = [[1.25, 3.0], [4.25, 6.0], [7.2, 8.75]], spots = [-13.75, -11.3, -8.75, -6.15, -3.75, -1.35, 1.35, 3.75, 6.15, 8.75, 11.3, 13.75], doors = [-8.75, 8.75], cap = 0.12;
    const pane = (s, h0, h1, half = 0.52) => ({ s, half, sill: h0, spring: h1 - cap, rise: cap, panes: [3, 4], trim: WHITE, sillColour: WHITE, deep: 0.1 });
    const shutters = (F, w, d = 0) => { for (const e of [-1, 1]) { const s = w.s + e * (w.half + 0.3); if (near) bar(F, s - 0.25, s + 0.25, w.sill, w.spring + cap, d, d + 0.06, SHUT); else sheet(F, [oblong(s - 0.25, s + 0.25, w.sill, w.spring)], d + 0.02, SHUT); } };
    for (const F of [face(1, 0, A1, C), face(-1, 0, A0, C)]) {
      const has = F.n[0] > 0, open = []; for (const s of spots) floors.forEach(([h0, h1], i) => { if (i || !has || !doors.some((x) => Math.abs(x - s) < 0.1)) open.push(pane(s, h0, h1, Math.abs(s) < 2 ? 0.4 : 0.52)); });
      const d = has ? doors.map((s) => door(s, 0.55, 0.35, 2.9, { c: [0x5a, 0x40, 0x32], trim: WHITE, deep: 0.16 })) : [];
      wall(F, oblong(-L, L, low, 9.35), [...open, ...d], RED, brick); for (const w of open) shutters(F, w);
      for (const w of d) { if (near) for (const e of [-1, 1]) bar(F, w.s + e * 0.66 - 0.11, w.s + e * 0.66 + 0.11, 0.3, 2.95, 0, 0.07, WHITE); bar(F, w.s - 0.78, w.s + 0.78, 2.92, 3.14, 0, 0.1, WHITE); bar(F, w.s - 0.75, w.s + 0.75, low, 0.3, 0, 0.42, SILL); }
      if (near) for (const w of open) if (w.sill < 7) bar(F, w.s - 0.62, w.s + 0.62, w.spring + cap + 0.02, w.spring + cap + 0.28, 0, 0.03, tone(RED, 0.9));
      bar(F, -L, L, low, 0.62, 0, 0.1, tone(SILL, 0.9), stone); for (const h of [3.62, 6.62]) bar(F, -L, L, h, h + 0.16, 0, 0.05, tone(RED, 0.88), brick);
      bar(F, -L, L, 9.0, 9.35, 0, 0.12, WHITE); bar(F, -L - 0.1, L + 0.1, 9.35, 9.8, -0.4, 0.48, WHITE); if (near) for (let i = 0; i < 88; i++) bar(F, -L + 0.17 + i * 0.35, -L + 0.33 + i * 0.35, 9.2, 9.35, 0.12, 0.24, WHITE);
      for (const s of [...spots.filter((x) => Math.abs(x) > 2), 0]) dormer(F, s, s ? 0.55 : 0.95, 10.0, 11.85, 12.35, 2.4, near ? WHITE : tone(WHITE, 0.94), ROOF, [{ ...pane(s, 10.35, 11.7, s ? 0.36 : 0.7), plain: true }], {}, -0.45);
    }
    const rows = [[9.8, -0.35], [12.95, 1.75], [14.35, W - 0.05]]; slopes(V0 + 0.2, V1 - 0.2, A1, A0, rows, [ROOF, tone(ROOF, 1.06)], RED, brick); // its closed ends stay behind the attic windows
    for (const e of [1, -1]) {
      const F = face(0, e, A, e > 0 ? V1 : V0), ss = [-4.45, -0.95, 0.95, 4.45], open = ss.flatMap((s) => [...floors, [10.25, 11.7]].map(([h0, h1], i) => pane(i === 3 && Math.abs(s) > 4 ? s * 0.92 : s, h0, h1, Math.abs(s) > 2 ? 0.5 : 0.45)));
      const x = W, eye = { round: true, s: 0, half: 0.52, sill: 13.0, panes: [4, 4], trim: WHITE, plain: true, deep: 0.1 };
      wall(F, [[-x, low], [x, low], [x, 9.8], [x - 1.7, 12.95], [0.05, 14.3], [-0.05, 14.3], [-x + 1.7, 12.95], [-x, 9.8]], [...open, eye], RED, brick, 0.03);
      for (const w of open) if (Math.abs(w.s) > 2) shutters(F, w, 0.03); else { const k = w.s + Math.sign(w.s) * (w.half + 0.24); if (near) bar(F, k - 0.2, k + 0.2, w.sill, w.spring + cap, 0.03, 0.09, SHUT); }
      if (near) { slab(F, [disc(0, 13.0, 0.66, 16), disc(0, 13.0, 0.52, 16).reverse()], 0.03, 0.1, WHITE); }
      bar(F, -x, x, low, 0.62, 0, 0.13, tone(SILL, 0.9), stone); for (const h of [3.62, 6.62, 9.6]) bar(F, -x, x, h, h + 0.16, 0, 0.08, tone(RED, 0.88), brick);
      // A brick wall stands above the ends of the roof
      for (const k of [1, -1]) for (const [p, q] of [[[x + 0.3, 9.7], [x - 1.65, 13.0]], [[x - 1.65, 13.0], [0, 14.4]]]) { const r = [[k * p[0], p[1] - 0.3], [k * p[0], p[1] + 0.08], [k * q[0], q[1] + 0.08], [k * q[0], q[1] - 0.34]]; slab(F, [k > 0 ? r : r.reverse()], -0.35, 0.08, tone(RED, 0.92), brick); }
      for (const s of [-2.6, 2.6]) { const v = e > 0 ? V1 - 0.62 : V0 + 0.62; chimney(A + s, v, 0.95, 0.5, 11.5, 16.2, RED); bar(F, s - 0.95, s + 0.95, 12.2, 15.7, -0.1, 0.06, RED, brick); }
      bar(F, -1.7, 1.7, 13.6, 14.75, -0.35, 0.06, RED, brick);
    }
    for (const v of [-82, -74.2]) for (const s of [-2.6, 2.6]) chimney(A + s, v, 0.9, 0.55, 12, 15.8, RED);
  }

  // ---- Vanderbilt Hall: a gate tower and two long wings round a court that opens to Chapel Street
  if (id === 'vanderbilt-hall') {
    const PINK = [0xb8, 0x90, 0x80], TRIM = tone(PINK, 0.9), TILE = [0x7e, 0x72, 0x70], FL = [[2.9, 4.5, 0.15], [6.45, 7.8, 0.2], [9.55, 10.85, 0.2], [12.6, 13.7, 0.15]], bands = [4.95, 9.25, 12.15], o = { bands, foot: 2.2 }, TOP = 14.1, C = -83;
    const N = -52.25, S = -39.6, WA = -110.5, WB = -98.3, EA = -67.4, EB = -54.6;
    const eave = (F, s0, s1) => bar(F, s0, s1, TOP - 0.25, TOP, 0, 0.3, LEAD), peak = (F, s, half = 1.35, h = 16.0) => { dormer(F, s, half, TOP, TOP + 0.1, h, 3.2, PINK, TILE, [], stone, 0.03); if (near) { const q = at(F, s, 0, -0.1); turned(q[0], q[2], [[h + 0.1, 0.1], [h + 0.5, 0.18], [h + 0.8, 0]], 4, TRIM); } };
    const side = (F, s0, s1, groups, gables) => { range(F, s0, s1, groups, FL, TOP, PINK, TRIM, o); eave(F, s0, s1); for (const s of gables) peak(F, s); };
    // The courtyard side, on either side of the gate tower
    const north = [[7.7, 3], [10.4, 1], [13.1, 2], [15.3, 2], [18.2, 1], [21.2, 3], [25.2, 2]], NF = face(0, -1, C, N);
    side(NF, 5.9, 28.4, north, [7.7, 13.1, 21.2]); side(NF, -28 + 0.45, -5.9, north.map(([s, n]) => [-s, n]), [-7.7, -13.1, -21.2]);
    // The outer sides, the court sides and the short walls beside the tower
    const M = (N - 16) / 2, half = (-16 - N) / 2, out = [[-15.5, 2], [-11.5, 3], [-7.5, 1], [-3.8, 2], [0, 3], [3.8, 2], [7.5, 1], [11.5, 3], [15.5, 2]];
    side(face(1, 0, EB, M), -half, half, out, [-11.5, 0, 11.5]); side(face(-1, 0, WA, M), -half, half, out, [-11.5, 0, 11.5]);
    for (const F of [face(1, 0, WB, (S - 16) / 2 + 0.9), face(-1, 0, EA, (S - 16) / 2 + 0.9)]) { side(F, -10.9, 10.9, [[-8.6, 2], [-0.2, 1], [8.6, 2], [-4.4, 3, [1, 2]], [4.1, 3, [1, 2]]], [-8.6, 8.6, -4.4, 4.1]); for (const s of [-4.4, 4.1]) { oriel(F, s, 1.25, 0.8, 5.7, 11.6, FL.slice(1, 3).map(([a, b]) => [a, b + 0.15]), TRIM, TRIM); } }
    for (const [a, w] of [[-93.6, 4.75], [-72.3, 4.95]]) side(face(0, 1, a, S + 0.3), -w, w, [[-2.6, 1], [0.2, 2], [2.9, 1]], [0.2]);
    // Roofs of brown tile, flat along the top
    const rows = [[TOP, -0.25], [19.3, 4.6]]; slopes(N, -20.5, WB, WA, rows, TILE, PINK, stone); slopes(N, -20.5, EB, EA, rows, TILE, PINK, stone);
    for (const [a0, a1] of [[-104.4, -88.7], [-77.3, -61]]) { put([[a0, TOP, S + 0.55], [a1, TOP, S + 0.55], [a1, 19.0, -44.3], [a0, 19.0, -44.3]], TILE, null); put([[a1, TOP, N - 0.25], [a0, TOP, N - 0.25], [a0, 19.0, -47.6], [a1, 19.0, -47.6]], TILE, null); put([[a0, 19, -44.3], [a1, 19, -44.3], [a1, 19, -47.6], [a0, 19, -47.6]], LEAD, null); }
    // The gabled ends on Chapel Street, each with a lower part on the outer side
    for (const [c, k, from, to] of [[-102.6, -1, WA, WB], [-62.6, 1, EA, EB]]) {
      const F = face(0, 1, c, -16), g = 4.7, x1 = Math.abs((k > 0 ? to : from) - c), pair = FL.slice(0, 3).map(([h0, h1, r]) => win(0.4 * k, 2, h0, h1, TRIM, { rise: r })), up = win(0.4 * k, 2, 13.0, 14.9, TRIM, { rise: 0.35 });
      wall(F, [[-g, low], [g, low], [g, 16.2], [0, 22.0], [-g, 16.2]], [...pair, up], PINK, stone); lights(F, [...pair, up], TRIM); for (const w of [...pair, up]) label(F, w, TRIM);
      for (const e of [1, -1]) { slab(F, [e > 0 ? [[0, 21.9], [g + 0.15, 16.0], [g + 0.15, 16.5], [0, 22.5]] : [[-g - 0.15, 16.0], [0, 21.9], [0, 22.5], [-g - 0.15, 16.5]]], -0.45, 0.14, TRIM); turned(c + e * (g - 0.1), -16.2, [[16.3, 0.3], [17.0, 0.26], [17.1, 0.1], [17.7, 0.2], [18, 0]], near ? 6 : 4, TRIM); }
      turned(c, -16.2, [[22.3, 0.18], [22.8, 0.12], [23, 0.3], [23.4, 0]], near ? 6 : 4, TRIM);
      bar(F, -g, g, low, 2.2, 0, 0.16, tone(PINK, 0.93), stone); for (const h of [4.95, 9.25, 12.15]) bar(F, -g, g, h, h + (h > 12 ? 0.4 : 0.22), 0, h > 12 ? 0.3 : 0.13, TRIM);
      const m = c + k * (g + x1) / 2, w = (x1 - g) / 2, G = face(0, 1, m, -16.25); range(G, -w, w, [[0, 1]], FL.map((f, i) => (i < 3 ? f : [12.9, 14.0])), 15.3, PINK, TRIM, { ...o, extra: [] }); bar(G, -w, w, 15.1, 15.4, -0.2, 0.3, LEAD);
      const s0 = face(k, 0, k > 0 ? to : from, -18.4); wall(s0, oblong(-2.2, 2.2, 14, 15.3), [], PINK, stone); put(k > 0 ? [[c, 21.6, -16.3], [c, 21.6, -26], [c + g, 16.1, -26], [c + g, 16.1, -16.3]].reverse() : [[c, 21.6, -26], [c, 21.6, -16.3], [c - g, 16.1, -16.3], [c - g, 16.1, -26]].reverse(), TILE, null); put(k > 0 ? [[c, 21.6, -26], [c, 21.6, -16.3], [c - g, 16.1, -16.3], [c - g, 16.1, -26]].reverse() : [[c, 21.6, -16.3], [c, 21.6, -26], [c + g, 16.1, -26], [c + g, 16.1, -16.3]].reverse(), TILE, null);
      for (const [j, x] of [[1, c + g], [-1, c - g]]) wall(face(j, 0, x, -21.15), oblong(-4.85, 4.85, 13.9, 16.15), [], PINK, stone); sheet(face(0, -1, c, -26), [[[-g, 14], [g, 14], [g, 16.1], [0, 21.6], [-g, 16.1]]], 0, TILE);
      put(k > 0 ? [[c + g, 15.3, -16.3], [c + g, 15.3, -20.6], [to, 15.3, -20.6], [to, 15.3, -16.3]].reverse() : [[from, 15.3, -16.3], [from, 15.3, -20.6], [c - g, 15.3, -20.6], [c - g, 15.3, -16.3]].reverse(), TILE, null);
    }
    // The gate tower, with an arch right through it
    const TW = 5.9, floorA = low + 0.02, floorB = low + 0.02;
    for (const [F, yard, h0] of [[face(0, -1, C, N - 0.35), true, floorA], [face(0, 1, C, S + 0.35), false, floorB]]) {
      const gate = { kind: 'panel', s: 0, half: 2.35, sill: h0, spring: 3.75, rise: 2.0, deep: 0.35, inner: [{ kind: 'panel', s: 0, half: 2.0, sill: h0, spring: 3.75, rise: 1.7, deep: 0.35, inner: [{ kind: 'open', s: 0, half: 1.68, sill: h0, spring: 3.75, rise: 1.4, deep: 0.3, trim: PINK }] }] };
      const five = win(0, yard ? 3 : 5, 16.05, 17.4, TRIM, { rise: 0.2, cross: 16.9 }), four = [-0.85, 0.85].map((s) => win(s, 2, 13.1, 14.35, TRIM, { rise: 0.25 })), rest = yard ? [] : [[6.6, 8.1], [10.0, 11.4]].flatMap(([a, b]) => [-1.1, 1.1].map((s) => win(s, 2, a, b, TRIM, { rise: 0.2 })));
      wall(F, oblong(-3.6, 3.6, low, 21.2), [gate, five, ...four, ...rest], PINK, stone); lights(F, [five, ...four, ...rest], TRIM); for (const w of [five, ...four, ...rest]) label(F, w, TRIM);
      if (near) { arch(F, shape({ s: 0, half: 2.36, sill: 3.75, spring: 3.75, rise: 2.02 }, 12), shape({ s: 0, half: 2.85, sill: 3.75, spring: 3.75, rise: 2.5 }, 12), 0, 0.16, TRIM); for (const e of [-1, 1]) slab(F, [disc(e * 2.95, 5.6, 0.5, 12)], 0, 0.08, tone(PINK, 0.86)); }
      for (const [a, b, d] of [[6.3, 6.5, 0.16], [12.0, 12.25, 0.18], [15.2, 15.4, 0.1], [18.1, 18.3, 0.14], [19.6, 19.9, 0.24]]) bar(F, -3.6, 3.6, a, b, 0, d, TRIM); if (near) for (let i = 0; i < 6; i++) bar(F, -2.9 + i * 1.0, -2.1 + i * 1.0, 18.45, 19.4, 0, 0.07, tone(PINK, 0.84));
      if (yard) oriel(F, 0, 1.35, 0.6, 6.6, 12.0, [[7.05, 8.5], [10.2, 11.7]], TRIM, TRIM, 2);
      battle(F, 3.6, 21.2, 21.8, 22.7, -0.5, 0.04, PINK, 5);
    }
    { const hole = shape({ s: 0, half: 1.68, sill: low, spring: 3.75, rise: 1.4 }, near ? 10 : 4), F = face(0, -1, C, N - 0.35), deep = S - N + 0.7; [0.62, 0.45, 0.6].forEach((k, i) => { const c = [0.9, 4.4, deep - 4.4, deep - 0.9]; rim(F, hole.slice(0), -c[i + 1], -c[i], tone(PINK, k), true); }); }
    for (const e of [-1, 1]) { const F = face(e, 0, C + e * TW, (N + S) / 2), l = (S - N) / 2; wall(F, oblong(-l, l, 13.5, 21.2), [-2.6, 2.6].map((s) => win(s, 2, 16.05, 17.5, TRIM)), PINK, stone); bar(F, -l, l, 19.6, 19.9, 0, 0.24, TRIM); battle(F, l, 21.2, 21.8, 22.7, -0.5, 0.04, PINK, 7); }
    put([[C - TW, 21.3, N], [C - TW, 21.3, S], [C + TW, 21.3, S], [C + TW, 21.3, N]], LEAD, null);
    for (const e of [-1, 1]) for (const [v, k] of [[N - 0.25, -1], [S + 0.25, 1]]) turret(C + e * 4.95, v, 1.45, low, 25.4, PINK, TRIM, { rings: [1.9, 6.3, 12.0, 19.6], slits: [2.9, 7.2, 10.2, 13.6, 16.6], seen: (i) => i === (k > 0 ? 2 : 6) || i === (k > 0 ? (e > 0 ? 3 : 1) : e > 0 ? 5 : 7) });
    // Two copper lanterns on the roofs, and the chimneys
    for (const a of [-104.4, -61]) { block(a - 0.8, a + 0.8, -36.3, -34.7, 18.8, 20, COPPER); turned(a, -35.5, [[20, 0.95], [20.3, 0.9], [20.3, 0.7]], 8, COPPER, OCT); for (let i = 0; i < 8; i++) { const k = OCT + (i * Math.PI) / 4; turned(a + 0.62 * Math.cos(k), -35.5 + 0.62 * Math.sin(k), [[20.2, 0.09], [21.7, 0.09]], 4, COPPER); } turned(a, -35.5, [[21.6, 0.4], [21.6, 0.95], [21.85, 0.95], [22.5, 0.78], [23.0, 0.35], [23.2, 0.1], [23.9, 0]], 8, COPPER, OCT); }
    for (const [a, v] of [[-93.5, -46.5], [-74.5, -46.5], [-104.5, -46], [-61.5, -46], [-106, -34], [-103, -28], [-59.5, -34], [-62, -28]]) chimney(a, v, 0.7, 0.7, 16.5, 22.7, PINK, stone);
  }

  // ---- Linsly-Chittenden Hall. The courtyard front from a photograph of 2004, the older south side from one of 1895
  if (id === 'linsly-chittenden-hall') {
    const RED = [0xbd, 0x8c, 0x78], TRIM = tone(RED, 0.9), OLD = [0xac, 0x7d, 0x70], OT = tone(OLD, 0.88), FA = -113.9, V0 = -105.5, V1 = -96.6, C = (V0 + V1) / 2, L = (V1 - V0) / 2, F = face(1, 0, FA, C);
    // The gabled courtyard front: an arched door under a tall bay window, and three tiers of wide windows
    const b1 = -1.9, b2 = 2.2, big = [win(b2, 4, 2.2, 5.6, TRIM, { cross: 3.9 }), win(b2, 4, 7.3, 10.2, TRIM, { cross: 8.8 }), win(b1, 4, 12.2, 14.6, TRIM, { cross: 13.6 }), win(b2, 4, 12.2, 14.6, TRIM, { cross: 13.6 }), win(0, 3, 17.3, 18.9, TRIM)], small = [1.45, 2.95].map((s) => win(s, 2, 0.35, 1.05, TRIM, { one: 0.5 }));
    const way = { kind: 'panel', s: b1, half: 1.35, sill: low + 0.02, spring: 1.85, rise: 1.35, deep: 0.35, inner: [{ kind: 'door', s: b1, half: 0.95, sill: low + 0.02, spring: 1.8, rise: 0.95, deep: 0.4, panes: [2, 4], c: [0x3a, 0x30, 0x2c] }] };
    wall(F, [[-L, low], [L, low], [L, 17.0], [0, 22.6], [-L, 17.0]], [way, ...big, ...small], RED, stone); lights(F, big, TRIM); label(F, big[4], TRIM);
    oriel(F, b1, 1.45, 0.55, 5.4, 10.9, [[5.9, 10.2]], TRIM, TRIM, 4); bar(F, -L, L, low, 1.35, 0, 0.18, tone(RED, 0.93), stone); for (const h of [6.0, 11.2, 15.4]) bar(F, h < 11 ? 0.2 : -L, L, h, h + 0.3, 0, 0.18, TRIM);
    for (const s of [0.15, L - 0.35]) bar(F, s - 0.3, s + 0.3, low, s > 1 ? 16.5 : 11.2, 0, 0.42, RED, stone); if (near) bar(F, b2 - 1.5, b2 + 1.5, 5.95, 7.0, 0, 0.1, TRIM);
    for (const e of [1, -1]) slab(F, [e > 0 ? [[0, 22.5], [L + 0.1, 16.8], [L + 0.1, 17.4], [0, 23.2]] : [[-L - 0.1, 16.8], [0, 22.5], [0, 23.2], [-L - 0.1, 17.4]]], -0.5, 0.18, TRIM); turned(FA - 0.2, C, [[23, 0.25], [23.6, 0.14], [23.8, 0.32], [24.2, 0]], near ? 6 : 4, TRIM);
    turret(-114.1, -95.75, 1.15, low, 21.2, RED, TRIM, { rings: [1.35, 11.2, 16.9], slits: [3.2, 7.2, 12.6], seen: (i) => i === 0 || i === 1 }); gable(-148.7, FA - 0.05, C, L + 0.05, 16.9, 22.6, SLATE, { ends: [] });
    // The rest of Linsly, which faces the gap beside Dwight Hall and High Street
    const g = [-9.5, -3.2, 3.2, 9.5].map((s) => [s, 4]), G = [[1.9, 4.6], [6.8, 9.8], [12.2, 14.6]];
    range(face(0, -1, -124.95, V0), -11.05, 11.05, g.map(([s, n]) => [s * 0.85, n]), G, 17, RED, TRIM, { foot: 1.35, bands: [5.7, 11.2, 15.4] }); battle(face(0, -1, -124.95, V0), 11.05, 17, 17.5, 18.1, -0.4, 0.05, RED, 11);
    range(face(0, -1, -142.35, -112.5), -6.35, 6.35, [[-3, 4], [3, 4]], G, 17, RED, TRIM, { foot: 1.35, bands: [5.7, 11.2, 15.4] }); range(face(1, 0, -136, -109), -3.5, 3.5, [[0, 4]], G, 17, RED, TRIM, { foot: 1.35, bands: [5.7, 11.2, 15.4] }); range(face(-1, 0, -148.7, -104.5), -8, 8, [[-4.8, 4], [0, 2], [4.8, 4]], G, 17, RED, TRIM, { foot: 1.35, bands: [5.7, 11.2, 15.4] });
    put([[-148.7, 17, -112.5], [-148.7, 17, V0], [-136, 17, V0], [-136, 17, -112.5]], LEAD, null); battle(face(0, -1, -142.35, -112.5), 6.35, 17, 17.5, 18.1, -0.4, 0.05, RED, 7); battle(face(-1, 0, -148.7, -104.5), 8, 17, 17.5, 18.1, -0.4, 0.05, RED, 9); battle(face(1, 0, -136, -109), 3.5, 17, 17.5, 18.1, -0.4, 0.05, RED, 4);
    // Chittenden: rough stone, big round-arched windows, small ones in threes under a wide roof
    const N1 = -96.6, S1 = -78.5, M = (N1 + S1) / 2, W = (S1 - N1) / 2, A = -131.35, HA = 17.35, old = (F, half, spots, skip = 99) => {
      const o = []; for (const s of spots) { if (Math.abs(s - skip) > 3) o.push(win(s, 1, 2.6, 4.2, OT, { one: 1.5, rise: 0.75 })); o.push(win(s, 2, 8.4, 10.6, OT, { one: 0.95, rise: 0.95, cross: 10.5 }), win(s, 3, 13.4, 15.0, OT, { one: 0.6 })); } wall(F, oblong(-half, half, low, 17), o, OLD, stone); lights(F, o, OT);
      if (near) for (const w of o) if (w.rise) arch(F, shape({ ...w, sill: w.spring }, 8), shape({ ...w, half: w.half + 0.42, rise: w.rise + 0.42, sill: w.spring }, 8), 0, 0.12, OT); bar(F, -half, half, low, 1.6, 0, 0.2, tone(OLD, 0.93), stone); for (const h of [6.9, 12.4]) bar(F, -half, half, h, h + 0.35, 0, 0.2, OT); bar(F, -half, half, 15.4, 16.3, 0, 0.1, OT); bar(F, -half, half, 16.6, 17, 0, 0.4, OT); };
    old(face(0, 1, A, S1), HA, [-14, -8.6, -3.2, 2.4, 6.6, 10.8, 14.7], 12); old(face(1, 0, FA - 0.1, M + 0.6), W - 0.6, [-5.6, 0, 5.6]); old(face(-1, 0, -148.7, M), W, [-6, 0, 6]);
    put([[-149.1, 16.9, S1 + 0.4], [FA + 0.3, 16.9, S1 + 0.4], [-122.5, 23, M], [-140, 23, M]], SLATE, null); put([[FA + 0.3, 16.9, N1], [-149.1, 16.9, N1], [-140, 23, M], [-122.5, 23, M]], SLATE, null); put([[FA + 0.3, 16.9, S1 + 0.4], [FA + 0.3, 16.9, N1], [-122.5, 23, M]], SLATE, null); put([[-149.1, 16.9, N1], [-149.1, 16.9, S1 + 0.4], [-140, 23, M]], SLATE, null);
    // The porch, the low link and the round reading room
    { const P = face(0, 1, -118.4, -73), hole = (s, half) => ({ kind: 'panel', s, half, sill: 1.2, spring: 3.3, rise: half, deep: 0.9, inner: [] }); wall(P, oblong(-3, 3, low, 7), [hole(0.6, 1.5)], OLD, stone); wall(face(1, 0, -115.4, -75.75), oblong(-2.75, 2.75, low, 7), [hole(0, 1.3)], OLD, stone); bar(P, -3, 3, 6.6, 7, 0, 0.2, OT); bar(face(1, 0, -115.4, -75.75), -2.75, 2.75, 6.6, 7, 0, 0.2, OT); put([[-121.4, 7, -78.5], [-121.4, 7, -73], [-115.4, 7, -73], [-115.4, 7, -78.5]], tone(OT, 0.9), null);
      const K = face(0, 1, -126.1, -73.2); range(K, -4.7, 4.7, [[-2.6, 3], [2.2, 3]], [[2.6, 4.6]], 6.4, OLD, OT, { foot: 1.6, hood: false }); put([[-130.8, 6.4, -73], [-121.4, 6.4, -73], [-121.4, 8.6, -78.5], [-130.8, 8.6, -78.5]], SLATE, null); }
    { const a = -138.3, v = -70.7, R = 7.7, n = 12, p = (i, r, h) => [a + r * Math.cos((2 * Math.PI * i) / n), h, v + r * Math.sin((2 * Math.PI * i) / n)]; for (let i = 0; i < n; i++) { const t = (2 * Math.PI * (i + 0.5)) / n, r = R * Math.cos(Math.PI / n), w = R * Math.sin(Math.PI / n), k = Math.sin(t); if (k < -0.75) continue; range(face(Math.cos(t), Math.sin(t), a + r * Math.cos(t), v + r * Math.sin(t)), -w, w, [[0, 3]], [[2.9, 5.1]], 7.4, OLD, OT, { foot: 1.6, hood: false }); } for (let i = 0; i < n; i++) put([p(i + 1, R + 0.5, 7.3), p(i, R + 0.5, 7.3), [a, 14.6, v]], SLATE, null); turned(a, v, [[14.4, 0.4], [15, 0.2], [15.4, 0]], 6, OT); }
    for (const v of [-93, -82]) chimney(-143, v, 0.7, 1.0, 19, 25, OLD, stone);
  }

  // ---- Dwight Hall: a tall chapel front with two turrets, low links, and a gabled pavilion at each end
  if (id === 'dwight-hall') {
    const BROWN = [0xa8, 0x82, 0x74], TRIM = tone(BROWN, 0.9), LS = [0x5d, 0x55, 0x50], C = -135.45;
    for (const [e, a0] of [[1, -122.3], [-1, -148]]) {
      const F = face(e, 0, a0, C), front = e > 0;
      // The chapel's end wall, with a sloping shoulder each side of the turrets
      const tall = { s: 0, half: 1.35, sill: 6.2, spring: 13.6, rise: 2.3, pointed: true, panes: [3, 12], lights: 3, cross: 9.1, trim: LS, sillColour: TRIM, deep: 0.55 };
      wall(F, [[-6.55, low], [6.55, low], [6.55, 9.2], [4.3, 10.6], [4.3, 16.9], [0, 19.0], [-4.3, 16.9], [-4.3, 10.6], [-6.55, 9.2]], [tall], BROWN, stone); if (near) { for (const k of [-0.45, 0.45]) bar(F, k - 0.06, k + 0.06, 6.2, 14.4, -0.5, -0.32, TRIM); bar(F, -1.35, 1.35, 9.0, 9.25, -0.5, -0.3, TRIM); arch(F, shape({ ...tall, sill: 13.6 }, 10), shape({ ...tall, sill: 13.6, half: 1.8, rise: 2.85 }, 10), 0, 0.25, TRIM); for (const k of [-1.58, 1.58]) bar(F, k - 0.22, k + 0.22, 6.2, 13.6, 0, 0.25, TRIM); }
      bar(F, -6.6, 6.6, low, 1.1, 0, 0.3, tone(BROWN, 0.93), stone); bar(F, -2.4, 2.4, 5.6, 6.0, 0, 0.35, TRIM);
      for (const k of [1, -1]) { slab(F, [k > 0 ? [[0, 18.9], [3.3, 17.25], [3.3, 17.75], [0, 19.4]] : [[-3.3, 17.25], [0, 18.9], [0, 19.4], [-3.3, 17.75]]], -0.4, 0.2, TRIM); slab(F, [k > 0 ? [[4.0, 10.7], [6.6, 9.1], [6.6, 9.45], [4.0, 11.1]] : [[-6.6, 9.1], [-4.0, 10.7], [-4.0, 11.1], [-6.6, 9.45]]], -0.4, 0.12, TRIM); bar(F, k * 6.55 - 0.5, k * 6.55 + 0.5, low, 11.3, -0.6, 0.55, BROWN, stone); }
      for (const k of [-1, 1]) turret(a0 + e * 0.85, C + k * 3.25, 1.18, low, 21.0, BROWN, TRIM, { rings: [5.6, 10.6, 16.2], slits: [7.6, 13.0], dome: 5.0, seen: (i) => i === (front ? 0 : 4) });
      // The stepped copper cresting: open work, drawn as posts
      { const top = (s) => 19.0 - 0.49 * Math.abs(s) + 0.35; for (const [s, h] of [[0.75, 21.0], [1.6, 20.4], [2.4, 19.8]]) for (const k of [-1, 1]) { bar(F, k * s - 0.32, k * s + 0.32, h - 0.3, h, -0.15, 0.05, COPPER); for (const j of [-0.26, 0.26]) bar(F, k * s + j - 0.06, k * s + j + 0.06, top(s) - 0.1, h - 0.3, -0.12, 0.02, COPPER); if (near) bar(F, k * s - 0.26, k * s + 0.26, top(s) + 0.1, top(s) + 0.25, -0.1, 0, COPPER); }
        for (const j of [-0.3, 0.3]) bar(F, j - 0.07, j + 0.07, 19.2, 21.2, -0.15, 0.05, COPPER); turned(a0 - e * 0.05, C, [[21.2, 0.42], [21.4, 0.32], [22.7, 0.06], [22.8, 0.16], [23, 0]], near ? 6 : 4, COPPER); }
      if (front) { // the wide pointed doorway, up five steps
        const D = face(1, 0, a0 + 0.9, C), way = { kind: 'panel', s: 0, half: 1.5, sill: 1.0, spring: 3.3, rise: 1.0, pointed: true, deep: 0.4, inner: [{ kind: 'door', s: 0, half: 1.3, sill: 1.0, spring: 3.25, rise: 0.85, pointed: true, panes: [4, 4], c: [0x8a, 0x7c, 0x74], deep: 0.3 }] };
        wall(D, oblong(-2.15, 2.15, low, 5.0), [way], BROWN, stone); bar(D, -2.2, 2.2, 4.7, 5.0, -0.9, 0.2, TRIM); put([[a0, 5, C - 2.2], [a0, 5, C + 2.2], [a0 + 0.9, 5, C + 2.2], [a0 + 0.9, 5, C - 2.2]], TRIM, null); const S = face(1, 0, -120.7, C); flight(S, -2.55, 2.55, 0, 1.0, low, near ? 6 : 3, near ? 0.43 : 0.86, tone(BROWN, 1.05)); put([[a0 + 0.9, 1.0, C - 2.15], [a0 + 0.9, 1.0, C + 2.15], [-120.7, 1.0, C + 2.15], [-120.7, 1.0, C - 2.15]], tone(BROWN, 1.05), null); }
    }
    gable(-147.9, -122.4, C, 4.4, 16.8, 19, SLATE, { ends: [] }); for (const e of [1, -1]) { const S = face(0, e, C - 0.3, C), v = C + e * 4.3; wall(face(0, e, -135.15, v), oblong(-12.8, 12.8, 9, 16.9), [-8.4, -2.8, 2.8, 8.4].map((s) => ({ s, half: 0.8, sill: 11.4, spring: 14.6, rise: 1.1, pointed: true, panes: [2, 6], lights: 2, trim: LS, sillColour: TRIM, deep: 0.3 })), BROWN, stone); battle(face(0, e, -135.15, v), 12.8, 16.9, 17.3, 17.8, -0.35, 0.05, BROWN, 17);
      const w = C + e * 6.55; wall(face(0, e, -135.15, w), oblong(-12.8, 12.8, low, 9.2), [], BROWN, stone); put((e > 0 ? [[-147.9, 9.2, w], [-122.4, 9.2, w], [-122.4, 10.7, v], [-147.9, 10.7, v]] : [[-122.4, 9.2, w], [-147.9, 9.2, w], [-147.9, 10.7, v], [-122.4, 10.7, v]]), SLATE, null); void S; }
    // The two low links, and the pavilions
    const sq = (s, h) => win(s, 2, h, h + 1.25, TRIM, { one: 0.55, rise: 0.12 });
    for (const [e, a, v0, v1] of [[1, -129.1, -128.9, -121.1], [1, -129.7, -149.7, -142], [-1, -142.5, -128.9, -121.1], [-1, -142.8, -149.7, -142]]) {
      const c = (v0 + v1) / 2, h = (v1 - v0) / 2, F = face(e, 0, a, c), o = [-2.5, 0, 2.5].flatMap((s) => [...(s === 0 && e > 0 ? [] : [sq(s, 1.7)]), sq(s, 5.4)]), D = e > 0 ? [door(0, 0.55, low + 0.05, 2.0, { rise: 0.5, pointed: true })] : [];
      wall(F, oblong(-h, h, low, 7.6), [...o, ...D], BROWN, stone); lights(F, o, TRIM); for (const w of o) label(F, w, TRIM); bar(F, -h, h, low, 1.0, 0, 0.14, tone(BROWN, 0.93), stone); bar(F, -h, h, 7.4, 7.7, 0, 0.16, TRIM); battle(F, h, 7.6, 8.0, 8.6, -0.35, 0.04, BROWN, 5);
      if (e > 0) put([[a, 7.7, v0], [-142.6, 7.7, v0], [-142.6, 7.7, v1], [a, 7.7, v1]].reverse(), LEAD, null);
    }
    for (const [v0, v1, a1, a0] of [[-120.9, -112.7, -125.5, -144.4], [-157.6, -149.65, -125.8, -144.9]]) {
      const c = (v0 + v1) / 2, h = (v1 - v0) / 2; for (const [e, a] of [[1, a1], [-1, a0]]) {
        const F = face(e, 0, a, c), w = win(0, 4, 4.4, 7.4, TRIM, { one: 0.56, rise: 0.55, cross: 6.0, trim: LS }), up = e > 0 && v1 > -120, d = up ? [door(0, 0.9, 0.6, 3.1, { rise: 0.4, pointed: true })] : [];
        wall(F, [[-h, low], [h, low], [h, 9.0], [0, 11.2], [-h, 9.0]], [w, ...d], BROWN, stone); lights(F, [w], TRIM); label(F, w, TRIM); bar(F, -h, h, low, 1.0, 0, 0.14, tone(BROWN, 0.93), stone); bar(F, -h, h, 3.75, 4.0, 0, 0.12, TRIM);
        for (const k of [1, -1]) { slab(F, [k > 0 ? [[0, 11.1], [h, 8.9], [h, 9.35], [0, 11.65]] : [[-h, 8.9], [0, 11.1], [0, 11.65], [-h, 9.35]]], -0.4, 0.15, TRIM); bar(F, k * (h - 0.45) - 0.45, k * (h - 0.45) + 0.45, low, 9.4, 0, 0.5, BROWN, stone); bar(F, k * (h - 0.45) - 0.4, k * (h - 0.45) + 0.4, 9.4, 11.0, -0.45, 0.3, BROWN, stone); bar(F, k * (h - 0.45) - 0.5, k * (h - 0.45) + 0.5, 11.0, 11.3, -0.55, 0.4, TRIM); }
        if (up) flight(F, -1.2, 1.2, 0, 0.6, low, near ? 4 : 2, near ? 0.275 : 0.55, tone(BROWN, 1.05));
      }
      for (const e of [1, -1]) { const F = face(0, e, (a0 + a1) / 2, e > 0 ? v1 : v0), l = (a1 - a0) / 2; range(F, -l, l, [-6.5, -2.2, 2.2, 6.5].map((s) => [s, 2]), [[1.7, 3.2], [5.0, 7.2]], 9.0, BROWN, TRIM, { foot: 1.0, bands: [3.75] }); }
      gable(a0, a1, c, h + 0.05, 9, 11.2, SLATE, { ends: [] });
    }
  }

  // ---- Lanman-Wright Hall: three ranges round a raised court. The north range from a photograph of 2014, the others to match
  if (id === 'lanman-wright-hall') {
    const RED = [0xc2, 0x92, 0x80], TRIM = tone(RED, 0.88), TILE = [0xa2, 0xa8, 0x96], CHIM = [0x8c, 0x70, 0x68], FL = [[1.9, 3.3], [5.0, 6.7], [8.4, 10.1], [12.1, 13.2]], up = 0.9;
    const G = (F, s0, s1, groups, o = {}) => { range(F, s0, s1, groups, FL, 14.6, RED, TRIM, { hood: false, foot: 1.2, bands: [], one: 0.62, ...o }); bar(F, s0, s1, 11.35, 11.65, 0, 0.3, TRIM); bar(F, s0, s1, 14.35, 14.7, 0, 0.22, LEAD); };
    const roofs = [[-152, -118.7, -260.5, -248.4], [-152, -122, -229.3, -218.6]]; for (const [a0, a1, v0, v1] of roofs) { const c = (v0 + v1) / 2, h = (v1 - v0) / 2; gable(a0, a1, c, h + 0.15, 14.5, 21.8, TILE, { ends: [] });
      for (const [e, a] of [[1, a1], [-1, a0]]) { const F = face(e, 0, a, c), o = [-2.6, 2.6].flatMap((s) => FL.map(([p, q]) => win(s, 2, p, q, TRIM, { one: 0.62 }))).concat(win(0, 2, 15.4, 16.9, TRIM, { one: 0.55 })); wall(F, [[-h, low], [h, low], [h, 14.5], [0, 21.8], [-h, 14.5]], o, RED, stone); lights(F, o, TRIM); bar(F, -h, h, low, 1.2, 0, 0.16, tone(RED, 0.93), stone); bar(F, -h, h, 11.35, 11.65, 0, 0.3, TRIM); for (const k of [1, -1]) slab(F, [k > 0 ? [[0, 21.7], [h + 0.1, 14.3], [h + 0.1, 14.8], [0, 22.4]] : [[-h - 0.1, 14.3], [0, 21.7], [0, 22.4], [-h - 0.1, 14.8]]], -0.35, 0.12, TRIM); } }
    { const F = face(1, 0, -142, -238.85), B = face(-1, 0, -152, -238.85); gableV(-248.5, -229.2, -147, 5.15, 14.5, 21.0, TILE, { ends: [] }); const d = [door(-0.6 + 0.75, 0.75, up, 2.9, { rise: 0.35, pointed: true })]; G(F, -9.55, 9.55, [[-7, 3], [-3.4, 1], [0.15, 2, [0]], [3.4, 1], [7, 3]], { extra: d }); G(B, -9.55, 9.55, [[-7, 3], [-3, 2], [3, 2], [7, 3]]); }
    // The court sides of the two long ranges, with their doors, and the street sides
    const N = face(0, 1, -135.35, -248.4), at0 = (a) => a + 135.35, open = (list) => list.map((a) => door(at0(a), 0.75, up, 2.9, { rise: 0.35, pointed: true }));
    G(N, -16.65, 16.65, [[at0(-150.2), 1], [at0(-121.4), 3, [1, 2]], [at0(-124.6), 1, [0]], [at0(-127.6), 2], [at0(-130.4), 2], [at0(-132.8), 1], [at0(-135.4), 1, [0]], [at0(-138), 2], [at0(-140.6), 1, [0]]], { extra: [...open([-124.6, -135.4, -140.4]), door(at0(-119.7), 0.7, low + 0.03, 1.9, { rise: 0.3, c: [0x6a, 0x48, 0x34] })] }); oriel(N, at0(-121.4), 1.15, 0.6, 4.6, 10.9, [[5.2, 6.9], [8.5, 10.2]], TRIM, TRIM, 3);
    const S = face(0, -1, -137, -229.3), sx = (a) => -(a + 137); G(S, -15, 15, [[sx(-124), 2], [sx(-126.3), 1, [0]], [sx(-129.2), 3], [sx(-132.2), 1], [sx(-135), 2], [sx(-137.6), 1], [sx(-140.2), 1, [0]], [sx(-146), 2]], { extra: [-126.3, -140.2].map((a) => door(sx(a), 0.75, up, 2.9, { rise: 0.35, pointed: true })) });
    G(face(0, 1, -137, -218.6), -15, 15, [[-12.5, 2], [-9, 3], [-5.4, 1], [-2.2, 2], [2.2, 2], [5.4, 1], [9, 3], [12.5, 2]]); G(face(0, -1, -135.35, -260.5), -16.65, 16.65, [[-14.3, 2], [-10.6, 3], [-6.8, 1], [-3.6, 3], [0.2, 2], [3.8, 3], [7.2, 1], [10.8, 3], [14.3, 2]]); { const E = face(0, -1, -135.35, -260.5); for (const s of [-10.6, 10.8]) { oriel(E, s, 1.15, 0.6, 4.6, 10.9, [[5.2, 6.9], [8.5, 10.2]], TRIM, TRIM, 3); } }
    if (near) for (const [F, list] of [[N, [-7, 2, 10]], [S, [-6, 0, 7]], [face(0, 1, -137, -218.6), [-8, 0, 8]], [face(0, -1, -135.35, -260.5), [-9, 0, 9]]]) for (const s of list) dormer(F, s, 0.55, 15.6, 16.7, 17.0, 1.6, tone(COPPER, 0.8), TILE, [win(s, 1, 15.7, 16.6, TRIM, { one: 0.7, plain: true })], {}, -1.15);
    for (const [a, v, x, y] of [[-124.8, -251.5, 0.8, 0.55], [-131.5, -251.5, 0.8, 0.55], [-140, -251.5, 0.8, 0.55], [-128, -257.6, 0.8, 0.55], [-129, -226.2, 0.8, 0.55], [-137.5, -226.2, 0.8, 0.55], [-133, -221.6, 0.8, 0.55], [-145, -236, 0.55, 0.8], [-145, -243, 0.55, 0.8]]) { chimney(a, v, x, y, 16, 23, CHIM, stone); }
     // The court is a step up from the campus, behind a low wall
    for (const [v0, v1] of [[-236.5, -229.3], [-248.4, -240.7]]) { block(-123.1, -122.7, v0, v1, low, 1.35, tone(RED, 0.95), stone); block(-123.2, -122.6, v0, v1, 1.35, 1.5, TRIM, { under: true }); }
    flight(face(1, 0, -123.1, -238.6), -2.1, 2.1, 0, 0.95, low, near ? 5 : 2, near ? 0.54 : 1.35, tone(RED, 1.05)); for (const e of [-1, 1]) block(-123.3, -122.4, -238.6 + e * 2.45 - 0.35, -238.6 + e * 2.45 + 0.35, low, 1.75, TRIM);
  }

  // ---- Durfee Hall. The courtyard side from a photograph of 2014; the Elm Street side is drawn to match it
  if (id === 'durfee-hall') {
    const PINK = [0xb4, 0x90, 0x88], BAND = [0xa8, 0xa4, 0x9a], RED = [0xa8, 0x5c, 0x4c], CHIM = [0xb2, 0x74, 0x64], ROOF = [0x7c, 0x80, 0x82], WOODY = [0x8a, 0x50, 0x34], C = -85.35, L = 27.45, V0 = -260, V1 = -248.1, EAVE = 14.3, ends = [-27.45 + 6.4, 27.45 - 6.4], END = 6.4;
    const doors = [-107, -96, -84, -72, -63].map((a) => a - C), wides = [-110.6, -103.4, -99.6, -92, -88, -80, -76, -69, -66, -59.9].map((a) => a - C);
    for (const F of [face(0, 1, C, V1), face(0, -1, C, V0)]) {
      const yard = F.n[1] > 0, k = yard ? 1 : -1, open = [], red = [];
      for (const s0 of wides) { const s = s0 * k; for (const [h0, h1] of [[2.6, 5.0], [7.4, 9.7]]) { open.push(win(s, 2, h0, h1, BAND, { one: 0.9 })); red.push([s, h1]); } for (const j of [-0.62, 0.62]) open.push(win(s + j, 1, 11.6, 13.3, BAND, { one: 0.72 })); }
      for (const s0 of doors) { const s = s0 * k; if (!yard) { open.push(win(s, 1, 2.9, 4.8, BAND, { one: 0.9 })); } open.push(win(s, 2, 7.3, 8.2, BAND, { one: 0.8 }), win(s, 2, 9.5, 11.1, BAND, { one: 0.8, rise: 1.3, pointed: true })); }
      wall(F, oblong(-L, L, low, EAVE), open, PINK, stone); lights(F, open, BAND);
      // Red brick fills the low arch over each wide window, under a ring of lighter stones
      for (const [s, h] of red) { const a = shape({ s, half: 0.95, sill: h, spring: h + 0.02, rise: 0.5 }, near ? 8 : 4); if (near) slab(F, [a], 0, 0.05, RED); else sheet(F, [a], 0.03, RED); if (near) arch(F, shape({ s, half: 0.95, sill: h, spring: h + 0.02, rise: 0.5 }, 8), shape({ s, half: 1.35, sill: h, spring: h + 0.02, rise: 0.9 }, 8), 0, 0.08, tone(PINK, 1.12)); }
      for (const s0 of doors) { const s = s0 * k; bar(F, s - 0.85, s + 0.85, 8.35, 9.3, 0, 0.07, BAND); if (near) arch(F, shape({ s, half: 0.82, sill: 11.1, spring: 11.1, rise: 1.32, pointed: true }, 8), shape({ s, half: 1.12, sill: 11.1, spring: 11.1, rise: 1.7, pointed: true }, 8), 0, 0.09, BAND); }
      bar(F, -L, L, low, 1.9, 0, 0.25, tone(PINK, 0.92), stone); for (const [h, o] of [[1.9, 0.3], [6.85, 0.12], [11.25, 0.12]]) bar(F, -L, L, h, h + 0.26, 0, o, BAND); bar(F, -L, L, 13.95, EAVE, 0, 0.35, BAND);
      // The top floor stands in the steep roof, and in full walls at both ends
      for (const [n, e] of ends.entries()) {
        const x = e, w = END, list = wides.concat(doors).map((q) => q * k).filter((q) => Math.abs(q - x) < w - 0.5).flatMap((q) => [-0.62, 0.62].map((j) => win(q + j, 1, 14.9, 16.6, BAND, { one: 0.8 }))), P = { ...F }; void n;
        wall(P, oblong(x - w, x + w, EAVE, 17.6), list, PINK, stone, 0.12); bar(P, x - w, x + w, 17.3, 17.6, 0, 0.45, BAND); if (near) for (const w2 of list) sheet(P, [shape({ s: w2.s, half: 0.42, sill: 16.7, spring: 16.72, rise: 0.5 }, 6)], 0.15, RED);
        const top = [win(x - 0.55, 1, 18.6, 20.0, BAND, { one: 0.75, rise: 0.4, pointed: true }), win(x + 0.55, 1, 18.6, 20.0, BAND, { one: 0.75, rise: 0.4, pointed: true })]; wall(P, [[x - 2.7, 17.6], [x + 2.7, 17.6], [x, 23.2]], top, PINK, stone, 0.12);
        for (const j of [1, -1]) slab(P, [j > 0 ? [[x, 23.1], [x + 2.8, 17.3], [x + 2.8, 17.9], [x, 23.8]] : [[x - 2.8, 17.3], [x, 23.1], [x, 23.8], [x - 2.8, 17.9]]], -0.3, 0.3, BAND); { const q = [at(P, x - 2.7, 17.6, 0), at(P, x, 23.2, 0), at(P, x + 2.7, 17.6, 0), at(P, x, 23.2, -5.5), at(P, x - 2.7, 17.6, -2), at(P, x + 2.7, 17.6, -2)]; put([q[4], q[0], q[1], q[3]].reverse(), ROOF, null); put([q[2], q[5], q[3], q[1]].reverse(), ROOF, null); }
        for (const j of [-1, 1]) { const q = at(P, x + j * 3.3, 0, -0.9); stack(q[0], q[2], 17, 24.2); }
      }
      for (const s0 of wides) { const s = s0 * k; if (Math.abs(s) < L - 2 * END - 0.5) dormer(F, s, 1.15, EAVE, 16.8, 18.3, 2.6, PINK, ROOF, [-0.55, 0.55].map((j) => win(s + j, 1, 14.8, 16.5, BAND, { one: 0.8, plain: true })), stone, 0.02); }
      // The porches: a steep stone gable over a pointed arch, and oak doors at the top of a few steps
      if (yard) for (const s of doors) {
        const P = { ...F, o: [F.o[0], F.o[1] + 0.55] }, way = { kind: 'panel', s, half: 0.98, sill: 0.5, spring: 3.4, rise: 1.45, pointed: true, deep: 0.15, inner: [{ kind: 'door', s, half: 0.85, sill: 0.5, spring: 2.95, panes: [2, 3], c: WOODY, deep: 0.06 }] };
        wall(P, [[s - 1.55, low], [s + 1.55, low], [s + 1.55, 4.2], [s, 7.0], [s - 1.55, 4.2]], [way], tone(BAND, 1.05), stone); for (const j of [1, -1]) { slab(P, [j > 0 ? [[s, 6.9], [s + 1.75, 3.75], [s + 1.75, 4.15], [s, 7.4]] : [[s - 1.75, 3.75], [s, 6.9], [s, 7.4], [s - 1.75, 4.15]]], -0.55, 0.14, BAND); const e = face(j, 0, C + s + j * 1.55, V1 + 0.275); sheet(e, [oblong(-0.275, 0.275, low, 4.2)], 0, BAND, stone); }
        flight(P, s - 1.15, s + 1.15, 0, 0.5, low, near ? 3 : 1, near ? 0.33 : 1, BAND);
      }
    }
    const rows = [[EAVE, 0], [18.6, 1.7], [22, 5.9]], A0 = C - L, A1 = C + L;
    for (let i = 0; i < 2; i++) { const [[h0, i0], [h1, i1]] = [rows[i], rows[i + 1]]; put([[A0, h0, V1 - i0], [A1, h0, V1 - i0], [A1, h1, V1 - i1], [A0, h1, V1 - i1]], ROOF, null); put([[A1, h0, V0 + i0], [A0, h0, V0 + i0], [A0, h1, V0 + i1], [A1, h1, V0 + i1]], ROOF, null); }
    for (const e of [1, -1]) { const E = face(e, 0, C + e * L, (V0 + V1) / 2), w = (V1 - V0) / 2, o = [-2.6, 2.6].flatMap((s) => [[2.6, 5.0], [7.4, 9.7], [11.6, 13.3], [14.9, 16.6]].map(([a, b]) => win(s, 2, a, b, BAND, { one: 0.8 }))); wall(E, [[-w, low], [w, low], [w, 17.6], [0.1, 22.4], [-0.1, 22.4], [-w, 17.6]], o, PINK, stone); lights(E, o, BAND); bar(E, -w, w, low, 1.9, 0, 0.25, tone(PINK, 0.92), stone); for (const h of [6.85, 11.25, 13.95]) bar(E, -w, w, h, h + 0.26, 0, 0.14, BAND); }
    for (const e of ends) { const x0 = C + e - END, x1 = C + e + END; for (const [v, j] of [[V1, 1], [V0, -1]]) { const p = [[x0, 17.55, v], [x1, 17.55, v], [x1, 22.1, v - j * 5.9], [x0, 22.1, v - j * 5.9]]; put(j > 0 ? p : p.reverse(), ROOF, null); } for (const [x, j] of [[x0, -1], [x1, 1]]) if (Math.abs(x - C) < L - 1) wall(face(j, 0, x, (V0 + V1) / 2), [[-5.95, 14.3], [5.95, 14.3], [5.95, 17.6], [0, 22.1], [-5.95, 17.6]], [], PINK, stone); }
    function stack(a, v, h0, h1) { block(a - 0.45, a + 0.45, v - 0.55, v + 0.55, h0, h1 - 1.6, CHIM, brick); block(a - 0.58, a + 0.58, v - 0.68, v + 0.68, h1 - 2.4, h1 - 2.1, BAND, { under: true }); shrink(a, v, [[h1 - 1.6, 0.6, 0.7], [h1 - 1.4, 0.6, 0.7], [h1, 0.06, 0.06]], tone(PINK, 1.05)); }
    for (const a of [-95.3, -84, -72.7]) for (const v of [-251.2, -256.9]) for (const j of [-0.95, 0.95]) stack(a + j, v, 16, 24.4);
    // The stone gateway to Elm Street, between Durfee and Lanman-Wright Halls
    { const m = -115.75, w = 2.95; for (const [e, v] of [[1, -259.75], [-1, -260.65]]) { const G = face(0, e, m, v); wall(G, oblong(-w, w, low, 6.0), [{ kind: 'open', s: 0, half: 1.6, sill: low + 0.02, spring: 2.9, rise: 1.25, deep: 0.45, trim: PINK }], PINK, stone); bar(G, -w, w, 5.2, 5.45, 0, 0.14, BAND); battle(G, w, 6.0, 6.35, 7.0, -0.45, 0.04, PINK, 5); if (near) arch(G, shape({ s: 0, half: 1.62, sill: 2.9, spring: 2.9, rise: 1.27 }, 10), shape({ s: 0, half: 2.05, sill: 2.9, spring: 2.9, rise: 1.7 }, 10), 0, 0.12, BAND); } }
  }

  // ---- Street Hall, on the corner of High Street. The Chapel Street porch from photographs of 2025, the campus side from one of about 1890
  if (id === 'street-hall') {
    const BROWN = [0xb8, 0x90, 0x80], TRIM = tone(BROWN, 0.88), CREAM = [0xcf, 0xc4, 0xae], EAVE = 13.6;
    const pointed = (s, sill, spring, one = 0.8) => win(s, 2, sill, spring, TRIM, { one, trim: SASH });
    /** Striped stones round a pointed arch. */
    const stripes = (F, s, half, spring, rise, w = 0.42, d = 0) => { if (!near) return; const a = shape({ s, half, sill: spring, spring, rise, pointed: true }, 12), b = shape({ s, half: half + w, sill: spring, spring, rise: rise + w * 1.25, pointed: true }, 12); arch(F, a, b, d, d + 0.1, TRIM); const p = a.slice(2), q = b.slice(2); for (let i = 0; i + 1 < p.length; i += 2) sheet(F, [[p[i], q[i], q[i + 1], p[i + 1]]], d + 0.115, CREAM); };
    const diamond = (F, s, h, r) => { if (near) slab(F, [[[s, h - r], [s + r, h], [s, h + r], [s - r, h]]], 0, 0.08, CREAM); };
    const pier = (F, s, top = 11.6) => { bar(F, s - 0.5, s + 0.5, low, 6.4, 0, 1.05, BROWN, stone); bar(F, s - 0.45, s + 0.45, 6.4, top, 0, 0.6, BROWN, stone); };
    /** One bay: tall paired windows under a blind pointed arch, with a pale diamond above. */
    const bays = (F, s0, s1, list, top = EAVE) => { const o = list.map((s) => pointed(s, 3.0, 6.3)); wall(F, oblong(s0, s1, low, top), [...o, ...list.map((s) => win(s, 2, 0.3, 1.2, TRIM, { one: 0.55, plain: true }))], BROWN, stone); lights(F, o, TRIM); for (const s of list) { stripes(F, s, 1.05, 6.5, 1.9); diamond(F, s, 7.4, 0.42); diamond(F, s, 11.0, 0.75); } bar(F, s0, s1, low, 1.7, 0, 0.2, tone(BROWN, 0.93), stone); bar(F, s0, s1, 2.7, 2.9, 0, 0.12, TRIM); bar(F, s0, s1, top - 0.4, top, 0, 0.35, TRIM); };
    // The block along Chapel Street
    const S = face(0, 1, -135.4, -17.9), sx = (a) => a + 135.4; bays(S, -13.4, 13.4, [-146, -141.6, -136.6, -124.6].map(sx)); for (const a of [-148.2, -143.9, -139.2, -134]) pier(S, sx(a));
    const E = face(1, 0, -122, -23.4); bays(E, -5.5, 5.5, [-2.4, 2.4]); bays(face(-1, 0, -148.8, -23.4), -5.5, 5.5, [-2.4, 2.4]); bays(face(0, -1, -124.9, -28.9), -2.9, 2.9, [0]);
    gable(-148.8, -122, -23.4, 5.7, EAVE, 20.4, SLATE, { ends: [] }); for (const [e, a] of [[1, -122], [-1, -148.8]]) wall(face(e, 0, a, -23.4), [[-5.5, EAVE], [5.5, EAVE], [0, 20.2]], [], BROWN, stone);
    for (const a of [-145, -139, -125.2]) dormer(S, sx(a), 0.7, EAVE + 0.6, EAVE + 1.5, EAVE + 2.6, 2.4, WHITE, SLATE, [win(sx(a), 1, EAVE + 0.8, EAVE + 1.5, TRIM, { one: 0.8, plain: true })], {}, -0.8);
    for (const [a, v, h] of [[-122.4, -18.4, 17.6], [-122.6, -28.7, 17.6], [-148.6, -18.4, 17.6]]) { turret(a, v, 1.15, low, h, BROWN, TRIM, { rings: [1.7, 13.4], slits: [] }); }
    // The porch: a gable, a window with a small balcony, and steps up to a striped arch on two columns
    { const c = sx(-129.6), P = { ...S, o: [S.o[0], S.o[1] + 3.2] }, w = 3.0, way = { kind: 'open', s: c, half: 1.5, sill: 1.3, spring: 4.3, rise: 1.9, pointed: true, deep: 0.6, trim: BROWN }, up = win(c, 2, 8.0, 10.2, TRIM, { one: 0.75, rise: 1.4, pointed: true }), eye = { round: true, s: c, half: 0.4, sill: 14.0, panes: [2, 2], trim: TRIM, plain: true, deep: 0.2 };
      wall(P, [[c - w, low], [c + w, low], [c + w, 13.3], [c, 17.4], [c - w, 13.3]], [way, up, eye], BROWN, stone); lights(P, [up], TRIM); stripes(P, c, 1.5, 4.3, 1.9, 0.5); stripes(P, c, 0.85, 10.2, 1.55, 0.45); if (near) slab(P, [[[c, 12.9], [c + 1.1, 14], [c, 15.1], [c - 1.1, 14]], disc(c, 14, 0.42, 12).reverse()], 0, 0.08, CREAM);
      sheet(P, [oblong(c - 2.4, c + 2.4, 1.3, 7)], -2.6, tone(BROWN, 0.45)); bar(P, c - 2.6, c + 2.6, low, 1.3, -2.6, 0, TRIM, stone); for (const j of [-1, 1]) { const q = at(P, c + j * 1.6, 0, 0.12); turned(q[0], q[2], [[1.3, 0.42], [2.2, 0.36], [2.3, 0.24], [3.9, 0.22], [4.0, 0.3], [4.4, 0.42]], near ? 10 : 6, TRIM); wall(face(j, 0, -129.6 + j * w, -16.3), oblong(-1.6, 1.6, low, 13.3), [], BROWN, stone); for (const k of [w - 0.4]) { bar(P, c + j * k - 0.45, c + j * k + 0.45, low, 5.4, 0, 0.7, BROWN, stone); bar(P, c + j * k - 0.4, c + j * k + 0.4, 5.4, 8.6, 0, 0.35, BROWN, stone); } slab(P, [j > 0 ? [[c, 17.3], [c + w + 0.35, 12.8], [c + w + 0.35, 13.2], [c, 17.9]] : [[c - w - 0.35, 12.8], [c, 17.3], [c, 17.9], [c - w - 0.35, 13.2]]], -3.2, 0.3, TRIM); }
      put([at(P, c + w, 13.3, 0), at(P, c + w, 13.3, -7), at(P, c, 17.6, -7), at(P, c, 17.6, 0)], SLATE, null); put([at(P, c - w, 13.3, -7), at(P, c - w, 13.3, 0), at(P, c, 17.6, 0), at(P, c, 17.6, -7)], SLATE, null);
      bar(P, c - 1.45, c + 1.45, 7.35, 7.65, 0, 0.95, TRIM); if (near) { for (let i = 0; i <= 12; i++) bar(P, c - 1.4 + i * 0.233 - 0.02, c - 1.4 + i * 0.233 + 0.02, 7.65, 8.6, 0.86, 0.9, DARK2); bar(P, c - 1.42, c + 1.42, 8.58, 8.66, 0.84, 0.92, DARK2); }
      flight(P, c - 1.3, c + 1.3, 0, 1.3, low, near ? 7 : 3, near ? 0.36 : 0.85, TRIM); for (const j of [-1, 1]) bar(P, c + j * 1.7 - 0.35, c + j * 1.7 + 0.35, low, 1.3, 0, 1.7, TRIM, stone); }
    // The middle, and the tower on High Street
    bays(face(1, 0, -127.6, -36.1), -7.2, 7.2, [-4, 0.5, 4.8], 15.6); bays(face(-1, 0, -148, -36.1), -7.2, 7.2, [], 15.6); put([[-148, 15.6, -43.5], [-148, 15.6, -28.7], [-127.6, 15.6, -28.7], [-127.6, 15.6, -43.5]], LEAD, null);
    block(-150.6, -146.4, -38, -34, low, 22.6, BROWN, stone); block(-150.9, -146.1, -38.3, -33.7, 22.6, 23.1, TRIM, { under: true }); shrink(-148.5, -36, [[23.1, 2.4, 2.3], [24.8, 0.1, 0.1]], SLATE);
    // The north block, with a hanging bay window towards the campus
    { const N0 = -50.4, N1 = -43.3, c = (N0 + N1) / 2, F = face(1, 0, -117.4, c), o = [win(-1.9, 2, 2.6, 5.4, TRIM), win(1.7, 2, 2.6, 5.4, TRIM)]; wall(F, [[-3.55, low], [3.55, low], [3.55, EAVE], [0, 18.6], [-3.55, EAVE]], o, BROWN, stone); lights(F, o, TRIM); oriel(F, 0, 0.95, 0.75, 6.8, 11.2, [[7.7, 10.4]], TRIM, BROWN, 2); bar(F, -3.55, 3.55, low, 1.7, 0, 0.2, tone(BROWN, 0.93), stone); bar(F, -3.55, 3.55, 6.0, 6.25, 0, 0.14, TRIM); bar(F, -3.55, 3.55, EAVE - 0.4, EAVE, 0, 0.35, TRIM);
      const G = face(0, -1, -132.4, N0); bays(G, -15, 15, [-12.4, -7.6, -2.6, 2.6, 7.6, 12.4]); for (const s of [-10, -5.1, 0, 5.1, 10]) pier(G, s); bays(face(0, 1, -124.7, N1), -3, 3, [0]); gable(-147.4, -117.4, c, 3.75, EAVE, 18.6, SLATE, { ends: [] }); turret(-117.7, N0 + 0.2, 1.1, low, 17.4, BROWN, TRIM, { rings: [1.7, 13.4] }); turret(-147.4, N0 + 0.2, 1.1, low, 17.4, BROWN, TRIM, { rings: [1.7, 13.4] }); }
    // The campus door, in a square tower up a few steps
    { const a0 = -121.8, a1 = -116.5, v0 = -43.2, v1 = -37.7, m = (a0 + a1) / 2, c = (v0 + v1) / 2, D = [door(0, 0.95, 0.9, 3.4, { rise: 1.5, pointed: true }), ...[-0.62, 0.62].map((s) => win(s, 1, 7.2, 10.4, TRIM, { one: 0.8, rise: 0.7, pointed: true })), ...[-1.1, 1.1].map((s) => win(s, 1, 15.0, 17.4, TRIM, { one: 0.45, rise: 0.3, pointed: true }))];
      for (const [F, w, open] of [[face(1, 0, a1, c), (v1 - v0) / 2, D], [face(0, 1, m, v1), (a1 - a0) / 2, D.slice(3)], [face(-1, 0, a0, c), (v1 - v0) / 2, D.slice(3)], [face(0, -1, m, v0), (a1 - a0) / 2, D.slice(3)]]) { wall(F, oblong(-w, w, low, 19.4), open, BROWN, stone); bar(F, -w, w, 13.4, 13.7, 0, 0.2, TRIM); bar(F, -w - 0.4, w + 0.4, 19.4, 20.0, -0.3, 0.45, TRIM); if (near) for (let i = 0; i < 9; i++) bar(F, -w + (i + 0.5) * (2 * w / 9) - 0.14, -w + (i + 0.5) * (2 * w / 9) + 0.14, 18.95, 19.4, 0, 0.32, TRIM); if (open === D) { stripes(F, 0, 1.0, 3.4, 1.6); for (const j of [-1, 1]) bar(F, j * (w - 0.35) - 0.35, j * (w - 0.35) + 0.35, low, 11, 0, 0.6, BROWN, stone); flight(F, -1.5, 1.5, 0, 0.9, low, near ? 5 : 2, near ? 0.36 : 0.9, TRIM); } }
      put([[a0, 20, v0], [a0, 20, v1], [a1, 20, v1], [a1, 20, v0]], LEAD, null); }
  }

  // ---- Battell Chapel's low wing towards the courtyard, from a photograph of about 1890. The middle of it is hidden there, so the arcade's length is a guess
  if (id === 'battell-chapel') {
    const BROWN = [0xb0, 0x8e, 0x7c], BUFF = [0xc8, 0xb0, 0x90], TOP = 9.4, F = face(0, 1, -42.6, -240.25), W = face(-1, 0, -52.2, -243), E = face(1, 0, -33.05, -244.3);
    const way = { kind: 'panel', s: -6.0, half: 1.75, sill: low + 0.05, spring: 3.0, rise: 1.75, deep: 0.35, inner: [{ kind: 'panel', s: -6.0, half: 1.4, sill: low + 0.05, spring: 3.0, rise: 1.4, deep: 0.35, inner: [door(-6.0, 1.05, low + 0.05, 2.9, { rise: 1.05, c: [0x4e, 0x36, 0x2c], deep: 0.15 })] }] };
    const small = [-7.4, -4.6, -0.9, 2.2, 5.3, 8.4].map((s) => win(s, 2, 6.3, 7.8, BUFF, { one: 0.55, sillColour: BUFF })), low1 = [-0.9, 2.2, 5.3, 8.4].map((s) => win(s, 2, 2.4, 4.0, BUFF, { one: 0.62, rise: 0.6, pointed: true }));
    wall(F, oblong(-9.6, 9.6, low, TOP), [way, ...small, ...low1], BROWN, stone); lights(F, [...small, ...low1], BUFF); if (near) { arch(F, shape({ s: -6, half: 1.76, sill: 3, spring: 3, rise: 1.76 }, 12), shape({ s: -6, half: 2.2, sill: 3, spring: 3, rise: 2.2 }, 12), 0, 0.15, BUFF); for (const w of low1) arch(F, shape({ ...w, sill: 4.0 }, 8), shape({ ...w, sill: 4.0, half: w.half + 0.3, rise: w.rise + 0.4 }, 8), 0, 0.1, BUFF); }
    wall(W, oblong(-2.75, 2.75, low, TOP), [win(0, 2, 6.3, 7.8, BUFF, { one: 0.55 }), win(0, 2, 2.4, 4.0, BUFF, { one: 0.62, rise: 0.6, pointed: true })], BROWN, stone); wall(E, oblong(-1.9, 1.9, low, TOP), [], BROWN, stone);
    for (const [G, w] of [[F, 9.6], [W, 2.75]]) { bar(G, -w, w, low, 1.5, 0, 0.2, tone(BROWN, 0.88), stone); bar(G, -w, w, 5.4, 5.7, 0, 0.16, BUFF); bar(G, -w, w, TOP - 0.55, TOP - 0.25, 0, 0.14, BUFF); bar(G, -w, w, TOP - 0.25, TOP, -0.35, 0.3, tone(BUFF, 0.85)); }
    put([[-52.2, TOP - 0.05, -245.8], [-52.2, TOP - 0.05, -240.3], [-33, TOP - 0.05, -240.3], [-33, TOP - 0.05, -245.8]], LEAD, null);
    block(-33, -30.2, -242.2, -240.45, low, 6, BROWN, stone); block(-33, -30.2, -242.3, -240.35, 6, 6.3, BUFF, { under: true });
    // A round pier with a pointed cap at the corner of the entrance, and one where the wing ends
    for (const [a, v] of [[-45.4, -240.2], [-52.0, -240.4], [-33.2, -240.4]]) { turned(a, v, [[low, 0.95], [1.5, 0.95], [1.6, 0.75], [9.6, 0.75], [9.7, 0.95], [10.1, 0.95], [10.15, 0.72], [12.6, 0.06]], near ? 10 : 6, BROWN); turned(a, v, [[12.5, 0.12], [12.8, 0.2], [13.1, 0]], near ? 6 : 4, BUFF); }
  }

  // ---- Doors on the courtyard side of the College Street row, where OpenStreetMap maps an entrance. Their shape is a guess
  for (const [who, list, c] of [['welch-hall', [-117, -99.85, -81.5], [0xb8, 0x96, 0x82]], ['lawrance-hall', [-182, -170, -159, -146], [0xc6, 0xb4, 0x9c]], ['farnam-hall', [-234, -213, -194], [0xc2, 0xb6, 0x9e]]]) {
    if (id !== who) continue; const BA = { 'welch-hall': -31.1, 'lawrance-hall': -29.8, 'farnam-hall': -30.15 }[id], flat = id === 'welch-hall', D = flat ? 0.4 : 0.6, F = face(-1, 0, BA - D, 0);
    for (const s of list) { const h = flat ? 4.3 : 4.0, way = { kind: 'panel', s, half: 0.95, sill: low + 0.05, spring: 2.75, rise: 1.0, pointed: !flat, deep: 0.1, inner: [door(s, 0.8, low + 0.05, 2.5, { c: [0x5e, 0x40, 0x30], deep: 0.05 })] };
      wall(F, flat ? oblong(s - 1.5, s + 1.5, low, h) : [[s - 1.5, low], [s + 1.5, low], [s + 1.5, 3.6], [s, 5.3], [s - 1.5, 3.6]], [way], c, stone); if (flat) bar(F, s - 1.65, s + 1.65, h, h + 0.3, -D, 0.15, tone(c, 0.9)); else for (const j of [1, -1]) slab(F, [j > 0 ? [[s, 5.2], [s + 1.65, 3.3], [s + 1.65, 3.65], [s, 5.65]] : [[s - 1.65, 3.3], [s, 5.2], [s, 5.65], [s - 1.65, 3.65]]], -D, 0.12, tone(c, 0.9));
      for (const j of [1, -1]) sheet(face(0, j, BA - D / 2, s + j * 1.5), [oblong(-D / 2, D / 2, low, flat ? h : 3.6)], 0, c, stone); }
  }
}
