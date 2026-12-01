// E-0426 round 10 (D-1103 point 830): the hold's backdrop, one painted panorama of the home region in four seasons in one call;
// the sky is left transparent (the game draws it), so only the land is painted.
//   node gen7.mjs pano4 [--dry]   (SIZE, OUT_ID env override)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const REGION = { owner: 'a mercenary company', land: 'a green temperate valley: rolling hills, a pine and oak forest, a river winding to a far lake, a small farming village with a stone bridge and a chimney, and blue snow-capped mountains on the horizon' };
const pano4 = (r) => `Use: the distant landscape behind ${r.owner}'s hold in a 2D side-view fantasy base-building game. The game draws its own sky, the hold's rooms and the ground in front of this, so this picture is only the far land on the horizon, seen from the side.
Layout: four very wide horizontal strips stacked from top to bottom, each strip the full width of the picture and the same height, with thin dark gutters between them. The same view in all four strips, the same hills, river, village and mountains in the same places at the same size; only the season changes. From top to bottom: spring, summer, autumn, winter.
Subject: ${r.land}. No people or animals.
In every strip the land runs from the left edge to the right edge without a break, so the strip can repeat side by side. The land fills the bottom two thirds of the strip, with its bottom edge flat; the hills and mountains rise into the top third.
Spring: fresh light green grass, blossoming trees in pink and white, the river full and bright.
Summer: deep green fields and forest, golden wheat fields near the village, the strongest colours.
Autumn: orange, red and gold trees, brown harvested fields, haystacks by the village.
Winter: everything under clean white snow, dark green pines dusted white, the river and lake frozen pale blue, smoke from the village chimney.
Sky: everywhere above the land is fully transparent, with crisp edges along the hilltops and mountains and no haze; the land itself is fully opaque.
${STYLE}`;
const id = process.argv[2];
let prompt, size = '3840x2048', transparent = true;
if (id === 'pano4') prompt = pano4(REGION); else { console.error('ids: pano4'); process.exit(1); }
size = process.env.SIZE || size; const outId = process.env.OUT_ID || id;
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
fs.writeFileSync(path.join(here, 'prompts', `${outId}.txt`), prompt);
const t0 = Date.now(); let r, j;
try {
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt, size, quality: QUALITY, n: 1, output_format: 'png', ...(transparent ? { background: 'transparent' } : {}) }) });
  j = await r.json();
} catch (e) { j = { error: { message: e.message } }; }
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: outId, model: MODEL, size, quality: QUALITY, status: r?.status ?? null, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = String(j?.error?.message ?? '').replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…').slice(0, 300);
const cf = path.join(here, 'cost.json'), log = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : [];
log.push(rec); fs.writeFileSync(cf, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', JSON.stringify(rec)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${outId}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', outId, size, rec.in, rec.out, rec.cost, Math.round(rec.ms / 1000) + 's');
