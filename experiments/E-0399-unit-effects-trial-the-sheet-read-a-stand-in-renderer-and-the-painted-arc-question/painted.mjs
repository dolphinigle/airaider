// E-0399 step 3, the painted-arc question (Unit Effects System part 13; D-1103 points 250, 255): three E-0393 foe sheets drawn twice
// with the new sprite-prompt lines, once allowing one slight plain motion arc ("slight") and once with no painted effect at all
// ("clean"); projectiles, breath, waves and bursts are left out of both (code draws them). Direct, not Batch: a trial (D-0587).
// E-0393's prompt, specs, template and style strip are reused as they are; only the pose lines and four added lines change.
//   node painted.mjs prompts <slug>      print one rendered prompt
//   node painted.mjs draw [<slug> ...]   draw (all six when none given) into raw/painted/<slug>-sheet.png; costs to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const E93 = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find((d) => d.startsWith('E-0393-')));
const { sheetPrompt, lineCm } = await import(path.join(E93, 'foe-prompt.mjs'));
const BASE = JSON.parse(fs.readFileSync(path.join(E93, 'specs.json'), 'utf8'));
const MODEL = 'gpt-image-2.5-sunburst', Q = 'medium';

// the poses with their painted effects taken out (the reach and the release kept); SLIGHT adds one thin plain arc to the swing
const POSES = {
  greenskins: {
    attack: 'a lunge to the right, front foot stamped forward, the cleaver-axe swung level in both hands at full reach, past the end of its swing',
    castWindup: 'feet planted apart, a round clay fire bomb held up at head height in his left hand, its fuse sparking, the cleaver-axe upright in his right hand',
    cast: 'feet planted apart, the left arm thrown forward at full reach, the hand just opened as the clay bomb leaves it, the bomb a hand-width past the fingers, the cleaver-axe in his right hand',
    arc: 'behind the cleaver-axe',
  },
  skeletons: {
    attack: 'a lunge to the right, front foot forward, the shield tucked to the chest, the short sword thrust straight out right at full reach',
    castWindup: 'feet apart, the shield held low on the left arm, the sword raised upright before the face in the right hand',
    cast: 'feet apart, the sword swept forward to the right at full reach, pointing at the enemy, the shield on the left arm',
    arc: 'behind the sword',
  },
  dragons: {
    attack: 'lunging right on its hind legs, wings folded, the right clawed foreleg swiped out at full reach, jaws snapping',
    castWindup: 'on its hind legs, wings folded tight, the head and neck drawn back upright, chest swelling, jaws parted',
    cast: 'on its hind legs, neck thrust forward to the right, jaws open wide as if roaring, the throat stretched',
    arc: 'behind the swiping claws',
  },
};
const LINES = (v, arc) => [
  'Every held weapon, tool, focus or shield is drawn whole in every box, in a clear silhouette, never cut off by the box or hidden behind the body.',
  'The move reads in the pose: the wind-up drawn pulled back and loaded, the attack at full extension past the end of its swing, the cast with the casting hand, mouth or focus thrust forward and clear of the body.',
  v === 'slight'
    ? `Effects stay slight: in the attack box only, one thin, faint motion arc in plain white ${arc}; nothing else is painted: no coloured trails, fire, glows, rings, waves, bursts, flying projectiles or breath streams (the game draws those).`
    : 'No effects are painted at all: no motion arcs or trails, no fire, glows, rings, waves, bursts, flying projectiles or breath streams (the game draws every effect).',
  'Gear is drawn where it is worn: a charm at the neck, bombs and flasks at the belt.',
];
const SPECS = {};
for (const [t, p] of Object.entries(POSES)) for (const v of ['slight', 'clean']) {
  const sp = structuredClone(BASE[t]);
  sp.poses = { ...sp.poses, attack: p.attack + (v === 'slight' ? `, one thin faint white motion arc ${p.arc}` : ''), castWindup: p.castWindup, cast: p.cast };
  SPECS[`${t}-${v}`] = { ...sp, _variant: v, _arc: p.arc };
}
// the cutter (v5/scripts/cut-foe-sheets.py --exp E-0399) reads specs.json by slug
fs.writeFileSync(path.join(here, 'specs.json'), JSON.stringify(Object.fromEntries(Object.entries(SPECS).map(([k, v]) => [k, v])), null, 1));
// E-0393's shared lines still ask for painted effects ("the reach, projectile or spell fills the right half", "a burst just leaving
// the hand", "small effects"); those clauses are reworded here so the two variants differ only in the arc
const unpaint = (t) => t
  .replace('the reach, projectile or spell fills the right half', 'the reach fills the right half')
  .replace(' and an effect is drawn short, a burst just leaving the hand or weapon.', '.')
  .replace('the figures, their gear and small effects.', 'the figures and their gear.');
const prompt = (id) => [unpaint(sheetPrompt(SPECS[id])), ...LINES(SPECS[id]._variant, SPECS[id]._arc)].join('\n');

const [mode, ...ids0] = process.argv.slice(2);
if (mode === 'prompts') { console.log(prompt(ids0[0])); process.exit(0); }
if (mode !== 'draw') { console.error('usage: node painted.mjs prompts <slug> | draw [<slug> ...]'); process.exit(1); }
const KEY = fs.readFileSync('/home/irvan/airaider/.env', 'utf8').match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
const dir = path.join(here, 'raw', 'painted'); fs.mkdirSync(dir, { recursive: true });
const price = (u) => { const i = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - i) * 5 + i * 8 + u.output_tokens * 30) / 1e6 : 0; };
const costFile = path.join(here, 'cost.json');
const template = (sp) => { const f = path.join(E93, 'templates', `t-${lineCm(sp)}.png`); if (!fs.existsSync(f)) execFileSync('python3', [path.join(E93, 'make-template.py'), String(lineCm(sp)), f]); return f; };
const draw = async (id) => {
  const sp = SPECS[id], fd = new FormData();
  fd.append('model', MODEL); fd.append('prompt', prompt(id)); fd.append('size', '1280x1024'); fd.append('quality', Q);
  fd.append('image[]', new Blob([fs.readFileSync(template(sp))], { type: 'image/png' }), 'template.png');
  fd.append('image[]', new Blob([fs.readFileSync(path.join(E93, 'style-ref.png'))], { type: 'image/png' }), 'style.png');
  fs.writeFileSync(path.join(dir, `${id}-input-prompt.txt`), prompt(id));
  for (let i = 0; ; i++) {
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
    const t = await r.text();
    if (!r.ok) { if ((r.status === 429 || r.status >= 500) && i < 3) { await new Promise((res) => setTimeout(res, 6000 * (i + 1))); continue; } throw new Error(`${r.status} ${t.slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')}`); }
    const j = JSON.parse(t);
    fs.writeFileSync(path.join(dir, `${id}-sheet.png`), Buffer.from(j.data[0].b64_json, 'base64'));
    return { id, usage: j.usage, cost: +price(j.usage).toFixed(5) };
  }
};
const ids = ids0.length ? ids0 : Object.keys(SPECS).filter((id) => !fs.existsSync(path.join(dir, `${id}-sheet.png`)));
const res = await Promise.allSettled(ids.map(draw));
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
res.forEach((x, i) => {
  if (x.status === 'rejected') return console.log('FAILED', ids[i], String(x.reason).slice(0, 300));
  log.push({ at: new Date().toISOString(), run: 'painted', tag: x.value.id, quality: Q, direct: true, usage: x.value.usage ?? null, cost: x.value.cost });
  console.log('drawn', x.value.id, '$' + x.value.cost);
});
fs.writeFileSync(costFile, JSON.stringify(log, null, 1)); // written once, after every call (E-0398: concurrent writes lost an entry)
console.log('painted run $' + log.filter((l) => l.run === 'painted').reduce((s, l) => s + l.cost, 0).toFixed(4));
