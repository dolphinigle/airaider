// E-0426 round 4 (D-1103 point 817): (a) the Kitchen's four room views as four separate 1024x768 calls, to compare price and
// quality with the one 2048x1536 sheet (views-kitchen); (b) a transparent sheet of twelve decorations for the corridor;
// (c) a transparent sheet of two stair flights (the floors link by stairs: walking, no climbing).
//   node gen4.mjs one-kitchen-t1..t4 | decor | stairs | six-kitchen | six-smithy  [--dry]   (SIX_SIZE env: the six-tier sheet's size)
// (d) round 5 (D-1103 point 820): six tiers in one sheet, a 3x2 grid of 4:3 panels.
// Writes raw/<id>.png and prompts/<id>.txt; cost appended to cost.json. Key: OPENAI_API_KEY from the environment; never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const TIERS2 = [
  'Tier 1, a poor start, dim and plain: walls of dark weathered grey-brown logs, a bare packed-earth floor, the three pieces rough and patched, almost nothing else.',
  'Tier 2, warm and tidy: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick in the hearths and footings, brighter light.',
  'Tier 3, cool and solid: cool blue-grey dressed stone walls, a grey flagstone floor, black iron fittings and hanging iron lamps.',
  'Tier 4, rich and grand: white marble and dark polished wood panelling, a deep red patterned rug, gold trim, the room\'s colour in rich hangings.',
];
// (a) one tier alone: the same words as views4 in gen.mjs, cut down to one panel
const one = t => `Use: the close-up room view of one room of a mercenary company's hold in a 2D side-view fantasy game, the room at one of its four upgrade tiers; it is shown full screen when the player opens the room, and the game's characters walk across it like actors on a stage.
View: a wide cutaway of the room seen by a viewer standing on its floor, looking straight ahead across it at the back wall. Rich detail on every surface: tools, food, cloth, wear and warm light.
Subject: the Kitchen, where a mercenary company's cooks make its meals. No people or animals.
This room stands above ground: its back wall has one or two small windows showing daylight sky.
On the left a long work table with a chopping board; in the centre an arched hearth with a big cauldron hanging over the fire, the same arch shape in every tier; on the right a tall pantry shelf of jars and sacks. The room's own colour, warm orange, shows in its cloth.
The walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands behind the three-quarter line.
${TIERS2[t - 1]}
${STYLE}`;
const DECOR = ['a potted fern in a round clay pot', 'a tall black iron street lantern on a post, its lamp lit', 'a plain wooden bench', 'a half barrel planted with red flowers', 'a small stone statue of a knight on a square plinth', 'a stack of three wooden crates', 'a tall red cloth banner with a gold sun emblem, hanging from a wooden stand', 'a three-legged brass brazier with a small fire in its bowl', 'a little orange tree in a square wooden tub', 'a wooden rack of three spears', 'a suit of plate armour on a wooden stand', 'a wooden wheelbarrow full of yellow flowers'];
const decor = `Use: twelve separate decorations that the player places in the corridors of a 2D side-view fantasy management game, purely for looks.
Layout: exactly twelve separate objects in an even grid of four columns and three rows, each centred in its own equal cell, with clear empty space between them so none touch. Reading order: left to right, top row first.
Every object: seen straight from the front at standing height, standing upright on its own base as if on a floor, with a small soft shadow under its base; no floor, no wall, no scenery around it.
${DECOR.map((d, i) => `Object ${i + 1}: ${d}.`).join('\n')}
${STYLE}
Background: fully transparent everywhere around the objects.`;
const stairs = `Use: two staircases that link the floors of a 2D side-view fantasy management game; the game's characters walk up and down them.
Layout: two separate staircases side by side, each centred in its own half of the picture, with clear empty space between them so they do not touch.
Each staircase: seen exactly from the side, one straight flight of about twelve steps rising from its bottom left to its top right at forty-five degrees, its bottom step on the ground and its top step level with the top of the flight, with a handrail on posts along it; open underneath so the space below the flight shows through; no floor, no wall, no landing, no scenery.
Left staircase: rough weathered wooden steps on two wooden stringers, a pole handrail.
Right staircase: dressed grey stone steps on a stone stringer, a black iron handrail.
${STYLE}
Background: fully transparent everywhere around and under the staircases.`;

const TIERS6 = [
  'Tier 1, a poor start, dim and plain: walls of dark weathered grey-brown logs, a bare packed-earth floor, the three pieces rough and patched, almost nothing else.',
  'Tier 2, warm and tidy: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick in the hearths and footings, brighter light.',
  'Tier 3, cool and solid: cool blue-grey dressed stone walls, a grey flagstone floor, black iron fittings and hanging iron lamps.',
  'Tier 4, rich: dark polished wood panelling over white marble, a deep red patterned rug, gold trim, the room\'s colour in rich hangings.',
  'Tier 5, royal: gleaming white-and-gold marble everywhere, sapphire-blue and ivory cloth, crystal chandeliers, the three pieces gilded and carved.',
  'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue runes, polished silver fittings, small floating lights drifting in the air, the three pieces at their most magnificent and touched by magic.',
];
const B6 = {
  kitchen: { name: 'the Kitchen, where a mercenary company\'s cooks make its meals', where: 'This room stands above ground: its back wall has one or two windows showing daylight sky.', left: 'a long work table with a chopping board', centre: 'an arched hearth with a big cauldron hanging over the fire, the same arch shape in every tier', right: 'a tall pantry shelf of jars and sacks', cloth: 'warm orange' },
  smithy: { name: 'the Smithy, where the company\'s smith forges weapons and armour', where: 'This room is dug below ground: its back wall is rock and packed earth held by timber props or built walls, lit by lamps, with no windows.', left: 'a water quench barrel and a tool rack', centre: 'a round-mouthed forge with a hood above it and the anvil in front, the same hooded round shape in every tier', right: 'a rack of swords and shields', cloth: 'deep red' },
};
const six6 = k => { const b = B6[k]; return `Use: six close-up room views of one room of a mercenary company's hold in a 2D side-view fantasy game, the same room at its six upgrade tiers, each tier clearly richer than the one before; each is shown full screen when the player opens the room, and the game's characters walk across it like actors on a stage.
Layout: a grid of six equal panels, three across and two down, each panel wider than tall (4:3), with thin dark gutters between them. Reading order: top row left to right tiers 1, 2, 3; bottom row left to right tiers 4, 5, 6.
View: every panel is a wide cutaway of the room seen by a viewer standing on its floor, looking straight ahead across it at the back wall. Rich detail on every surface.
Subject: ${b.name}. No people or animals.
${b.where}
The same room in all six panels, with the same pieces in the same places at the same size: on the left ${b.left}; in the centre ${b.centre}; on the right ${b.right}. The room's own colour, ${b.cloth}, shows in its cloth in every tier.
In every panel the walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands behind the three-quarter line.
${TIERS6.join('\n')}
${STYLE}`; };
const id = process.argv[2], outId = process.env.OUT_ID || id;
let prompt, size = '1536x1024', transparent = false;
if (/^one-kitchen-t[1-4]$/.test(id)) { prompt = one(+id.slice(-1)); size = '1024x768'; }
else if (id === 'decor') { prompt = decor; transparent = true; }
else if (id === 'stairs') { prompt = stairs; transparent = true; }
else if (/^six-(kitchen|smithy)$/.test(id)) { prompt = six6(id.slice(4)); size = process.env.SIX_SIZE || '3072x1536'; }
else { console.error('ids: one-kitchen-t1..t4 decor stairs six-kitchen six-smithy'); process.exit(1); }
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
console.log('ok', id, size, rec.in, rec.out, rec.cost, Math.round(rec.ms / 1000) + 's');
