// Put the built lists into names-proposal.html (the <script type="application/json" id="lists"> block at its end).
// usage: node scripts/embed-lists.mjs   (after build-lists.mjs)
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { FOC_SOURCES, CREDITS } from './foc-sources.mjs';
const HERE = new URL('..', import.meta.url).pathname, OUT = HERE + 'lists/';
const lists = {};
for (const f of readdirSync(OUT).sort()) if (/^[a-z]+(-[a-z]+)*-(men|women|family)\.json$/.test(f)) lists[f.replace('.json', '')] = JSON.parse(readFileSync(OUT + f, 'utf8')).join('|');
const tables = JSON.parse(readFileSync(OUT + 'compound-tables.json', 'utf8'));
const { reasons } = JSON.parse(readFileSync(OUT + 'summary.json', 'utf8'));
const drops = JSON.parse(readFileSync(OUT + 'drops.json', 'utf8'));
const examples = {};
for (const r of Object.values(drops)) for (const [k, v] of Object.entries(r.drops)) { const e = (examples[k] ??= []); for (const x of v.ex.slice(0, 2)) if (e.length < 8 && !e.includes(x) && /^[A-Za-z][A-Za-z .:-]*$/.test(x)) e.push(x); }
const json = JSON.stringify({ lists, tables, reasons, examples, foc: FOC_SOURCES, credits: CREDITS }).replace(/</g, '\\u003c');
const page = HERE + 'names-proposal.html';
const html = readFileSync(page, 'utf8').replace(/(<script type="application\/json" id="lists">)[\s\S]*?(<\/script>)/, (_, a, b) => a + json + b);
writeFileSync(page, html);
console.log('embedded', Object.keys(lists).length, 'lists,', (json.length / 1024).toFixed(0), 'KB; page', (html.length / 1024).toFixed(0), 'KB');
