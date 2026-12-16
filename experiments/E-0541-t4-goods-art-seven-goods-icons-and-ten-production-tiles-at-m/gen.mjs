// The T4 goods' art (D-1103 points 1615-1620): goods icons and production tiles for bones, acid, growth serum, mandrake, silk, hardwood and
// fine armaments, plus figurines' bone recipe. Five 2x2 sheets, one direct call each, gpt-image-2.5-sunburst at MEDIUM (D-1203), 1024x1024.
// Prompts: E-0466's icon and tile prompts unchanged, each building's ground from E-0415's table, animals allowed as in E-0441.
//   node gen.mjs <sheet> [--dry]   writes raw/<sheet>.png, prompts/<sheet>.txt; cost appended to cost.json. cut.py cuts.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const ICON_STYLE = 'Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const G = { Farm: 'brown tilled soil', Pasture: 'green pasture grass with a bit of straw', 'Work Yard': 'trampled brown dirt yard', Smithy: 'dark sooty stone floor',
  'Alchemy Lab': 'purple-grey flagstone floor', Atelier: 'warm wooden plank floor' };

/** Sheets of [good, line]; '#2' marks a second take (samples only). Ids fixed here. */
export const ICONS = {
  'icons-1': [
    ['bones', 'two crossed clean white bones with knobbly ends.'],
    ['acid', 'a round glass flask of bright lime-green bubbling acid, a drop falling from its lip with a small wisp of fume.'],
    ['growth serum', 'a tall corked glass vial of glowing golden-green serum with a bright green leafy sprout growing up around it.'],
    ['mandrake', 'a plump brown mandrake root shaped like a little man with a grumpy wide-open mouth and a tuft of big green leaves on its head.'],
  ],
  'icons-2': [
    ['silk', 'a folded bolt of shiny pearl-white silk cloth with a soft pink sheen, one end flowing in a smooth ribbon, and one white silk cocoon in front.'],
    ['hardwood', 'a thick squared beam of dark reddish-brown hardwood with bold growth rings on its cut end and a polished sheen.'],
    ['fine armaments', 'an ornate steel longsword with a gold hilt crossed with a polished dark wooden bow with gold tips.'],
    ['silk#2', 'a spool wound with shiny pale pink silk thread beside two white silk cocoons.'],
  ],
};
/** [building, file key, line]: a recipe's own picture is "<good>--<inputs>" (look.ts recipeFile). */
export const TILES = {
  'tiles-1': [
    ['Pasture', 'bones--vegetables', 'a muddy pen with two pink pigs eating turnips and cabbages from a trough, beside a big wooden crate full of clean white bones.'],
    ['Pasture', 'bones--grain', 'a brown ox eating golden grain from a wooden feed box, beside a wooden rack and basket stacked with large clean white bones.'],
    ['Pasture', 'silk', 'a wooden tray rack of green mulberry leaves with plump white silkworms and rows of white cocoons, beside a steaming tub of soapy water and a reel of shiny white silk thread.'],
    ['Farm', 'mandrake', 'a plot of neat rows of big leafy mandrake plants, a few pulled halfway up to show brown roots shaped like grumpy little men, and a flask of glowing golden-green serum on a stake.'],
  ],
  'tiles-2': [
    ['Alchemy Lab', 'acid--flowers-moonshine', 'a glass still dripping bright lime-green bubbling acid into a thick glass flask, with a basket of yellow and purple flowers and a brown jug of clear spirits.'],
    ['Alchemy Lab', 'acid--mushrooms-moonshine', 'a glass retort dripping dark olive-green bubbling acid into a stone crock, with a basket of red white-spotted toadstools and a brown jug of clear spirits.'],
    ['Alchemy Lab', 'growth serum', 'a big glass vessel of glowing golden-green serum on a brass stand, with bright green vines sprouting around it, a mortar of white bone meal, a sack of dark manure and a small vial of glowing blue mana.'],
    ['Work Yard', 'hardwood', 'a massive felled trunk of dark reddish-brown hardwood with bold growth rings, a long two-handed steel saw and a steel axe in it, and a neat stack of squared dark red beams.'],
  ],
  'tiles-3': [
    ['Smithy', 'fine armaments', 'a velvet-lined table of finished ornate arms: a steel longsword with a gold hilt, a polished dark wooden bow with gold tips and a steel shield with gold trim, beside an anvil and a dark hardwood haft.'],
    ['Atelier', 'figurines--bones-dye', 'a carving table with small figurines of animals and knights carved from white bone, half of them painted in bright colours, with carving knives, a few raw white bones and little pots of red and blue dye.'],
    ['Atelier', 'figurines--stone-dye', 'a carving table with small figurines of animals and knights carved from grey stone, half of them painted in bright colours, with chisels, a few raw grey stones and little pots of red and blue dye.'],
    ['Farm', 'mandrake#2', 'a plot of round stone-edged planting beds, each with one big leafy mandrake plant, two brown roots shaped like grumpy little men lying pulled on the soil, and a watering can dripping glowing golden-green serum.'],
  ],
};

const iconPrompt = s => `Use: four separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${ICONS[s].map(([, l], i) => `Icon ${i + 1}: ${l}`).join('\n')}
${ICON_STYLE}
Background: fully transparent everywhere around and between the icons, with no shadow on it.`;
const tilePrompt = s => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${TILES[s].map(([b, , l], i) => `Panel ${i + 1}: on ${G[b]}: ${l}`).join('\n')}
Farm animals where a panel names them; no people. Each panel keeps a similar scale of detail.
${STYLE}`;

export const SHEETS = { ...Object.fromEntries(Object.keys(ICONS).map(s => [s, [() => iconPrompt(s), true]])), ...Object.fromEntries(Object.keys(TILES).map(s => [s, [() => tilePrompt(s), false]])) };

function key() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  for (const f of [path.join(os.homedir(), 'airaider/.env'), path.join(os.homedir(), '.airaider/openai.env')]) {
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^OPENAI_API_KEY=(.*)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const name = process.argv[2], sheet = SHEETS[name];
  if (!sheet) { console.error('usage: node gen.mjs <sheet> [--dry]'); process.exit(1); }
  const [mk, transparent] = sheet, p = mk();
  if (process.argv.includes('--dry')) { console.log(p, `\n\n[${p.split(/\s+/).length} words]`); process.exit(0); }
  const KEY = key();
  if (!KEY) { console.error('No OPENAI_API_KEY found.'); process.exit(1); }
  const redact = s => String(s).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…');
  fs.mkdirSync(path.join(here, 'raw'), { recursive: true }); fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  fs.writeFileSync(path.join(here, 'prompts', `${name}.txt`), p);
  const body = { model: MODEL, prompt: p, size: SIZE, quality: QUALITY, n: 1, output_format: 'png', ...(transparent ? { background: 'transparent' } : {}) };
  const t0 = Date.now(); let r, j;
  try {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY }, body: JSON.stringify(body) });
    j = await r.json();
  } catch (e) { j = { error: { message: e.message } }; }
  const u = j?.usage, cost = u ? (u.input_tokens * 5 + u.output_tokens * 30) / 1e6 : 0;
  const rec = { at: new Date().toISOString(), sheet: name, model: MODEL, size: SIZE, quality: QUALITY, background: body.background ?? 'auto', status: r?.status ?? null,
    in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
  if (!j?.data) rec.error = redact(j?.error?.message ?? JSON.stringify(j).slice(0, 200));
  const costFile = path.join(here, 'cost.json'), log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push(rec); fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!j?.data) { console.error('FAIL', rec); process.exit(1); }
  fs.writeFileSync(path.join(here, 'raw', `${name}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', JSON.stringify(rec));
}
