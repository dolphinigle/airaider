// E-0463: the Embassy's tile pictures (the designer, 2026-12-06: "pls add images for the embassy tiles"): one top-view tile per faction a
// tile lobbies (its favour key) and 'empty', three 2x2 sheets on E-0379's tile recipe (one direct call a sheet), at medium (D-1203).
//   node gen.mjs <1..3> [--dry]      writes raw/tiles-N.png, prompts/tiles-N.txt; cost appended to cost.json. cut.py cuts.
// Key: OPENAI_API_KEY from the environment of the one command; never printed or stored.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const GROUND = 'on polished cream marble floor with a strip of red carpet';
const desk = (colours, mark, gifts) => `${GROUND}: an envoy's receiving table draped in a cloth of ${colours}, a small standing flag beside it in the same colours showing ${mark}, and on the table ${gifts}.`;
export const PANELS = {
  jarldom: desk('slate grey and white', 'crossed white axes', 'a folded white fur, a horn of mead and a carved runestone paperweight'),
  kingdom: desk('deep royal blue and gold', 'a gold lion', 'a red wax-sealed letter, a gold goblet and a small velvet crown cushion'),
  empire: desk('crimson and black', 'a paper lantern', 'a black lacquered tea set, a rolled silk scroll and a jade seal'),
  isles: desk('saffron and teal', 'a sun over waves', 'a bowl of pearls and seashells, a pineapple and a coil of bright rope'),
  tribes: desk('grey and bone cream', 'a bone fang', 'a string of bone charms, a curved hunting horn and a bundle of grey pelts'),
  bazaar: desk('violet and gold', 'a gold key', 'little jars of colourful spices, a gilded coffer and a brass coffee pot'),
  woods: desk('white and leaf green', 'a green leaf', 'leaf-wrapped gifts, a carved wooden flute and a crystal vial of dew'),
  throne: desk('black and ember orange', 'an ember in a locked chest', 'a small locked iron chest glowing orange at its seams and a heap of gold coins'),
  horde: desk('blood red and iron grey', 'a red tusk', 'a spiked iron helmet, a big drinking horn and a slab of roast meat on a board'),
  empty: `${GROUND}: an envoy's bare receiving table with a plain cloth, an empty flagpole stand, a blank sheet of paper and a quill in an inkpot.`,
};
export const SHEETS = [['jarldom', 'kingdom', 'empire', 'isles'], ['tribes', 'bazaar', 'woods', 'throne'], ['horde', 'empty', 'horde', 'empty']]; // sheet 3's last two: second takes
const prompt = sheet => `Use: four separate square tiles for a fantasy colony-management game: the work stations of an Embassy, where envoys court the peoples of the world.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station that fills the panel edge to edge, no walls, no border inside the panel.
${sheet.map((k, i) => `Panel ${i + 1}: ${PANELS[k]}`).join('\n')}
No people or animals. Each panel keeps a similar scale of detail.
${STYLE}`;
if (import.meta.url === `file://${process.argv[1]}`) {
  const id = +process.argv[2], sheet = SHEETS[id - 1];
  if (!sheet) { console.error('usage: node gen.mjs <1..3> [--dry]'); process.exit(1); }
  const p = prompt(sheet), name = `tiles-${id}`;
  if (process.argv.includes('--dry')) { console.log(p); process.exit(0); }
  const KEY = process.env.OPENAI_API_KEY;
  if (!KEY) { console.error('No OPENAI_API_KEY in the environment.'); process.exit(1); }
  const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
  fs.mkdirSync(path.join(here, 'raw'), { recursive: true }); fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), p);
  const t0 = Date.now(); let r, j;
  try {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ model: MODEL, prompt: p, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' }) });
    j = await r.json();
  } catch (e) { j = { error: { message: e.message } }; }
  const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
  const rec = { at: new Date().toISOString(), sheet: name, model: MODEL, size: SIZE, quality: QUALITY, status: r?.status ?? null, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
  if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
  const costFile = path.join(here, 'cost.json'), log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
  fs.writeFileSync(path.join(here, 'raw', `${name}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', JSON.stringify(rec));
}
