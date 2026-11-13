// E-0197: the Kitchen's tile images, two calls (the designer, 2026-11-13: "can you try for another production building now? in particular for the kitchen"):
// one gpt-image-2 low 1024x1024 call per set, each a 3x3 sheet cropped to nine cells (the E-0196 recipe).
//   node gen.mjs        two real API calls; raw/top-sheet.png, raw/icon-sheet.png, raw/top-1..9.jpg, raw/icon-1..9.jpg; cost.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), RAW = path.join(here, 'raw');
fs.mkdirSync(RAW, { recursive: true });
const envFile = path.resolve(here, '../../.env'), env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const LAYOUT = 'Layout: exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom.';
const PROMPTS = {
  top: `Use: nine separate square cooking-station tiles for a fantasy colony-management game, one tile for each dish a kitchen makes.
${LAYOUT}
View: every panel is seen straight from above like RimWorld, a flat top-down patch of kitchen stone floor holding ONE cooking station that fills the panel edge to edge, no walls, no border inside the panel.
Panel 1: a big iron pot of grey porridge over a small hearth with a wooden spoon.
Panel 2: a wooden fruit press with oranges and apples and a jug of orange juice.
Panel 3: a brick bread oven with a wooden peel and golden loaves on a table.
Panel 4: a wooden table with a cheese vat, a big yellow cheese wheel and cut wedges.
Panel 5: a cooking pot of stew with carrots and roasted meat on a stove.
Panel 6: a copper kettle on a small stove with tea cups and green herbs.
Panel 7: big wooden barrels with foaming beer mugs.
Panel 8: wine barrels, a grape press and purple grapes.
Panel 9: an empty stone counter with an unlit stove and nothing cooking.
No people or animals. Each panel keeps a similar scale of detail.
${STYLE}`,
  icon: `Use: nine separate square game icons for a fantasy colony-management game, one icon for each dish a kitchen makes. They are shown small (about 48 px) on buttons and chips, so each must read at a glance.
${LAYOUT}
Every panel: one flat solid saturated background colour, one large bold hero object centred and filling about 70% of the panel, thick dark outline, simple chunky shapes, strong silhouette, at most three objects, no ground texture, no tiny details, no text.
Panel 1: gruel: a wooden bowl of thick grey-beige porridge with a spoon, on a warm beige background.
Panel 2: juice: a glass jug of orange juice with an orange slice, on a light teal background.
Panel 3: bread: a round golden loaf with a scored top and two wheat ears, on a dusky blue background.
Panel 4: cheese: a yellow cheese wheel with a cut wedge showing holes, on a pale lilac background.
Panel 5: meal: a steaming plate with roast meat, carrots and peas, on a warm red background.
Panel 6: tea: a teapot and a cup with steam and a green leaf, on a soft sage background.
Panel 7: beer: a foaming wooden mug of amber beer, on a mustard-yellow background.
Panel 8: wine: a wine bottle and a goblet of red wine with a grape bunch, on a deep plum background.
Panel 9: empty stove: an unlit iron stove with an empty pot, on a pale grey background.
${STYLE}`
};
const log = {};
for (const [kind, prompt] of Object.entries(PROMPTS)) {
  fs.writeFileSync(path.join(RAW, kind + '-prompt.txt'), prompt);
  const t0 = Date.now();
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify({ model: 'gpt-image-2', prompt, size: '1024x1024', quality: 'low', n: 1 }) });
  const j = await r.json().catch(e => ({ error: { message: e.message } })), u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
  log[kind] = { status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data, error: j?.data ? undefined : redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200)) };
  if (!j?.data) { console.error('FAIL', kind, log[kind]); continue; }
  const png = path.join(RAW, kind + '-sheet.png'); fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
  const inset = 8, w = 341 - 2 * inset;
  for (let i = 0; i < 9; i++) {
    const x = Math.round((i % 3) * 341.33) + inset, y = Math.round(Math.floor(i / 3) * 341.33) + inset;
    spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `crop=${w}:${w}:${x}:${y}`, '-q:v', '3', path.join(RAW, `${kind}-${i + 1}.jpg`)]);
  }
  console.log('ok', kind, log[kind]);
}
fs.writeFileSync(path.join(here, 'cost.json'), JSON.stringify({ at: new Date().toISOString(), model: 'gpt-image-2', size: '1024x1024', quality: 'low', ...log }, null, 2));
