// E-0426 round 6 (D-1103 point 821): (a) six tiers at the battle rooms' size: a 2x3 grid of 1824x1024 panels (3648x3072), sky left
// transparent like the quest stages (E-0398 point 201); (b) eight chibi room tiles for a strategic-view toggle; (c) a vampire company's
// six tiers, to show the tier look as scenario data.
//   node gen5.mjs six16-kitchen | chibi8 | six-vcrypt  [--dry]   (SIZE env overrides the size)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const FLOOR = 'In every panel the walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands behind the three-quarter line.';
const MERC6 = [
  'Tier 1, a poor start, dim and plain: walls of dark weathered grey-brown logs, a bare packed-earth floor, the three pieces rough and patched, almost nothing else.',
  'Tier 2, warm and tidy: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick in the hearths and footings, brighter light.',
  'Tier 3, cool and solid: cool blue-grey dressed stone walls, a grey flagstone floor, black iron fittings and hanging iron lamps.',
  'Tier 4, rich: dark polished wood panelling over white marble, a deep red patterned rug, gold trim, the room\'s colour in rich hangings.',
  'Tier 5, royal: gleaming white-and-gold marble everywhere, sapphire-blue and ivory cloth, crystal chandeliers, the three pieces gilded and carved.',
  'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue runes, polished silver fittings, small floating lights drifting in the air, the three pieces at their most magnificent and touched by magic.',
];
const VAMP6 = [
  'Tier 1, a poor start: a damp cellar of rough fieldstone with old roots pushing through, candle stubs on the floor, the three pieces makeshift and rough.',
  'Tier 2, a snug crypt: dark timber beams and plastered stone, black iron candelabras, deep red velvet cloth.',
  'Tier 3, gothic: black dressed stone with pointed arches, wrought-iron fittings, hanging red glass lanterns.',
  'Tier 4, a noble manor: carved ebony panelling, crimson damask on the walls, silver candelabras.',
  'Tier 5, a royal court: polished black marble with silver inlay, blood-red silk, crystal-and-ruby chandeliers.',
  'Tier 6, ancient and legendary: obsidian and pale moonstone, faint glowing crimson sigils in the walls, candle flames floating in the air.',
];
const grid6 = (cols) => cols === 2
  ? 'Layout: a grid of six equal panels, two across and three down, each panel a wide 16:9 rectangle, with thin dark gutters between them. Reading order: top row tiers 1 and 2, middle row tiers 3 and 4, bottom row tiers 5 and 6.'
  : 'Layout: a grid of six equal panels, three across and two down, each panel wider than tall (4:3), with thin dark gutters between them. Reading order: top row left to right tiers 1, 2, 3; bottom row left to right tiers 4, 5, 6.';
const six = (b, tiers, cols, sky) => `Use: six close-up room views of one room of ${b.owner}'s hold in a 2D side-view fantasy game, the same room at its six upgrade tiers, each tier clearly richer than the one before; each is shown full screen when the player opens the room, and the game's characters walk and fight across it like actors on a stage.
${grid6(cols)}
View: every panel is a wide cutaway of the room seen by a viewer standing on its floor, looking straight ahead across it at the back wall. Rich detail on every surface.
Subject: ${b.name}. No people or animals.
${b.where}
The same room in all six panels, with the same pieces in the same places at the same size: on the left ${b.left}; in the centre ${b.centre}; on the right ${b.right}. The room's own colour, ${b.cloth}, shows in its cloth in every tier.
${FLOOR}
${tiers.join('\n')}
${STYLE}${sky ? '\nSky: wherever sky would show through a window, it is left fully transparent, with crisp edges and no haze; the room itself is fully opaque.' : ''}`;
const KITCHEN = { owner: 'a mercenary company', name: 'the Kitchen, where the company\'s cooks make its meals', where: 'This room stands above ground: its back wall has two windows showing the sky.', left: 'a long work table with a chopping board', centre: 'an arched hearth with a big cauldron hanging over the fire, the same arch shape in every tier', right: 'a tall pantry shelf of jars and sacks', cloth: 'warm orange' };
const CRYPT = { owner: 'a vampire company', name: 'the Crypt, where the company\'s vampires sleep through the day', where: 'This room is dug below ground: its back wall is rock or built walls, lit by candles and lamps, with no windows.', left: 'a plain stone coffin on trestles', centre: 'a large ornate coffin on a raised dais under an arch, the same arched dais shape in every tier', right: 'a tall wardrobe hung with dark capes', cloth: 'blood red' };
const CHIBI = [
  ['the Library', 'a tall arched bookcase', 'deep teal'], ['the Guild Hall', 'a long feast table under a big hanging banner', 'royal purple'],
  ['the Dormitory', 'two bunk beds either side of a big wardrobe', 'soft blue'], ['the Kitchen', 'an arched hearth with a big cauldron over the fire', 'warm orange'],
  ['the Tavern', 'a bar counter with ale barrels and a round table with tankards', 'forest green'], ['the Smithy (below ground)', 'a round-mouthed forge with a hood and an anvil in front', 'deep red'],
  ['the Mine (below ground)', 'a rock face with a glittering golden ore vein and an ore cart', 'ochre yellow'], ['the Prison (below ground)', 'a barred cell with an arched top', 'dark crimson'],
];
const chibi = `Use: eight simple chibi room tiles for the clean strategic view of a 2D side-view fantasy base-building game; the player toggles between the full painted rooms and these simple, cute tiles, so each tile must read as its room at a glance.
Layout: a grid of eight equal panels, four across and two down, each panel wider than tall (4:3), with thin dark gutters between them. Reading order: top row left to right, then bottom row left to right.
Every tile: the room seen from the front as a cutaway, drawn as a cute toy-like miniature: chunky rounded shapes, thick dark outlines, flat bright colours with one soft shade, very few details. The room's signature piece is drawn big in the centre; the back wall is a plain flat wash of the room's own colour; a flat, simple floor band fills the bottom quarter down to the bottom edge, edge to edge. No people or animals.
${CHIBI.map(([n, p, c], i) => `Tile ${i + 1}: ${n}: ${p}; its colour ${c}.`).join('\n')}
Style: cute chibi game art like a cosy mobile board game, bold and readable at a small size. No text, letters or numbers anywhere.`;
const id = process.argv[2];
let prompt, size, transparent = false;
if (id === 'six16-kitchen') { prompt = six(KITCHEN, MERC6, 2, true); size = '3648x3072'; transparent = true; }
else if (id === 'chibi8') { prompt = chibi; size = '3072x1152'; }
else if (id === 'six-vcrypt') { prompt = six(CRYPT, VAMP6, 3, false); size = '3072x1536'; }
else { console.error('ids: six16-kitchen chibi8 six-vcrypt'); process.exit(1); }
size = process.env.SIZE || size; const outId = process.env.OUT_ID || id;
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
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
