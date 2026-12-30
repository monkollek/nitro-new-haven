// Four buildings on and near York Street: Rudolph Hall with the Loria Center, the Repertory Theatre, the art gallery and Harkness
// Tower. Called from landmarks.mjs, which lends its tools. Sizes come from photographs of 2006 to 2025, fitted to the state's 2023
// heights, outlines and aerial photo. Names, signs, banners, shields and statues are left out. data/overrides/landmarks.json says
// what is guessed. a runs along Chapel Street and v across it (minus is north). h is the height above that building's base.

import { plans } from './plans.mjs';

export function yorkFour(id, t) {
  if (!['rudolph-hall', 'repertory-theatre', 'art-gallery', 'harkness-tower'].includes(id)) return;
  const { put, near, low, tone, face, at, sheet, slab, bar, block, turned, shrink, wall, shape, disc, oblong } = t;
  const WHITE = [0xdc, 0xd6, 0xc8], ROOF = [0xa8, 0xa4, 0x9a], BLACK = [0x34, 0x33, 0x32], METAL = [0x9d, 0xa2, 0xa2];
  const { spin, lid, walk, prism, win, every, lowWall } = plans(t, WHITE, ROOF);
  const box = (a0, a1, v0, v1) => [[a0, v0], [a0, v1], [a1, v1], [a1, v0]], stone = { made: 'stone' }, brick = { made: 'brick' };
  const up = (p) => (spin(p.map(([a, , v]) => [a, v])) < 0 ? p : [...p].reverse());
  const behind = (F) => ({ o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) });
  /** The ring of stones round an arch, in one or two colours by turns. */
  function hood(F, w, thick, d, colours) {
    const n = near ? 12 : 6, k = (w.half + thick) / w.half, a = shape(w, n).slice(2), b = shape({ ...w, half: w.half + thick, rise: w.rise * k + (w.pointed ? thick * 0.4 : 0) }, n).slice(2);
    for (let i = 0; i + 1 < a.length; i++) {
      put([a[i], b[i], b[i + 1], a[i + 1]].map((p) => at(F, ...p, d)), colours[i % colours.length], null);
      if (near) put([at(F, ...b[i], d), at(F, ...b[i], 0), at(F, ...b[i + 1], 0), at(F, ...b[i + 1], d)], tone(colours[i % colours.length], 0.9), null);
    }
  }
  /** Two sloping edges that meet in a point, standing proud of the wall. */
  function rake(F, s, half, eave, ridge, thick, d0, d1, c) {
    slab(F, [[[s, ridge - thick], [s + half, eave - thick * 0.6], [s + half, eave], [s, ridge]]], d0, d1, c);
    slab(F, [[[s - half, eave - thick * 0.6], [s, ridge - thick], [s, ridge], [s - half, eave]]], d0, d1, c);
  }

  if (id === 'rudolph-hall') { rudolph(); return loria(); }
  return id === 'repertory-theatre' ? theatre() : id === 'art-gallery' ? gallery() : tower();

  // ---- Rudolph Hall, on York Street at Chapel Street: rough grey-brown concrete towers with bands of dark glass between them
  function rudolph() {
    const ROUGH = [0xb4, 0xa2, 0x8c], PALE = [0xc6, 0xb9, 0xa6], FRAME = [0x37, 0x35, 0x33], joints = [3, 6.9, 11.1, 15.1, 18.8, 22.5, 26.4];
    const rough = (h1) => { const r = []; let h = low; if (near) for (const j of joints) if (j < h1 - 0.3) { r.push([h, j, ROUGH], [j, j + 0.09, tone(ROUGH, 0.62)]); h = j + 0.09; } r.push([h, h1 + 1, ROUGH]); return { made: 'granite', bands: r }; };
    const con = (a0, a1, v0, v1, h1, h0 = low) => { const p = box(a0, a1, v0, v1); walk([...p, p[0]], (F, w) => sheet(F, [oblong(-w, w, h0, h1)], 0, ROUGH, rough(h1))); lid(p, h1, tone(ROUGH, 1.12)); if (h0 > low) lid(p, h0, tone(ROUGH, 0.7), true); };
    const pale = (a0, a1, v0, v1, h0, h1) => block(a0, a1, v0, v1, h0, h1, PALE, { under: true });
    const dark = (s, half, h0, h1, across, tall = 1, more = {}) => win(s, half, h0, h1, [across, tall], { trim: FRAME, ...more });
    /** A row of small openings under a beam along the top of a wall. */
    const slots = (F, s0, s1, h0, h1) => { const n = Math.round((s1 - s0) / 1.95), g = (s1 - s0) / n; for (let i = 0; i < n; i++) sheet(F, [oblong(s0 + i * g + 0.25, s0 + (i + 1) * g - 0.25, h0, h1)], 0.02, tone(FRAME, 0.9)); bar(F, s0, s1, h1, h1 + 0.6, 0, 0.12, PALE); };
    /** A box of glass that stands out from the wall, with a pale strip between each two storeys. */
    const oriel = (a0, a1, v0, v1) => {
      const k = 0.1, p = box(a0, a1, v0, v1); let h = 6.6;
      for (const [g0, g1] of [[7.3, 10], [11.1, 13.9], [15, 17.5], [18.2, 19]]) { pale(a0 - k, a1 + k, v0 - k, v1 + k, h, g0); walk([...p, p[0]], (F, w) => sheet(F, [oblong(-w, w, g0, g1)], 0, FRAME, { made: 'glass', panes: (s, y) => [((s + w) / (2 * w)) * Math.max(1, Math.round(w * 1.6)), (y - g0) / (g1 - g0), 7] })); h = g1; }
      pale(a0 - k, a1 + k, v0 - k, v1 + k, 19, 19.6);
    };
    // The tall end at the corner of the two streets: two piers with a hollow between them, and the long bar behind
    con(-293.6, -292.1, -3.1, -0.6, 27.9); con(-293.6, -292.1, -7.6, -6, 27.9); con(-295.5, -293.1, -7.4, -0.7, 26); for (const h of [21.7, 25]) pale(-293.2, -292.7, -6, -3.1, h, h + 0.6);
    con(-323.8, -295.5, -7.2, -1.2, 22.3); con(-323.8, -293.6, -7.2, -1.2, 26.6, 22.3);
    pale(-302, -295.5, -1.3, -0.9, 22.2, 22.8); pale(-309, -293.8, -7.5, -7.1, 22.2, 22.8);
    slots(face(0, 1, -299.5, -1.2), -8, 5.8, 25.3, 26); slots(face(0, -1, -302, -7.2), -8, 8, 25.3, 26);
    sheet(face(0, 1, -298, -1.2), [oblong(-2.4, 2.4, 19.7, 22.1)], 0.03, tone(FRAME, 0.8)); sheet(face(0, -1, -296.5, -7.2), [oblong(-2.6, 0.9, 19.7, 22.1)], 0.03, tone(FRAME, 0.8));
    // Chapel Street: a pair of piers, glass boxes beside them, and long bands of glass further along
    con(-305, -303.7, -1.2, 2, 24.4); con(-302.2, -300.5, -1.2, 2, 24.4); con(-303.7, -302.2, -1.2, 1.3, 22.5); pale(-303.7, -302.2, 1.2, 1.6, 21.6, 22.2); sheet(face(0, 1, -302.95, 1.3), [oblong(-0.5, 0.5, 2.5, 7.3)], 0.03, FRAME);
    { const F = face(0, 1, -298, -0.65); wall(F, oblong(-2.5, 2.5, low, 6.4), [win(-1.4, 0.75, 0.02, 2.3, [1, 1], { kind: 'door', c: FRAME, deep: 0.6 })], ROUGH, rough(6.4)); bar(F, -2.5, 2.5, 2.65, 3.8, 0, 0.6, PALE); lid(box(-300.5, -295.5, -1.2, -0.65), 6.4, PALE); }
    wall(face(0, 1, -298, -0.4), oblong(-2.5, 2.5, 6.4, 19.6), [dark(-1.75, 0.65, 7.3, 13.6, 1, 2), dark(-1.75, 0.65, 14.6, 19, 1, 2)], ROUGH, { made: 'granite' }); oriel(-299, -295.5, -1, 0.8);
    { const F = face(0, 1, -314.4, -0.4), w = 9.4, rows = [[7.6, 9.4], [10.8, 13.1], [13.9, 16.1], [17.4, 20.4]];
      wall(F, oblong(-w, w, low, 24.4), [dark(0, w - 0.3, 6.1, 6.9, 1), ...rows.map(([a, b]) => dark(0, w - 0.3, a, b, 14, 1, { deep: 0.3 }))], ROUGH, rough(24.4)); lid(box(-323.8, -305, -1.2, -0.4), 24.4, PALE);
      for (const [a, b] of [[6.9, 7.6], [9.4, 10.8], [13.1, 13.9], [16.1, 17.4], [20.4, 22.9]]) sheet(F, [oblong(-w + 0.3, w - 0.3, a, b)], 0.03, PALE); slots(F, -w + 0.3, w - 0.3, 23.1, 23.8); }
    lowWall([[-305, 1.8], [-323.7, 5.6]], 2, ROUGH, 0.4, { made: 'granite' });
    // The tower at the far end of Chapel Street, a slot down its middle
    con(-331, -323.8, -18.6, 5.2, 28); con(-331, -328.2, 5.2, 6.2, 29.2); con(-327.5, -323.8, 5.2, 6.2, 29.2); pale(-328.4, -327.3, 5.2, 5.8, 25.6, 27.2); sheet(face(0, 1, -327.85, 5.2), [oblong(-0.35, 0.35, 0.5, 25.6)], 0.03, tone(FRAME, 0.9));
    con(-337.6, -331, -7.3, -0.1, 26.9); con(-337, -310.5, -24.6, -18, 26.6); con(-323.8, -310.5, -18.2, -7.2, 27.4); con(-343.6, -326.6, -33, -27.9, 31.2); con(-330.3, -325.2, -27.9, -24.6, 27);
    // York Street: the hollow middle with its tall windows, and the planter that the bicycles stand against
    { const F = face(1, 0, -298.5, -12.4), w = 5; con(-310.5, -299.6, -17.5, -7.2, 22);
      wall(F, oblong(-w, w, low, 23.4), [[2.9, 6, 1], [6.9, 10.8, 2], [11.6, 16.4, 1], [16.7, 17.7, 1]].map(([a, b, n]) => dark(0, w - 0.25, a, b, 5, n, { deep: 0.35 })), ROUGH, rough(23.4)); lid(box(-299.6, -298.5, -17.4, -7.4), 23.4, PALE); sheet(face(-1, 0, -299.6, -12.4), [oblong(-w, w, 21.9, 23.4)], 0, ROUGH);
      for (const [a, b] of [[1.9, 2.9], [6, 6.9], [10.8, 11.6]]) sheet(F, [oblong(-w, w, a, b)], 0.03, PALE); slots(F, -w, w, 21, 22.8);
      con(-298.5, -296.5, -17.4, -7.5, 1.9); pale(-298.5, -295.9, -17.6, -7.6, 1.9, 2.3); block(-297.9, -296.5, -16.8, -8.2, 2.3, 2.62, [0x5c, 0x74, 0x48]); }
    con(-310.5, -298.8, -24.8, -17.4, 23.6); oriel(-298.3, -294.8, -8, -7.2);
    // The lower pair of piers beside the steps
    con(-297.8, -294.1, -19.6, -18, 18.8); con(-297.8, -294.1, -24.8, -22.9, 18.8); con(-298.9, -294.9, -24.6, -17.6, 17.9); pale(-295, -294.5, -22.9, -19.6, 16.9, 17.7); pale(-297.5, -295.4, -17.6, -17, 16.4, 17.9); oriel(-298.3, -295.2, -25.5, -24.6);
    // The steps up between the two halves. The lowest ones spread out along the sidewalk
    for (let i = 0; i < 5; i++) block(-297.6, -292.4 - i * 0.36, -28.9, -21.2 - i * 0.85, low, (i + 1) * 0.17, tone(PALE, i % 2 ? 0.86 : 0.94));
    for (let n = near ? 13 : 4, i = 0; i < n; i++) block(-304, -296.6 - (i * 4.6) / n, -28.8, -25, low, 0.85 + ((i + 1) * 2.2) / n, tone(PALE, i % 2 ? 0.8 : 0.88));
    wall(face(1, 0, -304, -26.9), oblong(-1.9, 1.9, 2.9, 23.6), [dark(0, 1.6, 3.05, 7.3, 4, 2)], ROUGH, rough(23.6)); lid(box(-310.5, -304, -28.8, -24.8), 23.6, PALE);
    if (near) for (const [a0, a1, h0, h1] of [[-292.6, -296.4, 1.05, 1.8], [-296.4, -301.2, 1.8, 4]]) walk([[a0, -25.6], [a1, -25.6]], (F, w) => {
      for (const G of [F, behind(F)]) { const e = G === F ? 1 : -1, l = e > 0 ? h0 : h1, r = e > 0 ? h1 : h0; sheet(G, [[[-w, l - 0.05], [w, r - 0.05], [w, r], [-w, l]]], 0.02, BLACK); sheet(G, [oblong(-w - 0.02, -w + 0.02, l - 1, l)], 0.02, BLACK); sheet(G, [oblong(w - 0.02, w + 0.02, r - 1, r)], 0.02, BLACK); }
    });
    // The tallest tower, north of the steps
    con(-294.7, -292.7, -33.8, -29, 26.3); con(-306.5, -294.7, -33.8, -28.8, 29.5); con(-311.5, -306.5, -33.5, -28.5, 32.4);
    con(-296.8, -294.9, -28.9, -27.6, 30.7, 7.4); pale(-297, -294.7, -28.95, -27.5, 7.1, 7.5); block(-295.2, -294.9, -27.85, -27.55, low, 7.1, PALE);
    sheet(face(1, 0, -294.7, -31.5), [oblong(-1.6, 1.4, 26.8, 28.5)], 0.03, FRAME, { made: 'glass', panes: (s, h) => [s + 2, (h - 26.8) / 1.7, 3] }); pale(-295.4, -293.6, -33, -29.8, 28.5, 29.4); if (near) for (const h of [26.75, 27.2]) block(-292.95, -292.9, -33.6, -29.2, h, h + 0.05, BLACK, { under: true });
  }

  // ---- The Loria Center, beside it: dark grey metal with a curved bay of glass, and a big block of pale limestone above the sidewalk
  function loria() {
    const LIME = [0xd3, 0xca, 0xb8], ZINC = [0x7e, 0x86, 0x90], FRAME = [0x8f, 0x95, 0x98], rows = [[12.8, 14.6], [16.6, 18.3], [20.3, 22.1]];
    const seams = (F, w, h0, h1, skip = []) => { if (near) for (let s = -w + 0.3; s < w; s += 0.6) if (!skip.some(([a, b]) => s > a && s < b)) sheet(F, [oblong(s - 0.018, s + 0.018, h0, h1)], 0.015, tone(ZINC, 0.72)); };
    const zinc = (plan, h0, h1, holes = () => [], lined = true) => {
      const p = spin(plan) < 0 ? plan : [...plan].reverse();
      walk([...p, p[0]], (F, w) => { const g = holes(F, w) || []; wall(F, oblong(-w, w, h0, h1), g, ZINC); if (lined) seams(F, w, h0, h1, g.map((k) => [k.s - k.half - 0.05, k.s + k.half + 0.05])); });
      lid(p, h1, ROOF); if (h0 > low) lid(p, h0, tone(ZINC, 0.7), true);
    };
    const pane = (s, half, h0, h1, n, more = {}) => win(s, half, h0, h1, n, { trim: FRAME, ...more }), east = (F) => F.n[0] > 0.9;
    // The limestone block, which hangs over the glass at street level
    const L = [[-299.8, -57], [-299.8, -43.3], [-295.6, -43.3], [-293.2, -44.6], [-293.2, -57]];
    walk([...L, L[0]], (F, w) => {
      if (!east(F)) return sheet(F, [oblong(-w, w, 6.75, 24.6)], 0, LIME, stone);
      const zone = { kind: 'panel', s: -1.65, half: 1.72, sill: 12.7, spring: 22.25, deep: 0.3, inner: rows.flatMap(([a, b]) => [pane(-2.65, 0.66, a, b, [2, 1]), pane(-0.65, 0.66, a, b, [2, 1])]) };
      wall(F, oblong(-w, w, 6.75, 24.6), [zone, ...rows.map(([a, b]) => pane(w - 0.62, 0.6, a, b, [1, 1]))], LIME, stone);
      for (const [a, b] of [[14.7, 16.5], [18.4, 20.2]]) { sheet(F, [oblong(-3.36, 0.06, a, b)], near ? -0.28 : 0.02, METAL); sheet(F, [oblong(w - 1.22, w, a, b)], 0.02, METAL); }
    });
    lid(L, 24.6, ROOF); lid(L, 6.75, tone(LIME, 0.75), true);
    zinc(box(-299.8, -294, -54.6, -43.3), low, 6.75, (F, w) => east(F) && Array.from({ length: 4 }, (_, i) => pane(-w + (i + 0.5) * (w / 2), w / 4 - 0.06, 0.1, 2.35, [2, 3])));
    zinc(box(-306, -299.8, -57, -43.3), low, 24.4, () => [], false);
    // The tall metal part with a wall of glass at its foot
    zinc(box(-300, -295.6, -43.3, -39.6), low, 23, (F, w) => east(F) && [pane(w - 1.75, 1.6, 0.1, 9.7, [3, 12]), ...rows.map(([a, b]) => pane(w - 0.85, 0.78, a - 0.3, b - 0.3, [2, 1]))]);
    // The curved bay above the entrance
    const n = near ? 6 : 3, bay = [[-300, -34.9], ...Array.from({ length: n + 1 }, (_, i) => { const q = (Math.PI / 2) * (1 - i / n); return [-297 + 2.4 * Math.cos(q), -36.8 + 1.9 * Math.sin(q)]; }), [-294.6, -39.6], [-300, -39.6]];
    zinc(bay, 6.4, 15.9, (F, w) => (F.n[0] > 0.2 ? [pane(0, w - 0.03, 7.6, 13.5, [Math.max(1, Math.round(w * 1.6)), 9], { deep: 0.05 })] : []), false);
    { const F = face(1, 0, -297.2, -37.25), w = 2.35; wall(F, oblong(-w, w, low, 6.4), [win(0.2, 1.15, 0.02, 2.25, [3, 1], { kind: 'door', c: METAL }), pane(-0.3, 1.8, 3.8, 5.6, [3, 1])], ZINC); seams(F, w, 2.4, 3.7); bar(F, -1.1, 1.5, 2.25, 2.4, 0, 0.1, METAL); }
    zinc(box(-306, -300, -43.3, -33.9), low, 24, (F) => east(F) && [pane(1.4, 1, 17, 19, [1, 4])]);
    wall(face(1, 0, -297.2, -34.35), oblong(-0.55, 0.55, low, 17.9), [[0.1, 3.6], [4.6, 7.2], [8.2, 10.9], [12, 14.6], [15.4, 17.5]].map(([a, b]) => pane(0, 0.48, a, b, [1, 1])), METAL); lid(box(-300, -297.2, -34.9, -33.8), 17.9, ROOF);
    // What stands behind: only its heights are known
    for (const [p, h0, h1] of [[box(-318.5, -306, -55.8, -36), low, 31.5], [box(-318.3, -312, -49.5, -40.8), 31.5, 32.7], [box(-333.5, -318.5, -54, -47.5), low, 11.8], [box(-329.8, -309, -47.5, -34.2), low, 12.8], [box(-344.4, -329.8, -38.4, -33), low, 27.1]]) zinc(p, h0, h1, () => [], false);
  }

  // ---- The Repertory Theatre, once a church, on Chapel Street at York Street: red brick with brown and yellow stone
  function theatre() {
    const RED = [0xb0, 0x82, 0x6f], BROWN = [0x70, 0x5f, 0x56], YELLOW = [0xcd, 0xb6, 0x8b], SLATE = [0x55, 0x5d, 0x69], DOOR = [0xa8, 0x26, 0x2e], STEP = [0xc9, 0xc1, 0xb1], two = [BROWN, YELLOW];
    const M = -259.1, HALF = 9.5, EAVE = 12.5, RIDGE = 23.1, V0 = 21.7, V1 = 51.2, foot = (h1) => ({ made: 'brick', bands: [[low, 1.1, BROWN], [1.1, h1 + 1, RED]] });
    const lancet = (s, half, sill, spring, rise, more = {}) => ({ s, half, sill, spring, rise, pointed: true, tint: WHITE, panes: [2, 4], deep: 0.2, plain: true, ...more });
    const louvres = (sill, n) => lancet(0, 0.95, sill, 19.6, 1.8, { kind: 'slats', trim: BROWN, tint: null, panes: [1, n], deep: 0.3 });
    /** An opening under a pointed arch, filled with pale stone. `doorway` hangs a pair of red doors in it, with a brown gable above. */
    const arch = (s, k) => ({ s, half: k.half, sill: k.sill, spring: k.spring, rise: k.rise, pointed: true, kind: 'solid', c: WHITE, deep: 0.28, plain: true });
    function doorway(F, s, k) {
      const d = near ? -0.26 : 0.03; hood(F, arch(s, k), k.ring ?? 0.4, 0.06, two);
      sheet(F, [oblong(s - k.half + 0.12, s + k.half - 0.12, k.sill, k.spring - 0.1)], d, DOOR, { made: 'door', panes: (x, h) => [(x - s + k.half) / k.half, (h - k.sill) / (k.spring - k.sill), 11] });
      if (near) sheet(F, [disc(s, k.spring + k.rise * 0.36, k.half * 0.4, 12)], d, BLACK);
      rake(F, s, k.wide, k.eave, k.peak, 0.42, 0, 0.35, BROWN);
    }
    const crosses = (F, s0, s1, h) => { if (near) for (let s = s0; s <= s1; s += 0.62) { sheet(F, [oblong(s - 0.2, s + 0.2, h - 0.07, h + 0.07)], 0.02, YELLOW); sheet(F, [oblong(s - 0.07, s + 0.07, h - 0.2, h + 0.2)], 0.025, YELLOW); } };
    // The gabled front
    const front = face(0, -1, M, V0), big = lancet(0, 1.5, 9.6, 12.7, 2.8, { panes: [3, 5] }), small = lancet(4.55, 0.36, 4.8, 6.1, 0.55), gable = [[-HALF, low], [HALF, low], [HALF, EAVE], [0, RIDGE], [-HALF, EAVE]], CUT = -6.4, HC = RIDGE + ((RIDGE - EAVE) * CUT) / HALF; // the little tower stands in front of the wall beyond CUT
    wall(front, [[CUT, low], [HALF, low], [HALF, EAVE], [0, RIDGE], [CUT, HC]], [big, small, win(4.55, 0.42, 0.15, 2.5, [1, 1], { kind: 'door', c: DOOR })], RED, foot(RIDGE));
    hood(front, big, 0.6, 0.08, two); hood(front, small, 0.22, 0.05, two); sheet(front, [[[-HALF, EAVE], [CUT, EAVE], [CUT, HC]]], 0, RED, brick); for (const [q, h] of [[HALF + 0.1, EAVE], [CUT, HC + 0.25]]) slab(front, [q > 0 ? [[0, RIDGE - 0.5], [q, h - 0.45], [q, h], [0, RIDGE + 0.25]] : [[q, h - 0.72], [0, RIDGE - 0.5], [0, RIDGE + 0.25], [q, h]]], -0.2, 0.4, WHITE); crosses(front, -6, -2.4, 12.6); crosses(front, 2.5, 5.7, 12.6); bar(front, -1.8, 1.8, 9.3, 9.6, 0, 0.16, BROWN);
    if (near) {
      for (const s of [-0.5, 0.5]) bar(front, s - 0.07, s + 0.07, 9.6, 13.4, -0.2, -0.05, WHITE);
      for (const [s, h, r] of [[-0.55, 13.7, 0.45], [0.55, 13.7, 0.45], [0, 14.65, 0.36]]) slab(front, [disc(s, h, r + 0.08, 14), disc(s, h, r - 0.04, 14).reverse()], -0.2, -0.05, WHITE);
      for (let i = 1; i < 9; i++) for (const e of [-1, 1]) { const s = e * i * 0.98, h = RIDGE - i * 1.09 - 1.75; if (s > 5.9 || s < -6.6) continue; bar(front, s - 0.29, s + 0.29, h, h + 0.17, 0, 0.09, tone(RED, 0.66)); bar(front, s - e * 0.2 - 0.09, s - e * 0.2 + 0.09, h - 0.6, h, 0, 0.09, tone(RED, 0.66)); }
    }
    // The roof, the long sides and the back. The photograph hardly shows them, so their windows are guessed
    for (const e of [-1, 1]) put(up([[M + e * (HALF + 0.35), EAVE - 0.39, V0 - 0.3], [M, RIDGE, V0 - 0.3], [M, RIDGE, V1 + 0.2], [M + e * (HALF + 0.35), EAVE - 0.39, V1 + 0.2]]), SLATE, null);
    for (const [e, spots] of [[-1, [-10, -5.6, -1.2, 3.2]], [1, [9.6, 5]]]) {
      const F = face(e, 0, M + e * HALF, 38.7), w = 12.5, tall = spots.map((s) => lancet(s, 0.8, 4.4, 7.8, 1.5, { panes: [3, 6] }));
      wall(F, oblong(-w, w, low, EAVE), tall, RED, foot(EAVE)); for (const k of tall) hood(F, k, 0.3, 0.05, two); bar(F, -w, w, EAVE - 0.7, EAVE - 0.4, 0, 0.3, BROWN);
    }
    sheet(face(0, 1, M, V1), [gable], 0, RED, brick);
    { const m = -261.2, w = 6.8, v = 56.5; walk([[-268, V1], [-268, v]], (F, k) => { for (const G of [F, behind(F)]) sheet(G, [oblong(-k, k, low, 9.6)], 0, RED, foot(9.6)); }); wall(face(0, 1, m, v), [[-w, low], [w, low], [w, 9.6], [0, 17.2], [-w, 9.6]], [win(-3, 0.6, 3, 5, [2, 3]), win(3, 0.6, 3, 5, [2, 3])], RED, foot(17)); for (const e of [-1, 1]) put(up([[m + e * w, 9.6, V1], [m, 17.2, V1], [m, 17.2, v], [m + e * w, 9.6, v]]), SLATE, null); }
    prism(box(-254.4, -246.7, 51, 56.5), low, 10.8, RED, brick); prism(box(-270.7, -268.6, 43.1, 51.2), low, 4.7, RED, { ...brick, top: SLATE });
    prism(box(-249.6, -246.8, 36.9, 51), low, 7.4, RED, { ...brick, top: null }); put(up([[-246.6, 7.4, 36.9], [-249.6, 11.8, 36.9], [-249.6, 11.8, 51], [-246.6, 7.4, 51]]), SLATE, null); sheet(face(0, -1, -248.2, 36.9), [[[-1.4, 7.4], [1.4, 7.4], [1.4, 11.8]]], 0, RED, brick);
    // The square tower
    const TA = -267.7, TV = 23.55, H = 2.75;
    for (const [F, first] of [[face(0, -1, TA, TV - H), true], [face(-1, 0, TA - H, TV), false]]) {
      const k = { half: 1.2, sill: 0.75, spring: 3.8, rise: 2, wide: 2.05, eave: 5.5, peak: 9.1 }, lou = louvres(17.4, 11), eye = lancet(0, 0.55, 14.1, 14.25, 0.95), pair = [-1.1, 1.1].map((s) => lancet(s, 0.35, 8.8, 10.4, 0.6));
      wall(F, oblong(-H, H, low, 23), [lou, eye, ...pair, ...(first ? [arch(0, k)] : [])], RED, foot(23)); if (first) doorway(F, 0, k);
      hood(F, lou, 0.42, 0.07, two); hood(F, eye, 0.24, 0.06, two); for (const p of pair) hood(F, p, 0.22, 0.05, two);
      for (const h of [12.1, 16.9]) bar(F, -H, H, h, h + 0.35, 0, 0.16, BROWN);
      if (near) { bar(F, -0.06, 0.06, 17.4, 20.4, -0.3, -0.05, WHITE); for (const s of [-0.95, 0.89]) bar(F, s, s + 0.06, 17.4, 19.7, -0.3, 0, WHITE); for (const s of [-2, -1, 0, 1, 2]) bar(F, s - 0.08, s + 0.08, 22.55, 22.95, 0, 0.2, BROWN); }
    }
    wall(face(1, 0, TA + H, TV), oblong(-H, H, low, 23), [louvres(18.2, 9)], RED, foot(23)); wall(face(0, 1, TA, TV + H), oblong(-H, H, low, 23), [louvres(17.4, 11)], RED, foot(23));
    for (const [x, y] of [[-1, -1], [1, -1], [-1, 1]]) { const a = TA + x * (H - 0.35), v = TV + y * (H - 0.35); for (const [r, h1] of [[0.85, 5.4], [0.72, 12], [0.55, 17]]) { block(a - r, a + r, v - r, v + r, low, h1, RED, { made: 'brick', top: BROWN }); if (near) shrink(a, v, [[h1, r + 0.04, r + 0.04], [h1 + 0.5, r - 0.12, r - 0.12]], BROWN); } }
    block(TA - H - 0.25, TA + H + 0.25, TV - H - 0.25, TV + H + 0.25, 22.95, 23.25, BROWN, { under: true }); shrink(TA, TV, [[23.25, H, H], [23.85, 0.2, 0.2]], METAL);
    // The little tower with a steep slate roof
    { const a = -250.7, v = 23.9, x = 1.95, y = 2.4, F = face(0, -1, a, v - y), k = { half: 0.85, sill: 0.6, spring: 3.3, rise: 1.6, ring: 0.32, wide: 1.6, eave: 5.2, peak: 8.1 }, l = lancet(0, 0.34, 8.5, 10.2, 0.6);
      wall(F, oblong(-x, x, low, 13), [arch(0, k), l], RED, foot(13)); doorway(F, 0, k); hood(F, l, 0.22, 0.05, [WHITE]); crosses(F, -1.55, 1.6, 12.45);
      for (const [G, w] of [[face(1, 0, a + x, v), y], [face(-1, 0, a - x, v), y], [face(0, 1, a, v + y), x]]) sheet(G, [oblong(-w, w, low, 13)], 0, RED, foot(13));
      for (const e of [-1, 1]) for (const [r, h1] of [[0.62, 5.2], [0.5, 9.4]]) block(a + e * (x - 0.25) - r, a + e * (x - 0.25) + r, v - y - 0.35, v - y + 0.5, low, h1, RED, { made: 'brick', top: BROWN });
      block(a - x - 0.25, a + x + 0.25, v - y - 0.25, v + y + 0.25, 13, 13.4, WHITE, { under: true }); shrink(a, v, [[13.4, x + 0.3, y + 0.3], [14.4, x - 0.15, y - 0.1], [22, 0.35, 0.55], [22.25, 0.35, 0.55]], SLATE);
      if (near) { const G = face(0, -1, a, v - y + 0.45); slab(G, [[[-0.55, 15.6], [0.55, 15.6], [0, 17.6]]], -0.3, 0.05, WHITE); sheet(G, [[[-0.36, 15.75], [0.36, 15.75], [0, 17.05]]], 0.07, BLACK); } }
    // The porch, up eight steps, with two pairs of red doors
    { const a = -258.3, x = 3.1, v = 18.3, F = face(0, -1, a, v), w = { s: 0, half: 1.85, sill: 1.45, spring: 3.9, rise: 2.5, pointed: true, kind: 'solid', c: WHITE, deep: 0.6, plain: true }, d = near ? -0.57 : 0.03;
      wall(F, [[-x, low], [x, low], [x, 5.3], [0, 9.4], [-x, 5.3]], [w], RED, foot(9.4)); hood(F, w, 0.45, 0.08, two); rake(F, 0, x + 0.15, 5.4, 9.75, 0.5, -0.2, 0.3, BROWN);
      for (const s of [-0.92, 0.92]) sheet(F, [oblong(s - 0.78, s + 0.78, 1.45, 3.6)], d, DOOR, { made: 'door', panes: (q, h) => [(q - s + 0.78) / 0.78, (h - 1.45) / 2.15, 5] });
      if (near) { for (const s of [-2.1, 2.1]) turned(a + s, v - 0.12, [[1.45, 0.2], [3.7, 0.17], [4, 0.28]], 8, BROWN); sheet(F, [disc(0, 5, 0.5, 12)], d, BLACK); }
      for (const e of [-1, 1]) { wall(face(e, 0, a + e * x, 20), oblong(-1.7, 1.7, low, 5.3), [lancet(0, 0.24, 2.4, 3.6, 0.4)], RED, foot(5.3)); put(up([[a + e * (x + 0.3), 4.9, v - 0.25], [a, 9.6, v - 0.25], [a, 9.6, V0], [a + e * (x + 0.3), 4.9, V0]]), [0x59, 0x60, 0x58], null); }
      for (let i = 0; i < 8; i++) block(a - 2.45, a + 2.45, 15.95 + i * 0.3, v + 0.1, low, (i + 1) * 0.181, tone(STEP, i % 2 ? 0.92 : 1));
      for (const e of [-1, 1]) { // a low wall that climbs beside the steps, and a handrail
        const m = a + e * 2.62; for (const G of [face(1, 0, m + 0.17, 17.1), face(-1, 0, m - 0.17, 17.1)]) { const q = G.r[1]; sheet(G, [[[-1.2 * q, low], [1.2 * q, low], [1.2 * q, 1.6], [-1.2 * q, 0.35]]], 0, STEP); }
        put(up([[m - 0.17, 0.35, 15.9], [m + 0.17, 0.35, 15.9], [m + 0.17, 1.6, 18.3], [m - 0.17, 1.6, 18.3]]), tone(STEP, 1.05), null); sheet(face(0, -1, m, 15.9), [oblong(-0.17, 0.17, low, 0.35)], 0, STEP);
        if (near) for (const q of [m, a + e * 0.85]) { for (const G of [face(1, 0, q + 0.02, 17.1), face(-1, 0, q - 0.02, 17.1)]) { const k = G.r[1]; sheet(G, [[[-1.15 * k, 1], [1.15 * k, 2.35], [1.15 * k, 2.4], [-1.15 * k, 1.05]]], 0, BLACK); } for (const y of [15.98, 18.2]) block(q - 0.02, q + 0.02, y - 0.02, y + 0.02, 0, y < 17 ? 1.03 : 2.38, BLACK); }
      } }
    for (const [a, w, v] of [[TA, 1.5, TV - H], [-250.7, 1.1, 21.5]]) for (let i = 0; i < 3; i++) block(a - w - 0.25 + i * 0.12, a + w + 0.25 - i * 0.12, v - 0.95 + i * 0.3, v, low, 0.2 + i * 0.2, tone(STEP, 1 - (i % 2) * 0.08));
  }

  // ---- The art gallery, on Chapel Street: a box of glass and brown brick at York Street, and the older sandstone part towards High Street
  function gallery() {
    const KB = [0x8c, 0x79, 0x6a], STEEL = [0x35, 0x37, 0x39], PIER = [0xd9, 0xd4, 0xc9], TOP = 18, floors = [[2.3, 5.85], [6.05, 9.95], [10.15, 14.05], [14.25, 17.65]];
    function glass(F, w, bays) {
      const pitch = (2 * w) / bays, half = (pitch - 0.55) / 4, g = [], dark = { trim: STEEL, deep: 0.08 };
      for (let b = 0; b < bays; b++) for (const [a, z] of floors) {
        const c = -w + (b + 0.5) * pitch, m = a + (z - a) * 0.56;
        if (near) for (const e of [-1, 1]) g.push(win(c + e * half, half - 0.06, m + 0.05, z, [1, 1], dark), win(c + e * half, half - 0.06, a, m - 0.05, [2, 1], dark)); else g.push(win(c, 2 * half - 0.05, a, z, [2, 2], dark));
      }
      wall(F, oblong(-w, w, low, TOP), g, STEEL); for (let b = 0; b <= bays; b++) { const s = Math.max(-w + 0.27, Math.min(w - 0.27, -w + b * pitch)); bar(F, s - 0.27, s + 0.27, 2.2, TOP, 0, 0.14, PIER); }
      bar(F, -w, w, low, 2.2, 0, 0.3, KB, brick); bar(F, -w, w, 2.12, 2.24, 0, 0.36, tone(KB, 0.75)); bar(F, -w - 0.1, w + 0.1, TOP - 0.35, TOP + 0.1, -0.3, 0.22, METAL);
    }
    const A = [-269.9, -228.3], V = [-34.3, -8.6];
    glass(face(-1, 0, A[0], -21.45), 12.85, 4); glass(face(0, -1, -249.1, V[0]), 20.8, 6);
    { const F = face(0, 1, -249.1, V[1]), w = 20.8; sheet(F, [oblong(-w, w, low, TOP)], 0, KB, brick); for (const h of [2.05, 5.95, 10.05, 14.15]) bar(F, -w, w, h, h + 0.2, 0, 0.2, tone(KB, 0.62)); bar(F, -w - 0.1, w + 0.1, TOP - 0.3, TOP + 0.1, -0.3, 0.16, METAL); }
    glass(face(1, 0, A[1], -11.4), 2.8, 1); sheet(face(1, 0, A[1], -31.3), [oblong(-3, 3, low, TOP)], 0, KB, brick); lid(box(...A, ...V), TOP, ROOF);
    glass(face(0, 1, -220.8, -14.2), 7.4, 2); prism(box(-228.3, -213.4, -28.3, -14.3), low, TOP, KB, brick); block(-228.2, -213.5, -14.2, -9.3, low, 1.35, tone(PIER, 0.8));
    prism(box(-251, -240, -33, -15.5), TOP, 23.2, METAL); prism(box(-249, -242, -15.5, -9.5), TOP, 19.4, METAL);
    // The older part: sandstone, round arches, blank panels where the carvings are
    const SAND = [0xcc, 0xb1, 0x91], DARK = [0x5d, 0x53, 0x46], pale = tone(SAND, 1.07), W = 17, F0 = face(0, 1, -196.4, -10.4);
    const tall = (s, sill = 20.3, spring = 22.7, deep = 0.45) => ({ s, half: 0.5, sill, spring, rise: 0.5, trim: DARK, panes: [2, 6], deep, plain: true });
    const arched = (s, half, sill, spring, n) => { const g = (2 * half - 0.5) / n, r = g / 2 - 0.12; return { kind: 'panel', s, half, sill, spring, rise: half, deep: 0.5, inner: Array.from({ length: n }, (_, i) => ({ s: s - half + 0.25 + (i + 0.5) * g, half: r, sill: sill + 0.35, spring: spring - 0.2, rise: r, trim: DARK, panes: [2, 7], deep: 0.15, plain: true })) }; };
    const front = (F, w, h1, open) => { wall(F, oblong(-w, w, low, h1), open, SAND, stone); for (const r of open) hood(F, r, 0.42, 0.14, [pale]); bar(F, -w, w, low, 1.65, 0, 0.22, tone(SAND, 0.88), stone); };
    { const five = Array.from({ length: 5 }, (_, i) => 11 - i * 6.2); front(F0, W, 16.6, five.map((s) => arched(s, 2.25, 2, 5.5, 3)));
      for (const s of five) bar(F0, s - 1.45, s + 1.45, 10.3, 11.5, 0, 0.07, tone(SAND, 0.93)); bar(F0, -W, W, 13.6, 14.1, 0, 0.25, tone(SAND, 0.9)); bar(F0, -W, W + 0.5, 14.1, 14.6, 0, 0.55, tone(SAND, 0.82)); bar(F0, W - 3.2, W, 6.6, 7.1, 0, 0.1, tone(SAND, 0.85));
      if (near) { for (const s of every(W, 0.7)) bar(F0, s - 0.14, s + 0.14, 13.75, 14.1, 0.2, 0.45, tone(SAND, 0.75)); for (const s of five) for (const e of [-0.75, 0, 0.75]) sheet(F0, [oblong(s + e - 0.22, s + e + 0.22, 0.45, 1.25)], 0.24, BLACK); } }
    for (const [G, w] of [[face(1, 0, -179.4, -11.4), 1], [face(-1, 0, -213.4, -12.9), 2.5]]) sheet(G, [oblong(-w, w, low, 16.6)], 0, SAND, stone); lid(box(-213.4, -179.4, -15.5, -10.4), 16.4, ROOF);
    prism(box(-213.4, -180, -33, -15.5), low, 23.2, SAND, stone); prism(box(-206, -191, -31.5, -20), 23.2, 24.3, METAL); prism(box(-191, -180, -33, -22), 23.2, 25.8, SAND, stone);
    // The tower at High Street. Its High Street side is guessed, apart from the arches nearest the corner
    { const c = -172.05, w = 7.35, F = face(0, 1, c, -12), E = face(1, 0, c + w, -22.5), e = 10.5;
      const door = { s: -5.7, half: 0.75, sill: 1.6, spring: 3.9, rise: 0.75, kind: 'door', c: BLACK, deep: 0.5, panes: [2, 4], plain: true };
      front(F, w, 28.4, [...Array.from({ length: 6 }, (_, i) => tall(-5 + i * 1.94)), arched(1.45, 1.4, 2.6, 6.3, 2), arched(5.2, 1.4, 2.6, 6.3, 2), arched(-5.7, 1.2, 9.3, 12.2, 3), door]); bar(F, -7.2, -4.2, 8.6, 9.6, 0, 0.7, pale);
      front(E, e, 28.4, [...[-7.8, -5.8, -1, 1, 5.8, 7.8].map((s) => tall(s)), arched(-7.2, 1.6, 2.6, 6.3, 2), arched(-2.4, 1.6, 2.6, 6.3, 2)]);
      for (const [G, r, plain] of [[F, w], [E, e], [face(-1, 0, c - w, -22.5), e, true], [face(0, -1, c, -33), w, true]]) {
        if (plain) sheet(G, [oblong(-r, r, 14, 28.4)], 0, SAND, stone); bar(G, -r - 0.35, r + 0.35, 26, 26.6, -0.1, 0.4, tone(SAND, 0.78));
        if (near) for (const s of every(r, 1.2)) { bar(G, s - 0.12, s + 0.12, 24.5, 25.4, 0, 0.18, pale); bar(G, s - 0.6, s + 0.6, 25.4, 26, 0, 0.22, SAND); } else bar(G, -r, r, 25.4, 26, 0, 0.2, SAND);
      }
      lid(box(c - w, c + w, -33, -12), 27.9, ROOF); prism(box(-186.6, -175.4, -34, -30), low, 29, SAND, stone); prism(box(-175.4, -163.8, -38.6, -30), low, 29.8, SAND, stone);
      for (let i = 0; i < 7; i++) block(-179.3, -175.3, -12, -9.4 - i * 0.33, low, (i + 1) * 0.22, tone(pale, i % 2 ? 0.92 : 1)); }
    // The bridge over High Street. Its arch shows only small, in a photograph from further up the street
    { const w = 6.1, c = -157.7, arc = { s: 0, half: 4.7, sill: low, spring: 3.6, rise: 2.9 }, r = shape(arc, near ? 14 : 6), ring = [[-w, low], r[0], ...r.slice(1).reverse(), [w, low], [w, 17.6], [-w, 17.6]], pairs = [-3.6, -1.2, 1.2, 3.6].map((s) => tall(s, 9.6, 12.4, 0.3));
      ring.splice(2 + r.length - 1, 0, r[1]); const curve = r.slice(2);
      for (const G of [face(0, 1, c, -27.3), face(0, -1, c, -36.8)]) { wall(G, ring.filter((p, i) => i === 0 || p[0] !== ring[i - 1][0] || p[1] !== ring[i - 1][1]), pairs, SAND, stone); for (const p of pairs) hood(G, p, 0.25, 0.1, [pale]); hood(G, arc, 0.5, 0.12, [pale]); bar(G, -w, w, 16.2, 16.7, 0, 0.3, tone(SAND, 0.82)); }
      for (let i = 0; i + 1 < curve.length; i++) { const [p, q] = [curve[i], curve[i + 1]], k = [[c + p[0], p[1], -27.3], [c + p[0], p[1], -36.8], [c + q[0], q[1], -36.8], [c + q[0], q[1], -27.3]]; put(k, tone(SAND, 0.75), null); put([...k].reverse(), tone(SAND, 0.75), null); }
      for (const e of [-1, 1]) sheet(face(-e, 0, c + e * 4.7, -32.05), [oblong(-4.75, 4.75, low, 3.6)], 0, tone(SAND, 0.85), stone); lid(box(c - w, c + w, -36.8, -27.3), 17.4, ROOF); }
  }

  // ---- Harkness Tower, on High Street: a square tower that narrows as it climbs, then turns eight-sided, then ends in a crown of spikes
  function tower() {
    const C = [-172.6, -172.2], TAN = [0xc8, 0xb1, 0x94], PALE = tone(TAN, 1.08), OLD = tone(TAN, 0.86), GREEN = [0x62, 0xae, 0x9d], VOID = [0x2f, 0x2d, 0x2b], B = 4.25, TOP = 49.5, T8 = Math.PI / 8;
    function spike(a, v, h, tall, r) { block(a - r, a + r, v - r, v + r, h - tall * 0.45, h, OLD); shrink(a, v, near ? [[h, r * 1.15, r * 1.15], [h + tall * 0.12, r * 0.8, r * 0.8], [h + tall, 0.03, 0.03]] : [[h, r, r], [h + tall, 0.03, 0.03]], OLD); }
    const point = (s, half, sill, spring, rise, more = {}) => ({ s, half, sill, spring, rise, pointed: true, kind: 'solid', c: VOID, trim: OLD, deep: 0.55, plain: true, ...more });
    for (const [p, q] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const F = face(p, q, C[0] + p * B, C[1] + q * B), small = [-1.35, 1.35].map((s) => point(s, 0.68, 24.6, 29.8, 1.3, { kind: 'slats', trim: OLD, panes: [1, 10] })), high = [-1.5, 1.5].map((s) => point(s, 0.98, 35.8, 45, 2.1)), slits = [-1.1, 1.1].map((s) => point(s, 0.3, 14, 16.6, 0.5));
      wall(F, oblong(-B, B, low, TOP), [...small, ...high, ...slits], TAN, stone); for (const w of [...small, ...high]) hood(F, w, 0.24, 0.12, [PALE]);
      if (near) for (const w of high) { // the stone tracery in the tall windows, and a pointed gable over each
        rake(F, w.s, 1.25, 46.4, 48.7, 0.22, 0, 0.16, OLD); bar(F, w.s - 0.08, w.s + 0.08, 35.8, 45.2, -0.5, -0.1, PALE); bar(F, w.s - 0.95, w.s + 0.95, 38.3, 38.9, -0.5, -0.12, PALE);
        for (const [e, h] of [[-0.48, 45.1], [0.48, 45.1], [0, 45.95]]) slab(F, [disc(w.s + e, h, 0.46, 10), disc(w.s + e, h, 0.32, 10).reverse()], -0.5, -0.12, PALE);
      }
      for (const [h0, h1, d] of [[21.6, 21.95, 0.18], [32.3, 32.6, 0.3], [33.8, 34.1, 0.3], [TOP - 0.4, TOP, 0.35]]) bar(F, -B, B, h0, h1, 0, d, OLD); if (near) for (const s of every(3.1, 0.62)) bar(F, s - 0.1, s + 0.1, 32.6, 33.8, 0, 0.2, PALE);
      bar(F, -0.28, 0.28, 33, 47.5, 0, 0.3, TAN, stone);
      // The clock is an open ring of green metal in front of the windows. It always shows three
      const n = near ? 28 : 12; for (const r of [2, 1.28]) slab(F, [disc(0, 41.5, r, n), disc(0, 41.5, r - 0.13, n).reverse()], 0.42, 0.5, GREEN); bar(F, -0.06, 0.06, 41.4, 43.1, 0.45, 0.52, GREEN); bar(F, -0.1, 1.15, 41.43, 41.57, 0.45, 0.52, GREEN);
      if (near) for (let i = 0; i < 12; i++) { const g = (Math.PI / 6) * i, m = [Math.sin(g), Math.cos(g)], k = 0.075; sheet(F, [[[1.26, k], [1.9, k], [1.9, -k], [1.26, -k]].map(([d, e]) => [m[0] * d - m[1] * e, 41.5 + m[1] * d + m[0] * e])], 0.47, GREEN); }
      if (near) for (const s of every(B - 0.6, 0.55)) bar(F, s - 0.09, s + 0.09, TOP, TOP + 1.1, -0.35, -0.15, PALE); else sheet(F, [oblong(-B, B, TOP, TOP + 1.1)], -0.15, tone(TAN, 0.8)); bar(F, -B, B, TOP + 1.1, TOP + 1.35, -0.42, -0.1, OLD);
    }
    // Two buttresses at each corner, set back in steps, and a spike on top
    for (const x of [-1, 1]) for (const y of [-1, 1]) {
      let from = low;
      for (const [h1, out, r] of [[17.5, 1.3, 0.78], [24.5, 1.1, 0.74], [34, 0.9, 0.68], [42.5, 0.7, 0.62], [48.5, 0.45, 0.55]]) {
        for (const [p, q] of [[x, 0], [0, y]]) {
          const F = face(p, q, C[0] + (p ? p * B : x * (B - r)), C[1] + (q ? q * B : y * (B - r))), slope = [at(F, -r, h1, out), at(F, r, h1, out), at(F, r, h1 + 0.7, 0), at(F, -r, h1 + 0.7, 0)]; bar(F, -r, r, from, h1, 0, out, TAN, stone); put(slope, OLD, null);
          for (const e of [-1, 1]) { const k = [at(F, e * r, h1, out), at(F, e * r, h1, 0), at(F, e * r, h1 + 0.7, 0)]; put(k, TAN, null); put([...k].reverse(), TAN, null); }
        }
        from = h1;
      }
      spike(C[0] + x * (B - 0.55), C[1] + y * (B - 0.55), 54, 4.6, 0.55); if (near) { spike(C[0] + x * (B + 0.05), C[1] + y * (B - 1.7), 51.6, 2.6, 0.26); spike(C[0] + x * (B - 1.7), C[1] + y * (B + 0.05), 51.6, 2.6, 0.26); }
    }
    lid(box(C[0] - B, C[0] + B, C[1] - B, C[1] + B), TOP, ROOF);
    // The eight-sided stage and the crown, which is open to the sky behind it
    const corner = (flat, i) => { const r = flat / Math.cos(T8), q = T8 + (Math.PI / 4) * i; return [C[0] + r * Math.cos(q), C[1] + r * Math.sin(q)]; };
    for (const [h0, h1, flat, k] of [[TOP, 60.5, 3.5, point(0, 0.82, 51.4, 57.4, 1.5, { kind: 'open' })], [60.5, 66, 2.95, point(0, 0.62, 61.6, 64, 0.85, { kind: 'open' })]]) for (let i = 0; i < 8; i++) {
      const w = flat * Math.tan(T8), q = (Math.PI / 4) * i, n = [Math.cos(q), Math.sin(q)], F = face(n[0], n[1], C[0] + n[0] * flat, C[1] + n[1] * flat); wall(F, oblong(-w, w, h0, h1), [k], TAN, stone); hood(F, k, 0.16, 0.1, [PALE]);
      if (near) { bar(F, -0.06, 0.06, k.sill, k.spring + k.rise * 0.55, -0.2, 0, PALE); bar(F, -k.half, k.half, k.sill + 2.2, k.sill + 2.55, -0.2, 0, PALE); } bar(F, -w - 0.12, w + 0.12, h1 - 0.35, h1, 0, 0.3, OLD);
    }
    turned(...C, [[TOP, 1.9], [60.4, 1.9]], 8, VOID, T8); lid(Array.from({ length: 8 }, (_, i) => corner(3.5, i)), 60.45, ROOF);
    for (let i = 0; i < 8; i++) {
      const [a, v] = corner(3.6, i), [p, q] = corner(3, i); block(a - 0.3, a + 0.3, v - 0.3, v + 0.3, TOP, 60.5, TAN, stone); spike(a, v, 61.6, 2.7, 0.26); block(p - 0.27, p + 0.27, q - 0.27, q + 0.27, 60.5, 66.2, TAN, stone); spike(p, q, 66.4, 3.5, 0.29);
      if (near) walk([[p, q], corner(3, i + 1)], (F) => { for (const s of [-0.5, 0, 0.5]) for (const G of [F, behind(F)]) sheet(G, [[[s - 0.16, 66], [s + 0.16, 66], [s, 66.9]]], 0, OLD); });
    }
  }
}
