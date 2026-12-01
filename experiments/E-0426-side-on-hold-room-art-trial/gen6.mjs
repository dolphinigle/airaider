// E-0426 round 7 (D-1103 point 823): the tier ladder tuned for tiers 1-5, one ladder per place (above and below ground), at the battle
// size (2x3 grid of 16:9 panels, 3072x2592); and square chibi icons, one per tier, for research, buildings and jobs.
//   node gen6.mjs six16b-kitchen | six16b-smithy | chibi-sq | chibi6-kitchen | chibi6-smithy  [--dry]   (OUT_ID env renames the output)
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

const LADDER = {
  above: [
    'Tier 1, a makeshift start: walls of rough grey logs chinked with mud, a sagging canvas ceiling, a bare earth floor, dim cool daylight through the gaps, patched brown sacking; the three pieces cobbled together from scraps.',
    'Tier 2, a proper timber hall: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick footings, bright warm daylight; the three pieces sturdy and new.',
    'Tier 3, a stone keep: cool blue-grey dressed stone walls with round arches, a grey flagstone floor, black iron fittings and hanging iron lamps, the company\'s heraldic banners.',
    'Tier 4, a fine manor: dark polished wood panelling, a deep red patterned rug, brass lamps glowing amber, gold trim, rich hangings.',
    'Tier 5, a royal palace: gleaming white-and-gold marble, tall arched windows, sapphire-blue and ivory cloth, crystal chandeliers, the three pieces gilded and carved.',
    'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue runes, polished silver fittings, small floating lights, the three pieces at their most magnificent.',
  ],
  below: [
    'Tier 1, a raw dig: bare brown rock and packed earth held up by rough timber props, a dirt floor, two hanging lanterns, patched brown sacking; the three pieces cobbled together from scraps.',
    'Tier 2, a bright cellar: smooth whitewashed plaster walls between honey-coloured timber posts and beams, a red brick floor, bright warm oil lamps; the three pieces sturdy and new.',
    'Tier 3, a stone vault: cool blue-grey dressed stone with round vaulted arches, a grey flagstone floor, black iron fittings and iron lamps, the company\'s heraldic banners.',
    'Tier 4, a fine undercroft: dark polished wood panelling under carved stone vaults, a deep red patterned rug, brass lamps glowing amber, gold trim.',
    'Tier 5, a palace vault: gleaming white-and-gold marble vaults, sapphire-blue and ivory cloth, crystal chandeliers, the three pieces gilded and carved.',
    'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue runes, polished silver fittings, small floating lights, the three pieces at their most magnificent.',
  ],
};
const STEP = 'Each tier is plainly a step up from the one before: a different wall material, a different floor and a different light, so no two neighbouring tiers could be mistaken for each other.';
const SMITHY = { owner: 'a mercenary company', name: 'the Smithy, where the company\'s smith forges weapons and armour', where: 'This room is dug below ground: no windows, lit by its own fire and lamps.', left: 'a water quench barrel and a tool rack', centre: 'a round-mouthed forge with a hood above it and the anvil in front, the same hooded round shape in every tier', right: 'a rack of swords and shields', cloth: 'deep red' };
const sixB = (b, place) => six(b, LADDER[place], 2, place === 'above').replace(FLOOR, FLOOR + '\n' + STEP);
const SQ = [['the Kitchen', 'an arched hearth with a big cauldron over the fire', 'warm orange'], ['the Smithy', 'a round-mouthed hooded forge with an anvil in front', 'deep red']];
const CHT = ['tier 1: rough grey logs, an earth floor, scraps', 'tier 2: honey wood and whitewash, a plank floor', 'tier 3: blue-grey stone and iron', 'tier 4: dark wood panelling, a red rug, gold trim', 'tier 5: white-and-gold marble, sapphire cloth, a chandelier', 'tier 6: dark marble with glowing blue runes and floating lights'];
const chibiSq = `Use: twelve square chibi icons of rooms for a fantasy base-building game, shown small on research, building and job buttons; each must read as its room and its tier at a glance, even very small.
Layout: a grid of twelve equal square panels, four across and three down, with thin dark gutters between them. Reading order: left to right, top row first. Panels 1-6: ${SQ[0][0]} at tiers 1 to 6. Panels 7-12: ${SQ[1][0]} at tiers 1 to 6.
Every icon: the room seen from the front as a tiny cutaway, drawn as a cute toy-like miniature: chunky rounded shapes, thick dark outlines, flat bright colours with one soft shade, very few details. The room's signature piece fills the middle of the square, big and centred, the same shape at every tier; behind it a short stretch of back wall; under it a flat floor band along the bottom edge. No people or animals.
${SQ.map(([n, p, c]) => `${n}: ${p}; its colour ${c} in its cloth.`).join('\n')}
The tiers, the same for both rooms: ${CHT.join('; ')}.
Style: cute chibi game icon art like a cosy mobile game, bold and readable at a small size. No text, letters or numbers anywhere.`;

const chibi6 = i => { const [n, p, c] = SQ[i]; return `Use: six square chibi icons of one room of a fantasy base-building game, the same room at its six upgrade tiers, shown small on research, building and job buttons; each must read as this room and its tier at a glance, even very small.
Layout: six equal squares, three across and two down, on a plain dark background, each square the same size, with even straight gutters between them. Reading order: top row tiers 1, 2, 3; bottom row tiers 4, 5, 6.
Every icon: the room seen from the front as a tiny cutaway, drawn as a cute toy-like miniature: chunky rounded shapes, thick dark outlines, flat bright colours with one soft shade, very few details. The room's signature piece is whole and centred, filling the middle of the square, the same shape at every tier; behind it a short stretch of back wall; under it a flat floor band along the bottom edge.
The room: ${n}; its signature piece: ${p}; its colour ${c} in its cloth. No people or animals.
${CHT.map((t, k) => 'Icon ' + (k + 1) + ', ' + t + '.').join('\n')}
Style: cute chibi game icon art like a cosy mobile game, bold and readable at a small size. No text, letters or numbers anywhere.`; };
const id = process.argv[2];
let prompt, size, transparent = false;
if (id === 'six16b-kitchen') { prompt = sixB(KITCHEN, 'above'); size = '3072x2592'; transparent = true; }
else if (id === 'six16b-smithy') { prompt = sixB(SMITHY, 'below'); size = '3072x2592'; }
else if (id === 'chibi-sq') { prompt = chibiSq; size = '2048x1536'; }
else if (id === 'chibi6-kitchen' || id === 'chibi6-smithy') { prompt = chibi6(id.endsWith('kitchen') ? 0 : 1); size = '1536x1024'; }
else { console.error('ids: six16b-kitchen six16b-smithy chibi-sq chibi6-kitchen chibi6-smithy'); process.exit(1); }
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
