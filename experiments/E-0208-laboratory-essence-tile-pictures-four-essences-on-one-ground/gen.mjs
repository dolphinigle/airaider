// E-0208 (D-0574, D-0570): the Laboratory now makes all four essences; one 3x3 sheet of its tile pictures on its own ground.
// E-0205's gen.mjs (the D-0550 / D-0560 3x3 top-view recipe), one sheet, model gpt-image-2.5-sunburst (D-0570), low 1024x1024,
// cells cropped with an 8 px inset to 325 px JPEG.
//   node gen.mjs   one real API call; raw/sheet.png, raw/prompt.txt, raw/cells/laboratory-<key>.jpg; cost appended to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), CELLS = path.join(RAW, 'cells');
fs.mkdirSync(CELLS, { recursive: true });
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';

const GROUND = 'brass-studded stone floor'; // the Laboratory's ground (E-0205)
// [key (the good or 'empty'), what the panel shows]; panels 7-9 are second takes with another station layout, as spares
const SHEET = [
  ['frost essence', 'a brass alchemy station with a cluster of pale blue ice crystals and a frosted glass flask of glowing icy blue liquid, frost spreading over the brass'],
  ['fire essence', 'a brass alchemy station with a glowing ember brazier and a round glass flask of glowing red-orange fire liquid, small flames licking up'],
  ['lightning essence', 'a brass coil machine with blue-white sparks arcing around it and a glass jar crackling with blue-white lightning'],
  ['dark essence', 'a brass alchemy station with a black-violet glass flask trailing purple smoke, set among jagged dark violet crystals'],
  ['strong fertilizer', 'a brass vat of glowing green fertilizer with a sack and a sprout'],
  ['empty', 'an empty brass workbench with cold copper coils and clean empty flasks, nothing being made'],
  ['frost essence#2', 'a round brass cooling tank rimmed with frost, pale blue ice crystals growing from it and a frosted glass flask of icy blue liquid on a stand beside it'],
  ['fire essence#2', 'a small brass furnace with an open grate of glowing embers, a rack of red-orange glowing flasks heating beside it'],
  ['dark essence#2', 'a brass tripod holding a black-violet flask that pours purple smoke, ringed by a circle of dark violet crystals on the floor'],
];
const slug = 'laboratory';

const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY in the environment.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

const prompt = `Use: nine separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${SHEET.map(([, d], i) => `Panel ${i + 1}: on ${GROUND}: ${d}.`).join('\n')}
No people or animals. Each panel keeps a similar scale of detail.
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, 'prompt.txt'), prompt);

const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1 }) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), model: MODEL, size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
const png = path.join(RAW, 'sheet.png');
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
const inset = 8, w = 341 - 2 * inset; // 325 px, as the Farm's and Kitchen's
SHEET.forEach(([k], i) => {
  const x = Math.round((i % 3) * 341.33) + inset, y = Math.round(Math.floor(i / 3) * 341.33) + inset;
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `crop=${w}:${w}:${x}:${y}`, '-q:v', '3',
    path.join(CELLS, `${slug}-${k.replace(/ /g, '-').replace('#', '_')}.jpg`)]);
});
console.log('ok', rec);
