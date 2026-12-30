// Puts the built game into one HTML file that opens with a double-click: no server, no internet.
// Usage: node scripts/single-file.mjs play/nitro-yard.html   (run `vite build --mode single` first)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const out = process.argv[2] ?? 'play/nitro.html';
let html = readFileSync('dist-single/index.html', 'utf8');
const read = (src) => readFileSync(join('dist-single', src), 'utf8');

html = html.replace(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (_, f) => `<style>${read(f)}</style>`);
let js = '';
html = html.replace(/<script type="module"[^>]*src="([^"]+)"[^>]*><\/script>/g, (_, f) => { js += read(f); return ''; });
if (!js || /\b(import|export)\s*[{*"']/.test(js.slice(0, 200))) throw new Error('Expected one self-contained script in dist-single/');
// Module scripts wait for the page, so this one goes last. "</script" inside the code would end it early.
html = html.replace('</body>', () => `<script type="module">${js.replace(/<\/script/gi, '<\\/script')}</script>\n</body>`);
if (/(src|href)="(?!data:|https:)/.test(html.replace(/<script[\s\S]*<\/script>/, ''))) throw new Error('Something still points outside the file');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log(`${out}  ${(html.length / 1024).toFixed(0)} KB`);
