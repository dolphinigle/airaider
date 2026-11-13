// E-0196 run 2 (icons): ONE gpt-image-2 low call at 1024x1024 draws a 3x3 sheet of nine production-tile ICONS; ffmpeg crops the nine cells.
// Designer, 2026-11-13: "use images (generated with chatgpt) ... only use one call to generate 9 images, i.e., split evenly into 3x3 grid for $ saving".
//   node gen.mjs        one real API call; writes raw/sheet.png, raw/prompt.txt, raw/cell-1..9.jpg (gitignored) and appends cost to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const SIZE = '1024x1024', QUALITY = 'low';

const envFile = path.resolve(here, '../../.env');
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY in the environment or .env.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

const prompt = `Use: nine separate square game icons for a fantasy colony-management game, one icon for each kind of work plot. They are shown small (about 48 px) on buttons and chips, so each must read at a glance.
Layout: exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom.
Every panel: one flat solid saturated background colour, one large bold hero object centred and filling about 70% of the panel, thick dark outline, simple chunky shapes, strong silhouette, at most three objects, no ground texture, no tiny details, no text.
Panel 1: vegetables: a big orange carrot and a round green cabbage, on a light olive-green background.
Panel 2: flax: a bundle of tall green stems with bright blue flowers, on a warm sand background.
Panel 3: grain: a big golden wheat sheaf tied with a red ribbon, on a dusky blue background.
Panel 4: fruit: a big red apple with a leaf and one orange, on a pale mint background.
Panel 5: flowers: a bouquet of big pink, yellow and white flowers, on a soft lavender background.
Panel 6: empty field: a brown dirt mound with a small dark planting hole, on a pale grey background.
Panel 7: winter: a frosted dirt mound with a big blue ice crystal and a snowflake, on an icy light-blue background.
Panel 8: wood: a stack of cut logs with an axe, on a sage-green background.
Panel 9: coal: a pickaxe and a pile of black coal lumps, on a slate-grey background.
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, 'icons-prompt.txt'), prompt);

const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size: SIZE, quality: QUALITY, n: 1 }) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), model: 'gpt-image-2', size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) { rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200)); console.error('FAIL', rec); fs.writeFileSync(path.join(here, 'cost-icons.json'), JSON.stringify(rec, null, 2)); process.exit(1); }
fs.writeFileSync(path.join(here, 'cost-icons.json'), JSON.stringify(rec, null, 2));
const png = path.join(RAW, 'icons-sheet.png');
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', rec);

// crop: 1024 / 3 = 341.33 per cell; trim an 8px inset for the gutters
const cell = 341, inset = 8, w = cell - 2 * inset;
for (let i = 0; i < 9; i++) {
  const x = Math.round((i % 3) * 341.33) + inset, y = Math.round(Math.floor(i / 3) * 341.33) + inset;
  const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `crop=${w}:${w}:${x}:${y}`, '-q:v', '3', path.join(RAW, `icon-${i + 1}.jpg`)]);
  if (f.status !== 0) console.error('crop fail', i + 1, String(f.stderr).slice(0, 200));
}
