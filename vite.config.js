// Vite's own defaults, plus one thing: the automatic ride (?ride) can write its results to docs/performance.md.
// This exists only while the project runs on your own computer. It is not part of the built game.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { defineConfig } from 'vite';

const RUNS = 'docs/performance-runs.json', REPORT = 'docs/performance.md';
const START = '<!-- automatic ride: start -->', END = '<!-- automatic ride: end -->';
const COLUMNS = [
  ['date', 'Date'], ['machine', 'Graphics'], ['browser', 'Browser'], ['renderer', 'Renderer'], ['look', 'Look'], ['build', 'Build'], ['pixels', 'Picture'],
  ['fps', 'fps'], ['p99', '99% of frames within (ms)'], ['worst', 'Worst frame (ms)'], ['over50', 'Frames over 50 ms'], ['busy', 'Our code per frame, average (ms)'], ['busyMost', 'Our code per frame, most (ms)'], ['draws', 'Most draw calls'], ['triangles', 'Most triangles'],
  ['firstView', 'First view (ms)'], ['firstKB', 'KB before first view'], ['totalKB', 'KB in all'], ['added', 'Tiles added'], ['removed', 'Tiles removed'], ['failed', 'Tiles failed'], ['memory', 'Memory (MB)'], ['errors', 'Errors'], ['seconds', 'Ride (s)'], ['finished', 'Finished'],
];

function save(result) {
  const run = Object.fromEntries(COLUMNS.map(([k]) => {
    const v = result[k];
    return [k, typeof v === 'number' && Number.isFinite(v) ? v : typeof v === 'boolean' ? v : v == null ? null : String(v).replace(/[^\w .,:()/%+-]/g, '').slice(0, 90)];
  }));
  const key = (r) => [r.machine, r.browser, r.renderer, r.look ?? 'plain', r.build, r.pixels].join('|');
  const old = existsSync(RUNS) ? JSON.parse(readFileSync(RUNS, 'utf8')) : [];
  const runs = [...old.filter((r) => key(r) !== key(run)), run]; // the newest run of each kind
  writeFileSync(RUNS, JSON.stringify(runs, null, 1) + '\n');
  const text = existsSync(REPORT) ? readFileSync(REPORT, 'utf8') : `# Performance\n\n${START}\n${END}\n`;
  const show = (v) => (v == null ? 'not available' : v === true ? 'yes' : v === false ? 'NO' : typeof v === 'number' ? v.toLocaleString('en') : v);
  const table = COLUMNS.map(([k, title]) => `| ${title} | ${runs.map((r) => show(r[k])).join(' | ')} |`);
  table.splice(1, 0, `|---|${runs.map(() => '---').join('|')}|`);
  const a = text.indexOf(START), b = text.indexOf(END);
  if (a < 0 || b < a) throw new Error(`${REPORT} has lost its markers`);
  writeFileSync(REPORT, `${text.slice(0, a + START.length)}\n${table.join('\n')}\n${text.slice(b)}`);
}

/** The turning test (?ride=turns): the newest 12 runs, as they are. */
const TURNS = 'docs/turn-test.json';
function saveTurns(result) {
  const clean = (v) => (typeof v === 'number' ? (Number.isFinite(v) ? v : null) : v == null ? null : String(v).replace(/[^\w .,:()/%+-]/g, '').slice(0, 90));
  const flat = (o) => Object.fromEntries(Object.entries(o).filter(([k, v]) => /^\w{1,20}$/.test(k) && typeof v !== 'object').slice(0, 40).map(([k, v]) => [k, clean(v)]));
  const runs = existsSync(TURNS) ? JSON.parse(readFileSync(TURNS, 'utf8')) : [];
  writeFileSync(TURNS, JSON.stringify([...runs, { ...flat(result), moves: result.moves.slice(0, 8).map(flat) }].slice(-12), null, 1) + '\n');
}

function listen(server) {
  server.middlewares.use('/__performance', (req, res) => {
    const say = (code, text) => { res.statusCode = code; res.end(text); };
    if (req.method !== 'POST' || req.headers['sec-fetch-site'] !== 'same-origin' || !/^application\/json/.test(req.headers['content-type'] ?? '')) return say(403, 'no');
    let body = '';
    req.on('data', (d) => { body += d; if (body.length > 10000) req.destroy(); });
    req.on('end', () => { try { const r = JSON.parse(body); (r.kind === 'turns' ? saveTurns : save)(r); say(200, 'saved'); } catch (e) { console.error(e); say(500, 'not saved'); } });
  });
}

export default defineConfig(({ mode }) => ({
  // `npm run single` needs everything in one script
  build: mode === 'single' ? { outDir: 'dist-single', rolldownOptions: { output: { codeSplitting: false } } } : {},
  plugins: [{ name: 'save-performance', configureServer: listen, configurePreviewServer: listen }],
  worker: { format: 'es' },
}));
