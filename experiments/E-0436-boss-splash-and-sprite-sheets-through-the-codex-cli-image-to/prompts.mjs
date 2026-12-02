// E-0436: boss prompts for a Codex demo. The splash is E-0401 demo-splash.mjs bossSplashPrompt (the tested boss splash); the sheet is
// E-0431 sheet.mjs's v76 round-3 prompt (the 208-sheet run's setup) with the splash supplied as the second input image
// (E-0401 sheetPrompt splash 'solo', point 275). Rows: E-0432's boss rows, never drawn before. Only the 'all'/'all2' fixes apply
// (the per-row fix lists belong to E-0431's demo rows).
//   node prompts.mjs            -> prompts/<id>-splash.txt, prompts/<id>-sheet.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const { sheetPrompt } = await import(path.join(dir('E-0401'), 'prompt.mjs'));
const { bossSplashPrompt } = await import(path.join(dir('E-0401'), 'demo-splash.mjs'));
const E432 = dir('E-0432'), E431 = dir('E-0431');
export const TEMPLATE_PNG = path.join(E431, 'templates', 't-foe-v76c.png');
export const STYLE_PNG = path.join(dir('E-0393'), 'style-ref.png');

// The demo's bosses: type slug and row index in E-0432's table (two men, two women, one monster; five types).
export const BOSSES = {
  'hammer-deep-forge': ['dragon-throne', 3],
  'grinning-debt': ['devils', 5],
  'seo-yeon-iron-wall': ['eastern-empire', 1],
  'ulfgar': ['wolfkin-tribes', 29],
  'earthwork': ['golems', 1],
};
const CAST = Object.assign({}, ...['g1', 'g2', 'g3'].map(g => JSON.parse(fs.readFileSync(path.join(E432, `quotas-${g}.json`), 'utf8'))));

// E-0403/E-0431, word for word.
const traits = p => { const out = []; for (const x of (p ?? '').split(';')[0].split(',')) { const w = x.trim(); if (!w || w.split(/\s+/).length > 2) break; out.push(w); } return out.length >= 2 ? out.join(', ') : ''; };
const ownGear = r => (/^natural/i.test(r.item ?? '') && /^(its|her|his) (?!own\b)/i.test(r.gear) ? r.gear.replace(/^(its|her|his) /i, '$1 own ') : r.gear);
export function rowOf(id) {
  const [slug, i] = BOSSES[id];
  const r = JSON.parse(fs.readFileSync(path.join(E432, 'table', slug + '.json'), 'utf8'))[i];
  const p = JSON.parse(fs.readFileSync(path.join(E432, 'poses', slug + '.json'), 'utf8'))[i];
  if (p.name !== r.name || r.rank !== 'boss') throw new Error(`${id}: row ${i} is ${r.name}/${r.rank}, poses ${p.name}`);
  return { r, p, slug, cast: CAST[slug].cast };
}
function specOf(id) {
  const { r, p, cast } = rowOf(id);
  const poses = { ...p.poses };
  poses.corpse = poses.corpse.replace(/^(crumpled|sprawled|slumped|fallen|collapsed|lying|curled) dead (on (his|her|its) (back|side|front)|face-down|to (his|her|its) knees and folded forward|on (his|her|its) knees( and folded forward)?)( in a (narrow |heavy |small )?heap)?( with legs [a-z ]+?(?=,)| with knees bent| with legs to one side)?/, (m, v, o, x, y, z, w, pr) => `curled dead on ${pr || x || w || 'its'} side`);
  return { ...r, colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes, personality: traits(r.personality), gear: ownGear(r), poses, enemyFace: true, rim: `${cast[0]} (${cast[1]})` };
}

// A boss's name is a title ("The Grinning Debt"); the Subject line reads "a <tone> <name>", so the image prompts name the plain noun
// (race and gender, or the monster's race) where the title stands.
const nounOf = r => r.people ? `${r.race} ${r.gender}` : r.race;
const unTitle = (id, t) => { const { r } = rowOf(id); const n = r.name.toLowerCase(); if (!t.includes(n) && !t.includes(r.name)) throw new Error(id + ': no name in the prompt'); return t.split(r.name).join(nounOf(r)).split(n).join(nounOf(r)); };
export function splashOf(id) { return unTitle(id, splashRaw(id)); }
function splashRaw(id) {
  const { p } = rowOf(id), sp = specOf(id);
  if (!p.splash) throw new Error(id + ': no splash pose');
  // the splash takes the row's full personality line, as E-0401's specs did
  return bossSplashPrompt({ ...sp, personality: rowOf(id).r.personality }, { expression: p.splash.expression, pose: p.splash.pose });
}

// The sheet: E-0433 run.mjs prompt() (the 208-sheet run's prompt, with its audit fixes), the splash swapped in as the second input
// image by E-0401's point-275 line (the style strip becomes the third).
const { prompt: e433Prompt } = await import(path.join(dir('E-0433'), 'run.mjs'));
const STYLE_LINE = "The second input image shows four of the game's hero sprites, a style reference only";
const SPLASH_SOLO_REF = sp => `The second input image is this enemy's splash art: draw the sprites as exactly this ${sp.people ? 'character, with the same face, hair, skin, outfit, colors and gear' : 'creature, with the same shape, features, colors and markings'}. The third input image shows four of the game's hero sprites, a style reference only`;
export function sheetOf(id) {
  const [slug, i] = BOSSES[id], sp = specOf(id);
  const p = e433Prompt(slug, i);
  if (!p.includes(STYLE_LINE)) throw new Error(id + ': no style-strip line to swap');
  return unTitle(id, p.replace(STYLE_LINE, SPLASH_SOLO_REF(sp)));
}

if (import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  fs.mkdirSync(path.join(here, 'prompts'), { recursive: true });
  for (const id of Object.keys(BOSSES)) {
    for (const [k, f] of [['splash', splashOf], ['sheet', sheetOf]]) { const t = f(id); fs.writeFileSync(path.join(here, 'prompts', `${id}-${k}.txt`), t); console.log(id, k, t.split(/\s+/).length, 'words'); }
  }
}
