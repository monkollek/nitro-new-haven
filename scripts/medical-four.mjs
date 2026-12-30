// Four more buildings of the medical school block: the Anlyan Center, the hospital's main front, the public health laboratory
// and the Brady Laboratory. Called from landmarks.mjs, which lends its tools. Sizes come from photographs of 1922 to 2024,
// fitted to the state's 2023 heights and aerial photo. Names, signs and logos are left out. data/overrides/landmarks.json says
// what is guessed. a runs along the street named there and v across it. h is the height above that building's base.

import { plans } from './plans.mjs';

export function medicalFour(id, t) {
  const { put, cut, near, low, tone, face, sheet, slab, bar, block, turned, wall, oblong } = t;
  if (!['anlyan-center', 'hospital-front', 'public-health', 'brady-laboratory'].includes(id)) return;
  const LIME = [0xe4, 0xd9, 0xc6], RED = [0x9a, 0x6a, 0x5e], PINK = [0xc4, 0x98, 0x88], TAN = [0xd6, 0xc4, 0xa8], GRID = [0xd2, 0xc3, 0xa9], DARK = [0x3d, 0x33, 0x30], WHITE = [0xe8, 0xe8, 0xe2], METAL = [0x9d, 0xa2, 0x9c], ROOF = [0xa8, 0xa4, 0x9a], GREY = [0x8b, 0x8a, 0x86];
  const brick = { made: 'brick' }, stone = { made: 'stone' };
  const { spin, lid, walk, prism, win, every, lowWall } = plans(t, WHITE, ROOF);

  if (id === 'anlyan-center') return anlyan();
  if (id === 'hospital-front') return hospital();
  return id === 'public-health' ? health() : brady();

  // ---- The Anlyan Center, on Cedar Street at Congress Avenue. a is minus on this side of Congress Avenue
  function anlyan() {
    const T = (p, q) => [-46 + 0.9413 * p - 0.3376 * q, -14.6 - 0.3376 * p - 0.9413 * q], TOP = 34.7, heads = [27.5, 23.2, 18.8, 14.5, 10.2, 5.8], tall = 2.6;
    /** Brick with pink and thin dark stripes, storey by storey, up to h1. */
    const stripes = (tops, h0, h1) => { const cutsAt = [[h0, RED]]; for (const s of [...tops].sort((x, y) => x - y)) cutsAt.push([s - 2.75, near ? DARK : RED], [s - 2.63, RED], [s - 2.4, PINK], [s - 1.5, near ? DARK : RED], [s - 1.38, RED], [s - 0.75, PINK], [s - 0.05, RED]); return cutsAt.filter(([h]) => h >= h0 && h < h1).map(([h, c], i, r) => [h, r[i + 1]?.[0] ?? h1, c]); };
    /** Pale stone with a groove at every course. */
    const courses = (h0, h1, c, step = 1.45) => { const r = []; for (let h = h0; h < h1 - 0.01; h += step) { const e = Math.min(h1, h + step); if (near) r.push([h, h + 0.07, tone(c, 0.82)], [h + 0.07, e, c]); else return [[h0, h1, c]]; } return r; };
    const front = [...courses(low, 11.7, LIME), ...stripes([14.5, 18.8], 11.7, 19.6), ...courses(19.6, 27.9, LIME), ...courses(27.9, 38.7, GRID)], flank = [[low, 1.1, LIME], ...stripes([5.8, 10.2, 14.5, 18.8, 23.2], 1.1, 21.7), ...courses(21.7, 38.7, GRID)], corner = [[low, 1.1, LIME], ...stripes([5.8, 10.2, 14.5, 18.8], 1.1, 19.6), ...courses(19.6, 27.9, LIME), ...courses(27.9, 38.7, GRID)];
    const long = (h1) => { const r = [[low, 1.1, LIME]]; let h = 1.1; for (const s of [...heads].reverse()) { if (near) { r.push([h, s - 2.95, TAN], [s - 2.95, s - 2.83, DARK]); h = s - 2.83; } } r.push([h, h1, TAN]); return r; };
    // The end of the tower towards Cedar Street, in the steps that the photograph shows
    const pts = [T(-2.6, 3.1), T(0.2, 3.1), T(0.2, 1.5), T(1.3, 1.5), T(1.3, 0), T(2.6, 0), T(2.6, -1.2), T(14, -1.2), T(15.3, 0.2), T(17.3, 0.2), [-29.2, -23]];
    const made = (bands) => ({ made: 'stone', bands });
    walk(pts, (F, w, i) => {
      const strip = i === 2 || i === 4, g = i === 6 ? heads.flatMap((h) => [win(-2.45, 2.85, h - tall, h, [5, 2]), win(3.3, 1.7, h - tall, h, [2, 2])]) : strip ? heads.map((h) => win(0, w - 0.08, h - tall, h, [1, 2])) : i === 9 ? heads.map((h) => win(0, 0.55, h - tall, h, [2, 4])) : [];
      wall(F, oblong(-w, w, low, TOP), g, LIME, made(i === 0 ? flank : i > 0 && i < 6 ? [...courses(low, 11.7, LIME), ...stripes([14.5, 18.8], 11.7, 21.7), ...courses(21.7, 38.7, GRID)] : i === 6 ? front : corner));
      const crest = [0, 0, 35.6, 36, 37, 37.8, 38.6][i]; if (crest) bar(F, -w, i === 6 ? 0.4 : w, TOP, crest, -0.9, 0, GRID, { made: 'stone', bands: courses(TOP, 38.7, GRID) });
    });
    prism([T(-3.9, 4.5), T(-2.6, 4.5), T(-2.6, 20), T(-3.9, 20)], low, 25.6, GRID, stone);
    // The long tan sides. Only the first windows are in the photograph
    const S1 = [-33.7, -36.2], S2 = [-32.1, -36.7], R0 = [-30.3, -37.4], back = [-53.4, -143];
    walk([[-29.2, -23], S1], (F, w) => wall(F, oblong(-w, w, low, TOP), [4.2, 8.1, 12].flatMap((d) => heads.map((h) => win(d - w, 1.2, h - tall, h, [3, 4]))), TAN, { made: 'brick', bands: long(TOP) }));
    walk([S1, S2, R0], (F, w) => sheet(F, [oblong(-w, w, low, 29.4)], 0, TAN, { made: 'brick', bands: long(29.4) })); walk([S1, S2], (F, w) => sheet(F, [oblong(-w, w, 29.4, TOP)], 0, TAN, brick));
    const inner = [R0, [-35.5, -52.6], [-34.5, -52.9], [-45.4, -83.4], [-51, -100], [-50.3, -142]];
    walk(inner, (F, w) => { const g = w < 1 ? [] : Array.from({ length: Math.floor((2 * w - 0.6) / 3.35) }, (_, i) => 1.6 + i * 3.35); wall(F, oblong(-w, w, low, 29.4), g.flatMap((d) => (near ? heads.slice(0, 5) : heads.slice(0, 5)).map((h) => win(d - w, 1.1, h - tall, h, [3, 4]))), TAN, { made: 'brick', bands: long(29.4) }); });
    lid([...inner, back, [-54.4, -99], S2], 29.4, ROOF); walk([S2, [-54.4, -99], back], (F, w) => sheet(F, [oblong(-w, w, 29.4, TOP)], 0, METAL));
    const west = [back, [-60, -144.8], [-76.1, -145.9], [-76.5, -121.2], [-77.4, -95.4], [-74.8, -87.8], T(-2.6, 3.1)];
    // The aerial photograph of 2011 shows the ends towards Howard Avenue and Gilbert Street: red brick with pink stripes, a band of pale stone at 22 m, and pale stone or panels above
    const G = (s, u) => [-49.49 - 0.3337 * (s - 13.3) + 0.9427 * (u - 8.3), -16.61 - 0.9427 * (s - 13.3) - 0.3337 * (u - 8.3)], PANEL = [0xcf, 0xcd, 0xc3], CREST = 35.4;      // metres along Gilbert Street from Cedar Street, and metres in from the middle of it
    const red = { made: 'brick', bands: [[low, 1.1, LIME], ...stripes([5.8, 10.2, 14.5, 18.8], 1.1, 21.7), ...courses(21.7, 24.4, LIME), [24.4, TOP, PANEL]] }, tan = { made: 'brick', bands: long(TOP) };
    walk(west, (F, w, i) => {
      if (i === 0) wall(F, oblong(-w, w, low, TOP), heads.map((h) => win(0, 1.5, h - tall, h, [3, 4])), TAN, tan);
      else if (i === 1) { wall(F, oblong(-w, w, low, TOP), heads.slice(0, 6).map((h) => win(w - 5.2, 0.95, h - tall, h, [2, 4])), RED, { ...red, bands: [...red.bands.slice(0, -1), ...courses(24.4, 38.7, GRID)] }); for (const [a, b, d] of [[-w, -w + 4.6, 0.5], [-w + 6.6, w, 0.5]]) bar(F, a, b, TOP, CREST + (a < -w + 1 ? 0 : 1.5), -2.5, 0, GRID, stone); bar(F, -w + 4.6, -w + 6.6, low, CREST, -0.2, 0.05, tone(DARK, 0.9)); }
      else wall(F, oblong(-w, w, low, TOP), w < 5 ? [] : every(w, 4.2).flatMap((s) => heads.map((h) => win(s, 1.5, h - tall, h, [3, 4]))), RED, red);
    });
    walk(west.slice(1), (F, w) => bar(F, -w, w, TOP, CREST, -0.5, 0.06, PANEL, stone));
    for (const [q, u] of [[17, 11], [30, 11], [46, 11], [58.7, 11], [71.7, 11], [84.5, 11], [100, 14.5], [113.8, 16], [126, 20.6], [137.4, 24.8]]) turned(...G(q, u), [[TOP - 0.1, 0.55], [45.6, 0.55]], near ? 10 : 5, tone(METAL, 1.15));      // the chimneys along the edge, in the photographs of 2011 and 2023 and in the heights
    // A low building behind the loading yard, 4.9 m above the ground there in the heights. Nothing shows what it is made of
    prism([[105, 6.8], [115.2, 6.8], [116.6, 9.2], [122, 11.4], [131, 14], [136, 16], [142.5, 18.6], [147, 20.3], [151.5, 17.6], [153.5, 12.9], [159.2, 12.4], [158, 17], [155, 22], [151, 27], [147, 31], [144, 32], [142.4, 30.6], [144, 26], [105.2, 11.4]].map((p) => G(...p)), low, 2.65, RED, brick);
    for (const l of [[[115.2, 6.9], [126.9, 6.9]], [[143.5, 6.7], [156.3, 6.7], [160, 12.1]]]) { lowWall(l.map((p) => G(...p)), 1.17, RED, 0.4, brick); walk(l.map((p) => G(...p)), (F, w) => bar(F, -w - 0.05, w + 0.05, 1.1, 1.24, -0.26, 0.26, LIME)); }      // the walls round the yard
    lid([...pts, S1, S2, [-54.4, -99], ...west.slice(0, -1)], TOP, ROOF);
    prism([T(2, 5.5), T(12.4, 5.5), T(12.4, 80), T(2, 80)], TOP, 38.5, METAL); for (const q of [7, 20, 35, 49, 63]) prism([T(2.2, q), T(7, q), T(7, q + 6), T(2.2, q + 6)], 38.5, 42.6, METAL);
    // The three-storey brick wing along Congress Avenue
    const A = -9.8, V = -29.2, H = 16.4, storeys = [15.1, 10.15, 5.4], mix = { made: 'brick', bands: [[low, 0.95, LIME], ...stripes([5.6, 10.3, 15.2], 0.95, H)] }, sill = (h) => (h < 6 ? 0.95 : h - 3);
    walk([[A, V], [-9.9, -62.4]], (F, w) => { const at = [[1.75, 0.98], ...Array.from({ length: 6 }, (_, i) => [5.6 + i * 4.3, 1.45]), [31.2, 0.98]]; wall(F, oblong(-w, w, low, H), at.flatMap(([d, half]) => storeys.map((h) => win(d - w, half, sill(h), h, [half > 1 ? 4 : 2, h < 6 ? 5 : 4]))), RED, mix); });
    walk([[-24.5, V], [A, V]], (F, w) => wall(F, oblong(-w, w, low, H), [...storeys.slice(0, 2).map((h) => win(w - 2.1, 1.0, h - 3, h, [2, 3])), win(w - 10.1, 1.65, 10.4, 14.3, [2, 2]), win(w - 10.1, 1.65, 5.95, 9.7, [2, 2]), win(w - 1.4, 0.6, 0.95, 5.4, [1, 3]), win(w - 5, 1.6, 0.95, 5.1, [2, 3]), win(w - 10.1, 1.75, 0.95, 5.1, [3, 3])], RED, mix));
    lid([[-24.5, V], [A, V], [-9.9, -62.4], [-24.5, -62.4]], H - 0.35, ROOF); walk([[-24.5, -62.4], [-24.5, V]], (F, w) => sheet(F, [oblong(-w, w, low, H)], 0, RED, brick));
    prism([[-16.9, -44.7], [-16.7, -62.4], [-28.4, -62.4], [-28.4, -50.1], [-25, -50.1], [-25, -41.4], [-21.8, -39.7], [-19.1, -39.7], [-19.1, -44.6]], H - 0.4, 22.3, METAL);
    { const rear = [[-28.4, -62.4], [-11.6, -62.4], [-11.5, -68], [-10.1, -122], [-12.7, -125], [-20.8, -125], [-23.5, -115], [-30, -115], [-31.2, -71]], p = spin(rear) < 0 ? rear : [...rear].reverse(); walk([...p, p[0]], (F, w) => { const street = F.n[0] > 0.8; wall(F, oblong(-w, w, low, 22.3), w < 1.8 ? [] : every(w, 4.3).flatMap((s) => [5.4, 10.15, 15.1, 20.3].map((h) => win(s, 1.3, h - 2.8, h, [3, 4]))), street ? RED : TAN, { made: 'brick', bands: street ? [[low, 0.95, LIME], ...stripes([5.6, 10.3, 15.2, 20.4], 0.95, 22.3)] : [[low, 0.95, LIME], [0.95, 22.3, TAN]] }); }); lid(p, 22.3, ROOF); }
    // The glass entrance between them
    prism([[-32.4, -31.5], [-24.5, -31.5], [-24.9, -46], [-35.4, -46]], low, 7.7, TAN); prism([[-35.4, -46], [-24.9, -46], [-24.9, -62.4], [-39, -62.4]], low, 15.8, TAN);
    walk([[-30.5, -26.8], [-24.5, V]], (F, w) => { wall(F, oblong(-w, w, low, 3.8), [win(-w + 1.35, 1.2, 0.02, 3.1, [2, 3]), win(0.2, 0.8, 0.02, 2.6, [2, 1]), win(w - 1.1, 0.95, 0.02, 3.1, [2, 3])], METAL); bar(F, -w, w, 3.2, 3.8, 0, 0.25, METAL); }); lid([[-30.5, -26.8], [-24.5, V], [-24.5, -31.5], [-32.4, -31.5]], 3.8, METAL);
    // The free-standing stone screen. The name cut into it is left out
    const ring = [[0, low], [0.5, low], [0.5, 5.6], [5.9, 5.6], [5.9, low], [7.7, low], [7.7, 5.7], [9.25, 5.7], [9.25, low], [12.1, low], [12.1, 5.6], [14.5, 5.6], [14.5, low], [16.5, low], [16.5, 5.5], [18.2, 5.5], [18.2, low], [20.1, low], [20.1, 5.9], [19.3, 5.9], [19.3, 6.4], [11, 6.4], [11, 7.7], [6.3, 7.7], [6.3, 10.1], [1.9, 10.1], [1.9, 10.7], [0, 10.7]];
    walk([[-29.3, -20.8], [-9.9, -26.2]], (F, w) => {
      const m = (r) => r.map(([s, h]) => [s - w, h]), hole = m([[1.5, 7.8], [1.5, 9.4], [4.7, 9.4], [4.7, 7.8]]), band = { made: 'stone', bands: near ? [...courses(low, 10.8, LIME, 1.2)] : [[low, 10.8, LIME]] };
      slab(F, [m(ring), hole], -0.55, 0.55, LIME, band); const B = { o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }, back2 = (r) => r.map(([s, h]) => [-s, h]).reverse(); sheet(B, [back2(m(ring)), back2(hole)], 0.55, LIME, band);
      if (near) for (const s of [5.9, 7.7, 9.25, 12.1, 14.5, 16.5, 18.2]) { const e = [5.9, 9.25, 14.5, 18.2].includes(s) ? -1 : 1, G = face(F.r[0] * e, F.r[1] * e, F.o[0] + F.r[0] * (s - w + e * 0.012), F.o[1] + F.r[1] * (s - w + e * 0.012)); sheet(G, [oblong(-0.5, 0.5, 1, 5.5)], 0, RED, brick); }
    });
    // Planting beds behind low stone walls, and the short steps from Congress Avenue
    lowWall([[-26.35, -10.15], [-37.7, -10.15], [-27.5, -18.4], [-26.35, -10.15]], 0.88, GREY); lowWall([[-12.35, -24.9], [-12.35, -21.2], [-10.4, -20.5], [-10.9, -13.4], [-22.4, -21.1], [-22.6, -22.1]], 0.88, GREY);
    for (let i = 0; i < 3; i++) block(-12.3, -11.8 + i * 0.4, -28.9, -21.4, low, 0.36 - i * 0.17, tone(GREY, 1.25));
    for (const v of [-21.8, -25.1, -28.4]) if (near) walk([[-12.2, v], [-10.7, v]], (F, w) => { bar(F, -w, w, 1.15, 1.2, -0.025, 0.025, METAL); for (const s of [-w, w]) bar(F, s - 0.025, s + 0.025, -0.1, 1.15, -0.025, 0.025, METAL); });
    if (near) for (const [a, v] of [[-28.5, -19.95], [-23.5, -20.9]]) turned(a, v, [[0.2, 0.32], [0.3, 0.32], [0.85, 0.5], [0.95, 0.52], [0.95, 0.42], [0.88, 0], [0.88, 0]], 10, tone(LIME, 0.9));
  }

  // ---- The hospital's main front, on York Street at Cedar Street
  function hospital() {
    const WALL = [0xdc, 0xc9, 0xad], BLUE = [0x5a, 0x78, 0xac], BAND = [0x9c, 0x66, 0x58], PALE = [0xd9, 0xdb, 0xd8], rows = [35.0, 31.5, 27.5, 24.0, 20.5, 17.1, 13.8, 10.0], deep = 1.9;
    const bands = (h1) => { const r = []; let h = low; for (const s of [...rows].reverse()) { r.push([h, s, WALL], [s, s + deep, BLUE]); h = s + deep; } r.push([h, h1, WALL]); return { made: 'brick', bands: r }; };
    const pair = (s, h, half = 1.7) => win(s, half, h + 0.12, h + deep - 0.12, [2, 1], { deep: 0.08 });
    const louvre = (F, w, h) => { sheet(F, [oblong(-w, w, h, h + 1.1)], 0.02, tone(GREY, 0.8)); if (near) for (let i = 1; i < 4; i++) bar(F, -w, w, h + i * 0.27, h + i * 0.27 + 0.06, 0, 0.06, GREY); };
    // The wing towards Cedar Street and Smilow, the octagon, and the wing towards York Street
    const L = [[100.1, 56.4], [73.8, 55.6], [73.7, 63.4], [61.5, 74.4], [55.9, 75.1], [55.8, 101.8], [71.9, 102.3], [70.2, 98.9], [70.8, 73], [74.3, 69.7], [99.8, 70.8], [102.6, 69.5], [102.6, 62.4], [100.2, 62.5]];
    const O = [[73.8, 55.6], [62.9, 43.8], [55.2, 44], [43.9, 55.5], [44.1, 64.7], [55.9, 75.1], [61.5, 74.4], [73.7, 63.4]];
    const R = [[62.9, 43.8], [65.2, 14.5], [63.5, 13.1], [49.9, 13.1], [49.9, 15.9], [48.1, 15.9], [47.4, 41.9], [44.5, 44.2], [18.7, 43.6], [15.8, 45.5], [15.7, 54.5], [18.8, 58.9], [43.9, 59.1], [43.9, 55.5]];
    const ring = (p, fn) => walk([...p, p[0]], fn);
    ring(L, (F, w, i) => {
      if (i === 0) { wall(F, oblong(-w, w, low, 38.8), rows.flatMap((h, k) => (k < 2 ? [23.2, 17.1, 11, 4.8].map((d) => pair(w - d, h)) : Array.from({ length: 8 }, (_, n) => win(w - 2.6 - n * 3.1, 0.95, h + 0.12, h + deep - 0.12, [2, 1], { deep: 0.08 })))), WALL, bands(38.8)); bar(F, -w - 0.4, -w + 1.2, low, 39.2, 0, 0.35, WALL, brick); }
      else if (i === 4 || i === 7 || i === 9) wall(F, oblong(-w, w, low, 38.8), rows.flatMap((h) => every(w, 5).map((s) => pair(s, h))), WALL, bands(38.8)); else sheet(F, [oblong(-w, w, low, 38.8)], 0, WALL, brick);
    }); lid(L, 38.6, ROOF);
    ring(O, (F, w, i) => {
      if (i === 0) wall(F, oblong(-w, w, low, 47.4), rows.flatMap((h, k) => (k < 2 ? [[5.8, 2.7], [11.9, 2.75]] : [[4.2, 2.6], [12.1, 2.6]]).map(([d, half]) => win(d - w, half, h + 0.12, h + deep - 0.12, [4, 1], { deep: 0.08 }))), WALL, bands(47.4)); else sheet(F, [oblong(-w, w, i === 1 ? low : 14, 47.4)], 0, WALL, i === 1 ? bands(47.4) : brick);
      if (i !== 1 || near) for (const h of [38.9, 42.4]) louvre(F, w, h); if (!i) louvre(F, w, 7.4); bar(F, -w, w, 47.1, 47.4, -0.3, 0.12, tone(WALL, 0.85));
    }); lid(O, 47.2, ROOF);
    ring(R, (F, w, i) => {
      if (i === 0) { wall(F, oblong(-w, w, low, 38.8), rows.flatMap((h, k) => (k < 2 ? [27.6, 20.4, 10.8, 7.2, 3.4] : [27, 23.9, 20.8, 17.7, 14.6, 11.5, 8.4, 5.3, 2.2]).map((d) => win(d - w, k < 2 && d === 20.4 ? 1.7 : 0.95, h + 0.12, h + deep - 0.12, [2, 1], { deep: 0.08 }))), WALL, bands(38.8)); louvre(F, w, 8.3); bar(F, w - 0.9, w + 0.3, low, 39.6, 0, 0.45, WALL, brick); }
      else if (i === 5 || i === 7) wall(F, oblong(-w, w, low, 38.8), rows.flatMap((h) => every(w, 5).map((s) => pair(s, h))), WALL, bands(38.8)); else sheet(F, [oblong(-w, w, low, i === 2 ? 39.6 : 38.8)], 0, WALL, brick);
      if (i === 2) { bar(F, -w, -w + 4.6, low, 39.6, 0, 0.9, WALL, brick); bar(F, w - 5, w, low, 39.6, 0, 0.9, WALL, brick); }
    }); lid(R, 38.6, ROOF); prism([[33, 59.2], [32.7, 78], [37.7, 84.2], [45.3, 84.4], [44.9, 101.5], [55.8, 101.8], [55.9, 75.1], [44.1, 64.7], [43.9, 59.2]], low, 14.7, WALL, brick);
    // The low brick front on round columns, with dark glass set back under it
    const path = [[120.6, 14.2], [116.5, 18.5], [115.5, 30.7], [107.8, 38.3], [100.9, 45.6], [86, 45.3], [78.9, 38], [68.9, 28], [69, 23.1], [69.2, 12.6], [66.7, 10], [63.7, 10], [63.5, 13]];
    walk(path, (F, w, i) => {
      bar(F, -w, w, 3.9, 5.9, -0.8, 0, BAND, brick); sheet({ ...F }, [oblong(-w, w, low, 3.9)], -0.7, tone(DARK, 0.9)); if (w > 1.6) wall({ ...F, o: [F.o[0] - F.n[0] * 0.66, F.o[1] - F.n[1] * 0.66] }, oblong(-w + 0.2, w - 0.2, low, 3.85), every(w - 0.2, 2.6).map((s) => win(s, 1.2, 0.05, 3.5, [2, 1], { deep: 0 })), tone(DARK, 1.1));
      if (w > 2 && (i < 3 || i > 5)) for (let n = Math.max(1, Math.round((2 * w) / 5.2)), k = 0; k < n; k++) { const s = -w + ((k + 0.5) * 2 * w) / n; turned(F.o[0] + F.r[0] * s - F.n[0] * 0.36, F.o[1] + F.r[1] * s - F.n[1] * 0.36, [[low, 0.33], [3.9, 0.33]], near ? 12 : 6, PALE); }
    });
    lid([...path, [65.2, 14.6], [65.2, 28.2], [64.3, 38.6], [62.9, 43.8], [73.8, 55.6], [100.1, 56.4], [100.1, 58.3], [103.3, 58.4], [111.6, 51.1], [112.1, 36.9], [119.1, 30.1], [118.7, 25], [121.6, 22], [120.8, 20], [125.2, 16.8]], 5.85, ROOF);
    // The canopy: a white edge, sloping glass, and four banded columns. The lettering is left out
    const c0 = [78.9, 37.9], c1 = [107.8, 38.1], c2 = [100.9, 45.5], c3 = [86, 45.3], GLASS = [0xa9, 0xb0, 0xa6];
    lid([c0, c1, c2, c3], 5.15, WHITE, true); { const p = ([a, v], h) => [a, h, v], q = [p(c0, 6.5), p(c3, 8.7), p(c2, 8.7), p(c1, 6.5)]; put(q, GLASS, null); for (const [m, n, h, k] of [[c1, c2, 6.5, 8.7], [c3, c0, 8.7, 6.5]]) walk([m, n], (F, w) => sheet(F, [[[-w, 5.15], [w, 5.15], [w, h > k ? h : k], [-w, h]].map(([s, y], i) => (i === 2 ? [s, k] : [s, y]))], 0, WHITE)); walk([c2, c3], (F, w) => sheet({ o: F.o, n: F.n.map((x) => -x), r: F.r.map((x) => -x) }, [oblong(-w, w, 5.8, 8.7)], 0, WHITE)); }
    walk([c1, c0], (F, w) => { bar(F, -w - 0.1, w + 0.1, 5.1, 6.55, -0.3, 0.12, WHITE); if (near) { for (let i = -5; i <= 5; i++) { const s = i * 2.6, up = 0.17 * Math.abs(s) * 0; put([[F.o[0] + F.r[0] * (s - 0.04), 6.56 + up, 37.95], [F.o[0] + F.r[0] * (s + 0.04), 6.56, 37.95], [93.4 + (F.o[0] + F.r[0] * (s + 0.04) - 93.4) * 0.52, 8.73, 45.3], [93.4 + (F.o[0] + F.r[0] * (s - 0.04) - 93.4) * 0.52, 8.73, 45.3]].reverse(), WHITE, null); } for (const k of [0.25, 0.5, 0.75]) { const v = 38 + 7.3 * k, x = 14.4 - 7 * k, h = 6.53 + 2.2 * k; put([[93.4 - x, h, v], [93.4 - x, h + 0.02, v + 0.1], [93.4 + x, h + 0.02, v + 0.1], [93.4 + x, h, v]], WHITE, null); } } });
    for (const a of [84.6, 90.5, 96.4, 102.3]) turned(a, 39.3, near ? [[low, 0.45], [0.9, 0.45], [0.9, 0.47, GREY], [1.2, 0.47, GREY], [1.2, 0.45], [2.1, 0.45], [2.1, 0.47, GREY], [2.4, 0.47, GREY], [2.4, 0.45], [3.3, 0.45], [3.3, 0.47, GREY], [3.6, 0.47, GREY], [3.6, 0.45], [5.15, 0.45]] : [[low, 0.45], [5.15, 0.45]], near ? 14 : 6, WALL);
    // The planted middle of the drive: a low wall and a dark blue fence on the York Street side
    const bed = [[104.9, 14.6], [102, 12.05], [92.3, 11.85], [84.2, 14.3], [82.95, 16.4]], NAVY = [0x24, 0x34, 0x5e];
    lowWall(bed, -0.35, WALL, 0.4); walk(bed, (F, w) => { bar(F, -w, w, 0.5, 0.56, -0.02, 0.02, NAVY); if (near) { bar(F, -w, w, -0.2, -0.15, -0.02, 0.02, NAVY); const n = Math.round((2 * w) / 0.16); for (let i = 0; i <= n; i++) { const s = -w + (2 * w * i) / n, k = i % 12 ? 0.011 : 0.04; bar(F, s - k, s + k, -0.35, 0.52, -k, k, NAVY); } } else bar(F, -w, w, -0.3, 0.5, -0.005, 0.005, tone(NAVY, 1.7)); });
    // The covered walkway beside York Street: a pale wall with a ribbed half-round roof
    walk([[64, 11.5], [26.4, 11.4], [10.2, 27.2], [0, 27.1]], (F, w) => {
      const r = 1.45, h = 1.9, n = near ? 8 : 4, B = { o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }, arc = Array.from({ length: n + 1 }, (_, i) => { const q = (Math.PI * i) / n; return [r * Math.cos(q), h + r * Math.sin(q) * 1.05]; }), X = (s, d, y) => [F.o[0] + F.r[0] * s + F.n[0] * d, y, F.o[1] + F.r[1] * s + F.n[1] * d];
      for (const G of [F, B]) sheet(G, [oblong(-w, w, low, h)], r, PALE); const m = near ? Math.max(1, Math.round((2 * w) / 1.2)) : 1;
      for (let k = 0; k < m; k++) for (let i = 0; i < n; i++) { const s0 = -w + (2 * w * k) / m, s1 = -w + (2 * w * (k + 1)) / m; put([X(s0, ...arc[i]), X(s1, ...arc[i]), X(s1, ...arc[i + 1]), X(s0, ...arc[i + 1])], tone([0x93, 0x99, 0x98], k % 2 ? 1 : 0.88), null); }
      for (const [e, G] of [[-1, face(-F.r[0], -F.r[1], F.o[0] - F.r[0] * w, F.o[1] - F.r[1] * w)], [1, face(F.r[0], F.r[1], F.o[0] + F.r[0] * w, F.o[1] + F.r[1] * w)]]) sheet(G, [[[-r, low], [r, low], ...arc]], 0, tone(GREY, 0.8 + e * 0));
    });
  }

  // ---- The public health laboratory, on South Frontage Road. The courtyard side is taken from a street photograph of 2025, and the rhythm of
  // the piers also shows in two aerial ones. The side towards the road repeats it, which is a guess. The steps, the railings of the ramp and the sign are left out
  function health() {
    const stone = { made: 'granite' }, PALE = [0xd2, 0xc6, 0xb0], TOP = 39, RIB = TOP + 1.2, FOOT = 8, BASE = 1.65, NW = [186.8, 14], NE = [250.9, 17], SE = [249.4, 36.6], SW = [186.8, 32.4], ribs = Array.from({ length: 8 }, (_, i) => 6.4 + i * 7.31);
    const back = -1.1, glass = -2.3, half = 0.9, fin = 0.95, rows = Array.from({ length: 6 }, (_, i) => 10.6 + i * 4.64), GLASS = [0x2c, 0x30, 0x33];
    for (const [p, q, plinth] of [[NE, NW, 0.35], [SW, SE, BASE]]) walk([p, q], (F, w) => {
      const at = ribs.map((d) => d - w), shut = plinth === BASE ? -w : w;
      sheet(F, [oblong(-w, w, FOOT, TOP)], back, PALE, stone);
      for (const s of at) bar(F, s - half, s + half, low, RIB, glass, 0, tone(PALE, 1.05), stone);
      bar(F, Math.min(shut, shut - Math.sign(shut) * 1.3), Math.max(shut, shut - Math.sign(shut) * 1.3), low, TOP, glass, back + 0.02, PALE, stone);      // the end wall that comes down to the ground. The other end hangs over
      // Beside each pier runs a narrow strip of stone boxes, with a small square window between each two
      for (const s of at) for (const e of [-1, 1]) {
        const s0 = Math.min(s + e * half, s + e * (half + fin)), s1 = s0 + fin; if (s0 < -w + 0.1 || s1 > w - 0.1) continue;
        const holes = rows.map((h) => h + (e > 0 ? 0.25 : -0.25)), ends = [FOOT - 0.35, ...holes.flatMap((h) => [h - 0.65, h + 0.65]), TOP + 0.35];
        if (near) for (let k = 0; k < ends.length; k += 2) bar(F, s0, s1, ends[k], ends[k + 1], back, back + 0.6, tone(PALE, 0.97), stone); else bar(F, s0, s1, FOOT - 0.35, TOP + 0.35, back, back + 0.4, tone(PALE, 0.97), stone);
        for (const h of holes) sheet(F, [oblong(s0 + 0.04, s1 - 0.04, h - 0.65, h + 0.65)], near ? back + 0.05 : back + 0.42, GLASS);
      }
      // Dark glass, set back behind the piers, on a low wall
      const edges = [-w, ...at, w]; wall(F, oblong(-w, w, low, FOOT), edges.slice(1).map((e, i) => { const a = edges[i] + (i ? half : 0.2), b = e - (i < at.length ? half : 0.2); return { ...win((a + b) / 2, (b - a) / 2, plinth + 0.05, FOOT - 0.05, [3, 1]), trim: tone(GREY, 0.55), deep: 0.05 }; }), GLASS, {}, glass);
      if (near) bar(F, -w, w, 3.9, 4.15, glass, glass + 0.12, tone(GREY, 1.1));
      bar(F, -w, w, low, plinth, glass, -0.02, tone(PALE, 0.9), stone); if (plinth === BASE) { bar(F, -w, w, 2.6, 2.66, -0.35, -0.3, GREY); if (near) for (const s of every(w, 1.8)) bar(F, s - 0.02, s + 0.02, BASE, 2.62, -0.35, -0.3, GREY); }
      put([[-w, 0], [w, 0], [w, glass], [-w, glass]].map(([s, d]) => [F.o[0] + F.r[0] * s + F.n[0] * (d || back), FOOT, F.o[1] + F.r[1] * s + F.n[1] * (d || back)]), tone(PALE, 0.6), null);
    });
    // The ends: plain stone, set in like the panels. The one towards College Street hangs over the low wall and dark glass
    walk([[186.8, 15.1], [186.8, 31.3]], (F, w) => { sheet(F, [oblong(-w, w, low, TOP)], 0, PALE, stone); if (near) for (let i = 0; i < 5; i++) sheet(F, [oblong(w - 3.2, w - 1.9, TOP - 4.5 - i * 3.7, TOP - 3.2 - i * 3.7)], 0.03, tone(PALE, 0.72)); });
    walk([[249.5, 35.5], [250.8, 18.1]], (F, w) => { sheet(F, [oblong(-w, w, FOOT, TOP)], 0, PALE, stone); wall(F, oblong(-w, w, BASE, FOOT), [-2, 0, 2].map((k) => ({ ...win((k * w) / 3, w / 3 - 0.12, BASE + 0.05, FOOT - 0.05, [3, 1]), trim: tone(GREY, 0.55), deep: 0.05 })), GLASS, {}, -3.4); bar(F, -w, w, low, BASE, -3.4, 0, tone(PALE, 0.9), stone); put([[-w, 0], [w, 0], [w, -3.4], [-w, -3.4]].map(([s, d]) => [F.o[0] + F.r[0] * s + F.n[0] * d, FOOT, F.o[1] + F.r[1] * s + F.n[1] * d]), tone(PALE, 0.6), null); });
    lid([[186.8, 15.1], [250.8, 18.1], [249.5, 35.5], [186.8, 31.3]], TOP, ROOF); block(189, 199, 18.5, 29, TOP, TOP + 1.3, GREY, { top: ROOF }); block(201, 212, 19, 29, TOP, TOP + 3.4, METAL); block(214, 222.5, 20, 30, TOP, TOP + 2.6, GREY, { top: ROOF }); block(232, 241, 22, 31, TOP, TOP + 2.2, METAL); block(242.5, 247.5, 24, 34, TOP, TOP + 2.9, tone(PALE, 0.9), { top: ROOF });
    prism([[184, 25.9], [186.8, 26], [186.8, 30.3], [184, 30.3]], low, 37, PALE, stone);
  }

  // ---- The Brady Laboratory, on Cedar Street, as in the book of 1922: nine bays between Congress Avenue and the next building
  function brady() {
    const BRICK = [0x9c, 0x6e, 0x60], FOOT = 2.1, CORN = 9.9, EAVE = 13.3, A0 = 14.9, A1 = 49.4, V1 = -13.8, V0 = -29.1, FRAME = [0xdd, 0xd6, 0xc6], mid = 32.15;
    const pane = { trim: FRAME, sillColour: LIME, plain: false, deep: 0.2 };
    const shell = (F, w, spots, front) => {
      wall(F, oblong(-w, w, FOOT, EAVE), spots.flatMap(([s, half]) => [win(s, half, 3.15, 5.15, [half > 0.9 ? 4 : 2, 2], pane), win(s, half, 6.7, 8.8, [half > 0.9 ? 4 : 2, 2], pane), win(s, half > 0.9 ? 0.78 : 0.5, 10.95, 12.45, [2, 2], pane)]), BRICK, brick);
      wall(F, oblong(-w - 0.08, w + 0.08, low, FOOT), spots.map(([s]) => ({ s, half: 0.62, sill: 0.75, spring: 1.3, rise: 0.24, panes: [2, 1], trim: FRAME, plain: true, deep: 0.25 })), LIME, stone, 0.08); bar(F, -w - 0.12, w + 0.12, FOOT - 0.18, FOOT, 0, 0.16, LIME);
      for (const [h0, h1, d] of [[CORN - 0.05, CORN + 0.15, 0.1], [CORN + 0.35, CORN + 0.52, 0.62], [CORN + 0.52, CORN + 0.68, 0.72]]) bar(F, -w - d, w + d, h0, h1, 0, d, LIME); if (near) for (const s of every(w, 0.62)) bar(F, s - 0.12, s + 0.12, CORN + 0.15, CORN + 0.35, 0, 0.45, LIME); bar(F, -w - 0.2, w + 0.2, EAVE - 0.22, EAVE, 0, 0.28, LIME);
      if (!near) return;
      for (const [s, half] of spots) if (half < 0.9 || !front) slab(F, [[[s - 0.11, 5.15], [s + 0.11, 5.15], [s + 0.19, 5.6], [s - 0.19, 5.6]]], 0, 0.06, LIME); else bar(F, s - 0.62, s + 0.62, 5.6, 6.2, 0, 0.04, LIME);
    };
    const wide = Array.from({ length: 7 }, (_, i) => (i - 3) * 3.95);
    walk([[A0, V1], [A1, V1]], (F, w) => { shell(F, w, [[-w + 1.6, 0.52], ...wide.map((s) => [s, 0.98]), [w - 1.6, 0.52]], true); for (let i = 0; i < 8; i++) { const s = (i - 3.5) * 3.95; bar(F, s - 0.5, s + 0.5, FOOT, 9.35, 0, 0.12, BRICK, brick); bar(F, s - 0.58, s + 0.58, 9.35, 9.6, 0, 0.2, LIME); bar(F, s - 0.52, s + 0.52, 9.6, CORN, 0, 0.12, BRICK); } });
    walk([[A0, V0], [A0, V1]], (F, w) => shell(F, w, [-5.8, -1.95, 1.95, 5.8].map((s) => [s, s === 5.8 ? 0.6 : 0.78]), false));
    walk([[A1, V1], [A1, V0], [A0, V0]], (F, w) => sheet(F, [oblong(-w, w, low, EAVE)], 0, BRICK, brick));
    // A low roof, sloping to the front and to the end, and the plant behind it
    const e = 0.45, h = 15.4, r = (p) => put(p, [0x74, 0x78, 0x7a], null); r([[A0 - e, EAVE, V1 + e], [A1, EAVE, V1 + e], [A1, h, -21.6], [A0 + 7.8, h, -21.6]]); r([[A0 - e, EAVE, V0], [A0 - e, EAVE, V1 + e], [A0 + 7.8, h, -21.6]]); lid([[A0, V0], [A0 + 7.8, -21.6], [A1, -21.6], [A1, V0]], EAVE + 1.4, ROOF); walk([[A1, -21.6], [A0 + 7.8, -21.6]], (F, w) => sheet(F, [oblong(-w, w, EAVE, h)], 0, GREY));
    block(25, 49, -28.8, -23.2, EAVE, 17.8, METAL, { top: ROOF }); prism([[49.4, -30.9], [61.9, -30.9], [61.9, -40.3], [56.9, -40.3], [57, -46.4], [49.4, -46.4]], low, 6.3, BRICK, brick);
  }
}
