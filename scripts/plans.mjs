// Small tools for buildings drawn from a plan, a list of [a, v] corners. Lent to medical-four.mjs and york-four.mjs.

export function plans({ put, cut, low, face, sheet, bar, oblong }, WHITE, ROOF) {
  const spin = (r) => r.reduce((s, p, i) => { const n = r[(i + 1) % r.length]; return s + p[0] * n[1] - n[0] * p[1]; }, 0);
  const lid = (plan, h, c, down = false) => { for (const k of cut([plan])) put((spin(k) < 0 === !down ? k : [...k].reverse()).map(([a, v]) => [a, h, v]), c, null); };
  /** One upright side from p to q, and half its length. Walking from p to q the outside is on the same hand as in `around`. */
  const side = (p, q) => { const a = q[0] - p[0], v = q[1] - p[1], l = Math.hypot(a, v); return [face(-v / l, a / l, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2), l / 2]; };
  const walk = (line, fn) => { for (let i = 0; i + 1 < line.length; i++) fn(...side(line[i], line[i + 1]), i); };
  /** A plain block on any outline. */
  const prism = (plan, h0, h1, c, { made = null, top = ROOF } = {}) => { const p = spin(plan) < 0 ? plan : [...plan].reverse(); walk([...p, p[0]], (F, w) => sheet(F, [oblong(-w, w, h0, h1)], 0, c, { made })); if (top) lid(p, h1, top); };
  const win = (s, half, sill, head, panes = [3, 3], more = {}) => ({ s, half, sill, spring: head, panes, trim: WHITE, deep: 0.16, plain: true, ...more });
  const every = (w, gap, from = 0) => { const n = Math.max(1, Math.floor((2 * w - from) / gap)); return Array.from({ length: n }, (_, i) => (i + 0.5 - n / 2) * gap + from / 2); };
  /** A low wall seen from both sides. */
  const lowWall = (line, h1, c, thick = 0.36, o = {}) => walk(line, (F, w) => { bar(F, -w - 0.05, w + 0.05, low, h1, -thick / 2, thick / 2, c, o); const B = { o: F.o, n: F.n.map((k) => -k), r: F.r.map((k) => -k) }; sheet(B, [oblong(-w, w, low, h1)], thick / 2, c, o); });
  return { spin, lid, side, walk, prism, win, every, lowWall };
}
