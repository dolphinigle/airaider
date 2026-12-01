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
if (!IDS[id]) { console.error('ids:', Object.keys(IDS).join(' ')); process.exit(1); }
const prompt = id === 'props' ? PROPS : isView ? view(id) : sheet(id), name = isView ? `${id}-view` : id;
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), prompt);
const t0 = Date.now(); let r, j;
try {
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: MODEL, prompt, size: id === 'props' ? '1024x1024' : SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(id === 'props' ? { background: 'transparent' } : {}) }) });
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
