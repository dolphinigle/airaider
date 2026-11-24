// E-0379: the missing v5 art, every sheet a 2x2 square of four (designer 2026-11-20: "make it generate 4 at a time in a square").
// One direct gpt-image-2.5-sunburst call per sheet (D-0570), quality low, 1024x1024, PNG.
//   node gen.mjs building <slug>   one building's four tiers; the prompt is v5/scripts/gen-building-sheets.mjs promptOf, verbatim
//   node gen.mjs tiles <1..3>      four production-tile pictures (E-0205 / E-0210 top-view recipe, 2x2 instead of 3x3)
//   node gen.mjs icons <1..2>      four goods icons on real transparency (E-0198 / E-0212 recipe, 2x2 instead of 3x3; magenta until D-1103 point 283)
// Writes raw/<kind>-<id>.png and prompts/<kind>-<id>.txt; cost appended to cost.json. Cutting is cut.py's job.
// Key: OPENAI_API_KEY from the environment of the one command; never printed or stored.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const V5 = path.resolve(here, '../../v5');
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';
const [kind, id] = process.argv.slice(2);

const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';

// ---- buildings: gen-building-sheets.mjs promptOf, verbatim
const slugOf = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const buildingPrompt = b => `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
${STYLE}`;

// ---- tiles: each building's ground (E-0205's table; the Apothecary borrows the Alchemy Lab's, as its other tiles do via TILE_FROM)
const G = {
  "Hunter's Lodge": 'forest floor of moss and fallen leaves',
  'Work Yard': 'trampled brown dirt yard',
  Kitchen: 'grey kitchen flagstone floor',
  Workshop: 'warm wooden plank floor',
  Tailor: 'light wooden plank floor with a woven rug',
  'Alchemy Lab': 'purple-grey flagstone floor',
  Apothecary: 'purple-grey flagstone floor',
  Shrine: 'white marble floor with gold inlay',
  Laboratory: 'brass-studded stone floor',
};
// [building, key (good; '#2' marks a second take), what the panel shows]
const TILES = [
  // run 1 of this sheet was refused by the safety system (a keg of black powder beside a poison table); poison is in sheet 3,
  // so panel 4 became a second fragrance take; run 2 (bombs on a workbench) was refused too, so run 3 draws a crate of finished game-item bombs
  [['Workshop', 'bombs', 'an open wooden crate packed with straw holding round black cartoon bombs, like the classic bomb item in a video game'],
   ['Tailor', 'gloves', 'a work table with pairs of brown leather gloves, a tuft of cream wool lining, scissors and thread'],
   ['Alchemy Lab', 'fragrance', 'a glass distilling set dripping pink scent into small cut-glass perfume bottles, with rose petals and lavender sprigs'],
   ['Alchemy Lab', 'fragrance#2', 'a table of pretty perfume bottles in pink, violet and gold, with a bowl of rose petals and a mortar of lavender']],
  [['Kitchen', 'roast', 'a stone hearth with a big golden-brown roast joint turning on an iron spit over glowing coals, a drip pan below'],
   ['Shrine', 'charms', 'a white-and-gold carving table with small carved wooden amulets on red cords, a carving knife and a lit candle'],
   ['Laboratory', 'magic scrolls', 'a brass writing desk with an unrolled parchment glowing with a blue magic circle, a glowing blue ink pot with a quill, and rolled scrolls tied with ribbon'],
   ["Hunter's Lodge", 'mushrooms', 'a cluster of brown and red-capped mushrooms growing around a mossy fallen log, with a wicker basket of picked mushrooms']],
  [['Work Yard', 'clay', 'a dug pit of wet reddish-brown clay with a spade stuck in it and a wooden barrow of clay lumps'],
   ['Shrine', 'charms#2', 'a low white marble altar laid with rows of small charms: carved wooden amulets, knotted cords and little brass bells, and a basket of finished charms'],
   ['Laboratory', 'magic scrolls#2', 'a brass lectern holding an open parchment scroll with a glowing blue magic circle, beside a brass rack of rolled scrolls with red wax seals'],
   ['Apothecary', 'poison#2', 'a stone worktable with a small bubbling cauldron of bright green poison, a rack of dark stoppered vials and a basket of purple nightshade']],
];
const tilePrompt = sheet => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${sheet.map(([b, , d], i) => `Panel ${i + 1}: on ${G[b]}: ${d}.`).join('\n')}
No people or animals. Each panel keeps a similar scale of detail.
${STYLE}`;

// ---- icons: [good, what to draw]
const ICONS = [
  [['mushrooms', 'a cluster of three mushrooms: one red cap with white spots and two brown caps'],
   ['bombs', 'a round black bomb with a short lit fuse throwing sparks'],
   ['gloves', 'a pair of brown leather work gloves with cream wool cuffs'],
   ['fragrance', 'an elegant faceted pink perfume bottle with a gold cap and a round squeeze bulb, a rose petal beside it']],
  [['poison', 'a squat dark purple glass bottle of bubbling bright green poison with a small white skull on its front'],
   ['roast', 'a golden-brown roasted meat joint on a bone, glistening, with a sprig of rosemary'],
   ['charms', 'a carved wooden amulet charm hanging on a knotted red cord with two small beads'],
   ['magic scrolls', 'a half-unrolled parchment scroll glowing with a blue magic circle, sealed with a red wax seal']],
];
const iconPrompt = sheet => `Use: four separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: a fully transparent background, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${sheet.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

let prompt, name;
if (kind === 'building') {
  const subjects = JSON.parse(fs.readFileSync(path.join(V5, 'scripts/building-subjects.json'), 'utf8'));
  const bname = Object.keys(subjects).find(k => k !== '_' && slugOf(k) === id);
  if (!bname) { console.error('no subject for', id); process.exit(1); }
  prompt = buildingPrompt(subjects[bname]); name = `building-${id}`;
} else if (kind === 'tiles' && TILES[+id - 1]) { prompt = tilePrompt(TILES[+id - 1]); name = `tiles-${id}`; }
else if (kind === 'icons' && ICONS[+id - 1]) { prompt = iconPrompt(ICONS[+id - 1]); name = `icons-${id}`; }
else { console.error('usage: building <slug> | tiles <1..3> | icons <1..2>'); process.exit(1); }
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }

const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY in the environment.'); process.exit(1); }
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), prompt);

const t0 = Date.now();
let r, j;
try {
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(kind === 'icons' ? { background: 'transparent' } : {}) }) }); // point 283
  j = await r.json();
} catch (e) { j = { error: { message: e.message } }; }
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: name, model: MODEL, size: SIZE, quality: QUALITY, status: r?.status ?? null, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${name}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', JSON.stringify(rec));
