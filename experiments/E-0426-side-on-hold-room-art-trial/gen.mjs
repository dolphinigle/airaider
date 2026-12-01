// E-0426: side-on room art for the hold (D-1193, D-1194; D-1103 point 811). One direct gpt-image-2.5-sunburst call per building and
// place: its four tiers as the quarters of one 1536x1024 picture (each quarter 768x512, a 3:2 room). The room stays recognisable from
// tier to tier by an anchor block: the same three pieces in the same places (the centre one the room's signature, a third of the
// width), nothing moves, a tier rebuilds them in better materials and adds small things; the room's own cloth colour in every tier;
// one material ladder for every building (FT-055). The floor follows E-0425 (point 808): it fills the bottom band to the bottom edge.
//   node gen.mjs <id> [--dry]      ids below; --view draws ONE detailed room (the room-view test) instead of a tier sheet
// Writes raw/<id>.png and prompts/<id>.txt; cost appended to cost.json. Key: OPENAI_API_KEY from the environment; never printed.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1536x1024', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const PLACE = {
  above: 'This room stands above ground: its back wall has one or two small windows showing daylight sky.',
  below: 'This room is dug below ground: its back wall is rough rock and packed earth held by timber props, lit by lanterns and candles, with no windows.',
};
const TIERS2 = [
  'Tier 1, a poor start, dim and plain: walls of dark weathered grey-brown logs, a bare packed-earth floor, the three pieces rough and patched, almost nothing else.',
  'Tier 2, warm and tidy: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick in the hearths and footings, brighter light.',
  'Tier 3, cool and solid: cool blue-grey dressed stone walls, a grey flagstone floor, black iron fittings and hanging iron lamps.',
  'Tier 4, rich and grand: white marble and dark polished wood panelling, a deep red patterned rug, gold trim, the room\'s colour in rich hangings.',
];
const TIERS = [
  'Tier 1: a humble start: rough timber walls, a packed-earth floor strewn with straw, the three pieces in plain rough wood and stone.',
  'Tier 2: plank walls and a plank floor; brick appears in the hearths and footings; the three pieces sturdier and cleaner, a few shelves and tools added.',
  'Tier 3: dressed stone walls and a flagstone floor, iron fittings; the three pieces rebuilt in stone and iron, more shelves, hanging lamps.',
  'Tier 4: a grand hall of carved wood panelling over dressed stone, a patterned rug on the floor, brass and gold trim; the three pieces at their finest, with banners.',
];
const B = {
  kitchen: { name: 'the Kitchen, where a mercenary company\'s cooks make its meals', left: 'a long wooden work table with a chopping board and a basket of vegetables', centre: 'the cooking hearth with a big black cauldron hanging over the fire', right: 'a tall pantry shelf of jars, sacks and hanging sausages', cloth: 'warm orange' },
  smithy: { name: 'the Smithy, where the company\'s smith forges weapons and armour', left: 'a water quench barrel beside a rack of tongs and hammers', centre: 'the forge with glowing coals, its bellows, and the anvil in front of it', right: 'a rack of finished swords and shields', cloth: 'deep red' },
  prison: { name: 'the Prison, where the company holds its captives', left: 'a guard\'s desk and stool with a ring of keys on a hook', centre: 'a barred cell, its door of iron bars, an empty cot inside', right: 'a second barred cell, its door shut', cloth: 'dark crimson' },
  tavern: { name: 'the Tavern, where the company drinks and plays dice off duty', left: 'the bar counter with ale barrels on a rack behind it', centre: 'a big round table with stools and tankards on it', right: 'a fireplace with a mantel and a hanging pot', cloth: 'forest green' },
  mine: { name: 'the Mine, where the company digs ore out of the rock', left: 'a wooden ore cart on short rails', centre: 'the rock face with a glittering golden ore vein inside a timber frame', right: 'a hand winch with a rope and bucket over a shaft hole', cloth: 'ochre yellow' },
};
const B2 = {
  kitchen: { name: 'the Kitchen, where a mercenary company\'s cooks make its meals', left: 'a long work table with a chopping board', centre: 'an arched hearth with a big cauldron hanging over the fire, the same arch shape in every tier', right: 'a tall pantry shelf of jars and sacks', cloth: 'warm orange' },
  dormitory: { name: 'the Dormitory, where the mercs sleep', left: 'a bunk bed', centre: 'a big wardrobe-and-chest wall unit, the same tall boxy shape in every tier', right: 'a second bunk bed', cloth: 'soft blue' },
  smithy: { name: 'the Smithy, where the company\'s smith forges weapons and armour', left: 'a water quench barrel and a tool rack', centre: 'a round-mouthed forge with a hood above it and the anvil in front, the same hooded round shape in every tier', right: 'a rack of swords and shields', cloth: 'deep red' },
  guildhall: { name: 'the Guild Hall, where the company receives guests and shows off its renown', left: 'a tall display case of trophies', centre: 'a long feast table under a big hanging banner, the same long table and banner shape in every tier', right: 'a high-backed seat of honour', cloth: 'royal purple' },
  prison: { name: 'the Prison, where the company holds its captives', left: 'a guard\'s desk with a ring of keys on a hook', centre: 'a barred cell with an arched top, the same arched barred shape in every tier', right: 'a second barred cell', cloth: 'dark crimson' },
  library: { name: 'the Library, where the company keeps its books and maps', left: 'a reading desk with a lamp', centre: 'a tall arched bookcase, the same arched shape in every tier', right: 'a globe and a map chest', cloth: 'deep teal' },
};
const IDS2 = { 'kitchen2-above': ['kitchen', 'above'], 'dormitory2-above': ['dormitory', 'above'], 'smithy2-below': ['smithy', 'below'], 'guildhall2-above': ['guildhall', 'above'], 'prison2-below': ['prison', 'below'], 'library2-above': ['library', 'above'] };
const IDS = { 'kitchen-above': ['kitchen', 'above'], 'kitchen-below': ['kitchen', 'below'], 'smithy-above': ['smithy', 'above'], 'prison-below': ['prison', 'below'], 'tavern-above': ['tavern', 'above'], 'mine-below': ['mine', 'below'] };
const floor = 'Floor: in every panel the floor fills the bottom fifth of the panel, from one fifth up to the very bottom edge and from the left edge to the right edge: one flat, unbroken stretch of this tier\'s floor, solid everywhere. Only its flat top shows; toward the viewer it runs on past the bottom edge. The bottom tenth of the floor stays clear and empty for people to stand on.';
const anchors = b => `Keep it the same room in all four panels: the same camera and room size, and the same three pieces in the same places at the same size: on the left ${b.left}; in the centre, the room's signature piece, about a third of the panel wide: ${b.centre}; on the right ${b.right}. Each tier rebuilds these same three pieces in better materials and adds smaller things on the walls and shelves around them; nothing moves and nothing disappears. The room's own colour, ${b.cloth}, shows in its cloth (curtains, cloths, cushions or banners) in every tier.`;
function sheet(id) {
  const [k, where] = IDS[id], b = B[k];
  return `Use: an upgrade sheet for one room of a mercenary company's hold in a 2D side-view fantasy management game: the same room at its four upgrade tiers.
Layout: a 2x2 grid of four equal panels, each wider than tall, with thin dark gutters between them. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel is a cutaway of one room seen by a viewer standing on the room's floor, looking straight at its back wall, like a doll's house with the front wall taken off. The back wall fills the panel above the floor and a ceiling beam runs along the panel's top edge.
Subject: ${b.name}. No people or animals.
${PLACE[where]}
${anchors(b)}
${floor}
${TIERS.join('\n')}
${STYLE}`;
}
function sheet2(id) {
  const [k, where] = IDS2[id], b = B2[k];
  return `Use: an upgrade sheet for one room of a mercenary company's hold in a 2D side-view fantasy management game: the same room at its four upgrade tiers, each tier clearly richer than the one before.
Layout: a 2x2 grid of four equal panels, each wider than tall, with thin dark gutters between them. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel is a cutaway of one room seen by a viewer standing on the room's floor, looking straight at its back wall, like a doll's house with the front wall taken off. The back wall fills the panel above the floor; the panel's edges are the room's own inner walls and ceiling.
Subject: ${b.name}. No people or animals.
${PLACE[where]}
Keep it the same room in all four panels: the same camera and room size, and the same three pieces in the same places at the same size: on the left ${b.left}; in the centre, the room's signature piece, about a third of the panel wide: ${b.centre}; on the right ${b.right}. Each tier rebuilds these same three pieces in its own materials; nothing moves and nothing disappears. The room's own colour, ${b.cloth}, shows in its cloth in every tier.
Keep four bare spots in every tier for things added later: two patches of plain back wall (upper left and upper right) and two patches of empty floor (just left and just right of the centre piece).
${floor}
${TIERS2.join('\n')}
Keep the back wall a little darker and calmer than the furniture, so people standing in front of it stand out.
${STYLE}`;
}
function stage() {
  return `Use: the close-up room view of the Kitchen of a mercenary company's hold in a 2D side-view fantasy game, shown full screen when the player opens the room; the game's characters walk across it like actors on a stage.
View: a wide cutaway of the room seen by a viewer standing on its floor, looking straight ahead across it at the back wall. Rich detail on every surface: tools, food, cloth, wear and warm firelight.
Subject: the Kitchen at its second tier: honey-coloured planed wood frames with whitewashed plaster, a warm plank floor, red brick. No people or animals.
This room stands above ground: its back wall has one or two small windows showing daylight sky.
On the left a long work table with a chopping board; in the centre an arched hearth with a big cauldron hanging over the fire; on the right a tall pantry shelf of jars and sacks. The room's own colour, warm orange, shows in its cloth.
The walking ground fills the whole bottom quarter of the picture, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken plank floor, solid everywhere, so characters walk in from the left, stand anywhere on it and walk out to the right.
However the room is furnished, only the floor's wide, flat top shows in the bottom quarter: toward the viewer it runs on past the bottom edge of the picture; every piece of furniture stands behind the three-quarter line.
${STYLE}`;
}
function views4(k) {
  const b = B2[k], where = k === 'smithy' || k === 'prison' ? 'below' : 'above';
  return `Use: four close-up room views of one room of a mercenary company's hold in a 2D side-view fantasy game, the same room at its four upgrade tiers; each is shown full screen when the player opens the room, and the game's characters walk across it like actors on a stage.
Layout: a 2x2 grid of four equal wide panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel is a wide cutaway of the room seen by a viewer standing on its floor, looking straight ahead across it at the back wall. Rich detail on every surface: tools, food, cloth, wear and warm light.
Subject: ${b.name}. No people or animals.
${PLACE[where]}
The same room in all four panels, with the same pieces in the same places at the same size: on the left ${b.left}; in the centre ${b.centre}; on the right ${b.right}. The room's own colour, ${b.cloth}, shows in its cloth in every tier.
In every panel the walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands behind the three-quarter line.
${TIERS2.join('\n')}
${STYLE}`;
}
function view(id) {
  const [k, where] = IDS[id], b = B[k];
  return `Use: the close-up room view of one room of a mercenary company's hold in a 2D side-view fantasy management game, shown big when the player opens the room.
View: one cutaway of the room seen by a viewer standing on the room's floor, looking straight at its back wall, like a doll's house with the front wall taken off. The back wall fills the picture above the floor and a ceiling beam runs along the top edge. Rich detail on every surface: tools, food, cloth, wear and light.
Subject: ${b.name}, at its second tier: plank walls and a plank floor, brick in the hearth. No people or animals.
${PLACE[where]}
On the left ${b.left}; in the centre, the room's signature piece, about a third of the picture wide: ${b.centre}; on the right ${b.right}. The room's own colour, ${b.cloth}, shows in its cloth.
Floor: the floor fills the bottom fifth of the picture, from one fifth up to the very bottom edge and from the left edge to the right edge: one flat, unbroken plank floor, solid everywhere. Only its flat top shows; toward the viewer it runs on past the bottom edge. The bottom tenth of the floor stays clear and empty for people to stand on.
${STYLE}`;
}
const PROPS = 'Use: four separate props for rooms of a 2D side-view fantasy management game, each shown when the player buys that upgrade, placed in front of the room\'s back wall.\nLayout: exactly four separate props in an even 2x2 grid, each centred in its own equal quarter, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.\nEvery prop: seen straight from the front at standing height, standing on its own base as if on a floor, a fully transparent background with only a small soft shadow under its base, no floor, no wall, no scenery.\nProp 1: a stone water well with a wooden roof, a rope and a bucket (the Work Yard\'s Well).\nProp 2: a wall-hung wooden spice rack of little jars and dried herb bundles (the Kitchen\'s Spice Rack).\nProp 3: a big domed brick bread oven with a glowing mouth (the Kitchen\'s Brick Oven).\nProp 4: a smoking rack of hanging hams and fish over a low smoulder (the Kitchen\'s Smokehouse Rack).\n' + STYLE;
const id = process.argv[2], isView = process.argv.includes('--view');
if (id === 'props') IDS.props = ['kitchen', 'above'];
if (id.startsWith('views-')) IDS[id] = [id.slice(6), 'above'];
if (IDS2[id] || id === 'stage') IDS[id] = IDS2[id] || ['kitchen', 'above'];
if (!IDS[id]) { console.error('ids:', Object.keys(IDS).join(' ')); process.exit(1); }
const prompt = id.startsWith('views-') ? views4(id.slice(6)) : id === 'stage' ? stage() : IDS2[id] ? sheet2(id) : id === 'props' ? PROPS : isView ? view(id) : sheet(id), name = isView ? `${id}-view` : id;
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), prompt);
const t0 = Date.now(); let r, j;
try {
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt, size: id === 'props' ? '1024x1024' : id.startsWith('views-') ? (process.env.VSIZE || '2048x1536') : SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(id === 'props' ? { background: 'transparent' } : {}) }) });
  j = await r.json();
} catch (e) { j = { error: { message: e.message } }; }
const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), sheet: name, model: MODEL, size: SIZE, quality: QUALITY, status: r?.status ?? null, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = String(j?.error?.message ?? '').replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…').slice(0, 300);
const cf = path.join(here, 'cost.json'), log = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : [];
log.push(rec); fs.writeFileSync(cf, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', JSON.stringify(rec)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${name}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', name, rec.cost, Math.round(rec.ms / 1000) + 's');
