// Render the production enemy prompts from the verified three-rank table.
// The v76c layout and art direction below carry forward E-0433 and E-0436.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const INK = 'Ink and paint: finished cel-animation ink and paint, drawn exactly as on a cel over a plain flat backdrop: every shape outlined in a bold, solid, near-black ink line, the whole outer silhouette traced by the thickest line; flat, fully opaque color fills with one hard-edged shadow tone and a glossy highlight; the figure ends at that outline in a hard, clean cut-out edge.';

function withInk(prompt, id) {
  const lines = prompt.trimEnd().split('\n');
  const background = lines.pop();
  if (!background.startsWith('Background:')) throw new Error(`${id}: the Background line is not last`);
  return [...lines, INK, background].join('\n');
}

export const ROOT = fileURLToPath(new URL('../', import.meta.url));
const EXP = path.join(ROOT, 'experiments');
const dir = id => path.join(EXP, fs.readdirSync(EXP).find(entry => entry.startsWith(id + '-')));
const E431 = dir('E-0431'), E432 = dir('E-0432'), E433 = dir('E-0433');
const { sheetPrompt } = await import(path.join(dir('E-0401'), 'prompt.mjs'));
const { bossSplashPrompt } = await import(path.join(dir('E-0401'), 'demo-splash.mjs'));
export const TEMPLATE = path.join(E431, 'templates', 't-foe-v76c.png');
export const STYLE = path.join(dir('E-0393'), 'style-ref.png');
const demoName = slug => {
  const file = path.join(E431, 'table', slug + '.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))[0].name : null;
};

const traits = p => { const out = []; for (const x of (p ?? '').split(';')[0].split(',')) { const w = x.trim(); if (!w || w.split(/\s+/).length > 2) break; out.push(w); } return out.length >= 2 ? out.join(', ') : ''; };
const ownGear = r => (/^natural/i.test(r.item ?? '') && /^(its|her|his) (?!own\b)/i.test(r.gear) ? r.gear.replace(/^(its|her|his) /i, '$1 own ') : r.gear);
function specOf(r, cast) {
  if (r.race === 'slime-ridden wolf') {
    const changeHost = s => s.replace(/\bwolves\b/gi, 'hyenas').replace(/\bwolf\b/gi, 'hyena');
    r = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'string' ? changeHost(v) : v]));
    r.poses = Object.fromEntries(Object.entries(r.poses).map(([k, v]) => [k, changeHost(v)]));
  }
  const p = { poses: { ...r.poses } };
  p.poses.corpse = p.poses.corpse.replace(/^(crumpled|sprawled|slumped|fallen|collapsed|lying|curled) dead (on (his|her|its) (back|side|front)|face-down|to (his|her|its) knees and folded forward|on (his|her|its) knees( and folded forward)?)( in a (narrow |heavy |small )?heap)?( with legs [a-z ]+?(?=,)| with knees bent| with legs to one side)?/, (m, v, o, x, y, z, w, pr) => `curled dead on ${pr || x || w || 'its'} side`);
  // E-0433: the corpse lines round 3's regex missed (23 of 208: toppled, sprawled, flat on its back, face-down, a mound where it stood): the
  // leading posture up to the first comma becomes the curl; coils, a ring-body and other limbless shapes keep theirs (no knees to draw up).
  const pr = { man: 'his', woman: 'her' }[r.gender] ?? 'its';
  if (!/^curled dead on (his|her|its) side/.test(p.poses.corpse) && /^(toppled|sprawled|fallen|lying|collapsed|slumped|curled|flat)\b[^,]*/.test(p.poses.corpse) && !/coils|legs limp in the air/.test(p.poses.corpse))
    p.poses.corpse = p.poses.corpse.replace(/^[^,]*/, `curled dead on ${pr} side`);
  p.poses.corpse = p.poses.corpse.replace(/still standing upright/g, 'lying flat');
  return { ...r, name: r.rank === 'boss' ? (r.people ? r.race + ' ' + r.gender : r.race) : r.name, rim: cast[0] + ' (' + cast[1] + ')', colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes, personality: traits(r.personality), gear: ownGear(r), poses: p.poses, enemyFace: true };
}
const promptOf = sp => {
  let t = sheetPrompt(sp, { splash: false });
  if (!sp.people && ['attractive', 'cute'].includes(sp.tone)) t = t.replace(/\ba fearsome /, 'a ');
  return t.replace('; personality: ;', ';');
};
const V76 = {
  'The first input image is the empty sprite sheet': "The first input image is the sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cells, how far the reach goes: replace it with this enemy in that cell's pose, and leave no stand-in.",
  'Layout: the image (1280 by 1024 pixels)': 'Layout: the image (1280 by 1008 pixels) is divided into cells by thin cyan (#00FFFF) separator lines between neighbouring cells, each running from edge to edge or to the line it meets; no outline around the image or any cell. Three rows of equal height. Top row: four narrow cells. Middle row and bottom row: two narrow cells, then one wide cell as wide as two narrow ones.',
  'Idle A and B, idle A and the injured stance': 'Idle A and B, idle A and the injured stance, the wind-up with the attack, and the cast wind-up with the cast are animation frames: the same figure at the same size, the body in the same spot inside its cell (in a wide cell, at its left), only the pose changing. In the attack and cast cells the figure stands in the left half and strikes to the right.',
  'All sprites face right': "Size: in every cell draw the figure at the stand-in's scale, one consistent size throughout (a kneeling or fallen pose keeps that scale and is lower). All figures face right, toward the enemy side. The feet, and anything set on the ground or lying on it, rest on the cell's bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell's bottom edge is the image's bottom edge: the feet stand on it and no line is drawn there. In the narrow cells a long weapon stands upright close to the body, its top well below the top of the cell.",
  'Background: transparent inside every box': 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their gear and small effects.',
};
const FIXES = JSON.parse(fs.readFileSync(path.join(E431, 'prompt-fixes.json'), 'utf8'));
const OWN = fs.existsSync(path.join(E433, 'fixes.json')) ? JSON.parse(fs.readFileSync(path.join(E433, 'fixes.json'), 'utf8')) : { all: [], rows: {} };
const swap = (p, a, b, what) => { if (!p.includes(a)) throw new Error(`${what} does not apply: ${a.slice(0, 70)}`); return p.split(a).join(b); };
function sheetOf({ id, slug, oldIndex, row, cast }) {
  const sp = specOf(row, cast);
  const lines = promptOf(sp).split('\n');
  for (const [start, line] of Object.entries(V76)) { const k = lines.findIndex(l => l.startsWith(start)); if (k < 0) throw new Error(`${id}: no line starting "${start}"`); lines[k] = line; }
  let p = lines.join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell').replace(/,?\s*\d{3}\s*cm( tall)?/g, '');
  const he = { man: ['He', 'his'], woman: ['She', 'her'] }[sp.gender];
  if (he) p = p.split('They are a grown adult in their mid-twenties or older').join(`${he[0]} is a grown adult in ${he[1]} mid-twenties or older`);
  p = p.split('a big head about a quarter of the standing height, broad body').join('big head, broad body');
  p = swap(p, 'the figures, their gear and small effects.', 'the figures and their gear.', `${id}: round-2 swap`);
  if (sp.people || sp.type !== 'Slimes') p = swap(p, 'a limp heap where the figure stood, no wider than the figure standing, the limbs slack, the eyes blank, the whole body inside its narrow cell',
    "a lifeless cadaver, knees drawn up into the stand-in's curled shape, the eyes neither closed nor looking, the whole body and everything lying with it inside its narrow cell", `${id}: round-3 swap`);
  for (const [a, b] of FIXES.all.filter(([a]) => !(/thrown weapon or rock|figure's own eyes|Every cell wears the same outfit|outside the damaged and defeated cells/.test(a) && !p.includes(a)))) p = swap(p, a, b, `${id}: E-0431 fix`);   // the outfit lines are absent on unclothed rows
  for (const [a, b] of FIXES.all2 ?? []) p = p.split(a).join(b);
  if (demoName(slug) === row.name) for (const [a, b] of [...(FIXES.rows2?.[slug] ?? []), ...(FIXES.rows3?.[slug] ?? [])]) p = swap(p, a, b, `${id}: demo-row fix`);
  // E-0433 audit (audit-1.json), the shared lines, fixed for every row by cutting or moving words:
  p = p.split('no fire, glows, rings, waves, bursts').join('no fire, glows, waves, bursts');   // "rings" read as worn rings (3 of 13 readers)
  p = p.replace(/Every layer the outfit names is drawn in full and opaque, torn only in the damaged cell, ((?:the|his|her|its) [^.]*? included)/, 'Every layer the outfit names, $1, is drawn in full and opaque, torn only in the damaged cell');   // "X included" read as torn (3)
  p = p.split('turned on the heroes to the right;').join('turned on the heroes to the right (a head bowed or thrown back still faces right);');   // cells with a bowed or raised head (4)
  p = p.split('where a cell names no expression: a hard glare in the idle and wind-up cells').join("where a cell names no expression: idle B keeps idle A's, a hard glare in idle A and the wind-up cells");   // idle B's face flickered (1)
  p = p.split(' (a crack, a dent, a scuff in its own skin, shell, bark or scales)').join('');   // the monster hurt list pulled the wrong surface (2)
  if (!sp.people) p = p.split('the same person as every other cell').join('the same creature as every other cell');   // a person's face on a beast (1)
  if (!sp.people) p = p.replace('the back foot in the same spot', 'its base in the same spot');
  p = p.replace('bursts, spit, spells', 'bursts, spells');
  p = p.replace('Every held weapon, tool, focus or shield is drawn whole in every cell, in a clear silhouette, never cut off by the cell or hidden behind the body.',
    'Keep each held item whole and clear. In narrow cells, including the hurt pose, tuck all gear close to the body so it fits inside the separators.');
  p = p.split('In the wide cells the figure is in the left half and strikes to the right.').join('In the wide cells the body is in the left half and the reach runs into the right half.');   // the reach read as kept in the left half (2)
  for (const [a, b] of OWN.all ?? []) if (!a.startsWith('?')) p = swap(p, a, b, `${id}: E-0433 fix`); else p = p.split(a.slice(1)).join(b);   // "?..." applies where present
  for (const [a, b] of OWN.rows?.[slug + '-' + oldIndex] ?? []) p = swap(p, a, b, `${id}: E-0433 row fix`);
  if (/slave/i.test(p) || /undefined|null|\[object/.test(p)) throw new Error(`${id}: a banned word or empty field`);
  if (slug !== 'beasts') p = p.replace(/\bwolf-man\b/gi, 'wolfkin man').replace(/\bwolf(?:'s)? (?=head|skull|jaws?|anthro)/gi, 'lupine ');
  if (slug !== 'beasts' && /\b(dogs?|hounds?|wolves)\b|\bwolf\b(?!\s*(head|ears?|tail|grey|gray|fur|pelt|skull|-eared))/i.test(p)) throw new Error(`${id}: a dog, hound or wolf outside the Beasts type (point 288)`);
  if (row.rank === 'boss') {
    const identity = sp.people ? 'character, with the same face, hair, skin, outfit, colors and gear' : 'creature, with the same shape, features, colors and markings';
    p = swap(p, "The second input image shows four of the game's hero sprites, a style reference only",
      "The second input image is this enemy's splash art: draw the sprites as exactly this " + identity + ". The third input image shows four of the game's hero sprites, a style reference only", id);
  }
  return withInk(p, id);
}
const keyOf = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/design/enemy-concepts-data.json'), 'utf8'));
export const jobs = data.types.flatMap(t => {
  const file = path.join(E432, 'table', t.id + '.json');
  const old = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
  return t.rows.filter(r => r.rank !== 'normal' || !t.new).flatMap(row => {
    const id = [t.id, keyOf(row.archetype), ...(row.rank === 'normal' ? [] : [row.rank])].join('--');
    const job = { id, slug: t.id, oldIndex: old.findIndex(r => r.rank === row.rank && r.name === row.name), row, cast: t.cast };
    const sheet = { ...job, kind: 'sheet', prompt: sheetOf(job) };
    if (row.rank !== 'boss') return [sheet];
    const splash = bossSplashPrompt({ ...specOf(row, t.cast), personality: row.personality }, row.splash);
    return [{ ...job, kind: 'splash', prompt: withInk(splash, id) }, sheet];
  });
});

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv[2] === '--ink-line') {
  console.log(INK);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const where = path.resolve(process.argv[2] || '.enemy-art-run');
  fs.mkdirSync(path.join(where, 'prompts'), { recursive: true });
  for (const { id, kind, prompt } of jobs) {
    const lines = prompt.split('\n');
    if (lines.at(-2) !== INK || !lines.at(-1).startsWith('Background:')) throw new Error(id + ': missing final ink and Background lines');
    fs.writeFileSync(path.join(where, 'prompts', id + '-' + kind + '.txt'), prompt);
  }
  const sizes = jobs.map(j => j.prompt.trim().split(/\s+/).length);
  fs.writeFileSync(path.join(where, 'jobs.json'), JSON.stringify(jobs.map(({ prompt, ...job }) => job), null, 2) + '\n');
  console.log(jobs.length, 'prompts', Math.min(...sizes) + '–' + Math.max(...sizes), 'words');
}
