// E-0205 (D-0560): top-view tile pictures for the 13 production buildings that lacked them (and the Kitchen's feast and sweets),
// the D-0550 3x3 recipe (E-0196, E-0197): one gpt-image-2 low 1024x1024 call per sheet of nine, cropped with an 8 px inset to 325 px.
// The 75 missing cells are packed nine to a sheet across buildings; each panel names its own building's ground.
//   node gen.mjs <sheet 1..9>   one real API call; raw/sheet-N.png, raw/prompt-N.txt, raw/cells/<building slug>-<key>.jpg; cost appended to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const RAW = path.join(here, 'raw'), CELLS = path.join(RAW, 'cells');
fs.mkdirSync(CELLS, { recursive: true });
const SIZE = '1024x1024', QUALITY = 'low';
const n = +process.argv[2];

// the grounds, one per building, so a building's tiles sit together in its grid
const G = {
  Pasture: 'green pasture grass with a bit of straw',
  "Hunter's Lodge": 'forest floor of moss and fallen leaves',
  'Work Yard': 'trampled brown dirt yard',
  Mine: 'rough grey rocky ground',
  Kitchen: 'grey kitchen flagstone floor',
  Workshop: 'warm wooden plank floor',
  Tailor: 'light wooden plank floor with a woven rug',
  Smithy: 'dark sooty stone floor',
  'Alchemy Lab': 'purple-grey flagstone floor',
  Icehouse: 'icy pale blue stone floor with frost',
  Shrine: 'white marble floor with gold inlay',
  'Ritual Site': 'dark basalt floor with faint purple runes',
  Pyre: 'scorched black stone and ash',
  Laboratory: 'brass-studded stone floor',
};
// [building, key (the good or 'empty' / 'winter'), what the panel shows]
const SHEETS = [
  [['Pasture', 'milk', 'a wooden milking stall with a brown-and-white cow, a pail of milk and a butter churn'],
   ['Pasture', 'meat', 'a butcher block with hams and sausages hanging on a wooden rack'],
   ['Pasture', 'hides', 'a wooden drying frame with stretched brown cow hides'],
   ['Pasture', 'wool', 'two fluffy white sheep beside a big pile of sheared wool'],
   ['Pasture', 'honey', 'three straw beehive skeps on a wooden stand with golden honeycomb, among clover'],
   ['Pasture', 'fertilizer', 'a wooden compost bin heaped with dark compost and a pitchfork'],
   ['Pasture', 'beasts', 'a sturdy wooden pen holding a wild brown boar'],
   ['Pasture', 'empty', 'an empty fenced patch with a wooden water trough, nothing in it'],
   ['Pasture', 'winter', 'the same paddock deep in snow: a frozen trough, snow on the fence, no animals']],
  [["Hunter's Lodge", 'herbs', 'green medicinal herb plants and a wicker basket of picked herbs'],
   ["Hunter's Lodge", 'meat', 'a campfire with a deer haunch roasting on a spit'],
   ["Hunter's Lodge", 'hides', 'a wooden rack of drying fur pelts'],
   ["Hunter's Lodge", 'fish', 'a pond edge with a small wooden jetty, a fishing rod and a basket of silver fish'],
   ["Hunter's Lodge", 'empty', 'a cold campfire ring of stones, nothing else'],
   ["Hunter's Lodge", 'winter', 'the same clearing deep in snow: a snowed-over fire ring and bare frosted bushes'],
   ['Work Yard', 'wood', 'a chopping block with an axe and a neat stack of cut logs'],
   ['Work Yard', 'water', 'a round stone well with a wooden bucket and two water barrels'],
   ['Work Yard', 'sand', 'a heap of golden sand with a shovel and a wooden sieve']],
  [['Work Yard', 'empty', 'an empty yard with a few pebbles and a wooden stake'],
   ['Mine', 'coal', 'a pit with black coal seams in the rock, a pickaxe and a small cart of coal'],
   ['Mine', 'stone', 'a quarry face with cut grey stone blocks and a chisel'],
   ['Mine', 'iron ore', 'a rocky pit with rusty orange ore veins and a pile of ore chunks with a pickaxe'],
   ['Mine', 'gems', 'a cave floor with glowing red and blue gem crystals and a small basket of cut gems'],
   ['Mine', 'empty', 'bare rock with loose rubble, nothing mined'],
   ['Kitchen', 'feast', 'a long wooden table laden with a roast chicken, fruit platters and pies'],
   ['Kitchen', 'sweets', 'a wooden table with trays of colourful candies, little cakes and a pot of syrup'],
   ['Workshop', 'empty', 'an empty wooden workbench with a few tools hanging over it, nothing being made']],
  [['Workshop', 'woodenware', 'a carving bench with wooden bowls, cups and spoons and curled wood shavings'],
   ['Workshop', 'rope', 'a rope-twisting frame with a big coil of tan rope and hemp fibres'],
   ['Workshop', 'planks', 'a sawhorse with a saw and a stack of fresh light planks'],
   ['Workshop', 'games', 'a table with a game board, dice and carved wooden game pieces'],
   ['Workshop', 'parchment', 'a wooden stretching frame with cream parchment sheets and a scraping knife'],
   ['Workshop', 'practice weapons', 'a rack of wooden practice swords and a round wooden shield'],
   ['Workshop', 'clay', 'a wooden trough of wet reddish-brown clay with a spade'],
   ['Workshop', 'pottery', "a potter's wheel with a terracotta jug and pots drying beside it"],
   ['Workshop', 'salt', 'shallow pans of white salt crystals and an open sack of salt']],
  [['Tailor', 'linen', 'a loom with a bolt of white linen cloth'],
   ['Tailor', 'leather', 'a work table with a sheet of tanned brown leather and a cutting knife'],
   ['Tailor', 'basic clothes', 'a work table with a simple brown tunic, scissors and thread'],
   ['Tailor', 'boots', "a cobbler's bench with plain brown leather boots and an awl"],
   ['Tailor', 'bandages', 'a table with rolls of white bandage cloth in a basket'],
   ['Tailor', 'cloak', 'a dress form wearing a green hooded travelling cloak'],
   ['Tailor', 'belts and clasps', 'a table with leather belts, brass buckles and clasps laid out'],
   ['Tailor', 'fine clothes', 'a dress form wearing an elegant purple embroidered dress with gold trim'],
   ['Tailor', 'fine boots', "a cobbler's bench with tall polished black boots with gold buckles"]],
  [['Alchemy Lab', 'oil', 'an oil press with olives and jars of golden oil'],
   ['Alchemy Lab', 'soap', 'moulds of pink soap bars beside a bubbling pot with soap bubbles'],
   ['Alchemy Lab', 'salve', 'a mortar and pestle with green paste and small round tins of salve'],
   ['Alchemy Lab', 'spirits', 'a copper still with a coiled pipe dripping amber liquor into a bottle'],
   ['Alchemy Lab', 'potion', 'a bubbling cauldron of glowing red potion with round flasks'],
   ['Alchemy Lab', 'dye', 'three vats of bright red, blue and yellow dye'],
   ['Alchemy Lab', 'ink', 'a table with black ink pots, quills and an inkstone'],
   ['Alchemy Lab', 'medicines', 'an apothecary table with small bottles, pills, herbs and a brass scale'],
   ['Alchemy Lab', 'liqueur', 'a table with slim bottles of bright green liqueur and a glass distilling flask']],
  [['Smithy', 'iron', 'a furnace pouring glowing molten iron into an ingot mould, dark grey iron ingots beside it'],
   ['Smithy', 'steel', 'an anvil beside a glowing forge with shiny blue-silver steel bars'],
   ['Smithy', 'iron tools', 'a workbench with iron hammers, tongs and a pickaxe head'],
   ['Smithy', 'steel tools', 'a workbench with shiny steel saws, chisels and a file'],
   ['Smithy', 'glassware', 'a glassblowing furnace with glowing glass, clear bottles and goblets'],
   ['Smithy', 'cages', 'an anvil with small iron cages being riveted'],
   ['Smithy', 'jewelry', "a jeweller's bench with gold rings, a pearl necklace and loose gems"],
   ['Smithy', 'empty', 'a cold forge and a bare anvil, nothing on it'],
   ['Tailor', 'empty', "an empty tailor's table with a pin cushion and a tape measure, no cloth"]],
  [['Alchemy Lab', 'empty', 'an empty alchemy table with clean empty flasks and an unlit burner'],
   ['Icehouse', 'frost essence', 'a pedestal of ice holding a glowing pale blue ice crystal'],
   ['Icehouse', 'empty', 'blocks of ice around a bare ice pedestal'],
   ['Shrine', 'holy essence', 'a golden altar with a glowing golden sun orb and lit candles'],
   ['Shrine', 'empty', 'a bare white altar with unlit candles'],
   ['Ritual Site', 'dark essence', 'a rune circle with a swirling purple-black shadow orb in its centre'],
   ['Ritual Site', 'empty', 'an unlit rune circle, nothing in it'],
   ['Pyre', 'fire essence', 'a stone fire pit holding a bright orange flame orb'],
   ['Pyre', 'empty', 'a cold fire pit of grey ash']],
  // the Laboratory's three cells; the six spare panels are two more takes of each (no extra cost, the designer may pick)
  [['Laboratory', 'lightning essence', 'a brass coil machine crackling around a glowing yellow orb with lightning bolts'],
   ['Laboratory', 'strong fertilizer', 'a brass vat of glowing green fertilizer with a sack and a sprout'],
   ['Laboratory', 'empty', 'an empty brass workbench with cold copper coils'],
   ['Laboratory', 'lightning essence#2', 'a brass coil machine crackling around a glowing yellow orb with lightning bolts'],
   ['Laboratory', 'strong fertilizer#2', 'a brass vat of glowing green fertilizer with a sack and a sprout'],
   ['Laboratory', 'empty#2', 'an empty brass workbench with cold copper coils'],
   ['Laboratory', 'lightning essence#3', 'a brass coil machine crackling around a glowing yellow orb with lightning bolts'],
   ['Laboratory', 'strong fertilizer#3', 'a brass vat of glowing green fertilizer with a sack and a sprout'],
   ['Laboratory', 'empty#3', 'an empty brass workbench with cold copper coils']],
];
if (!(n >= 1 && n <= SHEETS.length)) { console.error('sheet 1..' + SHEETS.length); process.exit(1); }
const sheet = SHEETS[n - 1];
const slug = b => b.toLowerCase().replace(/[^a-z0-9]/g, ''); // look.ts buildingSlug

const envFile = path.resolve(here, '../../.env');
const env = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
if (!KEY) { console.error('No OPENAI_API_KEY in the environment or .env.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');

const animals = sheet.some(([b]) => b === 'Pasture');
const prompt = `Use: nine separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${sheet.map(([b, , d], i) => `Panel ${i + 1}: on ${G[b]}: ${d}.`).join('\n')}
${animals ? 'No people; animals only where a panel names them.' : 'No people or animals.'} Each panel keeps a similar scale of detail.
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;
fs.writeFileSync(path.join(RAW, `prompt-${n}.txt`), prompt);

const t0 = Date.now();
const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt, size: SIZE, quality: QUALITY, n: 1 }) });
const j = await r.json().catch(e => ({ error: { message: e.message } }));
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: n, model: 'gpt-image-2', size: SIZE, quality: QUALITY, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
const png = path.join(RAW, `sheet-${n}.png`);
fs.writeFileSync(png, Buffer.from(j.data[0].b64_json, 'base64'));
const inset = 8, w = 341 - 2 * inset; // 325 px, as the Farm's and Kitchen's
sheet.forEach(([b, k], i) => {
  const x = Math.round((i % 3) * 341.33) + inset, y = Math.round(Math.floor(i / 3) * 341.33) + inset;
  spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-vf', `crop=${w}:${w}:${x}:${y}`, '-q:v', '3',
    path.join(CELLS, `${slug(b)}-${k.replace(/ /g, '-').replace('#', '_')}.jpg`)]);
});
console.log('ok', rec);
