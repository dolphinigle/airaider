// E-0466: the art the goods shuffle (D-1103 points 1125-1138) left missing: goods icons for mana, runestones and tomes; production tiles
// magetower-mana, magetower-runestones and scriptorium-tomes; and the Mage Tower's four tiers (the Laboratory's old pictures until now).
// Three 2x2 sheets, one direct call each (the designer: "dont use codex sub just use chatpg api key"), gpt-image-2.5-sunburst at MEDIUM
// (D-1203), 1024x1024, PNG. Prompts: E-0415's icon prompt (transparent, the transparent line last per D-1103 point 281), E-0379/E-0415's
// top-view tile prompt on each building's ground (the Mage Tower on the Laboratory's E-0210 'brass-studded stone floor', the Scriptorium
// on the Workshop's 'warm wooden plank floor' as scriptorium-books), and v5/scripts/gen-building-sheets.mjs promptOf verbatim with the
// Mage Tower entry of v5/scripts/building-subjects.json. Each sheet's spare cell holds a second take of mana.
//   node gen.mjs <icons|tiles|building> [--dry]   writes raw/<sheet>.png, prompts/<sheet>.txt; cost appended to cost.json. cut.py cuts.
// Key: OPENAI_API_KEY from the environment, else ~/airaider/.env, else ~/.airaider/openai.env; never printed or stored.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const V5 = path.resolve(here, '../../v5');
const MODEL = 'gpt-image-2.5-sunburst', SIZE = '1024x1024', QUALITY = 'medium';
const STYLE = 'Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const ICON_STYLE = 'Style: clean modern game icon illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.';
const MAGE = 'on brass-studded stone floor', SCRIBE = 'on warm wooden plank floor';

/** [good, line]; '#2' marks a second take (samples only). Ids fixed here (workflow-fixed-ids). */
export const ICONS = [
  ['mana', 'a big glowing teardrop of bright cyan-blue mana with a white sparkle inside it and three small sparkles floating around it.'],
  ['runestones', 'three flat rounded grey stones, each carved with a different simple rune that glows bright blue.'],
  ['tomes', 'a huge thick spellbook with a deep purple leather cover, gold corners, a gold clasp and a glowing blue magic circle on the cover.'],
  ['mana#2', 'a small round stone bowl brimming with glowing bright cyan-blue mana, a swirl of blue light rising from it.'],
];
/** [building, good, line] */
export const TILES = [
  ['Mage Tower', 'mana', `${MAGE}: a round stone well ringed with carved runes, brimming with glowing bright blue mana that rises in sparkling wisps, with a brass ladle and a rack of glass vials of glowing blue mana.`],
  ['Mage Tower', 'runestones', `${MAGE}: a stone-carving bench with a chisel and mallet, a grey stone slab half carved with runes, and a neat pile of finished flat grey runestones whose carved runes glow bright blue.`],
  ['Scriptorium', 'tomes', `${SCRIBE}: a heavy oak lectern holding a huge open tome of rites and spells with glowing blue magic circles on its pages, beside a stack of thick leather tomes with gold corners and clasps, a candle and a small vial of holy water.`],
  ['Mage Tower', 'mana#2', `${MAGE}: a brass basin set in a ring of stones over a crack in the floor, a column of glowing bright blue mana welling up from it, and a crate of corked glass bottles of glowing blue mana.`],
];

const iconPrompt = () => `Use: four separate game icons of trade goods for a fantasy colony-management game. They are shown small (about 32 to 48 px) beside numbers, so each must read at a glance.
Layout: exactly four separate icons arranged in an even 2x2 grid, each centred in its own equal quarter of the image, with clear empty space between them so none touch. Reading order: top left, top right, bottom left, bottom right.
Every icon: one bold object (or a tight group of at most three) centred and filling about 70% of its quarter, thick dark outline, simple chunky shapes, strong silhouette, no ground, no tiny details, no text.
${ICONS.map(([, l], i) => `Icon ${i + 1}: ${l}`).join('\n')}
${ICON_STYLE}
Background: fully transparent everywhere around and between the icons, with no shadow on it.`;

const tilePrompt = () => `Use: four separate square work-plot tiles for a fantasy colony-management game, one tile for each good a production building makes.
Layout: exactly four separate images in a clean 2x2 grid of equal square panels with thin dark gutters between them. Reading order: top left, top right, bottom left, bottom right.
View: every panel is seen straight from above like RimWorld, a flat top-down patch of the ground named in its line, holding ONE work station or plot that fills the panel edge to edge, no walls, no border inside the panel.
${TILES.map(([, , l], i) => `Panel ${i + 1}: ${l}`).join('\n')}
No people or animals. Each panel keeps a similar scale of detail.
${STYLE}`;

// v5/scripts/gen-building-sheets.mjs promptOf, verbatim (that script runs on import and writes 240 px panels to saves/, so it is not run;
// E-0379 and E-0415 did the same and cut at 512 px, the size every building panel in public/img/buildings has).
const b = JSON.parse(fs.readFileSync(path.join(V5, 'scripts/building-subjects.json'), 'utf8'))['Mage Tower'];
const buildingPrompt = () => `Use: an upgrade sheet for one building in a fantasy colony-management game: the same building at its four upgrade tiers, as four tiles for the base grid.
Layout: a 2x2 grid of four equal square panels with thin dark gutters. Reading order: top left tier 1, top right tier 2, bottom left tier 3, bottom right tier 4.
View: every panel seen straight from above like RimWorld, a roofless cutaway showing the walls, floor and furniture inside. The outer walls run along the panel's edges, filling it, with the door in the bottom wall.
Subject: ${b.subject} No people or animals.
Keep the same in all four panels: the footprint, the door position and the layout of the main pieces (${b.anchors}). Each tier keeps what the tier before it had, upgraded, and adds more.
Tier 1: ${b.t1}
Tier 2: ${b.t2}
Tier 3: ${b.t3}
Tier 4: ${b.t4}
Style: clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.`;

export const SHEETS = { icons: [iconPrompt, true], tiles: [tilePrompt, false], 'building-magetower': [buildingPrompt, false] };

function key() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
  for (const f of [path.join(os.homedir(), 'airaider/.env'), path.join(os.homedir(), '.airaider/openai.env')]) {
    const m = fs.existsSync(f) && fs.readFileSync(f, 'utf8').match(/^OPENAI_API_KEY=(.*)$/m);
    if (m) return m[1].trim().replace(/^["']|["']$/g, '');
  }
  return null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const name = process.argv[2] === 'building' ? 'building-magetower' : process.argv[2], sheet = SHEETS[name];
  if (!sheet) { console.error('usage: node gen.mjs <icons|tiles|building> [--dry]'); process.exit(1); }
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
