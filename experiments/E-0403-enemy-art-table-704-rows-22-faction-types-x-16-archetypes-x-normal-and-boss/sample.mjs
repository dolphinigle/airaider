// E-0403 samples (D-1103 point 300: "get 4 enemies sampled then show me with nan artifact, two bosses and two non bosses";
// "for this sampling youc an use synchronous"): table rows + their poses drawn with E-0401's builders, direct API, gpt-image-2.5-sunburst medium.
//   node sample.mjs prompts <slug:index> ...   writes specs.json (the cutter reads it) and sample/<id>-{splash,sheet}-prompt.txt
//   node sample.mjs splash  <slug:index> ...   a boss's splash, 1024 x 1024, real transparency, the edge check (redrawn once)
//   node sample.mjs sheet   <slug:index> ...   the sheet (a boss's from its splash, point 275), 1280 x 1024, transparent
// Outputs raw/sample/<id>-sheet.png (for v5/scripts/cut-foe-sheets.py sample --exp E-0403) and sample/<id>-splash.png; cost.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const E401 = dir('E-0401'), E93 = dir('E-0393');
const { sheetPrompt, lineCm } = await import(path.join(E401, 'prompt.mjs'));
const { bossSplashPrompt } = await import(path.join(E401, 'demo-splash.mjs'));
const Q = JSON.parse(fs.readFileSync(path.join(here, 'quotas.json'), 'utf8'));
const NAMES = JSON.parse(fs.readFileSync(path.join(here, 'sample-names.json'), 'utf8')); // id -> { name, rim }: a plain name for a titled boss, the cast colour in words

const [mode, ...refs] = process.argv.slice(2);
const idOf = ref => ref.replace(':', '-');
function spec(ref) {
  const [slug, i] = ref.split(':'), r = JSON.parse(fs.readFileSync(path.join(here, 'table', slug + '.json'), 'utf8'))[+i];
  const p = JSON.parse(fs.readFileSync(path.join(here, 'poses', slug + '.json'), 'utf8'))[+i];
  if (p.name !== r.name) throw new Error(`${ref}: poses row ${p.name} is not ${r.name}`);
  const n = NAMES[idOf(ref)] ?? {}, cast = Q.types[slug].cast;
  return {
    ...r, name: n.name ?? r.name, colors: r.colors.map(c => c[0]), clothes: r.clothes === 'none' ? undefined : r.clothes,
    personality: r.personality.split(';')[0], poses: p.poses, splashLine: p.splash, enemyFace: true,
    rim: n.rim ?? `${cast[0].split(/ (crackle|light|glow|fire|flame|from|of)\b/)[0]} (${cast[1]})`,
    ...(n.fields ?? {}), // per-sample wording fixes (personality as traits, a natural weapon as its own), noted for the table's redo
  };
}
const out = path.join(here, 'sample'), raw = path.join(here, 'raw', 'sample');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(raw, { recursive: true });
const specs = Object.fromEntries(refs.map(r => [idOf(r), spec(r)]));
fs.writeFileSync(path.join(here, 'specs.json'), JSON.stringify({ _note: 'E-0403 sample specs (sample.mjs): table rows + poses, for the cutter', ...specs }, null, 1));
// A natural weapon is fought with, not carried (E-0393's gearLine; the merc splash line always says carrying).
const splashP = sp => bossSplashPrompt(sp, sp.splashLine).replace(/carrying ((its|her|his) own\b)/, 'fighting with $1');
// An attractive or cute monster is not called fearsome (point 298 tones; E-0401 handled only the cute look).
const sheetP = sp => { const t = sheetPrompt(sp, { splash: sp.rank === 'boss' ? 'solo' : false }); return !sp.people && ['attractive', 'cute'].includes(sp.tone) ? t.replace(/\ba fearsome /, 'a ') : t; };
for (const [id, sp] of Object.entries(specs)) {
  if (sp.rank === 'boss') fs.writeFileSync(path.join(out, `${id}-splash-prompt.txt`), splashP(sp));
  fs.writeFileSync(path.join(out, `${id}-sheet-prompt.txt`), sheetP(sp));
}
if (mode === 'prompts') process.exit(0);

const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');
const logCost = (tag, j) => { const l = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]'); l.push({ at: new Date().toISOString(), run: 'sample', tag, quality: 'medium', usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) }); fs.writeFileSync(costFile, JSON.stringify(l, null, 1)); };

async function splash(id, sp) {
  const f = path.join(out, `${id}-splash.png`);
  if (fs.existsSync(f)) return console.log('done already', id);
  const r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-image-2.5-sunburst', prompt: splashP(sp), size: '1024x1024', quality: 'medium', n: 1, background: 'transparent', output_format: 'png' }) });
  const j = await r.json();
  if (!j.data) return console.log('failed', id, JSON.stringify(j.error ?? j).slice(0, 300));
  fs.writeFileSync(f, Buffer.from(j.data[0].b64_json, 'base64')); logCost(id + '-splash', j);
  // E-0401 point 284: a figure touching the image edge (more than 6 px of alpha over 40 on an edge) is set aside and redrawn once.
  const edge = +execFileSync('python3', ['-c', `from PIL import Image; import numpy as np; a = np.asarray(Image.open('${f}').convert('RGBA'))[..., 3] > 40; print(int(a[0].sum() + a[-1].sum() + a[:, 0].sum() + a[:, -1].sum()))`], { encoding: 'utf8' }).trim();
  console.log('saved', id, 'splash $' + price(j.usage).toFixed(4), 'edge px', edge);
  if (edge > 6) { fs.renameSync(f, f.replace('.png', `-edge.png`)); return 'edge'; }
}
async function sheet(id, sp) {
  const dest = path.join(raw, `${id}-sheet.png`);
  if (fs.existsSync(dest)) return console.log('done already', id);
  const cm = lineCm(sp), t = path.join(E401, 'templates', `t-${cm}.png`);
  if (!fs.existsSync(t)) execFileSync('python3', [path.join(E93, 'make-template.py'), String(cm), t]);
  const fd = new FormData();
  fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', sheetP(sp)); fd.append('size', '1280x1024'); fd.append('quality', 'medium'); fd.append('n', '1');
  fd.append('background', 'transparent'); fd.append('output_format', 'png');
  const files = [t, ...(sp.rank === 'boss' ? [path.join(out, `${id}-splash.png`)] : []), path.join(E93, 'style-ref.png')];
  for (const f of files) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), path.basename(f));
  const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  const j = await r.json();
  if (!j.data) return console.log('failed', id, JSON.stringify(j.error ?? j).slice(0, 300));
  fs.writeFileSync(dest, Buffer.from(j.data[0].b64_json, 'base64')); logCost(id + '-sheet', j);
  console.log('saved', id, 'sheet $' + price(j.usage).toFixed(4));
}
await Promise.all(Object.entries(specs).map(async ([id, sp]) => {
  if (mode === 'splash' && sp.rank === 'boss') { if (await splash(id, sp) === 'edge') await splash(id, sp); }
  if (mode === 'sheet') await sheet(id, sp);
}));
