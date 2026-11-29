// E-0415: the goods rework's missing v5 art on the Batch API (designer 2026-11-29: "pls use batch api to fill all the new goods related
// things ... rmb to use BATCH api, and also to use one call for multiple per usual"). E-0379's 2x2 sheets, prompts and cutter; one request
// draws four pictures. gpt-image-2.5-sunburst (D-0570), low, 1024x1024, PNG; icon sheets ask for background "transparent" (D-1103 point 283).
//   node gen.mjs list            the missing pictures, by family, from the content (no API call)
//   node gen.mjs dry             writes prompts/<sheet>.txt and batch.jsonl, no API call
//   node gen.mjs submit [sheet…] uploads the JSONL (all sheets, or the named ones) and creates one batch; state in state.json
//   node gen.mjs poll            batch status; when done saves raw/<sheet>.png and appends each sheet's usage cost to cost.json
// Key: OPENAI_API_KEY read from the main checkout's .env (never printed, logged or written).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const V5 = path.resolve(here, '../../v5');
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'low';
const slugOf = name => name.toLowerCase().replace(/[^a-z0-9]/g, '');
const fileOf = g => g.replace(/ /g, '-');

// ---------------------------------------------------------------- the list (from the content)
const OLD_FILE = { ore: 'iron ore', moonshine: 'spirits', buckles: 'belts and clasps' }; // look.ts OLD_FILE
const ledger = JSON.parse(fs.readFileSync(path.join(V5, 'src/engine/data/ledger.json'), 'utf8'));
const exists = p => fs.existsSync(path.join(V5, 'public/img', p));
export function missing() {
  const goods = ledger.goods.map(g => g.name).filter(g => !exists(`goods/${fileOf(OLD_FILE[g] ?? g)}.png`));
  const tiles = [];
  const tileFiles = fs.readdirSync(path.join(V5, 'public/img/tiles'));
  for (const b of ledger.buildings.filter(b => ['Gatherers', 'Workshops'].includes(b.category))) {
    const gs = [...b.base.goods, ...b.upgrades.filter(u => u.kind === 'yield').map(u => u.good), 'empty'];
    for (const g of gs) {
      const f = `${fileOf(OLD_FILE[g] ?? g)}.jpg`;
      if (tileFiles.includes(`${slugOf(b.name)}-${f}`)) continue;
      tiles.push({ building: b.name, good: g, elsewhere: tileFiles.find(t => t.endsWith('-' + f)) ?? null });
    }
  }
  const buildings = ledger.buildings.filter(b => !['', 1, 2, 3, 4].every(t => exists(`buildings/${slugOf(b.name)}${t === '' ? '' : '-t' + t}.jpg`))).map(b => b.name);
  return { goods, tiles, buildings };
}

// ---------------------------------------------------------------- prompts (E-0379's, verbatim)
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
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

// each building's tile ground (E-0205's table); the new workshops sit on the ground of the building their borrowed 'empty' tile comes from
const G = {
  Farm: 'brown tilled soil', Pasture: 'green pasture grass with a bit of straw', 'Work Yard': 'trampled brown dirt yard', Mine: 'rough grey rocky ground',
  Workshop: 'warm wooden plank floor', Tailor: 'light wooden plank floor with a woven rug', Smithy: 'dark sooty stone floor',
  'Alchemy Lab': 'purple-grey flagstone floor', Apothecary: 'purple-grey flagstone floor', Kitchen: 'grey kitchen flagstone floor',
  Brewery: 'grey kitchen flagstone floor', Shrine: 'white marble floor with gold inlay', Scriptorium: 'warm wooden plank floor', Atelier: 'warm wooden plank floor',
};
// [building, good ('#2' marks a second take, kept in samples/ only), what the panel shows]. Sheet 9 holds the den goods together, drawn as
// finished goods on a table (E-0379: a making scene with bombs tripped the safety filter), so a refusal costs one sheet.
const TILES = [
  [['Farm', 'smokeleaf', 'a field of tall broad-leafed green leaf plants in neat rows, with a wooden rack of golden leaves hung up to cure'],
   ['Pasture', 'eggs', 'a wooden nesting box of straw nests full of brown and white eggs, with a wicker basket of collected eggs'],
   ['Work Yard', 'bricks', 'a domed clay brick kiln glowing orange with neat stacks of red fired bricks beside it'],
   ['Mine', 'salt', 'a rock face of pale pink rock salt with broken salt chunks and a pickaxe, and a sack of white salt']],
  [['Workshop', 'furniture', 'a carpenter\'s bench beside a finished plain wooden chair, a small table and a cot frame'],
   ['Workshop', 'cushions', 'a work table piled with plump cream linen cushions, a basket of white wool stuffing and a needle and thread'],
   ['Workshop', 'luxury furniture', 'a carved wooden armchair upholstered in deep red velvet with plump cushions, beside a polished side table'],
   ['Tailor', 'rags', 'a low bench with a pile of rough brown hide wraps and torn cloth strips, and a twine spool']],
  [['Tailor', 'hats', 'a hat stand and table of finished hats: woven straw hats and grey felt hats, with a hat block'],
   ['Tailor', 'rugs', 'a wooden upright loom weaving a striped wool rug, with rolled finished rugs and baskets of yarn'],
   ['Tailor', 'winterwear', 'a dress form wearing a thick fur-lined winter coat, with fur hats and mittens on a table'],
   ['Tailor', 'velvet', 'bolts of shiny deep purple and crimson velvet cloth on a cutting table with scissors']],
  [['Smithy', 'armaments', 'a weapon rack of finished iron swords and spears beside round wooden shields with leather grips'],
   ['Smithy', 'mail', 'a wooden armour stand wearing a shirt of steel chain mail over a padded coat, with coils of steel rings on an anvil'],
   ['Smithy', 'machinery', 'a big greased iron winch with gears, pulleys and coiled rope on a sturdy wooden frame, with an oil can'],
   ['Alchemy Lab', 'lye', 'a wooden barrel of wet ash dripping clear lye into a crock, with a bucket of water and a heap of grey wood ash']],
  [['Alchemy Lab', 'lotions', 'a marble table of small white porcelain cream jars with lids, a bowl of thick white cream, a honey pot and a milk jug'],
   ['Kitchen', 'soup', 'a big iron stock pot of steaming fish and mushroom soup over a fire, with a ladle and a stack of bowls'],
   ['Kitchen', 'sugar', 'a copper pan boiling down syrup beside a basket of sugar beets and sacks of white sugar'],
   ['Kitchen', 'jerky', 'a wooden drying rack hung with strips of dark dried meat, with a salt box and a cutting board']],
  [['Kitchen', 'preserved food', 'shelves of sealed clay jars of pickles and salted fish, with a crock of pickled vegetables and a salt sack'],
   ['Brewery', 'grog', 'a rough wooden barrel with a tap pouring brown grog into a tin mug, beside a sack of sugar and a water bucket'],
   ['Brewery', 'mead', 'oak casks of golden mead with a honey pot and a filled drinking horn on top of a cask'],
   ['Brewery', 'mulled wine', 'a copper pot of steaming red mulled wine with orange slices, cinnamon sticks and a ladle, and warm glass mugs']],
  [['Shrine', 'candles', 'a white-and-gold stand of tall cream beeswax candles, lit, with a pile of honeycomb wax and finished candles'],
   ['Shrine', 'incense', 'a golden incense burner sending up curls of fragrant smoke, with bundles of incense sticks and a bowl of amber resin'],
   ['Shrine', 'holy water', 'a white marble font of softly glowing blue holy water, with small glass vials of it and charms on the rim'],
   ['Scriptorium', 'books', 'a binding press with a stack of leather-bound books with brass corners, an inkpot and loose parchment pages']],
  [['Atelier', 'instruments', 'a work table with a wooden lute, a hand drum of stretched hide and a flute, with wood shavings and tools'],
   ['Atelier', 'art', 'an easel with an ink drawing on parchment, an ink pot, brushes and a stack of finished drawings'],
   ['Atelier', 'figurines', 'a carving table with small brightly painted stone figurines, chisels and little paint pots'],
   ['Atelier', 'fine art', 'a gilded easel holding a colourful oil painting on velvet, with an oil paint palette, brushes and pigment jars']],
  [['Apothecary', 'pipeweed', 'a low table with long clay smoking pipes on a rack and an open wooden tin of dried brown pipe leaf'],
   ['Apothecary', 'sweet resin', 'a table with a jar of dark amber honey resin cakes, a honey pot and a brass hookah pipe'],
   ['Apothecary', 'opium', 'a lacquered tray with a glass oil lamp, a dark resin cake on a dish, and a vase of red poppy flowers'],
   ['Apothecary', 'opium#2', 'a small carved wooden chest of dark resin cakes beside a vase of red poppies and a slender glass lamp']],
];
const tilePrompt = sheet => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${sheet.map(([b, , d], i) => `Panel ${i + 1}: on ${G[b]}: ${d}.`).join('\n')}
No people or animals. Each panel keeps a similar scale of detail.
${STYLE}`;

// [good, what to draw]; sheet 9 the den goods together, as finished items
const ICONS = [
  [['smokeleaf', 'a bundle of three broad dried golden-green leaves tied with twine'],
   ['eggs', 'three eggs, two brown and one white, in a little straw nest'],
   ['bricks', 'a small stack of three red fired clay bricks'],
   ['furniture', 'a plain wooden chair']],
  [['cushions', 'a plump square cream cushion with a tassel at each corner'],
   ['luxury furniture', 'an elegant carved armchair upholstered in deep red velvet with gold trim'],
   ['rags', 'a crumpled bundle of rough brown cloth and hide wraps tied with twine'],
   ['hats', 'a wide-brimmed woven straw hat']],
  [['rugs', 'a rolled-up striped wool rug in red and cream, partly unrolled'],
   ['winterwear', 'a thick brown winter coat with a white fur collar and fur cuffs'],
   ['velvet', 'a folded bolt of shiny deep purple velvet cloth'],
   ['armaments', 'a crossed iron sword and spear in front of a round wooden shield']],
  [['mail', 'a steel chain mail shirt'],
   ['machinery', 'a big iron cogwheel interlocked with a smaller one, with a pulley hook'],
   ['lye', 'a squat grey clay crock of clear liquid with a wooden ladle and a little heap of grey wood ash'],
   ['lotions', 'a round white porcelain jar of thick cream with its lid tilted open, a drop of honey on the lid']],
  [['soup', 'a wooden bowl of steaming soup with a spoon'],
   ['sugar', 'a small cloth sack spilling white sugar, with two sugar cubes'],
   ['jerky', 'three strips of dark red dried meat jerky'],
   ['preserved food', 'a sealed glass jar of green pickles with a cloth tied over the lid']],
  [['grog', 'a dented tin mug of foamy brown grog'],
   ['mead', 'a curved drinking horn full of golden mead'],
   ['mulled wine', 'a glass mug of steaming red mulled wine with an orange slice and a cinnamon stick'],
   ['incense', 'a small golden incense burner sending up a curl of smoke']],
  [['candles', 'two cream beeswax candles, one lit, on a brass holder'],
   ['holy water', 'a round glass vial of glowing blue holy water with a gold stopper and a small gold sun emblem'],
   ['books', 'a thick leather-bound book with brass corners and a clasp'],
   ['figurines', 'a small painted stone figurine of a knight']],
  [['instruments', 'a wooden lute'],
   ['art', 'an ink drawing of a mountain on a sheet of parchment, its corners curling'],
   ['fine art', 'a colourful oil painting of a landscape in an ornate gold frame'],
   ['pipeweed', 'a long wooden smoking pipe with a pouch of dried brown leaf']],
  [['sweet resin', 'a small dark amber cake of resin glistening with honey on a little dish'],
   ['opium', 'a slender glass oil lamp beside a red poppy flower and its round seed pod'],
   ['opium#2', 'a small lacquered black box with its lid open showing a dark resin cake, a red poppy on the lid'],
   ['salt#2', 'a small mound of white salt crystals']],
];
const iconPrompt = sheet => `Use: four separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: a fully transparent background, with no shadow on it; one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${sheet.map(([, d], i) => `Icon ${i + 1}: ${d}.`).join('\n')}
Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

export const BUILDINGS = ['Brewery', 'Scriptorium', 'Atelier', "Broker's Hall", 'Embassy'];
export { TILES, ICONS };
/** Every sheet: [id, prompt, transparent?]. Ids are fixed here (workflow-fixed-ids), never taken from API output. */
export function sheets() {
  const subjects = JSON.parse(fs.readFileSync(path.join(V5, 'scripts/building-subjects.json'), 'utf8'));
  return [
    ...BUILDINGS.map(b => [`building-${slugOf(b)}`, buildingPrompt(subjects[b]), false]),
    ...TILES.map((s, i) => [`tiles-${i + 1}`, tilePrompt(s), false]),
    ...ICONS.map((s, i) => [`icons-${i + 1}`, iconPrompt(s), true]),
  ];
}
const line = ([id, prompt, transparent]) => ({ custom_id: id, method: 'POST', url: '/v1/images/generations',
  body: { model: MODEL, prompt, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(transparent ? { background: 'transparent' } : {}) } });

// ---------------------------------------------------------------- API
const keyOf = () => {
  for (const f of [path.resolve(here, '../../.env'), '/home/irvan/airaider/.env']) {
    if (!fs.existsSync(f)) continue;
    const k = fs.readFileSync(f, 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1]?.trim().replace(/^["']|["']$/g, '');
    if (k) return k;
  }
  console.error('No OPENAI_API_KEY in .env.'); process.exit(1);
};
const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
let KEY;
const api = async (p, init = {}) => {
  const r = await fetch('https://api.openai.com/v1/' + p, { ...init, headers: { Authorization: 'Bearer ' + KEY, ...(init.headers ?? {}) } });
  const t = await r.text();
  if (!r.ok) throw new Error(redact(`${p} ${r.status} ${t.slice(0, 400)}`));
  return t;
};
// gpt-image sync rates (E-0379's: $5 / M text in, $8 / M image in, $30 / M out); the Batch API bills half
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const stateFile = path.join(here, 'state.json');
const state = fs.existsSync(stateFile) ? JSON.parse(fs.readFileSync(stateFile, 'utf8')) : { batches: {} };
const save = () => fs.writeFileSync(stateFile, JSON.stringify(state, null, 1));

const mode = process.argv[2];
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (mode === 'list') {
    const m = missing();
    console.log(`goods icons missing: ${m.goods.length}\n  ${m.goods.join(', ')}`);
    console.log(`production tiles missing: ${m.tiles.length}`);
    for (const t of m.tiles) console.log(`  ${t.building} / ${t.good}${t.elsewhere ? '  (drawn elsewhere: ' + t.elsewhere + ')' : ''}`);
    console.log(`buildings missing: ${m.buildings.length}\n  ${m.buildings.join(', ')}`);
  } else if (mode === 'dry' || mode === 'submit') {
    const all = sheets(), pick = process.argv.slice(3);
    const chosen = pick.length ? all.filter(s => pick.includes(s[0])) : all;
    fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
    for (const [id, p] of chosen) fs.writeFileSync(path.join(here, 'prompts', `${id}.txt`), p);
    const jsonl = chosen.map(s => JSON.stringify(line(s))).join('\n') + '\n';
    fs.writeFileSync(path.join(here, 'batch.jsonl'), jsonl);
    console.log(chosen.length, 'sheets:', chosen.map(s => s[0]).join(' '));
    if (mode === 'submit') {
      KEY = keyOf();
      const fd = new FormData(); fd.append('purpose', 'batch'); fd.append('file', new Blob([jsonl], { type: 'application/jsonl' }), 'e0415.jsonl');
      const input = JSON.parse(await api('files', { method: 'POST', body: fd })).id;
      const b = JSON.parse(await api('batches', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input_file_id: input, endpoint: '/v1/images/generations', completion_window: '24h' }) }));
      const tag = `b${Object.keys(state.batches).length + 1}`;
      state.batches[tag] = { id: b.id, at: new Date().toISOString(), sheets: chosen.map(s => s[0]) }; save();
      console.log('submitted', tag, b.id, b.status);
    }
  } else if (mode === 'poll') {
    KEY = keyOf();
    const costFile = path.join(here, 'cost.json');
    const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
    fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
    let pending = 0;
    for (const [tag, rec] of Object.entries(state.batches)) {
      if (rec.saved) continue;
      const b = JSON.parse(await api('batches/' + rec.id));
      const mins = ((b.completed_at ?? Date.now() / 1000) - b.created_at) / 60;
      console.log(tag, b.status, JSON.stringify(b.request_counts), mins.toFixed(1) + ' min');
      if (!['completed', 'failed', 'expired', 'cancelled'].includes(b.status)) { pending++; continue; }
      if (b.error_file_id) {
        for (const l of (await api(`files/${b.error_file_id}/content`)).trim().split('\n').filter(Boolean)) {
          const o = JSON.parse(l), msg = redact(JSON.stringify(o.response?.body?.error ?? o.error ?? '').slice(0, 300));
          log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, ok: false, error: msg, cost: 0 });
          console.log('  FAILED', o.custom_id, msg);
        }
      }
      if (b.output_file_id) {
        for (const l of (await api(`files/${b.output_file_id}/content`)).trim().split('\n').filter(Boolean)) {
          const o = JSON.parse(l), body = o.response?.body, u = body?.usage;
          if (!body?.data) {
            const msg = redact(JSON.stringify(body?.error ?? o.error ?? '').slice(0, 300));
            log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, ok: false, status: o.response?.status_code ?? null, error: msg, cost: 0 });
            console.log('  FAILED', o.custom_id, msg); continue;
          }
          fs.writeFileSync(path.join(here, 'raw', o.custom_id + '.png'), Buffer.from(body.data[0].b64_json, 'base64'));
          const sync = price(u);
          log.push({ at: new Date().toISOString(), batch: rec.id, sheet: o.custom_id, model: MODEL, size: SIZE, quality: QUALITY, ok: true,
            in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, syncPrice: +sync.toFixed(5), cost: +(sync / 2).toFixed(5), minutes: +mins.toFixed(1) });
          console.log('  saved', o.custom_id, '$' + (sync / 2).toFixed(5));
        }
      }
      rec.saved = true; rec.status = b.status; save();
    }
    fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
    console.log(`total $${log.reduce((s, l) => s + (l.cost || 0), 0).toFixed(5)}${pending ? `; ${pending} batch(es) still running` : ''}`);
    if (pending) process.exitCode = 3;
  } else if (mode) { console.error('usage: node gen.mjs list | dry | submit [sheet…] | poll'); process.exit(1); }
}
