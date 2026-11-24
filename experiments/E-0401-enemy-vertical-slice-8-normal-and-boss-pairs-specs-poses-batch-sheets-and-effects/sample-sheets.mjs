// E-0401 sample sheets (D-1103 point 277: "next pls give me sample of the sprites for 8, 4 boss 4 non boss."): four bosses drawn from
// their demo splashes (a splash alone, point 275; the long spitter's A redesign, point 276) and four normal foes, all with the enemy
// face line; direct calls like the demo.   node sample-sheets.mjs prompts | run [ids...]   -> sample/<id>-sheet.png, sample/<id>-prompt.txt
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { sheetPrompt, lineCm } from './prompt.mjs';
import { DEMO, specOf } from './demo-splash.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const E93 = path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith('E-0393-')));
const SPECS = JSON.parse(fs.readFileSync(path.join(here, 'specs.json'), 'utf8'));
const out = path.join(here, 'sample'); fs.mkdirSync(out, { recursive: true });

// The long spitter's A redesign (an acid serpent) needs its own sheet poses: the spec's were written for the stalk with three mouths.
const SERPENT_POSES = {
  idle: 'coiled on its acid pool, the body raised in an S like a cobra, the hood half spread, the head facing right, the maw shut',
  hurt: 'the coils jolted back to the left, a dent in its right side, droplets flying, the head thrown back, the eyes squeezed shut',
  cry: 'reared up tall on its coils, the hood flared wide, the maw gaping open in a hiss toward the right',
  kneel: 'slumped low over its coils, the hood folded, the head drooping to the right, the maw half open, still glaring right',
  windup: 'coiled low, the neck drawn back to the left like a spring, the hood flared, the maw shut, the throat swollen',
  attack: 'the head and neck struck forward to the right at full reach, the maw wide open, the coils stretched out behind',
  corpse: 'the coils collapsed in a low heap in a spilled green puddle, the head lying across them, the hood folded, the bones in the puddle, the eyes blank',
  castWindup: 'reared up on its coils, the hood flared wide, the head tilted back, the throat swollen full of acid',
  cast: 'leaned forward to the right over its coils, the maw wide open toward the enemy, the hood flared wide',
};
// The rose bud stays a cute creature (point 276 allows cute) but an enemy: spiteful, not cheerful.
const BUD = { look: 'A cute, appealing creature design: small and round with a clear silhouette, and a spiteful little temper; no gore.',
  personality: 'mischievous, clingy, spiteful', face: 'two big round glossy eyes and a small mouth',
  body: SPECS['sl-bud'].body + ', able to stretch out a short jelly tendril',
  poses: { ...SPECS['sl-bud'].poses, windup: 'on its base, squashed low and leaned back, a short jelly tendril drawn back', attack: 'on its base, a short jelly tendril lashed out to the right at full reach, slapping', idle: 'sitting on its flat jelly base, the buds on top swaying, a smug little scowl, the eyes on the right', cry: 'on its base, stretched up tall, the buds standing up straight, the mouth open in a squeaky battle cry' } };

const SAMPLE = {
  'gs-warchief': { splash: 'gs-warchief' },
  'iq-grandinquisitor': { splash: 'iq-grandinquisitor' },
  'sl-longspitter-a': { splash: 'sl-longspitter-a', spec: { look: DEMO['sl-longspitter-a'].look, spriteShape: 'the creature\'s own long, sleek proportions, the same shape and build as described, with a strong, dangerous silhouette;', poses: { ...SPECS['sl-longspitter'].poses, ...SERPENT_POSES } } },
  'sl-queen': { splash: 'sl-queen' },
  'gs-bruiser': {}, 'gs-bomber': {}, 'iq-shield': {}, 'sl-bud': { spec: BUD },
  // Point 281: a dragon in place of a slime (E-0393's red drake as a normal foe, its painted fire taken out of the poses; specs.json dr-drake).
  'dr-drake': {},
  'dr-elder': { splash: 'dr-elder' }, // point 283: the dragon boss, its sheet from its splash
};
const spec = id => { const sp = { ...(DEMO[id] ? specOf(id) : SPECS[id]), enemyFace: true, ...(SAMPLE[id].spec ?? {}) }; return { ...sp, personality: sp.personality.split(';')[0] }; };
const prompt0 = id => sheetPrompt(spec(id), { splash: SAMPLE[id].splash ? 'solo' : false });
// The background diagnosis (point 278): variant B moves the Background line to the end and states it firmly.
const BG_LAST = 'Background: inside every box the template\'s plain flat solid magenta (#FF00FF) is kept exactly, one even colour edge to edge, with no gradient, glow, light, scenery or shading; the image holds only the boxes, the figures and their gear.';
const bgLast = t => [...t.split('\n').filter(l => !l.startsWith('Background:')), BG_LAST].join('\n');
const VARIANT = process.env.VARIANT ?? '';
// Variant C: B, and the splash reference takes the character from the splash but not its light or background.
const refOnly = t => t.replace("with the same face, hair, skin, outfit, colors and gear.", "with the same face, hair, skin, outfit, colors and gear; take only the character from it, not its lighting, rim light or background.");
// Variant D: B with no splash image (text only, like a normal foe); E: C with the splash shrunk to 384 x 576 (a small reference).
const noSplash = id => VARIANT === 'D';
// Variant Y: X with the Background line asking for transparency, not magenta (the API returns the alpha).
const BG_CLEAR = 'Background: transparent inside every box, nothing behind the figures; the image holds only the box lines, the figures and their gear.';
const clearBg = t => [...t.split('\n').filter(l => !l.startsWith('Background:')), BG_CLEAR].join('\n');
const prompt = id => VARIANT.startsWith('Y') ? clearBg(prompt0(id)) : VARIANT === 'B' || VARIANT === 'T' || VARIANT.startsWith('S') || VARIANT.startsWith('K') || VARIANT.startsWith('X') ? bgLast(prompt0(id)) : VARIANT === 'C' || VARIANT === 'E' ? refOnly(bgLast(prompt0(id)))
  : VARIANT === 'D' ? bgLast(sheetPrompt(spec(id), { splash: false })) : prompt0(id);
// Variant S (point 281): T and the splash scaled to the template's height (683 x 1024), so neither input outweighs the other.
const splashFile = id => { const f = path.join(here, 'demo', `${SAMPLE[id].splash}.png`);
  if (VARIANT.startsWith('S')) { const g = path.join(out, `h1024-${SAMPLE[id].splash}.png`); if (!fs.existsSync(g)) execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}').resize((683, 1024), Image.LANCZOS).save('${g}')`]); return g; }
  // Variant K: T with the splash keyed out (the character alone on transparency, demo/<id>-cut.png), no painted backdrop to copy.
  if (VARIANT.startsWith('K')) return path.join(here, 'demo', `${SAMPLE[id].splash}-cut.png`);
  if (VARIANT !== 'E') return f;
  const g = path.join(out, `small-${SAMPLE[id].splash}.png`); if (!fs.existsSync(g)) execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}').resize((384, 576), Image.LANCZOS).save('${g}')`]); return g; };

const mode = process.argv[2], only = process.argv.slice(3), ids = only.length ? only : Object.keys(SAMPLE);
const tag = id => VARIANT ? `diag-${VARIANT}-${id}` : id;
for (const id of ids) fs.writeFileSync(path.join(out, `${tag(id)}-prompt.txt`), prompt(id));
if (mode === 'run') {
  const env = fs.readFileSync('/home/irvan/airaider/.env', 'utf8');
  const KEY = env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  const price = u => { const imgIn = u?.input_tokens_details?.image_tokens || 0; return u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0; };
  const costFile = path.join(here, 'cost.json');
  // Variant T (point 279, the root cause): B with the template sent at the output size (1280 x 1024, nearest-neighbour), not 640 x 512.
  const template = sp => {
    const cm = lineCm(sp), f = path.join(here, 'templates', `t-${cm}.png`);
    if (!fs.existsSync(f)) execFileSync('python3', [path.join(E93, 'make-template.py'), String(cm), f]);
    if (VARIANT !== 'T' && !VARIANT.startsWith('S') && !VARIANT.startsWith('K')) return f;
    const g = path.join(here, 'templates', `t-${cm}-full.png`);
    if (!fs.existsSync(g)) execFileSync('python3', ['-c', `from PIL import Image; Image.open('${f}').resize((1280, 1024), Image.NEAREST).save('${g}')`]);
    return g;
  };
  await Promise.all(ids.map(async id => {
    const dest = path.join(out, `${tag(id)}-sheet.png`);
    if (fs.existsSync(dest)) return console.log('done already', id);
    const fd = new FormData();
    fd.append('model', 'gpt-image-2.5-sunburst'); fd.append('prompt', prompt(id)); fd.append('size', '1280x1024'); fd.append('quality', 'medium'); fd.append('n', '1');
    // Variant X (point 281): the API's transparent background, so no key colour is asked of the model at all.
    if (!VARIANT || VARIANT.startsWith('X') || VARIANT.startsWith('Y')) { fd.append('background', 'transparent'); fd.append('output_format', 'png'); }
    const files = [template(spec(id)), ...(SAMPLE[id].splash && !noSplash(id) ? [splashFile(id)] : []), path.join(E93, 'style-ref.png')];
    for (const f of files) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), path.basename(f));
    const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
    const j = await r.json();
    if (!j.data) return console.log('failed', id, JSON.stringify(j.error ?? j).slice(0, 300));
    fs.writeFileSync(dest, Buffer.from(j.data[0].b64_json, 'base64'));
    const log = JSON.parse(fs.existsSync(costFile) ? fs.readFileSync(costFile, 'utf8') : '[]');
    log.push({ at: new Date().toISOString(), run: 'sample', tag: tag(id), quality: 'medium', usage: j.usage ?? null, cost: +price(j.usage).toFixed(5) });
    fs.writeFileSync(costFile, JSON.stringify(log, null, 1));
    console.log('saved', id, '$' + price(j.usage).toFixed(4));
  }));
}
