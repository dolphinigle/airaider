// E-0431: the four demo enemies' sheets on the v76 setup. The prompt is E-0403's normal-foe sheet prompt (E-0401 sheetPrompt through
// E-0403 run.mjs specOf/promptOf, copied below because run.mjs runs its CLI on import) with the lines about the template, the layout, the
// frames, the size, the effects and the background replaced by E-0429's v76 wording (sepsheet.mjs FREE75[0], FREE[3], V76[7], V76[8],
// FREE[13]) adapted to the enemy layout; "box" becomes "cell" throughout, as v76. Sheet only: the template and E-0403's style strip
// (E-0393 style-ref.png), no splash. gpt-image-2.5-sunburst medium, transparent, images/edits 1280x1008, direct, no re-rolls.
//   node sheet.mjs render [slug ...]   -> prompts/<slug>.txt (no API)
//   node sheet.mjs draw [slug ...]     -> raw/<slug>-sheet.png, cost.json (skips a slug already drawn; stops past the budget)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const { sheetPrompt } = await import(path.join(dir('E-0401'), 'prompt.mjs'));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium', BUDGET = 0.60;
// Round 2 (D-1222, ROUND=2): the v76b template (no burst, the corpse stand-in lying flat), E-0403's no-painted-effects line kept, four
// rows copied from E-0432's tables; the pronoun and head-size fixes that round 1 made per row are applied to every row that needs them.
const R3 = process.env.ROUND === '3', R2 = process.env.ROUND === '2' || R3;   // round 3 (point 884): round 2 plus the curled cadaver
const STYLE_PNG = path.join(dir('E-0393'), 'style-ref.png'), TEMPLATE_PNG = path.join(here, 'templates', R3 ? 't-foe-v76c.png' : R2 ? 't-foe-v76b.png' : 't-foe-v76.png');
const SLUGS = R3 ? ['golems', 'wolfkin-tribes', 'western-kingdom', 'southern-isles'] : R2 ? ['zombies', 'devils', 'catfolk-bazaar', 'dragon-throne'] : ['northern-jarldom', 'elven-woods', 'orc-horde', 'celestials'];

// E-0403 run.mjs, word for word: traits(), ownGear(), specOf() (reading this folder), promptOf().
const traits = p => { const out = []; for (const x of (p ?? '').split(';')[0].split(',')) { const w = x.trim(); if (!w || w.split(/\s+/).length > 2) break; out.push(w); } return out.length >= 2 ? out.join(', ') : ''; };
const ownGear = r => (/^natural/i.test(r.item ?? '') && /^(its|her|his) (?!own\b)/i.test(r.gear) ? r.gear.replace(/^(its|her|his) /i, '$1 own ') : r.gear);
function specOf(slug, i = 0) {
  const r = JSON.parse(fs.readFileSync(path.join(here, 'table', slug + '.json'), 'utf8'))[i];
  const p = JSON.parse(fs.readFileSync(path.join(here, 'poses', slug + '.json'), 'utf8'))[i];
  if (p.name !== r.name) throw new Error(`${slug}:${i} poses row ${p.name} is not ${r.name}`);
  // round 3: the row's corpse keeps its details; its body posture yields to the curl (point 884)
  if (R3) p.poses.corpse = p.poses.corpse.replace(/^(crumpled|sprawled|slumped|fallen|collapsed|lying|curled) dead (on (his|her|its) (back|side|front)|face-down|to (his|her|its) knees and folded forward|on (his|her|its) knees( and folded forward)?)( in a (narrow |heavy |small )?heap)?( with legs [a-z ]+?(?=,)| with knees bent| with legs to one side)?/, (m, v, o, x, y, z, w, pr) => `curled dead on ${pr || x || w || 'its'} side`);
  return { ...r, colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes, personality: traits(r.personality), gear: ownGear(r), poses: p.poses, enemyFace: true };
}
const promptOf = sp => {
  let t = sheetPrompt(sp, { splash: false });
  if (!sp.people && ['attractive', 'cute'].includes(sp.tone)) t = t.replace(/\ba fearsome /, 'a ');
  return t.replace('; personality: ;', ';');
};

// The v76 lines for the enemy layout (each replaces the E-0403 line that starts with the key).
const V76 = {
  'The first input image is the empty sprite sheet': "The first input image is the sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cells, how far the reach and its burst go: replace it with this enemy in that cell's pose, and leave no stand-in.",
  'Layout: the image (1280 by 1024 pixels)': 'Layout: the image (1280 by 1008 pixels) is divided into cells by thin cyan (#00FFFF) separator lines between neighbouring cells, each running from edge to edge or to the line it meets; no outline around the image or any cell. Three rows of equal height. Top row: four narrow cells. Middle row and bottom row: two narrow cells, then one wide cell as wide as two narrow ones.',
  'Idle A and B, idle A and the injured stance': 'Idle A and B, idle A and the injured stance, the wind-up with the attack, and the cast wind-up with the cast are animation frames: the same figure at the same size, the body in the same spot inside its cell (in a wide cell, at its left), only the pose changing. In the attack and cast cells the figure stands in the left half and strikes to the right.',
  'All sprites face right': "Size: in every cell draw the figure at the stand-in's scale, one consistent size throughout (a kneeling or fallen pose keeps that scale and is lower). All figures face right, toward the enemy side. The feet, and anything set on the ground or lying on it, rest on the cell's bottom edge; everything else stays inside its cell, clear of every line and every image edge. In the bottom row the cell's bottom edge is the image's bottom edge: the feet stand on it and no line is drawn there. In the narrow cells a long weapon stands upright close to the body, its top well below the top of the cell.",
  'No effects are painted at all': "Effects: at most a short burst just leaving the hand, weapon or focus in the wind-ups, the attack and the cast, well inside the cell, like the stand-in's burst in the wide cells; the game adds the big effects later. The figure's own eyes and markings keep the colours the subject names; a thrown weapon or rock is drawn only where the pose says, just leaving the hand.",
  'Background: transparent inside every box': 'Background: transparent in every cell; the image holds only the cyan separator lines, the figures, their gear and small effects.',
};
// Audit fixes (the zero-context readers' rounds, README): exact [from, to] swaps applied after V76, each checked to apply.
const FIXES = JSON.parse(fs.existsSync(path.join(here, 'prompt-fixes.json')) ? fs.readFileSync(path.join(here, 'prompt-fixes.json'), 'utf8') : '{"all": [], "rows": {}}');
if (R2) {
  V76['The first input image is the empty sprite sheet'] = "The first input image is the sprite sheet at half size: scale it up to fill the image and draw the sprites into it, keeping its thin cyan separator lines exactly where they are and the cells' backgrounds transparent. Each cell holds a plain stand-in figure that shows the size, where the feet go and, in the wide cells, how far the reach goes: replace it with this enemy in that cell's pose, and leave no stand-in.";
  delete V76['No effects are painted at all'];   // E-0403's own line stays
}
export function v76Prompt(slug) {
  const sp = specOf(slug);
  const lines = promptOf(sp).split('\n');
  for (const [start, line] of Object.entries(V76)) {
    const i = lines.findIndex(l => l.startsWith(start)); if (i < 0) throw new Error(`${slug}: no line starting "${start}"`); lines[i] = line;
  }
  let p = lines.join('\n').replace(/\bboxes\b/g, 'cells').replace(/\bbox\b/g, 'cell').replace(/,?\s*\d{3}\s*cm( tall)?/g, '');
  if (R2) {   // round 1's per-row fixes, as rules: a person's pronoun from the row's gender; the chunky style keeps no head-size ratio
    const he = { man: ['He', 'his'], woman: ['She', 'her'] }[sp.gender];
    if (he) p = p.split('They are a grown adult in their mid-twenties or older').join(`${he[0]} is a grown adult in ${he[1]} mid-twenties or older`);
    p = p.split('a big head about a quarter of the standing height, broad body').join('big head, broad body');
    // no painted effects (D-1222), and the corpse lies flat like its stand-in (round 1: three of four corpses did not read dead)
    for (const [a, b] of [['the figures, their gear and small effects.', 'the figures and their gear.'],
      ['a limp heap where the figure stood, no wider than the figure standing, the limbs slack, the eyes blank, the whole body inside its narrow cell', R3
        ? "a lifeless cadaver, knees drawn up into the stand-in's curled shape, the eyes neither closed nor looking, the whole body and everything lying with it inside its narrow cell"
        : "lying flat along the cell's bottom edge like the stand-in, the whole body inside its narrow cell"]]) {
      if (!p.includes(a)) throw new Error(`${slug}: round-2 swap does not apply: ${a.slice(0, 60)}`); p = p.split(a).join(b);
    }
  }
  for (const [a, b] of [...FIXES.all.filter(([a]) => !(R2 && /thrown weapon or rock|figure's own eyes/.test(a) && !p.includes(a))), ...(FIXES.rows[slug] ?? [])]) { if (!p.includes(a)) throw new Error(`${slug}: fix does not apply: ${a.slice(0, 70)}`); p = p.split(a).join(b); }
  if (R2) {
    for (const [a, b] of FIXES.all2 ?? []) p = p.split(a).join(b);
    for (const [a, b] of [...(FIXES.rows2?.[slug] ?? []), ...(R3 ? FIXES.rows3?.[slug] ?? [] : [])]) { if (!p.includes(a)) throw new Error(`${slug}: round-2 fix does not apply: ${a.slice(0, 60)}`); p = p.split(a).join(b); }
  }
  if (/slave/i.test(p) || /undefined|null|\[object/.test(p)) throw new Error(`${slug}: a banned word or empty field`);
  if (!p.trimEnd().split('\n').pop().startsWith('Background:')) throw new Error(`${slug}: the Background line is not last`);
  return p;
}

const costFile = path.join(here, 'cost.json');
const log = () => (fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : []);
const total = () => log().reduce((s, e) => s + e.cost, 0);
const price = u => { const im = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - im) * 5 + im * 8 + u.output_tokens * 30) / 1e6 : 0; };
const [mode, ...rest] = process.argv.slice(2);
const slugs = rest.length ? rest : SLUGS;
fs.mkdirSync(path.join(here, 'prompts'), { recursive: true }); fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
if (mode === 'render') {
  for (const s of slugs) { const p = v76Prompt(s); fs.writeFileSync(path.join(here, 'prompts', s + '.txt'), p); console.log(s, p.split(/\s+/).length, 'words'); }
} else if (mode === 'draw') {
  const KEY = fs.readFileSync(path.join(EXP, '..', '.env'), 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)[1].trim().replace(/^["']|["']$/g, '');
  for (const s of slugs) {
    const out = path.join(here, 'raw', `${s}-sheet.png`); if (fs.existsSync(out)) { console.log('drawn already', s); continue; }
    if (total() + 0.04 > BUDGET) { console.error('BUDGET stop at', total().toFixed(4)); process.exit(2); }
    const p = v76Prompt(s); fs.writeFileSync(path.join(here, 'prompts', s + '.txt'), p);
    const fd = new FormData();
    for (const [k, v] of Object.entries({ model: MODEL, prompt: p, size: '1280x1008', quality: Q, background: 'transparent', output_format: 'png' })) fd.append(k, v);
    fd.append('image[]', new Blob([fs.readFileSync(TEMPLATE_PNG)], { type: 'image/png' }), 'template.png');
    fd.append('image[]', new Blob([fs.readFileSync(STYLE_PNG)], { type: 'image/png' }), 'style-ref.png');
    const t0 = Date.now();
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
    const j = await r.json();
    if (!r.ok) { console.log('FAILED', s, JSON.stringify(j).slice(0, 400).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); fs.writeFileSync(path.join(here, 'raw', `${s}-error.json`), JSON.stringify(j, null, 1)); continue; }
    fs.writeFileSync(out, Buffer.from(j.data[0].b64_json, 'base64'));
    const L = log(); L.push({ at: new Date().toISOString(), run: R2 ? 'v76b-round2' : 'v76-demo', tag: `${s}-sheet`, model: MODEL, quality: Q, direct: true, usage: j.usage ?? null, seconds: (Date.now() - t0) / 1000, cost: +price(j.usage).toFixed(5) });
    fs.writeFileSync(costFile, JSON.stringify(L, null, 1));
    console.log(s, '$' + price(j.usage).toFixed(4), ((Date.now() - t0) / 1000).toFixed(0) + ' s');
  }
  console.log(`spent so far $${total().toFixed(4)}`);
} else { console.error('usage: node sheet.mjs render|draw [slug ...]'); process.exit(1); }
