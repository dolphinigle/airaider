// E-0205 (D-0560): the five attribute icons and four combat class icons, ONE gpt-image-2 low 1024x1024 call, the E-0198 recipe
// (pure magenta ground, cut to transparent 256 px PNGs by ../E-0198-*/cut.py; the API refuses background: transparent).
// Designer, 2026-11-13: "you can use the same image generator to generate icons for the attributes too (str etc)".
//   node gen-icons.mjs   one real API call; raw/icons-sheet.png, raw/icons-prompt.txt, raw/icons/<name>.png; cost appended to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), OUT = path.join(RAW, 'icons');
fs.mkdirSync(OUT, { recursive: true });
const SIZE = '1024x1024', QUALITY = 'low';
const CUT = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find(d => d.startsWith('E-0198-')), 'cut.py');

// [file name, what to draw]
const ICONS = [
  ['str', 'a flexed muscular arm with a big bulging bicep'],
  ['dex', 'a slim silver dagger flicking through the air with white motion swooshes and a small white feather'],
  ['con', 'a sturdy red heart in front of a round steel shield'],
  ['int', 'an open book with a glowing blue spark rising from its pages'],
  ['cha', 'a smiling golden theatre mask with little sparkles'],
  ['melee', 'a steel sword with a gold hilt, blade pointing up'],
  ['ranged', 'a wooden bow with a nocked arrow'],
  ['black-magic', 'a dark purple flame orb with black smoky wisps'],
  ['white-magic', 'a golden light sparkle inside a glowing golden halo ring'],
];

const envFile = path.resolve(here, '../../.env');
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY in the environment or .env.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

const prompt = `Use: nine separate game icons for a fantasy colony-management game: five unit attributes and four combat classes. They are shown small (about 24 to 32 px) beside numbers, so each must read at a glance.
Layout: exactly nine separate icons arranged in an even 3x3 grid, each centred in its own equal third of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its third, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${ICONS.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, 'icons-prompt.txt'), prompt);

const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' }) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: 'icons', model: 'gpt-image-2', size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
const png = path.join(RAW, 'icons-sheet.png');
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
const f = spawnSync('python3', [CUT, png, OUT, ICONS.map(([g]) => g).join(',')]);
if (f.status !== 0) console.error('cut fail', String(f.stderr).slice(0, 400));
console.log('ok', rec);
