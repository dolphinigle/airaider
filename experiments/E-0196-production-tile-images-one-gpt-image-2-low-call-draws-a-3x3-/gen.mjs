// E-0196: ONE gpt-image-2 low call at 1024x1024 draws a 3x3 sheet of nine production-tile images; ffmpeg crops the nine cells.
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

const prompt = `Use: nine separate square ground tiles for a fantasy colony-management game, one tile for each kind of work plot.
Layout: exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of ground that fills its whole panel edge to edge, no walls, no buildings, no border inside the panel.
Panel 1: a vegetable field, neat rows of green cabbages and orange carrots in brown tilled soil.
Panel 2: a flax field, rows of slender flax plants with small blue flowers in brown soil.
Panel 3: a grain field, dense rows of golden wheat ears in brown soil.
Panel 4: a fruit orchard, round fruit trees with red apples and orange fruit seen from above, grass between them.
Panel 5: flower beds, rows of pink, white, yellow and purple flowers in brown soil.
Panel 6: empty tilled soil, bare brown furrowed earth with a few small stones, nothing growing.
Panel 7: a winter field, frozen furrowed earth covered with a thin layer of snow and frost, a few dead stalks.
Panel 8: a forest plot, tall green trees seen from above with a couple of cut stumps and a stacked log pile on trampled earth.
Panel 9: a coal mine shaft, a timber-framed shaft entrance in grey rock with a small ore cart and black coal lumps.
No people or animals. Each panel keeps a similar scale of detail.
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, 'prompt.txt'), prompt);

const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size: SIZE, quality: QUALITY, n: 1 }) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), model: 'gpt-image-2', size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) { rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200)); console.error('FAIL', rec); fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(rec, null, 2)); process.exit(1); }
fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify(rec, null, 2));
const png = path.join(RAW, 'sheet.png');
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', rec);

// crop: 1024 / 3 = 341.33 per cell; trim an 8px inset for the gutters
const cell = 341, inset = 8, w = cell - 2 * inset;
for (let i = 0; i < 9; i++) {
  const x = Math.round((i % 3) * 341.33) + inset, y = Math.round(Math.floor(i / 3) * 341.33) + inset;
  const f = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `crop=${w}:${w}:${x}:${y}`, '-q:v', '3', path.join(RAW, `cell-${i + 1}.jpg`)]);
  if (f.status !== 0) console.error('crop fail', i + 1, String(f.stderr).slice(0, 200));
}
