// Building tier sheets for the v5 base grid (D-0317): one gpt-image-2.5-sunburst call (D-0570; was gpt-image-2) at quality low, 1024x1024, per building, drawing
// its four tiers as a 2x2 sheet. Made once and reused for v5. Prompt and API call are E-0036 run 3's tiers.mjs verbatim; only
// the per-building subject changes (scripts/building-subjects.json, editable).
//   node scripts/gen-building-sheets.mjs --dry            list, count, price; no API call
//   node scripts/gen-building-sheets.mjs --yes [slug...]  generate the missing ones (or only these slugs)
// Writes public/img/buildings/<slug>.jpg (the sheet) and <slug>-t1..t4.jpg (240x240 panels, what the GUI loads; see
// buildingSlug in src/web/look.ts). Skips a building whose four panels exist. Raw PNG + prompt: saves/building-sheets/.
// Each call's tokens and cost: saves/image-calls.jsonl. Needs ffmpeg on PATH for the split.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const V5 = path.resolve(here, '..');
const OUT = path.join(V5, 'public/img/buildings');
const RAW = path.join(V5, 'saves/building-sheets');
const LOG = path.join(V5, 'saves/image-calls.jsonl');
const SIZE = '1024x1024', QUALITY = 'low', PRICE = 0.0081; // E-0036 run 3: $0.0080-0.0081 per sheet
const TILE = 240, INSET = 8; // panel size the GUI uses; trims the dark gutters around each 512px quadrant
const CONCURRENCY = 4;

const args = process.argv.slice(2);
const DRY = args.includes('--dry'), YES = args.includes('--yes');
const only = args.filter(a => !a.startsWith('--'));

/** Same rule as buildingSlug in src/web/look.ts: lowercased, letters and digits only. */
const slugOf = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const tilePath = (slug, t) => path.join(OUT, `${slug}-t${t}.jpg`);
const done = slug => [1, 2, 3, 4].every(t => fs.existsSync(tilePath(slug, t)));

const ledger = JSON.parse(fs.readFileSync(path.join(V5, 'src/engine/data/ledger.json'), 'utf8'));
const subjects = JSON.parse(fs.readFileSync(path.join(here, 'building-subjects.json'), 'utf8'));
const lacking = ledger.buildings.filter(b => !['subject', 'anchors', 't1', 't2', 't3', 't4'].every(k => subjects[b.name]?.[k]));
if (lacking.length) { console.error('building-subjects.json lacks:', lacking.map(b => b.name).join(', ')); process.exit(1); }
const unknown = only.filter(s => !ledger.buildings.some(b => slugOf(b.name) === s));
if (unknown.length) { console.error('unknown slugs:', unknown.join(', ')); process.exit(1); }

const list = ledger.buildings.map(b => ({ name: b.name, slug: slugOf(b.name), b: subjects[b.name] }))
  .filter(x => !only.length || only.includes(x.slug));
const todo = list.filter(x => !done(x.slug));
for (const x of list) console.log(`${done(x.slug) ? 'have' : 'make'}  ${x.slug.padEnd(16)} ${x.name}: ${x.b.subject}`);
console.log(`\n${list.length} buildings, ${list.length - todo.length} have art, ${todo.length} to generate: gpt-image-2.5-sunburst ${QUALITY} ${SIZE}, est. $${(todo.length * PRICE).toFixed(4)} ($${PRICE} each, E-0036)`);
if (DRY || !todo.length) process.exit(0);
if (!YES) { console.error('Real API calls: rerun with --yes (or --dry to only list).'); process.exit(1); }
if (spawnSync('ffmpeg', ['-version']).status !== 0) { console.error('ffmpeg not found on PATH (needed to split the sheets).'); process.exit(1); }

// The key, as tiers.mjs reads it: the environment, else the repo's .env. Never printed.
const envFile = path.resolve(V5, '../.env');
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY in the environment or .env.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(RAW, { recursive: true });

const promptOf = b => `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

const ffmpeg = (...a) => {
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
  if (r.status !== 0) throw new Error('ffmpeg: ' + String(r.stderr).slice(0, 300));
};

/** The sheet as a JPEG, then each quadrant (tier 1 top left .. tier 4 bottom right), gutters trimmed, scaled to TILE. */
function split(png, slug) {
  ffmpeg('-i', png, '-q:v', '3', path.join(OUT, `${slug}.jpg`));
  const h = 512, w = h - 2 * INSET; // 1024x1024 sheet: 512px quadrants
  [[0, 0], [h, 0], [0, h], [h, h]].forEach(([x, y], i) =>
    ffmpeg('-i', png, '-vf', `crop=${w}:${w}:${x + INSET}:${y + INSET},scale=${TILE}:${TILE}:flags=lanczos`, '-q:v', '3', tilePath(slug, i + 1)));
}

let spent = 0, ok = 0;
const fails = [];
async function make(x) {
  const prompt = promptOf(x.b);
  fs.writeFileSync(path.join(RAW, `${x.slug}.prompt.txt`), prompt);
  const t0 = Date.now();
  let r, j;
  try {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt, size: SIZE, quality: QUALITY, n: 1 }) });
    j = await r.json();
  } catch (e) { j = { error: { message: e.message } }; }
  const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
  spent += cost;
  const rec = { at: new Date().toISOString(), script: 'gen-building-sheets', building: x.name, slug: x.slug, model: 'gpt-image-2.5-sunburst', size: SIZE, quality: QUALITY,
    status: r?.status ?? null, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
  if (!j?.data) {
    rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
    fs.appendFileSync(LOG, JSON.stringify(rec) + '\n');
    fails.push(x.slug); console.error('FAIL', x.slug, r?.status, rec.error);
    return;
  }
  fs.appendFileSync(LOG, JSON.stringify(rec) + '\n');
  const png = path.join(RAW, `${x.slug}.png`);
  fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
  try { split(png, x.slug); ok++; console.log('ok', x.slug, 'in', u.input_tokens, 'out', u.output_tokens, 'cost $' + cost.toFixed(4)); }
  catch (e) { fails.push(x.slug); console.error('SPLIT FAIL', x.slug, e.message, '(PNG kept in saves/building-sheets/)'); }
}

const queue = [...todo];
await Promise.all(Array.from({ length: Math.min(CONCURRENCY, queue.length) }, async () => { while (queue.length) await make(queue.shift()); }));
console.log(`\n${ok}/${todo.length} made, spent $${spent.toFixed(4)}${fails.length ? `; failed: ${fails.join(' ')} (rerun to retry)` : ''}`);
process.exit(fails.length ? 1 : 0);
