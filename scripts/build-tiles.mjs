// Turns data/build/street-*.json into the files the game loads: public/world/.
// Usage: node scripts/build-tiles.mjs [output folder]
//
// Ground is cut along the 4 m height grid, so what you see is exactly the surface the chair rides on.
// Positions are stored in steps of 5 mm from the middle of each tile, which fits in 16 bits.
//
// Every tile has two files. Near: all of it. Far: one mesh, with the same buildings, ground simplified to within
// 25 cm, and no kerbs, fences or paint. What the chair can touch is in the ride file and is never simplified.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import earcut from 'earcut';
import { zlibSync } from 'fflate';
import { MeshoptEncoder } from 'meshoptimizer/encoder';
import { MeshoptSimplifier } from 'meshoptimizer/simplifier';
import { landmark } from './landmarks.mjs';

const out = process.argv[2] ?? 'public/world';
const read = (n) => JSON.parse(readFileSync(`data/build/street-${n}.json`, 'utf8'));
const state = read('state'), osm = read('osm');
const fixtures = ['city', 'osm'].map((n) => JSON.parse(readFileSync(`data/build/fixtures-${n}.json`, 'utf8')));
const markings = ['state', 'city', 'osm'].map((n) => JSON.parse(readFileSync(`data/build/markings-${n}.json`, 'utf8')));
const fronts = JSON.parse(readFileSync('data/build/fronts-state.json', 'utf8')), mapped = JSON.parse(readFileSync('data/build/fronts-osm.json', 'utf8')).buildings;
const [X0, Z0, CELL, COLS, ROWS] = state.grid, TILE = state.tile, STEP = 0.005, KERB = 0.15;
const T = state.terrain;

// ---- Ground height
const at = (i, j) => T[j * COLS + i] / 1000;
function ground(x, z) {
  const c = (x - X0) / CELL, r = (z - Z0) / CELL;
  const i = Math.min(COLS - 2, Math.max(0, Math.floor(c))), j = Math.min(ROWS - 2, Math.max(0, Math.floor(r)));
  const f = c - i, g = r - j, a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1);
  return f >= g ? a + (b - a) * f + (e - b) * g : a + (e - d) * f + (d - a) * g;
}

// ---- Tiles and their meshes
const tiles = new Map();
function tileAt(x, z) {
  const i = Math.floor((x - X0) / TILE), j = Math.floor((z - Z0) / TILE), k = `${i}_${j}`;
  if (!tiles.has(k)) tiles.set(k, { name: k, cx: X0 + (i + 0.5) * TILE, cz: Z0 + (j + 0.5) * TILE, meshes: {}, trees: [], buildings: [] });
  return tiles.get(k);
}
function meshOf(tile, name) { return (tile.meshes[name] ??= { index: [], seen: new Map(), v: [], colour: name === 'solid' || name.startsWith('far') || name === 'front', wall: name.endsWith('front') }); }
let alsoFar = false; // upright things that must be seen from a distance go in both versions
const q = (v) => Math.round(v / STEP);
function vertex(tile, m, p, colour) {
  const v = [q(p[0]) - q(tile.cx), q(p[1]), q(p[2]) - q(tile.cz), ...(colour ?? [])], k = v.join();
  let i = m.seen.get(k);
  if (i === undefined) {
    if (Math.max(...v.slice(0, 3).map(Math.abs)) > 32767) throw new Error(`Too far from tile ${tile.name}: ${p}`);
    m.seen.set(k, (i = m.seen.size)); m.v.push(v);
  }
  return i;
}
/** Which way a triangle faces, as three signed bytes. Shadows need it to stay off sunlit walls. */
function facing(a, b, c) {
  const u = [0, 1, 2].map((k) => b[k] - a[k]), v = [0, 1, 2].map((k) => c[k] - a[k]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1;
  return n.map((k) => Math.round((k / l) * 127));
}
function tri(tile, name, a, b, c, ca, cb = ca, cc = ca) {
  const m = meshOf(tile, name), n = name === 'solid' ? facing(a, b, c) : [], put = (p, col) => vertex(tile, m, p, col && [...col, ...n]);
  // Too thin to survive rounding: leave it out before storing its corners. An unused corner would upset the reordering below.
  const r = [a, b, c].map((p) => p.map(q).join());
  if (r[0] === r[1] || r[1] === r[2] || r[0] === r[2]) return;
  m.index.push(put(a, ca), put(b, cb), put(c, cc));
  if (alsoFar && name === 'solid') { const f = meshOf(tile, 'far'); f.index.push(...[[a, ca], [b, cb], [c, cc]].map(([p, col]) => vertex(tile, f, p, [...col, ...n]))); }
}

// ---- Cutting flat shapes along the height grid
export function triangles(rings) {
  const flat = [], holes = [];
  rings.forEach((r, i) => { if (i) holes.push(flat.length / 2); for (const p of r) flat.push(p[0], p[1]); });
  const t = earcut(flat, holes), list = [];
  for (let i = 0; i < t.length; i += 3) list.push([0, 1, 2].map((k) => [flat[2 * t[i + k]], flat[2 * t[i + k] + 1]]));
  const area = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0) / 2;
  const want = rings.reduce((s, r, i) => s + (i ? -1 : 1) * Math.abs(area(r)), 0), got = list.reduce((s, r) => s + Math.abs(area(r)), 0);
  if (Math.abs(want - got) > 0.01 + want * 1e-4) throw new Error(`Triangles cover ${got} m2, outline has ${want} m2, near ${rings[0][0]}`);
  return list;
}
/** Keep the part of a convex shape where a*x + b*z + c >= 0. */
function clip(poly, a, b, c) {
  const r = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], n = poly[(i + 1) % poly.length], dp = a * p[0] + b * p[1] + c, dn = a * n[0] + b * n[1] + c;
    if (dp >= 0) r.push(p);
    if (dp * dn < 0) { const t = dp / (dp - dn); r.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); }
  }
  return r;
}
const size = (p) => { let s = 0; for (let i = 1; i + 1 < p.length; i++) s += (p[i][0] - p[0][0]) * (p[i + 1][1] - p[0][1]) - (p[i + 1][0] - p[0][0]) * (p[i][1] - p[0][1]); return s / 2; };

function lay(kind, rings, plane, lift = 0) {
  const halves = new Map(); // `cell, upper or lower` -> pieces
  for (const t of triangles(rings)) {
    const xs = t.map((p) => p[0]), zs = t.map((p) => p[1]);
    for (let j = Math.floor((Math.min(...zs) - Z0) / CELL); j <= Math.floor((Math.max(...zs) - Z0) / CELL); j++) {
      const z0 = Z0 + j * CELL, row = clip(clip(t, 0, 1, -z0), 0, -1, z0 + CELL);
      if (row.length < 3) continue;
      const rx = row.map((p) => p[0]);
      for (let i = Math.floor((Math.min(...rx) - X0) / CELL); i <= Math.floor((Math.max(...rx) - X0) / CELL); i++) {
        const x0 = X0 + i * CELL, cell = clip(clip(row, 1, 0, -x0), -1, 0, x0 + CELL);
        if (cell.length < 3) continue;
        for (const s of [1, -1]) {
          const part = clip(cell, s, -s, s * (z0 - x0));
          if (part.length < 3 || Math.abs(size(part)) < 1e-5) continue;
          const k = `${i},${j},${s}`; (halves.get(k) ?? halves.set(k, []).get(k)).push(part);
        }
      }
    }
  }
  const h = (p) => [p[0], ground(p[0], p[1]) + (plane ? plane[0] * p[0] + plane[1] * p[1] + plane[2] : kind === 'asphalt' || kind === 'paint' || kind === 'yellow' || kind === 'green' || kind === 'blue' ? 0 : KERB) + lift, p[1]];
  for (const [k, parts] of halves) {
    const [i, j, s] = k.split(',').map(Number), x = X0 + i * CELL, z = Z0 + j * CELL, tile = tileAt(x + 1, z + 1);
    const full = parts.reduce((a, p) => a + Math.abs(size(p)), 0) > CELL * CELL / 2 - 1e-3;
    const list = full ? [s > 0 ? [[x, z], [x + CELL, z], [x + CELL, z + CELL]] : [[x, z], [x + CELL, z + CELL], [x, z + CELL]]] : parts;
    for (const p of list) {
      const up = size(p) > 0 ? [...p].reverse() : p; // top side facing up
      for (let n = 1; n + 1 < up.length; n++) tri(tile, kind, h(up[0]), h(up[n]), h(up[n + 1]));
    }
  }
}
for (const g of [...state.ground, ...osm.ground]) lay(g.kind, g.rings, g.plane, g.kind === 'paint' ? 0.012 : 0);
for (const g of markings.flatMap((m) => m.paint)) lay(g.kind, g.rings, null, g.kind === 'green' || g.kind === 'blue' ? 0.006 : 0.012); // white lines lie on top of the green and the blue

// ---- Upright things, all in one mesh a tile with their colour in the corners
const rgb = (h) => [h >> 16, (h >> 8) & 255, h & 255], shade = (c, k) => c.map((v) => Math.min(255, Math.round(v * k)));
const quad = (tile, a, b, c, d, ca, cb = ca, cc = ca, cd = ca) => { tri(tile, 'solid', a, b, c, ca, cb, cc); tri(tile, 'solid', a, c, d, ca, cc, cd); };
const turn = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0);
const facingOut = (rings) => rings.map((r, i) => (turn(r) > 0 === i > 0 ? r : [...r].reverse())); // so every wall faces away from the building
const flatTop = (t, up) => (turn(t) < 0 === up ? t : [...t].reverse());
const each = (ring, f) => ring.forEach((p, i) => f(p, ring[(i + 1) % ring.length]));
const TONES = [0xd9cdbb, 0xc9b9a6, 0xbfc4c2, 0xd4bfae, 0xcfc8ba, 0xb9b3a8, 0xc7b4a4, 0xd2d0c6].map(rgb);
const pick = (id, n) => createHash('sha256').update(id).digest()[0] % n;

function prism(tile, rings, y0, y1, colour, roof, below, walls = true) {
  const foot = shade(colour, 0.8);
  if (walls) for (const r of facingOut(rings)) each(r, (a, b) => quad(tile, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], foot, foot, colour, colour));
  for (const [y, c, up] of [[y1, roof, true], ...(below ? [[y0, shade(colour, 1.1), false]] : [])]) if (c) for (const t of triangles(rings)) tri(tile, 'solid', ...flatTop(t, up).map((p) => [p[0], y, p[1]]), c);
}
/**
 * Walls with windows. The windows themselves are drawn by src/render/fronts.ts. Each corner only says where it is on
 * the wall, counted in bays along and floors up, with the building's style. Bays and floors are our guess, except where
 * data/overrides/building-records.json has them. The wall's material and colour come from there too, or are guessed.
 */
const BAY = { 'old shops': 2.6, 'old tall': 2.9, modern: 4.2, tower: 1.8, college: 3, public: 3.8, house: 2.8 };
function front(tile, b, f, plain) {
  const all = Math.min(100, (f.record ? undefined : mapped[b.id]?.floors) ?? f.floors), seed = pick(b.id + ' windows', 128), shops = f.shops || mapped[b.id]?.shops;
  b.parts.forEach((part, which) => {
    const { y0, y1 } = part, up = b.parts.length > 1, floors = up ? (part.below ? all - 1 : 1) : all; // an overhang holds every floor but the first
    for (const { kind, points, material = f.wall?.[0], colour: recorded = f.wall?.[1], bays: known } of f.faces[which]) {
      const colour = recorded ? rgb(parseInt(recorded.slice(1), 16)) : plain, foot = shade(colour, material ? 0.88 : 0.8), kindOfWall = Math.max(0, fronts.materials.indexOf(material)) * 16;
      const lens = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1])), long = lens.reduce((s, l) => s + l, 0);
      const base = part.below ? y0 : points.reduce((s, p) => s + ground(...p) + KERB, 0) / points.length, high = y1 - base;
      const blank = f.style === 'plain' || kind === 'blank' || high < 2.8, bays = known ?? Math.max(1, Math.round(long / BAY[f.style])), n = Math.max(1, Math.min(floors, Math.floor(high / 2.6)));
      const band = up && !part.below ? 0 : Math.min(0.9, high * 0.09), under = up && !part.below, shop = shops && (kind === 'street' || under) && !part.below; // under: below an overhang
      // Rows: height, and floors up. Shops get a taller ground floor. Below the pavement and above the top floor just carry on
      const each1 = (high - band) / n, first = shop ? Math.min(4.5, each1 * (n > 1 ? 1.2 : 1)) : each1, rest = n > 1 ? (high - band - first) / (n - 1) : first;
      const rows = [[y0, (y0 - base) / first], ...(rest === first ? [] : [[base + first, 1]]), [y1, n + band / rest]];
      const code = (blank ? 0 : fronts.styles.indexOf(f.style) + (shop ? 8 : 0)) + kindOfWall;
      let along = 0;
      points.slice(1).forEach((p, i) => {
        const a = points[i], from = along; along += lens[i] / long;
        if (blank && !kindOfWall) return quad(tile, [a[0], y0, a[1]], [p[0], y0, p[1]], [p[0], y1, p[1]], [a[0], y1, a[1]], foot, foot, colour, colour);
        const at = (q, u, [y, v]) => [[q[0], y, q[1]], foot.map((k, j) => Math.round(k + ((colour[j] - k) * (y - y0)) / (y1 - y0))), [u * bays, v]];
        for (let r = 0; r + 1 < rows.length; r++) {
          const c = [at(a, from, rows[r]), at(p, along, rows[r]), at(p, along, rows[r + 1]), at(a, from, rows[r + 1])];
          for (const t of [[c[0], c[1], c[2]], [c[0], c[2], c[3]]]) {
            if (new Set(t.map(([pos]) => pos.map(q).join())).size < 3) continue; // too thin to survive rounding
            const out = facing(...t.map((k) => k[0]));
            for (const m of [meshOf(tile, 'front'), meshOf(tile, 'farfront')]) m.index.push(...t.map(([pos, col, uv]) => vertex(tile, m, pos, [...col, ...out, code, seed + (under ? 128 : 0), ...uv.map((k) => Math.round(k * 128)), n])));
          }
        }
      });
    }
  });
}
/** A wall with a material but no windows, for the churches on the Green. */
function bare(tile, pts, colours, material) {
  const code = fronts.materials.indexOf(material) * 16;
  for (let i = 1; i + 1 < pts.length; i++) {
    const t = [0, i, i + 1]; if (new Set(t.map((k) => pts[k].map(q).join())).size < 3) continue;
    const out = facing(...t.map((k) => pts[k]));
    for (const m of [meshOf(tile, 'front'), meshOf(tile, 'farfront')]) m.index.push(...t.map((k) => vertex(tile, m, pts[k], [...colours[k], ...out, code, 0, 0, 0, 1])));
  }
}
/** A landmark from scripts/landmarks.mjs, once for near and once for far. */
const MADE = Object.fromEntries([...fronts.materials, 'glass', 'slats', 'door', 'tinted'].map((n, i) => [n, i * 16])), marks = state.landmarks, instead = new Set(marks.flatMap((m) => m.replaces));
function putLandmark(m) {
  const tile = tileAt(...m.at), [u, w] = m.axis ?? state.axis, [ox, oz] = m.corner ?? state.corner;
  for (const near of [true, false]) {
    const put = (points, colour, made, panes) => {
      const p = points.map(([a, h, v]) => [ox + u * a - w * v, m.base + h, oz + w * a + u * v]), mesh = meshOf(tile, near ? (made ? 'front' : 'solid') : made ? 'farfront' : 'far');
      for (let i = 1; i + 1 < p.length; i++) {
        const t = [0, i, i + 1]; if (new Set(t.map((k) => p[k].map(q).join())).size < 3) continue; // too thin to survive rounding
        const out = facing(...t.map((k) => p[k]));
        mesh.index.push(...t.map((k) => vertex(tile, mesh, p[k], made ? [...colour, ...out, MADE[made], panes?.[k][2] ?? 0, ...(panes ? panes[k].slice(0, 2).map((n) => Math.round(n * 128)) : [0, 0]), 1] : [...colour, ...out])));
      }
    };
    landmark(m.id, { put, cut: triangles, clip, near, low: m.low - m.base });
  }
  tile.buildings.push(m.id);
}
for (const m of marks) putLandmark(m);
alsoFar = true;
for (const b of state.buildings) {
  if (instead.has(b.id)) continue;
  const r = b.parts.at(-1).rings[0], tile = tileAt(r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length);
  const c = TONES[pick(b.id, TONES.length)];
  const f = mapped[b.id]?.church && !fronts.buildings[b.id]?.record ? undefined : fronts.buildings[b.id];
  for (const p of b.parts) prism(tile, p.rings, p.y0, p.y1, c, p.below || b.parts.length === 1 ? shade(c, 1.06) : null, p.below, !f?.faces);
  if (f?.faces) front(tile, b, f, c);
  tile.buildings.push(b.id);
}
for (const c of state.churches) {
  if (marks.some((m) => m.id === c.id)) continue;
  const tile = tileAt(...c.tower), y = (h) => c.base + h, [made, tint] = fronts.churches[c.id], wall = rgb(parseInt(tint.slice(1), 16)), low = shade(wall, 0.88), roof = rgb(0x9a9c9c), pale = rgb(c.id === 'church-trinity' ? 0xada091 : 0xeeeae0);
  for (const r of facingOut([c.body])) each(r, (a, b) => bare(tile, [[a[0], c.low, a[1]], [b[0], c.low, b[1]], [b[0], y(c.eave), b[1]], [a[0], y(c.eave), a[1]]], [low, low, wall, wall], made));
  const [p0, p1, p2, p3] = c.roof, m = (a, b) => [(a[0] + b[0]) / 2, y(c.ridge), (a[1] + b[1]) / 2], e = (p) => [p[0], y(c.eave), p[1]], r0 = m(p0, p3), r1 = m(p1, p2);
  quad(tile, e(p1), e(p0), r0, r1, roof); quad(tile, e(p3), e(p2), r1, r0, roof); bare(tile, [e(p3), e(p0), r0], [wall, wall, wall], made); bare(tile, [e(p1), e(p2), r1], [wall, wall, wall], made);
  // The tower, as squares that shrink with height the way lidar says they do
  const [ax, az] = c.axis, box = (cx, cz, w, h) => [[-1, -1], [-1, 1], [1, 1], [1, -1]].map(([s, t]) => [cx + (ax * s - az * t) * w / 2, h, cz + (az * s + ax * t) * w / 2]);
  const loft = (a, b, col) => a.forEach((p, i) => quad(tile, p, a[(i + 1) % 4], b[(i + 1) % 4], b[i], col));
  for (const t of triangles([c.roof])) tri(tile, 'solid', ...flatTop(t, false).map((p) => [p[0], y(c.eave), p[1]]), shade(wall, 0.9)); // close the roof from below
  const [tx, tz] = c.tower; let st = c.stages.map(([h, w]) => [h, w]);
  if (c.pinnacles) {
    const w = st[Math.floor(st.length / 2)][1], h = c.top - 2.4;
    { const a = box(tx, tz, w, c.low), b = box(tx, tz, w, y(h)); a.forEach((p, i) => bare(tile, [p, a[(i + 1) % 4], b[(i + 1) % 4], b[i]], [wall, wall, wall, wall], made)); } const t = box(tx, tz, w, y(h)); quad(tile, ...t, shade(pale, 0.9));
    for (const s of box(tx, tz, w - 1.4, y(h))) { loft(box(s[0], s[2], 1.4, y(h)), box(s[0], s[2], 1.1, y(h + 1)), pale); loft(box(s[0], s[2], 1.1, y(h + 1)), box(s[0], s[2], 0.1, y(c.top)), pale); }
  } else {
    st.push([c.top, 0.15]);
    for (let i = 0; i + 1 < st.length; i++) loft(box(tx, tz, st[i][1], i ? y(st[i][0]) : c.low), box(tx, tz, st[i + 1][1], y(st[i + 1][0])), pale);
  }
  tile.buildings.push(c.id);
}
alsoFar = false;
// Kerbs: a dark face, and a pale strip along the top so a change of level can be seen
const FACE = rgb(0xa9a297), STRIP = rgb(0xece8df);
/** A straight kerb, cut wherever the ground under it bends, so it neither floats nor sinks. */
function* bent([ax, az, bx, bz, sa, sb]) {
  const cuts = new Set([0, 1]), add = (p, q) => { // p and q: the two ends, counted in ground cells
    for (let k = Math.ceil(Math.min(p, q)); k <= Math.max(p, q); k++) { const t = (k - p) / (q - p); if (t > 0.001 && t < 0.999) cuts.add(t); }
  };
  const ia = (ax - X0) / CELL, ib = (bx - X0) / CELL, ja = (az - Z0) / CELL, jb = (bz - Z0) / CELL;
  add(ia, ib); add(ja, jb); add(ia - ja, ib - jb);
  const t = [...cuts].sort((p, q) => p - q), at = (p, q, k) => p + (q - p) * k;
  for (let i = 1; i < t.length; i++) if (t[i] - t[i - 1] > 1e-6) yield [at(ax, bx, t[i - 1]), at(az, bz, t[i - 1]), at(ax, bx, t[i]), at(az, bz, t[i]), at(sa, sb, t[i - 1]), at(sa, sb, t[i])];
}
for (const kerb of osm.kerbs) for (const [ax, az, bx, bz, sa, sb] of bent(kerb)) {
  const tile = tileAt((ax + bx) / 2, (az + bz) / 2), ha = ground(ax, az), hb = ground(bx, bz), A = Math.abs(sa), B = Math.abs(sb);
  const down = sa + sb < 0; // faces the road
  const face = [[ax, ha, az], [bx, hb, bz], [bx, hb + B, bz], [ax, ha + A, az]]; quad(tile, ...(down ? face : face.reverse()), FACE);
  if (Math.max(A, B) < 0.05) continue;
  const l = Math.hypot(bx - ax, bz - az), s = (sa + sb > 0 ? 1 : -1) * 0.13 / l, nx = -(bz - az) * s, nz = (bx - ax) * s, y = 0.006;
  const strip = [[ax, ha + A + y, az], [bx, hb + B + y, bz], [bx + nx, ground(bx + nx, bz + nz) + B + y, bz + nz], [ax + nx, ground(ax + nx, az + nz) + A + y, az + nz]];
  quad(tile, ...(facing(strip[0], strip[1], strip[2])[1] > 0 ? strip : strip.reverse()), STRIP);
}
// Fences as posts and rails, and a low band where the rideable area ends
const IRON = rgb(0x4a5557), EDGE = rgb(0xf0ede4);
function bar(tile, ax, az, bx, bz, ya, yb, high, colour) { quad(tile, [ax, ya, az], [bx, yb, bz], [bx, yb + high, bz], [ax, ya + high, az], colour); }
for (const [ax, az, bx, bz, , kind] of [...osm.walls, ...state.walls]) {
  if (kind === 'wall' || kind === 'stairs' || kind === 'iron') continue;
  const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.4)), p = (t) => [ax + (bx - ax) * t, az + (bz - az) * t], ux = (bx - ax) / len, uz = (bz - az) / len;
  for (let i = 0; i < n; i++) {
    const [x, z] = p(i / n), [x1, z1] = p((i + 1) / n), tile = tileAt((x + x1) / 2, (z + z1) / 2), y = ground(x, z) + KERB, y1 = ground(x1, z1) + KERB;
    if (kind === 'edge') { bar(tile, x, z, x1, z1, y - 0.2, y1 - 0.2, 0.55, i % 2 ? EDGE : shade(EDGE, 0.8)); continue; }
    for (const h of [0.45, 0.95]) bar(tile, x, z, x1, z1, y + h, y1 + h, 0.05, IRON);
    for (const [dx, dz] of [[ux, uz], [-uz, ux]]) bar(tile, x - dx * 0.035, z - dz * 0.035, x + dx * 0.035, z + dz * 0.035, y - 0.1, y - 0.1, 1.15, IRON);
  }
}
// Stairs, one block for each tread, resting on the ground
const STONE = rgb(0xbdb6aa);
for (const s of osm.stairs) {
  const n = Math.max(2, Math.round((s.y1 - s.y0) / 0.16)), [a, b, c, d] = s.outline, tile = tileAt((s.low[0] + s.high[0]) / 2, (s.low[1] + s.high[1]) / 2);
  const mix = (p, r, t) => [p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t];
  for (let i = 0; i < n; i++) {
    const ring = [mix(a, d, i / n), mix(b, c, i / n), mix(b, c, (i + 1) / n), mix(a, d, (i + 1) / n)], under = ring.map((p) => ground(...p));
    prism(tile, [ring], Math.min(...under) - 0.3, Math.max(s.y0 + (s.y1 - s.y0) * (i + 1) / n, Math.max(...under) + KERB + 0.04 * (i + 1)), i % 2 ? STONE : shade(STONE, 0.93), shade(STONE, 1.12));
  }
}
// Street fixtures: posts, boxes and plates. What is written on them, and the lamps, are drawn by src/render/fixtures.ts
const GREY = rgb(0x8a8f91), DARK = rgb(0x2c3032), HEAD = rgb(0x2b3134), RESERVED = rgb(0x3d8fdd), SILVER = rgb(0xc6cacc), METER_POST = rgb(0x33363a), GREEN_POST = rgb(0x2f4d39),
  HYDRANT = rgb(0xdca92f), CAP = rgb(0xc99526), RUST = rgb(0x5a3a2a); // as in photographs of 2024 and 2025: decisions 243 and 244
/** A round thing, given as [height, radius] from the bottom up. */
function turned(tile, x, z, rows, sides, colour) {
  const at = ([h, r], i) => { const t = (i / sides) * 2 * Math.PI; return [x + Math.cos(t) * r, h, z + Math.sin(t) * r]; };
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < sides; i++) quad(tile, at(rows[k], i + 1), at(rows[k], i), at(rows[k + 1], i), at(rows[k + 1], i + 1), colour);
}
/** A box. `turn` is the way its front faces: 0 is north. */
function box3(tile, x, y, z, turn, w, h, d, colour) {
  const f = [Math.sin(turn), -Math.cos(turn)], s = [-f[1], f[0]], p = (a, b) => [x + s[0] * a + f[0] * b, z + s[1] * a + f[1] * b];
  const ring = [p(-w / 2, -d / 2), p(w / 2, -d / 2), p(w / 2, d / 2), p(-w / 2, d / 2)];
  prism(tile, [ring], y - h / 2, y + h / 2, colour, shade(colour, 1.15), true);
}
/** A box whose size changes on the way up, given as [height, width, depth] from the bottom. */
function tapered(tile, x, z, turn, rows, colour) {
  const f = [Math.sin(turn), -Math.cos(turn)], s = [-f[1], f[0]], at = ([h, w, d], i) => { const a = (w / 2) * (i === 1 || i === 2 ? 1 : -1), b = (d / 2) * (i > 1 ? 1 : -1); return [x + s[0] * a + f[0] * b, h, z + s[1] * a + f[1] * b]; };
  for (let k = 0; k + 1 < rows.length; k++) for (let i = 0; i < 4; i++) quad(tile, at(rows[k], (i + 1) % 4), at(rows[k], i), at(rows[k + 1], i), at(rows[k + 1], (i + 1) % 4), colour);
}
/** A parking meter: an iron post on a round foot, a dark or blue body, and a silver top. Those at reserved spaces are lower. */
function meter(tile, x, y, z, turn, reserved) {
  const c = reserved ? RESERVED : HEAD, b = y + (reserved ? 0.7 : 0.94); // where the body starts
  turned(tile, x, z, [[y - 0.1, 0.08], [y + 0.05, 0.08], [y + 0.13, 0.04], [b + 0.02, 0.036]], 6, METER_POST);
  tapered(tile, x, z, turn, [[b, 0.08, 0.07], [b + 0.07, 0.175, 0.13], [b + 0.22, 0.175, 0.13], [b + 0.23, 0.145, 0.11], [b + 0.36, 0.145, 0.11]], c);
  if (!reserved) box3(tile, x, b + 0.15, z, turn, 0.11, 0.13, 0.145, SILVER);
  tapered(tile, x, z, turn, [[b + 0.36, 0.18, 0.15], [b + 0.41, 0.18, 0.15], [b + 0.47, 0.11, 0.09], [b + 0.47, 0, 0]], SILVER);
}
const SIZE = { street: [0.95, 0.23], 'one way': [0.92, 0.31], parking: [0.31, 0.46], bus: [0.34, 0.5], stop: [0.75, 0.75] };
const lit = { faces: [], signs: [], lights: [] };
const nearTo = ([ax, az, bx, bz], x, z) => { const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / ((bx - ax) ** 2 + (bz - az) ** 2))); return Math.hypot(ax + (bx - ax) * t - x, az + (bz - az) * t - z); };
for (const s of fixtures.flatMap((f) => f.solid)) {
  const tile = tileAt(s.x, s.z), y = ground(s.x, s.z) + KERB, { x, z } = s, f = [Math.sin(s.turn), -Math.cos(s.turn)];
  if (s.kind === 'meter') meter(tile, x, y, z, s.turn, s.note.includes(', HC/'));
  if (s.kind === 'hydrant') {
    turned(tile, x, z, [[y - 0.1, 0.16], [y + 0.05, 0.16], [y + 0.06, 0.11]], 8, RUST);
    turned(tile, x, z, [[y + 0.05, 0.11], [y + 0.5, 0.11], [y + 0.52, 0.145], [y + 0.57, 0.145]], 8, HYDRANT);
    turned(tile, x, z, [[y + 0.57, 0.12], [y + 0.67, 0.085], [y + 0.71, 0.03], [y + 0.76, 0.03], [y + 0.76, 0]], 8, CAP);
    box3(tile, x, y + 0.42, z, s.turn, 0.36, 0.11, 0.11, CAP); box3(tile, x + f[0] * 0.12, y + 0.38, z + f[1] * 0.12, s.turn, 0.14, 0.14, 0.12, CAP);
  }
  if (s.kind === 'bus stop') turned(tile, x, z, [[y - 0.1, 0.03], [y + 2.65, 0.03]], 5, GREY);
}
// Old Campus: benches, lamps, plinths with a plain figure, and iron fences between stone piers. General shapes, not copies
const TEAK = rgb(0x9c9284), BLACK = rgb(0x23262a), PLINTH = rgb(0xb3a99c), BRONZE = rgb(0x4d6358), GLOBE = rgb(0xe9ebe4), PIER = rgb(0xa58d80);
for (const s of osm.things) {
  const tile = tileAt(s.x, s.z), y = ground(s.x, s.z) + KERB, { x, z, turn } = s, f = [Math.sin(turn), -Math.cos(turn)], r = [-f[1], f[0]], at = (a, b) => [x + r[0] * a + f[0] * b, z + r[1] * a + f[1] * b];
  const box = (a, h, b, w, high, deep, c) => { const [p, q2] = at(a, b); box3(tile, p, y + h, q2, turn, w, high, deep, c); };
  if (s.kind === 'bench') {
    for (const e of [-0.72, 0.72]) { box(e, 0.3, 0.2, 0.07, 0.62, 0.07, TEAK); box(e, 0.42, -0.24, 0.07, 0.9, 0.07, TEAK); box(e, 0.63, 0, 0.07, 0.05, 0.5, TEAK); }
    for (const b of [-0.14, 0, 0.14]) box(0, 0.43, b, 1.5, 0.035, 0.11, TEAK);
    for (const h of [0.6, 0.72, 0.84]) box(0, h, -0.24, 1.44, 0.07, 0.03, shade(TEAK, 0.92));
  }
  if (s.kind === 'lamp') {
    turned(tile, x, z, [[y - 0.1, 0.16], [y + 0.45, 0.13], [y + 0.55, 0.06], [y + 3.3, 0.045], [y + 3.36, 0.1], [y + 3.45, 0.1]], 8, BLACK);
    turned(tile, x, z, [[y + 3.45, 0.12], [y + 3.75, 0.19], [y + 3.95, 0.17]], 8, GLOBE); turned(tile, x, z, [[y + 3.95, 0.21], [y + 4.1, 0.13], [y + 4.2, 0.03], [y + 4.35, 0]], 8, BLACK);
  }
  if (s.kind === 'statue') { // nobody in particular
    box(0, 0.12, 0, 1.4, 0.44, 1.4, shade(PLINTH, 0.92)); box(0, 0.9, 0, 0.95, 1.2, 0.95, PLINTH); box(0, 1.56, 0, 1.12, 0.14, 1.12, shade(PLINTH, 1.06));
    const h = y + 1.63; for (const e of [-0.12, 0.12]) { const [p, q2] = at(e, 0); turned(tile, p, q2, [[h, 0.12], [h + 0.1, 0.09], [h + 0.95, 0.12]], 6, BRONZE); }
    turned(tile, x, z, [[h + 0.7, 0.26], [h + 1.0, 0.2], [h + 1.35, 0.25], [h + 1.5, 0.2], [h + 1.56, 0.07], [h + 1.63, 0.07], [h + 1.68, 0.11], [h + 1.8, 0.12], [h + 1.9, 0.08], [h + 1.93, 0]], 8, BRONZE);
    for (const e of [-0.29, 0.29]) { const [p, q2] = at(e, 0.02); turned(tile, p, q2, [[h + 0.72, 0.05], [h + 1.1, 0.06], [h + 1.45, 0.07], [h + 1.48, 0]], 5, BRONZE); }
  }
}
for (const { high, lines } of osm.iron) for (const l of lines) for (let k = 0; k + 1 < l.length; k++) {
  const [p, q2] = [l[k], l[k + 1]], len = Math.hypot(q2[0] - p[0], q2[1] - p[1]); if (len < 0.2) continue;
  const n = Math.max(1, Math.round(len / 2.6)), on = (t) => [p[0] + (q2[0] - p[0]) * t, p[1] + (q2[1] - p[1]) * t], turn = Math.atan2(q2[0] - p[0], -(q2[1] - p[1])), foot = high * 0.3;
  for (let i = 0; i < n; i++) {
    const [x, z] = on((i + 0.5) / n), tile = tileAt(x, z), y = ground(x, z) + KERB, long = len / n;
    box3(tile, x, y + foot / 2 - 0.15, z, turn, 0.42, foot + 0.3, long, PIER); // the stone foot
    for (const h of [foot + 0.18, high - 0.32]) box3(tile, x, y + h, z, turn, 0.05, 0.05, long, BLACK);
    const bars = Math.max(2, Math.round(long / 0.16)); for (let j = 0; j < bars; j++) { const [a, b] = on((i + (j + 0.5) / bars) / n); turned(tile, a, b, [[y + foot, 0.012], [y + high - 0.12, 0.012], [y + high, 0]], 3, BLACK); }
  }
}
// Stone piers with domed tops where a fence ends at a gate
alsoFar = true;
for (const { high, lines } of osm.iron) for (const l of lines) for (const [x, z] of [l[0], l.at(-1)]) { if (state.walls.some((w) => w[5] === 'wall' && nearTo(w, x, z) < 0.9)) continue; const tile = tileAt(x, z), y = ground(x, z) + KERB; turned(tile, x, z, [[y - 0.3, 0.52], [y + 0.5, 0.52], [y + 0.55, 0.44], [y + high - 0.2, 0.44], [y + high - 0.1, 0.54], [y + high + 0.1, 0.54], [y + high + 0.45, 0.36], [y + high + 0.62, 0.1], [y + high + 0.85, 0.12], [y + high + 1, 0]], 8, PIER); }
const reservedSigns = fixtures.flatMap((f) => f.signs).filter((s) => s.face === 'parking:RESERVED PARKING');
for (const p of fixtures.flatMap((f) => f.poles)) {
  const tile = tileAt(p.x, p.z), y = ground(p.x, p.z) + KERB, r = p.arms.length ? 0.085 : 0.03;
  turned(tile, p.x, p.z, [[y - 0.1, r], [y + p.high, r * 0.8]], p.arms.length ? 6 : 4, reservedSigns.some((s) => s.x === p.x && s.z === p.z) ? GREEN_POST : GREY);
  for (const [turn, long] of p.arms) { const f = [Math.sin(turn), -Math.cos(turn)]; box3(tile, p.x + (f[0] * long) / 2, y + p.high - 0.2, p.z + (f[1] * long) / 2, turn, 0.09, 0.09, long, GREY); }
}
for (const l of fixtures.flatMap((f) => f.lights)) {
  // Every light of a junction hangs at a height above the kerb where its own pole stands, near enough to use the ground below it
  const y = ground(l.x, l.z) + KERB + l.up; box3(tileAt(l.x, l.z), l.x, y, l.z, l.turn, 0.34, 1.02, 0.24, DARK);
  lit.lights.push([l.x, +y.toFixed(3), l.z, l.turn, l.group, l.junction]);
}
for (const s of fixtures.flatMap((f) => f.signs)) {
  const [kind, text] = s.face.split(':'), [w, h] = SIZE[kind], y = ground(s.x, s.z) + KERB + s.up, off = 0.04, f = [Math.sin(s.turn), -Math.cos(s.turn)];
  let n = lit.faces.findIndex((q) => q.kind === kind && q.text === text); if (n < 0) n = lit.faces.push({ kind, text, w, h }) - 1;
  lit.signs.push([+(s.x + f[0] * off).toFixed(3), +y.toFixed(3), +(s.z + f[1] * off).toFixed(3), s.turn, n]);
  if (kind === 'parking') { alsoFar = false; quad(tileAt(s.x, s.z), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [s.x + f[0] * 0.034 - f[1] * a * w / 2, y + b * h / 2, s.z + f[1] * 0.034 + f[0] * a * w / 2]), GREY); alsoFar = true; } // its back
  if (kind === 'stop') { const c = (k) => { const t = ((k + 0.5) * Math.PI) / 4, a = Math.cos(t) * 0.54, b = Math.sin(t) * 0.54; return [s.x + f[0] * 0.034 - f[1] * a * w, y + b * h, s.z + f[1] * 0.034 + f[0] * a * w]; }; for (const e of [[0, 1, 2, 3], [0, 3, 4, 7], [4, 5, 6, 7]]) quad(tileAt(s.x, s.z), ...e.map(c), GREY); } // and the back of the eight-sided one
}
alsoFar = false;
// Trees. On the Green each has a kind, guessed in pipeline/trees.py: a number, its place in the list there
const kinds = Object.assign({}, ...['osm', 'state'].map((n) => JSON.parse(readFileSync(`data/build/trees-${n}.json`, 'utf8'))));
for (const t of [...osm.trees, ...state.trees]) { const kind = kinds[`${t.x},${t.z}`]; tileAt(t.x, t.z).trees.push([t.x, +(ground(t.x, t.z) + 0.1).toFixed(3), t.z, t.h, ...(kind ? [kind] : [])]); }

// ---- Far ground: every kind in one mesh with plain colours, so a far tile is one draw
await Promise.all([MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const FAR_ERROR = 0.25, PLAIN = { asphalt: 0x70747a, concrete: 0xcfcac0, grass: 0x86a06a, ramp: 0xddd6c8 }; // the base colours of the near textures
let farBefore = 0, farAfter = 0;
for (const tile of tiles.values()) {
  const seen = new Map(), pos = [], tint = [], cols = [], index = [];
  Object.keys(PLAIN).forEach((name) => {
    const m = tile.meshes[name]; if (!m) return;
    const c = rgb(PLAIN[name]), to = m.v.map(([x, , z]) => {
      const k = `${x},${z},${name}`; let i = seen.get(k);
      if (i === undefined) {
        seen.set(k, (i = seen.size));
        pos.push(x * STEP, ground(tile.cx + x * STEP, tile.cz + z * STEP) + 0.08, z * STEP); // no kerb steps from far away
        tint.push(...c.map((v) => v / 255)); cols.push(c);
      }
      return i;
    });
    for (let i = 0; i < m.index.length; i += 3) { const t = [to[m.index[i]], to[m.index[i + 1]], to[m.index[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) index.push(...t); }
  });
  if (!index.length) continue;
  const [less] = MeshoptSimplifier.simplifyWithAttributes(new Uint32Array(index), new Float32Array(pos), 3, new Float32Array(tint), 3, [2, 2, 2], null, 0, FAR_ERROR, ['ErrorAbsolute']);
  farBefore += index.length / 3; farAfter += less.length / 3;
  const far = meshOf(tile, 'far');
  for (let i = 0; i < less.length; i += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => less[i + k]), at3 = (n) => [pos[3 * n] + tile.cx, pos[3 * n + 1], pos[3 * n + 2] + tile.cz];
    far.index.push(...[a, b, c].map((n) => vertex(tile, far, at3(n), [...cols[n], 0, 127, 0])));
  }
}

// ---- Write
mkdirSync(out, { recursive: true });
for (const f of readdirSync(out)) if (/^(tile|near|far|ride|map)-.*\.(bin|json)$|^manifest\.json$/.test(f)) rmSync(join(out, f));
const save = (stem, ext, data) => { const file = `${stem}-${createHash('sha256').update(data).digest('hex').slice(0, 10)}.${ext}`; writeFileSync(join(out, file), data); return { file, bytes: data.length }; };
const manifest = { credit: '© OpenStreetMap contributors (ODbL); State of Connecticut GIS Office, 2023; City of New Haven, 2025', step: STEP, tile: TILE, trees: osm.trees.length + state.trees.length, starts: state.starts, junctions: osm.junctions, fixtures: lit, tiles: [] };
const total = { near: 0, far: 0 }, sizes = { near: 0, far: 0, plain: 0 };
for (const t of [...tiles.values()].sort((a, b) => (a.name < b.name ? -1 : 1))) {
  const files = {};
  for (const level of ['near', 'far']) {
  const header = { x: t.cx, z: t.cz, meshes: [], trees: t.trees, buildings: t.buildings }, chunks = []; let offset = 0;
  const add = (b) => { const o = offset; chunks.push(b); offset += b.length; return [o, b.length]; };
  for (const name of Object.keys(t.meshes).sort()) {
    if (name.startsWith('far') !== (level === 'far')) continue;
    const m = t.meshes[name], index = new Uint32Array(m.index); if (!index.length) continue;
    const [remap, count] = MeshoptEncoder.reorderMesh(index, true, false), stride = m.wall ? 20 : m.colour ? 16 : 8;
    const bytes = new Uint8Array(count * stride), v16 = new Int16Array(bytes.buffer);
    if (count !== m.v.length) throw new Error(`Tile ${t.name} has unused corners`);
    m.v.forEach((v, i) => { const k = remap[i]; v16.set(v.slice(0, 3), (k * stride) / 2); if (m.colour) { bytes.set(v.slice(3, 6), k * stride + 8); new Int8Array(bytes.buffer).set(v.slice(6, 9), k * stride + 12); } if (m.wall) { const at = (k * stride) / 2; bytes[k * stride + 11] = v[9]; bytes[k * stride + 15] = v[10]; v16[at + 3] = v[11]; v16[at + 8] = v[12]; bytes[k * stride + 18] = v[13]; } });
    if (!m.colour) for (let i = 0; i < index.length; i += 3) for (const axis of [0, 2]) {
      const s = [0, 1, 2].map((k) => v16[(index[i + k] * stride) / 2 + axis]);
      if (Math.max(...s) - Math.min(...s) > q(CELL) + 1) throw new Error(`Tile ${t.name}: a piece of ${name} is larger than a grid cell`);
    }
    header.meshes.push({ name: m.wall ? 'front' : name, count, stride, triangles: index.length / 3, indices: index.length, v: add(MeshoptEncoder.encodeVertexBuffer(bytes, count, stride)), i: add(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(index.buffer), index.length, 4)) });
    total[level] += index.length / 3;
  }
  let h = JSON.stringify(header); h += ' '.repeat((4 - (Buffer.byteLength(h) % 4)) % 4);
  const len = Buffer.alloc(4); len.writeUInt32LE(Buffer.byteLength(h));
  const plain = Buffer.concat([len, Buffer.from(h), ...chunks]);
  files[level] = save(`${level}-${t.name}`, 'bin', Buffer.from(zlibSync(plain, { level: 9 }))); sizes[level] += files[level].bytes; sizes.plain += plain.length;
  }
  manifest.tiles.push({ x: t.cx, z: t.cz, ...files });
}
// What the chair can touch, kept apart from what is drawn
const inRide = (x, z) => { let r = false; state.ride.forEach((a, i) => { const b = state.ride[(i + 1) % state.ride.length]; if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) r = !r; }); return r; };
const ride = {
  grid: state.grid, terrain: T, kerbs: osm.kerbs.filter(([ax, az, bx, bz]) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az)); return Array.from({ length: n + 1 }, (_, i) => i / n).some((t) => inRide(ax + (bx - ax) * t, az + (bz - az) * t)); }), walls: [...state.walls, ...osm.walls],
  trees: [...osm.trees, ...state.trees].filter((t) => inRide(t.x, t.z)).map((t) => [t.x, t.z, +Math.min(0.32, 0.1 + t.h * 0.012).toFixed(2)]),
  posts: [...fixtures.flatMap((f) => f.solid).map((s) => [s.x, s.z, s.r]), ...osm.things.filter((t) => t.kind !== 'bench').map((t) => [t.x, t.z, t.kind === 'lamp' ? 0.1 : 0.7])], // recorded fixtures only: a guessed pole never stops the chair
  floor: osm.floor.flatMap((f) => triangles(f.rings).filter((t) => Math.abs(size(t)) > 1e-5).map((t) => [f.kind, f.plane, t.flat()])),
};
manifest.ride = save('ride', 'bin', Buffer.from(zlibSync(Buffer.from(JSON.stringify(ride)), { level: 9 })));
manifest.map = save('map', 'json', readFileSync('data/build/minimap-osm.json'));
writeFileSync(join(out, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
const MB = (n) => `${(n / 1e6).toFixed(2)} MB`;
console.log(`${manifest.tiles.length} tiles. Near: ${total.near} triangles, ${MB(sizes.near)}. Far: ${total.far} triangles, ${MB(sizes.far)} (ground ${farBefore} -> ${farAfter}). Before fflate: ${MB(sizes.plain)}.`);
console.log(`Ride data ${MB(manifest.ride.bytes)}: ${ride.floor.length} floor pieces, ${ride.kerbs.length} kerbs, ${ride.walls.length} walls, ${ride.trees.length} trees, ${ride.posts.length} posts`);
