// E-0198 (D-0551): the goods icons, transparent background, nine per gpt-image-2 low 1024x1024 call (D-0550 recipe).
// Designer, 2026-11-13: "create the ICONS with transparent backgrounds. THEN, you can manuallya dd the bakcgrounds when neeeded".
//   node gen.mjs <sheet 1..8> [--key]   one real API call; raw/sheet-N.png, raw/prompt-N.txt; cells to raw/cells/<good>.png; cost appended to cost.json
//   --key: ask for a flat magenta background and key it out (fallback if the API refuses background: transparent)
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), CELLS = path.join(RAW, 'cells');
fs.mkdirSync(CELLS, { recursive: true });
const SIZE = '1024x1024', QUALITY = 'low';
const n = +process.argv[2], KEYED = process.argv.includes('--key');

// [good, what to draw]
const SHEETS = [
  [['vegetables', 'a big orange carrot and a round green cabbage'], ['grain', 'a golden wheat sheaf tied with a red ribbon'], ['flax', 'a bundle of tall green flax stems with bright blue flowers'],
   ['fruit', 'a big red apple with a leaf beside an orange'], ['flowers', 'a bouquet of pink, yellow and white flowers'], ['milk', 'a wooden pail full of white milk'],
   ['wool', 'a fluffy cream ball of wool yarn'], ['honey', 'a clay honey pot with dripping golden honey and a dipper'], ['meat', 'a raw ham leg with a bone']],
  [['hides', 'a folded brown animal hide'], ['fertilizer', 'a burlap sack of dark brown compost with a sprout'], ['beasts', 'a wild boar head'],
   ['herbs', 'a tied bundle of green medicinal herbs'], ['fish', 'a big silver-blue fish'], ['wood', 'a stack of three cut logs'],
   ['water', 'a wooden bucket of clear blue water with a splash'], ['sand', 'a heap of golden sand with a small scoop'], ['iron ore', 'a rough grey rock chunk with rusty orange ore veins']],
  [['gems', 'a cluster of bright red and blue cut gems'], ['coal', 'a pile of black coal lumps'], ['stone', 'a few grey cut stone blocks'],
   ['woodenware', 'a wooden bowl, cup and spoon'], ['planks', 'a neat stack of light wooden planks'], ['rope', 'a coiled tan rope'],
   ['practice weapons', 'a wooden practice sword crossed with a wooden shield'], ['games', 'a pair of dice and a small game board'], ['parchment', 'a rolled cream parchment scroll']],
  [['salt', 'a small sack of white salt with spilled crystals'], ['clay', 'a lump of wet reddish-brown clay'], ['pottery', 'a terracotta clay jug'],
   ['linen', 'a folded bolt of white linen cloth'], ['leather', 'a rolled piece of tanned brown leather'], ['basic clothes', 'a simple brown tunic'],
   ['boots', 'a pair of plain brown leather boots'], ['cloak', 'a green hooded travelling cloak'], ['belts and clasps', 'a leather belt with a brass buckle and a clasp']],
  [['fine clothes', 'an elegant purple embroidered noble dress with gold trim'], ['fine boots', 'a pair of tall polished black boots with gold buckles'], ['bandages', 'a roll of white bandage cloth'],
   ['iron', 'a dark grey iron ingot'], ['steel', 'a shiny blue-silver steel ingot'], ['jewelry', 'a gold ring with a red gem and a pearl necklace'],
   ['iron tools', 'an iron hammer crossed with iron tongs'], ['steel tools', 'a shiny steel saw and chisel'], ['glassware', 'a clear glass bottle and a glass goblet']],
  [['cages', 'a small iron cage'], ['oil', 'a glass jar of golden oil with an olive branch'], ['soap', 'a bar of pink soap with bubbles'],
   ['dye', 'three small pots of red, blue and yellow dye'], ['salve', 'a small round tin of green salve'], ['spirits', 'a brown glass bottle of amber liquor'],
   ['potion', 'a round glass flask of glowing red potion'], ['medicines', 'a small apothecary bottle and a few pills'], ['liqueur', 'a slim bottle of bright green liqueur and a small glass']],
  [['ink', 'an ink pot with a feather quill'], ['meal', 'a bowl of hot stew with steam'], ['feast', 'a roast chicken on a platter with grapes'],
   ['bread', 'a round golden loaf of bread'], ['cheese', 'a wedge of yellow cheese with holes'], ['sweets', 'a few colourful wrapped candies and a lollipop'],
   ['juice', 'a glass jug of orange juice'], ['tea', 'a teapot with a steaming cup'], ['beer', 'a foaming wooden tankard of beer']],
  [['wine', 'a dark red wine bottle and a wine glass'], ['gruel', 'a plain wooden bowl of beige porridge'], ['frost essence', 'a glowing pale blue ice crystal'],
   ['holy essence', 'a glowing golden sun orb with rays'], ['dark essence', 'a swirling purple-black shadow orb'], ['fire essence', 'a bright orange flame orb'],
   ['lightning essence', 'a glowing yellow orb with lightning bolts'], ['strong fertilizer', 'a sack of glowing green fertilizer with a sprout'], ['empty', 'a brown dirt mound with a small dark planting hole']],
];
if (!(n >= 1 && n <= SHEETS.length)) { console.error('sheet 1..' + SHEETS.length); process.exit(1); }
const sheet = SHEETS[n - 1];

const envFile = path.resolve(here, '../../.env');
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY in the environment or .env.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

const bg = KEYED ? 'one flat solid pure magenta (#FF00FF) background, the same everywhere, with no shadow on it' : 'a fully transparent background, no backdrop, no panel colour, no cast shadow';
const prompt = `Use: nine separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly nine separate icons arranged in an even 3x3 grid, each centred in its own equal third of the image, with clear empty space between them so none touch. Reading order, left to right, top to bottom.
Every icon: ${bg}; one bold object (or a tight group of at most three) centred and filling about 70% of its third, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${sheet.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, `prompt-${n}.txt`), prompt);

const body = { model: 'gpt-image-2', prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png' };
if (!KEYED) body.background = 'transparent';
const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: n, keyed: KEYED, model: 'gpt-image-2', size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
const png = path.join(RAW, `sheet-${n}.png`);
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', rec);

// cut: keyed sheets go through cut.py (flood fill from each cell's border, so magenta inside an outline survives)
if (KEYED) {
  const f = spawnSync('python3', [path.join(here, 'cut.py'), png, CELLS, sheet.map(([g]) => g).join(',')]);
  if (f.status !== 0) console.error('cut fail', String(f.stderr).slice(0, 400));
}
