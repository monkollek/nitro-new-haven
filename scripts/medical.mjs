// The medical school block: Sterling Hall of Medicine on Cedar Street. Called from landmarks.mjs, which lends its tools.
// Sizes come from photographs of 2007 to 2025, fitted to the state's 2023 heights and aerial photo. The names cut into the
// stone and the arches are left out. data/overrides/landmarks.json says what is guessed.
//
// Here a runs along Cedar Street from Congress Avenue and v across it, into the block. h is the height above the road.

export function medicalSchool(id, t) {
  const { put, cut, near, low, tone, face, at, sheet, slab, bar, block, turned, wall, eight, around, flight, shape, disc, oblong, OCT, wide } = t;
  if (id !== 'sterling-hall') return;
  const LIME = [0xd9, 0xcf, 0xbc], WORN = [0x86, 0x80, 0x76], CREAM = [0xe6, 0xdd, 0xc2], BRICK = [0x8e, 0x55, 0x47], COPPER = [0x70, 0x9c, 0x88], ROOF = [0xb4, 0xb0, 0xa6], GREY = [0x9a, 0x94, 0x8a], IRON = [0x33, 0x31, 0x30], DARK = [0x3b, 0x3c, 0x3a], FLOOR = [0xc0, 0xb8, 0xa8];
  const stone = { made: 'stone' }, brick = { made: 'brick' }, C = 150.3, R = 16.17, V = 7.68, PORCH = 0.92, EAVE = 14.85, TOP = 17.95, FRONT = 11.2, WALL = 22.3;
  const spin = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0);
  const lid = (plan, h, c, down = false) => { for (const k of cut([plan])) put((spin(k) < 0 === !down ? k : [...k].reverse()).map(([a, v]) => [a, h, v]), c, null); };
  const turn = (deg, r = R) => [C + r * Math.sin((deg * Math.PI) / 180), V + r * Math.cos((deg * Math.PI) / 180)]; // a spot on the curve: 0 is the middle, plus is towards York Street
  const win = (s, half, sill, spring, panes = [3, 4], more = {}) => ({ s, half, sill, spring, panes, trim: CREAM, sillColour: LIME, deep: 0.2, ...more });
  /** The moulded frame round a tall window or door, and the broken pediment over the grander ones. */
  const frame = (F, s, half, h0, h1, crown = 0) => {
    if (!near) return;
    for (const e of [-1, 1]) bar(F, s + e * (half + 0.14) - 0.12, s + e * (half + 0.14) + 0.12, h0, h1 + 0.24, 0, 0.09, LIME); bar(F, s - half - 0.02, s + half + 0.02, h1 + 0.02, h1 + 0.24, 0, 0.09, LIME);
    if (!crown) return;
    const w = half + 0.42, h = h1 + 0.34; bar(F, s - w, s + w, h, h + 0.13, 0, 0.3, LIME);
    for (const e of [-1, 1]) { const p = [[s + e * w, h + 0.13], [s + e * 0.2, h + crown - 0.18], [s + e * 0.14, h + crown], [s + e * 0.34, h + crown], [s + e * w, h + 0.33]]; slab(F, [e > 0 ? [...p].reverse() : p], 0, 0.22, tone(LIME, 0.97)); }
  };
  /** The mouldings that run right across the front: round the name band, under the eaves, and the weathered eaves themselves. */
  const bands = (F, w, attic = true) => {
    for (const [h0, h1, d, c] of [[10.12, 10.22, 0.04, LIME], [10.66, 10.76, 0.04, LIME], [13.35, 13.52, 0.08, LIME], [14.1, 14.4, 0.2, LIME], [14.4, 14.62, 0.5, tone(LIME, 0.85)], [14.62, EAVE, 0.62, WORN]]) if (near || d > 0.1) bar(F, -w, w, h0, h1, 0, d, c);
    if (attic) { bar(F, -w, w, 17.3, 17.55, 0, 0.22, WORN); bar(F, -w, w, TOP - 0.12, TOP, -0.25, 0.05, tone(LIME, 0.8)); }
  };

  // ---- The curved front, in flat pieces: a window at the middle of every other one
  const cuts = [77.4, 71.25, 63.75, 56.25, 48.75, 41.25, 33.75, 25.65], at2 = { 1: 67.5, 3: 52.5, 5: 37.5 };
  for (const e of [1, -1]) {
    const plan = cuts.map((d) => turn(e * d)); if (e < 0) plan.reverse();
    around(plan, (F, w, i) => {
      const n = e > 0 ? i : 6 - i, k = at2[n], g = [], full = n > 1;      // the top storey starts further in, level with the one over the flat ends
      if (k) { g.push(win(0, 0.53, 6.8, 8.85), win(0, 0.53, 10.95, 12.9)); if (k < 60) g.push(win(0, 0.53, 15.35, 17.1)); g.push(k < 40 ? win(0, 0.62, 1.05, 4.9, [4, 6], { plain: true }) : win(0, 0.55, 2.3, 4.9, [3, 5])); }
      wall(F, oblong(-w, w, low, full ? TOP : EAVE), g, LIME, stone); bands(F, w, full); if (!full) bar(F, -w, w, EAVE, 15.3, -0.3, 0, tone(LIME, 0.82));
      if (k) frame(F, 0, k < 40 ? 0.62 : 0.55, k < 40 ? 1.05 : 2.3, 4.9, k < 40 ? 0.85 : 0);
    });
  }

  // ---- The two flat ends, each with a big arch filled with brick, and corner pilasters with leafy tops
  for (const e of [1, -1]) {
    const a = C + e * 20.14, w = 4.36, F = face(0, -1, a, FRONT), r = 1.88, spring = 6.97, arch = { s: 0, half: r, sill: low, spring, rise: r };
    wall(F, oblong(-w, w, low, EAVE), [{ ...arch, kind: 'open', deep: 0.3, trim: LIME, plain: true }, win(-1.42, 0.45, 10.95, 12.9), win(1.42, 0.45, 10.95, 12.9)], LIME, stone); bands(F, w, false);
    const d = near ? -0.3 : 0; wall(F, shape(arch, near ? 12 : 6), [win(0, 0.62, 6.85, 8.1, [3, 4], { rise: 0.16 }), win(0, 0.82, 1.3, 5.2, [4, 7], { plain: true })], BRICK, brick, d);
    if (near) { const G = { ...F, o: [F.o[0], F.o[1] + 0.3] }; frame(G, 0, 0.82, 1.3, 5.2, 0.8); slab(F, [[[-0.24, spring + r - 0.02], [0.24, spring + r - 0.02], [0.38, 10.1], [-0.38, 10.1]]], 0, 0.1, LIME); }
    for (const s of [-w + 0.5, w - 0.5]) pilaster(F, s, 0.5);
    { const I = face(-e, 0, C + e * 15.78, FRONT + 0.52); pilaster(I, 0, 0.5, true); }                                                        // and round the corner, on the hollow side
    bar(F, -w - 0.05, w + 0.05, EAVE, 15.3, -0.3, 0, tone(LIME, 0.82)); lid([[a + e * w, FRONT], [a + e * w, 14.8], turn(e * 63.75), turn(e * 71.25), turn(e * 77.4)], EAVE, ROOF);
    const S = face(e, 0, a + e * w, 12.9); sheet(S, [oblong(-1.7, 1.7, low, EAVE)], 0, LIME, stone); bar(S, -1.7, 1.7, 14.4, EAVE, 0, 0.5, WORN); bar(S, -1.7, 1.7, EAVE, 15.3, -0.3, 0, tone(LIME, 0.82));
    // The top storey stands back from the flat ends
    const in_ = turn(e * 63.75)[0], out = a + e * w, B = face(0, -1, (in_ + out) / 2, 14.6), x = Math.abs(out - in_) / 2;
    wall(B, oblong(-x, x, EAVE, TOP), [win(-1.5, 0.48, 15.35, 17.1), win(1.5, 0.48, 15.35, 17.1)], LIME, stone); bar(B, -x, x, 17.3, 17.55, 0, 0.22, WORN); bar(B, -x, x, TOP - 0.12, TOP, -0.25, 0.05, tone(LIME, 0.8));
  }
  function pilaster(F, s, half) {
    bar(F, s - half, s + half, low, 1.5, 0, 0.16, LIME); bar(F, s - half, s + half, 1.5, 11.75, 0, 0.09, LIME); bar(F, s - half, s + half, 12.7, 14.4, 0, 0.09, LIME);
    slab(F, [[[s - half, 11.75], [s + half, 11.75], [s + half + 0.1, 12.6], [s + half + 0.1, 12.7], [s - half - 0.1, 12.7], [s - half - 0.1, 12.6]]], 0, 0.16, tone(LIME, 0.9));
    if (near) for (let i = 0; i < 5; i++) { const x = s + (i - 2) * half * 0.42; bar(F, x - 0.045, x + 0.045, 11.8, 12.45, 0.16, 0.22, LIME); }
  }

  // ---- The porch: four columns, a gable, and three bays of wall behind
  const P = face(0, -1, C, WALL), bays = [-3.5, 3.5];
  wall(P, oblong(-7.15, 7.15, low, EAVE), [win(0, 0.8, PORCH, 4.7, [4, 6], { kind: 'glass', plain: true, deep: 0.3 }), win(0, 0.62, 6.0, 8.9, [4, 5], { plain: true }), win(0, 0.53, 10.95, 12.9), ...bays.flatMap((s) => [win(s, 0.53, 1.95, 4.75, [3, 5]), win(s, 0.53, 6.8, 8.85), win(s, 0.53, 10.95, 12.9)])], LIME, stone);
  frame(P, 0, 0.8, PORCH, 4.7); frame(P, 0, 0.62, 6.0, 8.9, 0.75); for (const s of bays) frame(P, s, 0.53, 1.95, 4.75); for (const s of [-5.9, 5.9]) pilaster(P, s, 0.46);
  if (near) { // the balcony over the door
    bar(P, -1.75, 1.75, 5.55, 5.78, 0, 1.0, LIME); lid([[C - 1.75, WALL - 1], [C + 1.75, WALL - 1], [C + 1.75, WALL], [C - 1.75, WALL]], 5.55, tone(LIME, 0.7), true);
    for (const [G, w] of [[face(0, -1, C, WALL - 0.95), 1.72], [face(1, 0, C + 1.7, WALL - 0.5), 0.45], [face(-1, 0, C - 1.7, WALL - 0.5), 0.45]]) lattice(G, -w, w, 5.78, 6.7);
    for (const s of [-1.45, 1.45]) slab(P, [[[s - 0.12, 4.7], [s + 0.12, 4.7], [s + 0.12, 5.55], [s - 0.12, 5.55]]], 0, 0.45, LIME);
  }
  const line = 18.92, under = 13.05, half = 5.72;
  for (const s of [-5.2, -1.8, 1.8, 5.2]) {
    const a = C + s, k = 0.47; block(a - 0.62, a + 0.62, line - 0.62, line + 0.62, low, PORCH + 0.18, LIME);
    turned(a, line, near ? [[PORCH + 0.18, 0.62], [PORCH + 0.32, 0.62], [PORCH + 0.38, 0.53], [PORCH + 0.5, 0.56], [PORCH + 0.56, k], [5, k], [12.0, 0.41], [12.05, 0.46], [12.1, 0.42], [12.3, 0.45], [12.45, 0.53], [12.5, 0.46], [12.7, 0.5], [12.88, 0.62]] : [[PORCH + 0.18, k], [12.1, 0.41], [12.88, 0.6]], near ? 18 : 8, LIME);
    if (near) for (let i = 0; i < 8; i++) { const q = (i * Math.PI) / 4, x = a + 0.5 * Math.cos(q), y = line + 0.5 * Math.sin(q); turned(x, y, [[12.12, 0.05], [12.4, 0.13], [12.5, 0.02]], 4, tone(LIME, 0.92)); }
    block(a - 0.6, a + 0.6, line - 0.6, line + 0.6, 12.88, under, LIME, { under: true });
  }
  block(C - half, C + half, line - 0.5, WALL, under, 14.1, LIME, { under: true, top: null }); for (const h of near ? [13.4] : []) block(C - half - 0.05, C + half + 0.05, line - 0.55, WALL, h, h + 0.1, LIME);
  for (const [h0, h1, out, c] of [[14.1, 14.35, 0.2, LIME], [14.35, 14.62, 0.72, tone(LIME, 0.92)], [14.62, EAVE, 0.85, tone(LIME, 0.8)]]) block(C - half - out, C + half + out, line - 0.5 - out, WALL, h0, h1, c, { under: true });
  const G = face(0, -1, C, line - 0.5), tip = 17.05, x = half + 0.85;
  sheet(G, [[[-x + 0.4, EAVE], [x - 0.4, EAVE], [0, tip - 0.3]]], 0, LIME, stone);
  for (const e of [1, -1]) {
    const q = [[e * (x + 0.05), EAVE - 0.05], [e * (x + 0.05), EAVE + 0.22], [0, tip], [0, tip - 0.36], [e * (x - 0.9), EAVE - 0.05]]; slab(G, [e > 0 ? q : [...q].reverse()], -0.2, 0.85, tone(LIME, 0.86));
    const p = [[C + e * (x + 0.05), EAVE + 0.23, line - 1.35], [C + e * (x + 0.05), EAVE + 0.23, WALL], [C, tip + 0.01, WALL], [C, tip + 0.01, line - 1.35]]; put(e > 0 ? p : p.reverse(), COPPER, null);
    if (near) for (let i = 1; i < 8; i++) { const s = e * i * 0.8, h = tip - 0.42 - (Math.abs(s) * (tip - EAVE - 0.2)) / x; bar(G, s - 0.13, s + 0.13, h - 0.16, h, 0, 0.55, LIME); }
  }
  if (near) for (let i = -8; i <= 8; i++) bar(G, i * 0.72 - 0.13, i * 0.72 + 0.13, 14.18, 14.36, 0.2, 0.68, LIME);
  { const B = face(0, -1, C, WALL); bar(B, -7.05, 7.05, EAVE, TOP, -0.6, 0.12, LIME, stone); bar(B, -7.05, 7.05, 17.3, 17.42, 0, 0.18, LIME); }        // the plain block behind the gable

  // ---- The roof and the back. The back is not in any photograph: plain brick, at the heights of 2023
  const curve = [...cuts.map((d) => turn(d)), ...cuts.map((d) => turn(-d)).reverse()], back = [[125.8, 14.6], [125.8, 27.6], [131.6, 31.1], [141.9, 37.8], [140, 40.5], [143, 42.5], [154.7, 38.1], [153.8, 35.7], [163.6, 31.9], [174.8, 27.4], [174.8, 14.6]];
  lid([[174.8, 14.6], [turn(64.7)[0], 14.6], ...curve.filter(([, v]) => v > 14.7), [turn(-64.7)[0], 14.6], [125.8, 14.6], ...back.slice(1, -1)], 17.45, ROOF);
  around(back, (F, w, i) => { const side = !i || i === back.length - 2; sheet(F, [oblong(-w, w, low, TOP)], 0, side ? LIME : BRICK, side ? stone : brick); bar(F, -w, w, TOP - 0.12, TOP, -0.25, 0.05, tone(LIME, 0.8)); });

  // ---- The dome: eight stone sides with pierced panels, green copper in diamonds, and a lantern
  const DV = 28.5, flat = 6.15; eight(C, DV, 17, 21.95, flat, [], LIME);
  for (let i = 0; i < 8; i++) {
    const q = (Math.PI / 4) * i, n = [Math.cos(q), Math.sin(q)], F = face(n[0], n[1], C + n[0] * flat, DV + n[1] * flat), h = 20.35; sheet(F, [oblong(-0.8, 0.8, h - 0.8, h + 0.8)], 0.03, CREAM);
    if (near) { sheet(F, [disc(0, h, 0.66, 20)], 0.04, DARK); for (let k = 0; k < 8; k++) { const z = (k * Math.PI) / 4, c = Math.cos(z), s = Math.sin(z); sheet(F, [[[0.1 * -s, h + 0.1 * c], [0.36 * c + 0.13 * s, h + 0.36 * s - 0.13 * c], [0.62 * c, h + 0.62 * s], [0.36 * c - 0.13 * s, h + 0.36 * s + 0.13 * c]]], 0.05, CREAM); } }
    else sheet(F, [disc(0, h, 0.45, 8)], 0.04, DARK);
  }
  turned(C, DV, [[21.95, flat * wide], [22.05, (flat + 0.15) * wide], [22.15, (flat + 0.42) * wide], [22.35, (flat + 0.42) * wide], [22.35, (flat + 0.2) * wide, COPPER], [22.8, (flat + 0.1) * wide, tone(COPPER, 0.9)], [22.8, 6.0, tone(COPPER, 0.8)]], 8, tone(LIME, 0.9), OCT);
  { const rise = 4.5, base = 22.7, r0 = 6.12, n = near ? 28 : 14, rows = near ? 9 : 5, spot = (k, i) => { const u = (k / rows) * 1.29, z = ((i + (k % 2) / 2) * 2 * Math.PI) / n; return [C + r0 * Math.cos(u) * Math.cos(z), base + rise * Math.sin(u), DV + r0 * Math.cos(u) * Math.sin(z)]; };
    const patch = (k, i) => tone(COPPER, 0.8 + 0.36 * ((((k * 7919 + i * 104729 + k * i * 31) % 97) + 97) % 97) / 97);
    for (let k = 0; k <= rows; k++) for (let i = 0; i < n; i++) { const j = k % 2 ? [i, i + 1] : [i - 1, i], me = spot(k, i), c = patch(k, i); if (k < rows) put([spot(k + 1, j[1]), spot(k + 1, j[0]), me], c, null); if (k) put([spot(k - 1, j[0]), spot(k - 1, j[1]), me], c, null); if (!k) put([me, spot(0, i + 1), spot(1, i)].reverse(), c, null); }
  }
  const L = 27.0; block(C - 1.35, C + 1.35, DV - 1.35, DV + 1.35, L - 0.35, L + 0.3, CREAM); block(C - 0.98, C + 0.98, DV - 0.98, DV + 0.98, L + 0.3, 29.25, CREAM);
  for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const F = face(p, q, C + p * 0.98, DV + q * 0.98); if (near) slab(F, [disc(0, 28.45, 0.5, 16)], 0, 0.05, tone(CREAM, 0.86)); for (const s of [-0.95, -0.62, 0.62, 0.95]) if (near || Math.abs(s) > 0.9) { const c = at(F, s, 0, 0.14); turned(c[0], c[2], [[L + 0.3, 0.12], [29.25, 0.1]], near ? 8 : 4, CREAM); } }
  block(C - 1.35, C + 1.35, DV - 1.35, DV + 1.35, 29.25, 29.65, CREAM, { under: true }); if (near) for (const e of [-1, 1]) for (const f of [-1, 1]) turned(C + e * 1.15, DV + f * 1.15, [[29.65, 0.08], [29.8, 0.08], [29.95, 0.17], [30.15, 0.17], [30.3, 0]], 6, CREAM);
  turned(C, DV, [[29.65, 0.98], [30.2, 0.95], [30.25, 1.04], [30.35, 1.0], [30.75, 0.85], [31.05, 0.55], [31.2, 0.2], [31.25, 0.1], [31.4, 0.1], [31.45, 0]], near ? 16 : 8, CREAM);
  turned(C, DV, [[31.2, 0.045], [33.75, 0.03]], 4, IRON); if (near) { turned(C, DV, [[32.0, 0], [32.12, 0.15], [32.24, 0]], 6, IRON); block(C - 0.8, C + 0.8, DV - 0.02, DV + 0.02, 32.1, 32.14, IRON, { under: true }); block(C - 0.02, C + 0.02, DV - 0.8, DV + 0.8, 32.1, 32.14, IRON, { under: true }); slab(face(0, -1, C, DV), [[[-0.75, 32.95], [0.3, 32.9], [0.8, 32.78], [0.62, 32.98], [0.8, 33.15], [0.3, 33.06]]], -0.02, 0.02, IRON); }

  // ---- The brick wings. The 2024 photograph shows six windows of the one towards York Street. The rest repeat them
  function wing(F, w, spots, key = true) {
    wall(F, oblong(-w, w, low, 13.8), spots.flatMap((s) => [win(s, 0.52, 2.3, 4.7, [4, 6]), win(s, 0.52, 6.6, 8.75, [4, 6]), win(s, 0.52, 10.9, 12.8, [4, 6])]), BRICK, brick);
    bar(F, -w, w, low, 1.2, 0, 0.1, LIME); bar(F, -w, w, 9.55, 10.25, 0, 0.06, LIME); bar(F, -w, w, 10.25, 10.72, 0, 0.32, WORN); bar(F, -w, w, 12.92, 13.45, 0, 0.06, LIME); bar(F, -w, w, 13.45, 13.85, -0.3, 0.35, WORN);
    if (near && key) for (const s of spots) for (const h of [4.7, 8.75]) slab(F, [[[s - 0.09, h], [s + 0.09, h], [s + 0.15, h + 0.5], [s - 0.15, h + 0.5]]], 0, 0.04, LIME);
  }
  const york = [177.9, 181.2, 184.1, 187.6, 191.3, 194.3, 197.7], mid = (174.8 + 199.4) / 2; wing(face(0, -1, mid, 11.75), 12.3, york.map((a) => mid - a).reverse());
  { const a = 105.2, w = 17.2; wing(face(0, -1, a, 14.2), w, Array.from({ length: 10 }, (_, i) => -15.3 + i * 3.4)); } wing(face(0, -1, 124.15, 12.9), 1.65, [0]);
  sheet(face(-1, 0, 122.5, 13.55), [oblong(-0.65, 0.65, low, 13.85)], 0, BRICK, brick);
  const plain = (plan, h0, h1) => { around(plan, (F, w) => { sheet(F, [oblong(-w, w, h0, h1)], 0, BRICK, brick); bar(F, -w, w, h1 - 0.3, h1 + 0.05, -0.2, 0.08, WORN); }); };
  plain([[88, 14.2], [88, 20], [92.1, 20], [92.1, 23.3], [104.3, 23.3], [104.3, 30.9], [118, 31], [119.6, 32.7], [123.7, 26.6], [125.8, 27.6]], low, 13.8); lid([[88, 14.2], [122.5, 14.2], [122.5, 12.9], [125.8, 12.9], [125.8, 27.6], [123.7, 26.6], [119.6, 32.7], [118, 31], [104.3, 30.9], [104.3, 23.3], [92.1, 23.3], [92.1, 20], [88, 20]], 13.5, ROOF);
  plain([[174.8, 27.8], [199.4, 27.8]], low, 13.8); sheet(face(1, 0, 199.4, 19.8), [oblong(-8.05, 8.05, low, 13.8)], 0, BRICK, brick); lid([[174.8, 11.75], [199.4, 11.75], [199.4, 27.8], [174.8, 27.8]], 13.5, ROOF);
  const upper = (a0, a1, v0, v1, h) => block(a0, a1, v0, v1, 13.4, h, GREY, { top: ROOF }); upper(93.5, 122, 19.6, 23, 15.0); upper(108, 121, 23, 28.5, 16.6); upper(183.5, 199, 18.6, 25.5, 16.6);

  // ---- The forecourt: steps, low walls, planting, cream iron fences and the two arches
  function lattice(F, s0, s1, h0, h1, c = CREAM) {
    bar(F, s0, s1, h1 - 0.08, h1, -0.05, 0.05, c); if (!near) { bar(F, s0, s1, h0, h0 + 0.1, -0.03, 0.03, c); return; } bar(F, s0, s1, h1 - 0.3, h1 - 0.2, -0.02, 0.02, c); bar(F, s0, s1, h0 + 0.05, h0 + 0.18, -0.03, 0.03, c);
    const n = Math.max(1, Math.round((s1 - s0) / 0.2)); for (let i = 0; i <= n; i++) { const s = s0 + ((s1 - s0) * i) / n, k = i % 10 ? 0.018 : 0.06; bar(F, s - k, s + k, h0, h1 - 0.04, -k, k, c); }
  }
  const seat = [[9.7, 8.1], [9.4, 11.2], [8.25, 13.9], [6.65, 16.5], [6.65, 17]], rail = [[12.9, 8.1], [12.6, 11.2], [11.6, 14], [10, 16.5], [8, 18.5], [6.65, 19.3]];
  /** A low wall of the given thickness along a line, seen from both sides. */
  const kerbWall = (line2, h1, c = LIME, thick = 0.32, h0 = low) => around(line2, (F, w) => { bar(F, -w - 0.03, w + 0.03, h0, h1 - 0.1, -thick / 2, thick / 2, c); bar(F, -w - 0.06, w + 0.06, h1 - 0.1, h1, -thick / 2 - 0.05, thick / 2 + 0.05, tone(c, 1.06)); const B = { o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }; sheet(B, [oblong(-w, w, h0, h1)], thick / 2, c); });
  for (const e of [1, -1]) {
    const m = (l) => l.map(([s, v]) => [C + e * s, v]); kerbWall(m(seat), 0.93, GREY); kerbWall(m([[9.7, 8.05], [12.9, 8.05]]), 0.93, GREY);
    kerbWall(m([[6.65, 17], [6.65, 19.3]]), 0.95, GREY, 0.24); around(m([[6.65, 18.4], [6.65, 19.3]]), (F, w) => lattice(F, -w, w, 0.95, 1.92)); kerbWall(m(rail), 0.95, GREY, 0.24); around(m(rail), (F, w) => lattice(F, -w, w, 0.95, 1.92));
    // The arch: two pierced pillars on stone feet, two scrolls and a lamp. Its lettering is left out
    const p0 = C + e * 13.0, p1 = C + e * 16.1, pv = 7.95, A = face(0, -1, (p0 + p1) / 2, pv);
    for (const a of [p0, p1]) {
      block(a - 0.38, a + 0.38, pv - 0.38, pv + 0.38, low, 0.85, GREY); block(a - 0.24, a + 0.24, pv - 0.24, pv + 0.24, 0.85, 3.2, tone(CREAM, near ? 0.62 : 0.9)); for (const [h0, h1, k] of [[0.85, 1.05, 0.31], [2.75, 3.1, 0.3], [3.1, 3.35, 0.37]]) block(a - k, a + k, pv - k, pv + k, h0, h1, CREAM, { under: true });
      if (near) for (const [x1, y1] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const F = face(x1, y1, a + x1 * 0.24, pv + y1 * 0.24); for (const s of [-0.24, -0.12, 0, 0.12, 0.24]) bar(F, s - (Math.abs(s) > 0.2 ? 0.05 : 0.02), s + (Math.abs(s) > 0.2 ? 0.05 : 0.02), 1.05, 2.75, 0, 0.05, CREAM); slab(F, [disc(0, 2.2, 0.16, 10)], 0.02, 0.06, CREAM); }
      turned(a, pv, [[3.35, 0.14], [3.45, 0.08], [3.6, 0.2], [3.85, 0.22], [3.88, 0.26], [3.95, 0.1], [4.1, 0]], near ? 10 : 5, CREAM);
    }
    const span = Math.abs(p1 - p0) / 2, bow = (s) => 3.62 + 0.72 * (0.5 + 0.5 * Math.cos((Math.PI * s) / (span - 0.2))), n = near ? 14 : 6;
    for (let i = 0; i < n; i++) { const s0 = -span + 0.2 + ((2 * span - 0.4) * i) / n, s1 = s0 + (2 * span - 0.4) / n, q = [[s0, bow(s0) - 0.14], [s1, bow(s1) - 0.14], [s1, bow(s1) + 0.14], [s0, bow(s0) + 0.14]]; slab(A, [q], -0.03, 0.03, CREAM); sheet(face(0, 1, (p0 + p1) / 2, pv), [q.map(([s, h]) => [-s, h]).reverse()], 0.03, CREAM); }
    const la = (p0 + p1) / 2; turned(la, pv, [[4.2, 0.02], [4.35, 0.1], [4.4, 0.16], [4.75, 0.2, [0x8a, 0x8a, 0x80]], [4.78, 0.27, CREAM], [4.88, 0.14, CREAM], [4.98, 0.07, CREAM], [5.08, 0, CREAM]], 6, CREAM);
  }
  const TREAD = [0xb9, 0xb0, 0x9f]; flight(face(0, -1, C, 18.4), -6.6, 6.6, 0, PORCH, 0.42, 4, 0.34, TREAD);
  flight(face(0, -1, C + 14.55, 9.25), -1.2, 1.2, 0, 0.8, 0.16, 4, 0.36, TREAD);                                                              // four steps at the arch towards York Street
  flight(face(0, -1, C - 14.4, 11.35), -1.45, 1.45, 0, 0.83, 0.43, 3, 0.34, TREAD); block(C - 15.85, C - 12.9, 8.5, 10.4, low, 0.43, FLOOR); flight(face(0, -1, C - 14.55, 8.5), -1.2, 1.2, 0, 0.43, 0.17, 2, 0.36, TREAD);   // and two, then three, at the other
  for (const [e, v0, v1] of [[1, 8.3, 9.7], [-1, 8.3, 11.1]]) { const l = [[C + e * 16.2, v0], [C + e * 16.2, v1]]; kerbWall(l, 0.95, GREY, 0.24); around(l, (F, w) => lattice(F, -w, w, 0.95, 1.92)); }
  // The ramp beside the arch towards York Street: a low wall and a handrail on each side
  { const foot = [175.1, 8.75], head = [166.6, 10.4], l = Math.hypot(head[0] - foot[0], head[1] - foot[1]), d = [(head[0] - foot[0]) / l, (head[1] - foot[1]) / l], n = [-d[1], d[0]], up = (k) => 0.176 + 0.643 * k;
    for (const e of [-1, 1]) for (const f of [-1, 1]) {
      const o = 0.7 + f * 0.06, F = face(n[0] * e * f, n[1] * e * f, (foot[0] + head[0]) / 2 + n[0] * e * o, (foot[1] + head[1]) / 2 + n[1] * e * o), k = F.r[0] * d[0] + F.r[1] * d[1] > 0 ? 1 : -1, h = (s) => up(0.5 + (k * s) / l), band = (h0, h1, d1 = 0) => slab(F, [[[-l / 2, h(-l / 2) + h0], [l / 2, h(l / 2) + h0], [l / 2, h(l / 2) + h1], [-l / 2, h(-l / 2) + h1]]], -0.05, d1, h0 < 0 ? GREY : CREAM);
      band(-1.2, 0.14); if (near) { band(0.86, 0.92); band(0.5, 0.54); if (f > 0) for (let i = 0; i <= 5; i++) { const s = -l / 2 + 0.1 + ((l - 0.2) * i) / 5; bar(F, s - 0.025, s + 0.025, h(s) + 0.1, h(s) + 0.9, -0.06, 0, CREAM); } }
    } }
  // The planting bed in the middle, and the dark handrails on the steps
  { const p = [[2.6, 7.9], [3.6, 8.8], [3.6, 10.6], [2.6, 11.5], [-2.6, 11.5], [-3.6, 10.6], [-3.6, 8.8], [-2.6, 7.9], [2.6, 7.9]].map(([s, v]) => [C + s, v]); kerbWall(p, 0.72, GREY); }
  for (const s of [-6.3, -3.5, 0, 3.5, 6.3]) { const F = face(-1, 0, C + s, 17.7), r = [[-0.85, 1.32], [0.75, 1.8], [0.75, 1.86], [-0.85, 1.38]]; for (const f of [1, -1]) sheet(f > 0 ? F : face(1, 0, C + s, 17.7), [f > 0 ? r : r.map(([q, h]) => [-q, h]).reverse()], 0.025, IRON); if (near) for (const [v, h0, h1] of [[17.0, 0.4, 1.36], [18.4, PORCH, 1.82]]) block(C + s - 0.025, C + s + 0.025, v - 0.025, v + 0.025, h0, h1, IRON); }
}
