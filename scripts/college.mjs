// Four buildings on College Street, south of Chapel: the two theaters and the two glass towers at the boulevard.
// Called from landmarks.mjs, which lends its tools. Sizes come from photographs of 1926, 2024 and 2025, fitted to the state's
// 2023 heights. Signs, screens and posters are left blank. data/overrides/landmarks.json says what is guessed.

export function collegeStreet(id, t) {
  const { put, cut, near, low, tone, face, sheet, slab, bar, block, turned, wall, around, oblong, flight } = t;
  const brick = { made: 'brick' }, rough = { made: 'granite' }, stone = { made: 'stone' }, BRONZE = [0x34, 0x30, 0x2e], ROOF = [0x8d, 0x8c, 0x88], flip = (F) => ({ o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) });
  const spin = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0);
  /** A flat roof, or with `down` the underside of something. */
  const lid = (plan, h, c, down = false, made = null) => { for (const k of cut([plan])) put((spin(k) < 0 === !down ? k : [...k].reverse()).map(([a, v]) => [a, h, v]), c, made, made ? k.map(() => [0.5, 0.5, 1]) : undefined); };
  /** Plain walls and a roof over any plan. */
  function mass(plan, h0, h1, c, { made = null, top = ROOF, skip = [] } = {}) { const p = spin(plan) < 0 ? plan : [...plan].reverse(); around([...p, p[0]], (F, w, i) => { if (!skip.includes(i)) sheet(F, [oblong(-w, w, h0, h1)], 0, c, { made }); }); if (top) lid(p, h1, top); }
  /** Coloured glass in a grid of panes. */
  let lamp = 0;
  const glass = (F, s0, s1, h0, h1, c, across = 1, up = 1, d = 0) => { const n = ++lamp * 7 % 100; sheet(F, [oblong(s0, s1, h0, h1)], d, c, { made: 'tinted', panes: (s, h) => [((s - s0) / (s1 - s0)) * across, ((h - h0) / (h1 - h0)) * up, n] }); };
  /** Storeys of glass: a band over each floor's edge in a darker shade, then the windows. `fin` is a thin metal line at both. */
  function storeys(F, w, h0, pitch, n, clear, bandColour, pane, { band = 1.3, fin = null } = {}) {
    for (let i = 0; i < n; i++) { const h = h0 + i * pitch, k = Math.max(1, Math.round((2 * w) / pane)); glass(F, -w, w, h, h + band, bandColour, k); glass(F, -w, w, h + band, h + pitch, clear, k); if (fin && near) for (const x of [h, h + band]) bar(F, -w, w, x - 0.06, x + 0.06, 0, 0.16, fin); }
  }

  // ---- The Shubert Theatre: the lobby of 1984 in rough panels and dark glass, and the older brick theater behind it
  if (id === 'shubert-theater') {
    const PANEL = [0x9a, 0x8a, 0x7c], TAN = [0xc2, 0xa2, 0x76], RED = [0x9c, 0x66, 0x52], SMOKE = [0x30, 0x2a, 0x27], top = 10.8, soffit = 8.9;
    const L = [19.9, 81.6], R = [8.5, 94.5];
    // The roof band along the forecourt, with the glass set back under it
    around([L, R], (F, w) => {
      const set = -1.7, g0 = -w + 1.7, g1 = w - 1.35, glaze = { ...F, o: [F.o[0] + F.n[0] * set, F.o[1] + F.n[1] * set] };
      sheet(F, [oblong(-w, w, soffit, top)], 0, PANEL, rough); bar(F, -w, w, top - 0.12, top + 0.05, -0.2, 0.06, BRONZE);
      const at2 = (s, d) => [F.o[0] + F.r[0] * s + F.n[0] * d, F.o[1] + F.r[1] * s + F.n[1] * d];
      lid([at2(-w, 0), at2(w, 0), at2(w, set - 0.1), at2(-w, set - 0.1)], soffit, tone(PANEL, 0.55), true); sheet(face(0.85, -0.52, ...at2(-w, set / 2)), [oblong(-0.85, 0.85, soffit, top)], 0, PANEL, rough);
      sheet(glaze, [oblong(-w - 1.6, g0, low, soffit)], 0, PANEL, rough);                                  // the pier beside the tall stair
      for (const [h0, h1] of [[low, 2.5], [2.5, 5.7], [5.7, soffit]]) glass(glaze, g0, g1, h0, h1, SMOKE, 11);
      around([at2(g1, set), at2(w, 0)], (G, x) => sheet(G, [oblong(-x, x, low, soffit)], 0, PANEL, rough));  // the slanted pier at the street
      if (near) { for (const h of [2.5, 5.7]) bar(glaze, g0, g1, h - 0.06, h + 0.06, 0, 0.1, BRONZE); for (let i = 0; i <= 11; i++) { const s = g0 + ((g1 - g0) * i) / 11; bar(glaze, s - 0.05, s + 0.05, low, soffit, 0, 0.1, BRONZE); } }
      // The entrance: a low dark box with glass doors. The board over it is blank, and so is the ticket window
      bar(glaze, -3.5, 2.0, 2.3, 2.85, 0, 0.6, BRONZE); lid([at2(-3.5, set + 0.6), at2(2.0, set + 0.6), at2(2.0, set), at2(-3.5, set)], 2.85, BRONZE);
      wall(glaze, oblong(-3.5, 2.0, low, 2.3), [-2.95, -1.95, -0.75, 0.25, 1.35].map((s) => ({ s, half: 0.42, sill: 0.1, spring: 2.15, panes: [1, 1], tint: SMOKE, trim: BRONZE, plain: true, deep: 0.05 })), BRONZE, {}, 0.6);
      for (const e of [-1, 1]) { const q = at2(e < 0 ? -3.5 : 2.0, set + 0.3); sheet(face(F.r[0] * e, F.r[1] * e, ...q), [oblong(-0.3, 0.3, low, 2.85)], 0, BRONZE); }
      bar(glaze, -6.55, -5.6, low, 2.45, 0, 0.12, [0xb9, 0xb2, 0xa4]); if (near) bar(glaze, -6.35, -5.8, 0.95, 1.75, 0.12, 0.14, SMOKE);
      // The screen at the corner, dark
      slab({ ...F, o: at2(0, 0.5) }, [oblong(w - 1.75, w + 1.25, 5.0, 8.55)], -0.3, 0.12, [0x20, 0x21, 0x24]); slab({ ...F, o: at2(0, 0.62) }, [oblong(w - 1.62, w + 1.12, 5.12, 7.6)], 0, 0.02, [0x3a, 0x40, 0x4a]);
      { const B = flip({ ...F, o: at2(0, 0.2) }); sheet(B, [oblong(-w - 1.25, -w + 1.75, 5.0, 8.55)], 0, [0x20, 0x21, 0x24]); }
      if (near) bar(F, w - 1.05, w - 0.25, 0.4, 1.7, 0, 0.04, BRONZE);
    });
    around([[8.5, 94.5], [7.7, 94.6]], (F, w) => sheet(F, [oblong(-w, w, low, top)], 0, PANEL, rough));
    const S = face(-1, 0, 7.7, 99.45), W = 4.85;
    wall(S, oblong(-W, W, low, top), [{ s: 1.9, half: 2.35, sill: 5.6, spring: 8.9, panes: [4, 1], tint: SMOKE, trim: BRONZE, plain: true, deep: 0.25 }, { kind: 'solid', s: 1.9, half: 2.35, sill: 1.1, spring: 3.4, c: [0x55, 0x4c, 0x48], trim: BRONZE, plain: true, deep: 0.08 }], PANEL, rough);
    bar(S, -W, W, top - 0.12, top + 0.05, -0.2, 0.06, BRONZE); if (near) { bar(S, -0.45, 4.25, 6.55, 6.65, -0.24, -0.1, BRONZE); for (const s of [0.3, 3.4]) bar(S, s - 0.03, s + 0.03, 1.1, 3.4, -0.07, 0, PANEL); }
    sheet(face(0, 1, 20.65, 104.3), [oblong(-12.95, 12.95, low, top)], 0, PANEL, rough);
    lid([L, [8.5, 94.5], [7.7, 94.6], [7.7, 104.3], [33.6, 104.3], [33.6, 81.1], [21.9, 81.1], [21.9, 79.6]], top, ROOF);
    // Joints between the panels
    if (near) { const J = tone(PANEL, 1.18); bar(S, -W, W, 4.5, 4.54, 0, 0.012, J); bar(S, -1.0, -0.96, low, top, 0, 0.012, J); around([L, R], (F, w) => { for (const s of [-w / 3, w / 3]) bar(F, s - 0.02, s + 0.02, soffit, top - 0.12, 0, 0.012, J); }); }
    // The low part beside the garage, the tall stair beside the Taft, and the tan block over the lobby
    mass([[8.3, 104.3], [8.3, 112.3], [33.5, 112.3], [33.5, 104.3]], low, 4.8, PANEL, { made: 'granite' });
    mass([[21.9, 77.5], [21.9, 82.6], [28.1, 82.6], [28.1, 77.5]], low, 17.95, PANEL, { made: 'granite' });
    if (near) { const T = face(-1, 0, 21.9, 80.05); for (const h of [4.4, 9.0, 13.6]) bar(T, -2.55, 2.55, h, h + 0.04, 0, 0.012, tone(PANEL, 1.18)); bar(T, 0, 0.04, top, 17.9, 0, 0.012, tone(PANEL, 1.18)); }
    mass([[25.3, 84.5], [25.3, 91.9], [29.9, 91.9], [29.9, 84.5]], top, 13.9, TAN); { const F = face(-1, 0, 25.3, 88.2); glass(F, -3.3, 1.4, top + 0.3, 13.0, [0x86, 0x82, 0x76], 4, 1, 0.03); }
    // The old theater, in plain brick: its walls hardly show from the street
    for (const [a0, a1, v0, v1, h] of [[28.1, 35, 77.4, 95.4, 17.9], [35, 60.5, 77.4, 90, 19.1], [38, 60.7, 90, 95.4, 16.2], [33.6, 38, 90, 101.8, 15.5], [38, 60.9, 95.4, 101.8, 13.3], [34.2, 58.9, 101.8, 114.4, 23.85]]) { block(a0, a1, v0, v1, low, h, RED, { made: 'brick', top: ROOF }); if (near) block(a0 - 0.08, a1 + 0.08, v0 - 0.08, v1 + 0.08, h - 0.25, h + 0.1, tone(BRONZE, 1.6), { top: ROOF, under: true }); }
    block(33.8, 35.4, 88.2, 89.6, 17.8, 20.4, RED, { made: 'brick' });                                     // the chimney in the photograph
    // The raised walk beside the Taft, its steps and its railing
    const walk = 0.9; block(9.4, 21.9, 74.35, 76.45, low, walk, [0xa8, 0xa2, 0x96]); flight(face(-1, 0, 9.4, 75.4), -1.05, 1.05, 0, walk, 0.05, 5, 0.38, [0xa8, 0xa2, 0x96]);
    const G = face(0, 1, 15.65, 76.4); bar(G, -6.2, 6.2, walk + 0.86, walk + 0.92, -0.05, 0.02, BRONZE); if (near) for (let i = 0; i <= 62; i++) bar(G, -6.2 + i * 0.2 - 0.012, -6.2 + i * 0.2 + 0.012, walk, walk + 0.88, -0.03, 0, BRONZE);
  }

  // ---- The Palace, now a music hall: pale brick over a stone ground floor. 27 windows wide, seven of them over the canopy
  if (id === 'palace-theater') {
    const PALE = [0xe4, 0xca, 0x9c], LIME = [0xb9, 0xae, 0x9c], GREEN = [0x4e, 0x5f, 0x5b], DARK = [0x40, 0x42, 0x42], SMOKE = [0x36, 0x3b, 0x3c], BACK = [0xa6, 0x7a, 0x62], C = 86, W = 28.3, top = 17.9, foot = 5.05;
    const F = face(1, 0, -12.2, C), mid = Array.from({ length: 7 }, (_, i) => (i - 3) * 1.73), side = Array.from({ length: 10 }, (_, i) => 8.95 + i * 2.03), spots = [...side.map((s) => -s).reverse(), ...mid, ...side], rows = [5.2, 8.55, 11.9, 15.25];
    wall(F, oblong(-W, W, foot, top), spots.flatMap((s) => rows.map((h) => ({ s, half: 0.59, sill: h, spring: h + 2, panes: [1, 2], trim: DARK, plain: true, deep: 0.16 }))), PALE, brick);
    bar(F, -W, W, top - 0.2, top + 0.05, -0.3, 0.05, tone(LIME, 1.05)); bar(F, -W, W, foot - 0.25, foot, 0, 0.08, LIME);
    // Brick set at a slant between the windows, and flat brick piers beside the middle ones
    for (const s of spots) for (const h of near ? rows.slice(0, 3) : []) sheet(F, [[[s, h + 2.12], [s + 0.52, h + 2.68], [s, h + 3.24], [s - 0.52, h + 2.68]]], 0.02, tone(PALE, 1.13), brick);
    for (let i = 0; i <= 7; i++) bar(F, (i - 3.5) * 1.73 - 0.17, (i - 3.5) * 1.73 + 0.17, foot, 17.45, 0, 0.12, tone(PALE, 1.03), brick);
    // The ground floor: stone, a deep entrance, and shop windows in dark green frames. What each shop looks like is a guess
    const H = 6.4, B = -2.8, ceiling = 3.75;
    sheet(F, [oblong(-W, W, 3.95, foot)], 0, LIME, stone); for (const e of [-1, 1]) sheet(F, [oblong(Math.min(e * H, e * 8.3), Math.max(e * H, e * 8.3), low, 3.95)], 0, LIME, stone);
    for (const e of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const s0 = 8.3 + i * 5, s1 = s0 + 5, [x, y] = [Math.min(e * s0, e * s1), Math.max(e * s0, e * s1)]; sheet(F, [oblong(x, y, low, 0.55)], 0, GREEN); sheet(F, [oblong(x, y, 3.2, 3.95)], 0.05, GREEN); glass(F, x + 0.2, y - 0.2, 0.55, 3.2, SMOKE, 3); for (const p of [x, y - 0.2]) bar(F, p, p + 0.2, low, 3.95, -0.05, 0.1, GREEN); if (near) bar(F, x, y, 3.8, 4.0, 0, 0.22, GREEN); }
      const s = e * 7.45; if (near) { bar(F, s - 0.62, s + 0.62, 0.55, 2.95, 0, 0.09, DARK); bar(F, s - 0.52, s + 0.52, 0.65, 2.35, 0.09, 0.1, [0xb8, 0xbd, 0xc0]); }   // poster cases, empty
      sheet(face(0, e > 0 ? 1 : -1, -12.2 + B / 2, C - e * H), [oblong(B / 2, -B / 2, low, ceiling)], 0, GREEN);
    }
    wall(F, oblong(-H, H, low, ceiling), [-5.75, -4.95, -3.75, -2.65, -1.55, -0.15, 0.95, 2.05, 3.5, 4.6, 5.6].map((s) => ({ s, half: 0.37, sill: 0.2, spring: 2.15, panes: [1, 1], tint: SMOKE, trim: DARK, plain: true, deep: 0.05 })), GREEN, {}, B);
    lid([[-12.2, C - H], [-12.2 + B, C - H], [-12.2 + B, C + H], [-12.2, C + H]], ceiling, tone(GREEN, 0.9), true);
    // The canopy: three blank white boards, open underneath
    const plan = [[-12.2, C + 7.05], [-8.85, C + 4.2], [-8.85, C - 4.2], [-12.2, C - 7.05]];
    around(plan, (K, w) => { sheet(K, [oblong(-w, w, 3.5, 4.4)], 0, [0xec, 0xea, 0xe0]); bar(K, -w, w, 4.36, 4.5, -0.05, 0.08, DARK); bar(K, -w, w, 3.44, 3.55, -0.05, 0.04, DARK); if (near) for (const h of [3.83, 4.1]) bar(K, -w, w, h, h + 0.02, 0, 0.02, [0xb8, 0xb6, 0xae]); });
    lid(plan, 4.45, DARK); lid(plan, 3.46, [0x6c, 0x6e, 0x6a], true); if (near) for (const s of [-3.1, 3.1]) { const p = [[-12.15, 7.2], [-9.2, 4.5]]; put([[p[0][0], p[0][1], C + s - 0.03], [p[0][0], p[0][1], C + s + 0.03], [p[1][0], p[1][1], C + s + 0.03], [p[1][0], p[1][1], C + s - 0.03]], DARK, null); }
    // The other sides and what stands behind, plain, on the state's outlines
    for (const [p, q] of [[[-12.2, C - W], [-24.7, C - W]], [[-24.7, C - W], [-24.7, C + W]], [[-24.7, C + W], [-12.2, C + W]]]) around([p, q], (K, w) => sheet(K, [oblong(-w, w, low, top)], 0, BACK, brick));
    lid([[-12.2, C - W], [-24.7, C - W], [-24.7, C + W], [-12.2, C + W]], top - 0.3, ROOF);
    block(-26, -20, 69.5, 74.5, top - 0.4, 20.6, BACK, { made: 'brick', top: ROOF }); block(-25.2, -19.6, 102.6, 111, top - 0.4, 21.7, BACK, { made: 'brick', top: ROOF });
    mass([[-61.4, 94.4], [-58, 101.6], [-54.6, 108.8], [-52.9, 115.5], [-24.7, 114.3], [-24.7, 93], [-27.2, 93], [-28.5, 89.7], [-30.3, 86.4], [-32.3, 83.8], [-37.3, 78.1], [-43.7, 78.1], [-51.9, 87.7]], low, 16.4, BACK, { made: 'brick' });
    mass([[-37.5, 77], [-37, 78.4], [-32.3, 83.8], [-28.5, 89.7], [-27.2, 93], [-24.7, 93], [-24.7, 85.8], [-27.6, 80.8], [-31.6, 76.3], [-35.4, 74.5]], low, 11.6, BACK, { made: 'brick' });
    mass([[-31.1, 61.5], [-31.1, 74.8], [-31.6, 76.3], [-24.7, 85.8], [-24.7, 61.3]], low, 5.4, BACK, { made: 'brick' }); mass([[-29.8, 58.1], [-30.9, 59.5], [-29.9, 61.5], [-24.7, 61.4], [-24.7, 58]], low, 14.6, BACK, { made: 'brick' });
  }

  // ---- 100 College Street: a front of blue glass that folds inwards, on a dark frame, before a taller pale tower
  if (id === '100-college') {
    const BLUE = [0x3f, 0x66, 0x8c], DEEP = [0x35, 0x55, 0x74], CYAN = [0x7f, 0xb4, 0xb8], LINE = [0xb6, 0xbe, 0xc4], FRAME = [0x84, 0x88, 0x90], LOUVRE = [0x6e, 0x70, 0x76], PALE = [0xc6, 0xb9, 0xa4], SMOKE = [0x34, 0x44, 0x50];
    const f0 = 10.2, P = 4.1, N = 10, roof = f0 + N * P, S = [-17.6, 451], K = [-22.3, 420], E = [-18.2, 405], fold = [S, K, E], look = { fin: LINE };
    around([[-35.1, 451], S, K, E, [-26.7, 405]], (F, w) => { storeys(F, w, f0, P, N, BLUE, DEEP, 1.5, look); glass(F, -w, w, roof, roof + 1.1, CYAN, Math.max(1, Math.round(w / 0.75))); sheet(flip(F), [oblong(-w, w, roof, roof + 1.1)], 0.02, tone(DEEP, 0.9)); if (near) bar(F, -w, w, roof + 1.05, roof + 1.15, -0.1, 0.16, LINE); });
    lid([[-35.1, 451], S, K, E, [-26.7, 405], [-26.7, 446]], roof + 0.05, ROOF);
    // The frame under it, and the wide open entrance with its own canopy. Both boards are blank
    block(-22.6, -17.3, 404.8, 451.1, 9.1, f0, FRAME, { under: true }); block(-19, -17.3, 404.8, 405.6, 4.4, 9.1, FRAME); block(-21.9, -15.8, 403, 424, 3.75, 4.5, FRAME, { under: true });
    around([S, K, E], (F, w, i) => { const from = i ? -w : w - 7.7; glass(F, from, w, 4.5, 6.6, DEEP, Math.max(2, Math.round((w - from) / 1.5))); glass(F, from, w, 6.6, 9.1, BLUE, Math.max(2, Math.round((w - from) / 1.5))); });
    around([[-21.5, 405], [-26.7, 405]], (F, w) => glass(F, -w, w, low, f0, DEEP, 3, 3));
    const G = face(1, 0, -18.8, 439), D = face(1, 0, -21.5, 416); for (const [h0, h1, up] of [[low, 3.4, 1], [3.4, 9.1, 2]]) glass(G, -12, 12, h0, h1, h0 < 0 ? SMOKE : BLUE, 16, up); sheet(face(0, -1, -20.3, 427), [oblong(-1.6, 1.6, low, 9.1)], 0, FRAME); sheet(face(0, 1, -26.9, 451), [oblong(-8.2, 8.1, low, f0)], 0, PALE);
    if (near) { for (const h of [3.4, 6.2]) bar(G, -12, 12, h - 0.05, h + 0.05, 0, 0.1, FRAME); bar(G, -12, 12, low, 0.15, 0, 0.12, FRAME); }
    glass(D, -11, 11, low, 3.75, SMOKE, 14); bar(D, -5.6, -2.2, low, 2.75, 0, 0.12, FRAME); for (const s of [-4.7, -3.1]) glass(D, s - 0.68, s + 0.68, 0.1, 2.6, SMOKE, 2, 1, 0.14);
    // The glass corner to the north, and the tall tower behind
    const T = 62.5, low2 = 57;
    around([[-26.7, 405], [-26.7, 397.9], [-34.4, 397.9]], (F, w) => { storeys(F, w, low, (low2 - low) / 13, 13, BLUE, DEEP, 1.6, look); sheet(F, [oblong(-w, w, low2, T)], 0, LOUVRE); });
    { const F = face(1, 0, -26.7, 422); sheet(F, [oblong(4, 17, roof, T)], 0, LOUVRE); sheet(F, [oblong(-24, 4, roof, 56.6)], 0, LOUVRE); glass(F, -24, 4, 56.6, T, CYAN, 14); bar(F, -24, 4, 56.4, 56.8, 0, 3.3, FRAME); if (near) { for (let i = 0; i < 12; i++) bar(F, -23.6 + i * 2.45, -23.4 + i * 2.45, 55.9, 56.4, 0, 3.6, tone(FRAME, 1.15)); for (let i = 0; i < 10; i++) bar(F, -24, 17, 52.4 + i * 1.02, 52.44 + i * 1.02, 0, i < 4 ? 0.05 : 0.03, tone(LOUVRE, 0.8)); } }
    /** Pale bands and long rows of windows. */
    const ribbon = (F, w, h0, h1, n) => { const p = (h1 - h0) / n; for (let i = 0; i < n; i++) { const h = h0 + i * p; sheet(F, [oblong(-w, w, h, h + 1.55)], 0, PALE); glass(F, -w, w, h + 1.55, h + p, SMOKE, Math.max(1, Math.round((2 * w) / 1.55)), 1, near ? -0.12 : 0); if (near) bar(F, -w, w, h + 1.5, h + 1.58, -0.12, 0.06, tone(PALE, 1.1)); } sheet(F, [oblong(-w, w, h1, h1 + 0.9)], 0, PALE); };
    around([[-34.4, 395.3], [-87.9, 395.3], [-87.9, 451], [-35.1, 451]], (F, w) => { glass(F, -w, w, low, 9.6, SMOKE, Math.round(w / 1.6), 2); ribbon(F, w, 9.6, 55.6, 11); }); sheet(face(1, 0, -34.4, 396.6), [oblong(-1.3, 1.3, low, 56.5)], 0, PALE);
    lid([[-34.4, 395.3], [-87.9, 395.3], [-87.9, 451], [-35.1, 451], [-35.1, 398]], 56.4, ROOF);
    around([[-26.7, 446], [-26.7, 397.9], [-87.4, 397.9], [-87.4, 446], [-26.7, 446]], (F, w, i) => { if (i) sheet(F, [oblong(i === 1 ? -w + 7.7 : -w, w, 56.4, T)], 0, LOUVRE); }); lid([[-26.7, 397.9], [-87.4, 397.9], [-87.4, 446], [-26.7, 446]], T, ROOF);
    block(-82, -37, 404, 441, T, 65.2, LOUVRE, { top: ROOF });
  }

  // ---- 101 College Street: glass along the boulevard, tan clay panels along College, a glass base that stands forward
  if (id === '101-college') {
    const BLUE = [0x3a, 0x5a, 0x7a], DEEP = [0x31, 0x4c, 0x66], SMOKE = [0x3c, 0x40, 0x42], TAN = [0xcf, 0xaa, 0x82], BROWN = [0x66, 0x53, 0x4e], SCREEN = [0x63, 0x66, 0x6e], TIMBER = [0xa6, 0x76, 0x52], STEEL = [0x8e, 0x92, 0x96], EDGE = [0x3a, 0x3c, 0x40], GRANITE = [0x86, 0x84, 0x84];
    const base = 11.2, over = 15.7, P = 4.514, top = 47.3, north = (a) => 405.7 + 0.1126 * (a - 19.3), A = 19.3, V = 415.8, west = (v) => 11.6 + 0.04 * (v - V), far = 459.1;
    // The base along the boulevard
    around([[113.5, 415], [A, 404.45], [A, V]], (F, w) => { const k = Math.round(w / 0.85); for (const [h0, h1] of [[low, 5.7], [5.7, base]]) glass(F, -w, w, h0, h1, SMOKE, k); bar(F, -w, w, base - 0.35, base + 0.05, -0.1, 0.12, EDGE); if (near) bar(F, -w, w, 5.6, 5.8, 0, 0.1, EDGE); bar(F, -w, w, low, -0.02, 0, 0.1, GRANITE); });
    glass(face(1, 0, 113.2, 424.5), -9.5, 9.5, low, base, SMOKE, 11, 2); lid([[113.5, 415], [A, 404.45], [A, V], [40, V], [107, 434], [113.2, 434]], base, ROOF);
    // The glass block over it, with a gap between
    around([[109, north(109) + 0.8], [A + 0.8, 406.6], [A + 0.8, V]], (F, w) => glass(F, -w, w, base, over, DEEP, Math.round(w / 0.75)));
    around([[109, north(109)], [A, 405.7], [A, V]], (F, w) => { storeys(F, w, over, P, 7, BLUE, DEEP, 1.5, { band: 1.15, fin: near ? EDGE : null }); bar(F, -w, w, over - 0.25, over, -0.9, 0.1, EDGE); bar(F, -w, w, top - 0.05, top + 0.2, -0.3, 0.08, EDGE); });
    sheet(face(0, -1, A + 0.45, V), [oblong(-0.45, 0.45, base, over)], 0, BROWN);
    lid([[109, north(109)], [A, 405.7], [A, V], [109, V + 10]], over - 0.25, EDGE, true);
    /** Tan panels with windows of two widths. Which windows are wide on each floor is a guess: the photographs show no simple rule. */
    const PLAN = ['WWNWWWWN', 'NWWWNWWW', 'WNWWWNWW', 'WWWNWNWW', 'NWNWWWWW', 'WWWWNWWN', 'WNWWWWNW', 'NWWNWWWW'];
    const clay = (F, w, corner, seed = 0) => {
      const open = []; for (let r = 0; r < 8; r++) {
        const h = base + r * P + 0.85, s0 = -w + (corner ? 3.3 : 0), room = w - s0, want = Math.max(1, Math.round(room / 4.75)), row = Array.from({ length: want }, (_, i) => PLAN[(r + seed) % 8][i % 8]), wide = (k) => (k === 'W' ? 3.4 : 1.5), gap = (room - row.reduce((s, k) => s + wide(k), 0)) / (want + 0.5);
        if (corner) open.push({ s: -w + 1.5, half: 1.35, sill: h, spring: h + 3.05, panes: [3, 1], tint: BLUE, trim: EDGE, plain: true, deep: 0.2 });
        let s = s0 + gap * 0.25; for (const k of row) { const half = wide(k) / 2; open.push({ s: s + half, half, sill: h, spring: h + 3.05, panes: [k === 'W' ? 4 : 2, 1], tint: BLUE, trim: EDGE, plain: true, deep: 0.2, k }); s += 2 * half + gap; }
      }
      wall(F, oblong(-w, w, base, top), open, TAN); if (near) for (const o of open) if (o.k === 'W') bar(F, o.s - 0.32, o.s + 0.32, o.sill, o.spring, -0.2, -0.12, EDGE); bar(F, -w, w, top - 0.05, top + 0.15, -0.3, 0.06, EDGE);
    };
    const Wn = [west(V), V], Ws = [west(far), far], SE = [97.8, 467];
    around([Wn, Ws, SE, [106.9, 431.8]], (F, w, i) => clay(F, w, !i, i * 3)); around([[106.9, 431.8], [109, north(109)]], (F, w) => storeys(F, w, base, (top - base) / 8, 8, BLUE, DEEP, 1.5, { band: 1.15 }));
    { const F = face(0, -1, (Wn[0] + A) / 2, V), w = (A - Wn[0]) / 2; wall(F, oblong(-w, w, base, top), Array.from({ length: 8 }, (_, r) => ({ s: w - 1.3, half: 1.15, sill: base + r * P + 0.85, spring: base + r * P + 3.9, panes: [2, 1], tint: BLUE, trim: EDGE, plain: true, deep: 0.2 })), TAN); sheet(F, [oblong(-w, w, 8.6, base)], 0.04, BROWN); }
    lid([Wn, Ws, SE, [106.9, 431.8], [109, north(109)], [A, 405.7], [A, V]], top, ROOF);
    // The ground floor along College: an open corner under the building, then tall windows between brown piers
    const R = 423.8, In = 17.5; around([[west(R), R], Ws, SE, [106.9, 431.8]], (F, w, i) => {
      sheet(F, [oblong(-w, w, 8.6, base)], 0.04, BROWN); const n = Math.round((2 * w) / 5), p = (2 * w) / n; glass(F, -w, w, low, 8.6, SMOKE, n * 3, 3, -0.15); if (!i || near) for (let k = 0; k <= n; k++) { const s = -w + k * p; bar(F, Math.max(-w, s - 0.45), Math.min(w, s + 0.45), low, 8.6, -0.15, 0.04, BROWN); }
    });
    around([Wn, [west(R), R]], (F, w) => sheet(F, [oblong(-w, w, 8.6, base)], 0.04, BROWN)); sheet(face(0, -1, (west(R) + In) / 2, R), [oblong(-(In - west(R)) / 2, (In - west(R)) / 2, low, 8.6)], 0, TIMBER); glass(face(-1, 0, In, (V + R) / 2), -4, 4, low, 8.6, SMOKE, 5, 3); glass(face(0, -1, (In + A) / 2, V), -0.9, 0.9, low, 8.6, SMOKE, 1, 3);
    lid([Wn, [west(R), R], [In, R], [In, V]], 8.6, TIMBER, true); lid([Wn, [west(R), R], [A, R], [A, V]], base - 0.02, ROOF, true); turned(13.1, 416.9, [[low, 0.42], [8.6, 0.42]], near ? 14 : 6, STEEL);
    // The glass canopy: a steel edge, ribs and glass. Its board is blank
    const c0 = 14.9, v0 = 405.8, v1 = 416.6; bar(face(-1, 0, c0, (v0 + v1) / 2), (v0 - v1) / 2, (v1 - v0) / 2, 5.55, 6.05, -0.15, 0, STEEL); sheet(face(1, 0, c0 + 0.15, (v0 + v1) / 2), [oblong((v0 - v1) / 2, (v1 - v0) / 2, 5.55, 6.05)], 0, STEEL);
    for (const down of [false, true]) lid([[c0 + 0.1, v0], [c0 + 0.1, v1], [A, v1], [A, v0]], down ? 5.86 : 5.9, [0x74, 0x92, 0x9c], down); for (let i = 0; i <= (near ? 7 : 1); i++) { const v = v0 + ((v1 - v0) * i) / (near ? 7 : 1); block(c0, A, v - 0.05, v + 0.05, 5.6, 5.86, EDGE, { under: true }); }
    // Steps up from the boulevard to the entrance, and the railing beside them. The way in from College Street is level
    const N = face(0, -1, 17.3, 405.5); block(15.4, A, 405.5, 405.9, low, 0.02, GRANITE); flight(N, -1.9, 1.9, 0, 0.02, -1.65, 10, 0.32, GRANITE); bar(N, -1.9, 1.9, low, -1.6, 0, 3.2, tone(GRANITE, 0.95)); block(16.62, 16.92, 405.9, 411.8, low, 0.12, GRANITE);
    const rail = face(-1, 0, 16.77, 408.85); bar(rail, -2.95, 2.95, 0.98, 1.03, -0.03, 0.03, STEEL); if (near) for (let i = 0; i <= 5; i++) bar(rail, -2.95 + i * 1.18 - 0.025, -2.95 + i * 1.18 + 0.025, 0.1, 1.0, -0.025, 0.025, STEEL);
    // The grey screen round the machines on the roof
    mass([[21.8, 412.9], [21.8, 421.6], [15.4, 421.6], [16.3, 457], [95, 465], [102, 436], [104, 422.2]], top, 56.9, SCREEN);
  }
}
