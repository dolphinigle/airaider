// E-0206 round 3 (designer, 2026-11-13: three rows, boxes filling the whole image, the splash boxed too, low and medium; also a low
// splash and the sprites as two separate prompts; "make sure its using the same prompt used to generate the original arts").
// The text reuses E-0041's sheet() sentences verbatim (prompt.mjs), its subject() and each spec's own poses; only the layout and
// the sprite style line are new. Sprite boxes, 3 rows of equal height:
//   top: idle, walk A, walk B, hurt (narrow) / middle: cheer, wind-up (narrow), strike (wide) / bottom: work A, work B (wide)
//   node gen3.mjs one <hibit|mini> <wolf|alch> <low|medium>   splash box (left two fifths, 1024x1536) + nine sprite boxes, 2560x1536
//     (round 3a ran this at 2048x1536 with the splash in the left third, tags r3-one-*; the designer: "the space you provide for the
//     splash art is way too narrow", so round 3b widens it, tags r3b-one-*)
//   node gen3.mjs one1024 <hibit|mini> <wolf|alch> <low|medium>   E-0041's 2048x1024: splash box left third (683x1024), sprites right (designer: "why 1536 height instead of the usual 1024?"), tags r3c-one-*
//   node gen3.mjs one3072 <hibit|mini> <wolf|alch> <low|medium>   3072x1024: a square 1024x1024 splash box on the left, the sprites in 2 rows on the
//     right (designer: "the splash taking a full 1024x1024 and the rest by the sprite"), tags r3d-one-*
//   SIZE=1024x1024 node gen3.mjs spritesref <hibit|mini> <wolf|alch>   the sprite sheet via images/edits with the square splash draw a as the
//     reference (designer: "try one more then with the splash supplied and in particular list the cost too"), tags r3-spritesref-*
//   node gen3.mjs splash <wolf|alch>                          E-0041's splash only, low, 1024x1536
//   node gen3.mjs sprites <hibit|mini> <wolf|alch>            the nine sprite boxes only, low, 1536x1536
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const E41 = path.join(here, '..', fs.readdirSync(path.join(here, '..')).find(d => d.startsWith('E-0041-')));
const { subject } = await import(path.join(E41, 'units.mjs'));
const { STYLE, RENDER_C } = await import(path.join(E41, 'prompt.mjs'));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const spec = (file, skill) => JSON.parse(fs.readFileSync(path.join(E41, 'specs', file), 'utf8')).find(s => s.skill === skill);
const SP = { wolf: spec('wolfkin-man.json', 'Two-handed'), alch: spec('human-woman.json', 'Alchemy') };
const SPRITE = {
  hibit: 'Sprites only: detailed 16-bit era pixel art, like a modern hi-bit pixel RPG: a visible square pixel grid, a limited palette, one dark outline around the figure, 2-3 shading steps per color, crisp hard pixels, no anti-aliasing, no blur; normal adult proportions about 6 heads tall.',
  mini: 'Sprites only: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash; a thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.',
};
// E-0041 prompt.mjs, verbatim (not exported there)
const LOW = { kneeling: 'about two thirds', crouching: 'about two thirds', sitting: 'a little over half' };
const splashSize = posture => LOW[posture] ? `drawn at a scale where, standing upright, a tall character would fill the panel's full height, so ${posture} here the figure fills only ${LOW[posture]} of that height` : 'large and filling it';
const hurtTears = (gender, furry) => gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his ${furry === true ? 'furry ' : furry === 'scales' ? 'scaled ' : ''}chest; if he is bare-chested, his straps, wraps and belts tear instead; more tears on sleeves, pant legs and outer layers, and the crotch stays covered`
  : 'sexy but safe for work: rips on sleeves, hems, the midriff, thighs and outer layers, and the bust and hips stay fully covered';
const useLine = sp => `Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry === true ? ' with kemono (furry) heroes' : ''}:`;
const who = sp => `Subject: ${subject(sp)}. The same character, identical design, drawn ten times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.${sp.furry === 'scales' ? '\nScales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.' : ''}`;
const splashLine = (sp, where) => `${where}: the whole body from head to feet inside the panel, ${splashSize(sp.posture)}, seen from a full-body distance with the camera near chest height and a clear band of empty background above the head and below the feet, the face fully visible and turned toward the viewer, the splash showing only the character, what they hold and their effects on the plain background; ${sp.poses.splash}.`;
const BOX = 'outlined with a thin solid cyan (#00FFFF) line, plain magenta inside';
const sprites = (sp, two) => `${two ? 'Sprite boxes: 2 rows of equal height. Top row: six narrow boxes. Bottom row: three wide boxes, each as wide as two narrow ones.' : 'Sprite boxes: 3 rows of equal height. Top row: four narrow boxes. Middle row: two narrow boxes, then one wide box as wide as two narrow ones. Bottom row: two wide boxes.'}
Top row, left to right: 1 idle, full body in three-quarter view facing right, ${sp.poses.idle}; 2 walk frame A, mid-stride walking to the right, the left leg forward and the right leg back; 3 walk frame B, mid-stride walking to the right, the right leg forward and the left leg back; 4 hurt by a blow from the right, ${sp.poses.hurt}, clothes torn and scuffed in this pose only (${hurtTears(sp.gender, sp.furry)})${two ? '' : '.\nMiddle row, left to right:'}${two ? ';' : ''} 5 celebrate, ${sp.poses.cheer}; 6 attack wind-up, the moment before the blow of the attack in box 7, weapon or arm drawn back${two ? '.\nBottom row, left to right:' : ';'} 7 (wide) attack to the right, ${sp.poses.attack}${two ? ';' : '.\nBottom row, left to right:'} 8 (wide) at their trade, frame A, the start of the motion: ${sp.poses.work}; 9 (wide) the same trade, frame B, the end of the motion, the same scene.
Walk A and B, the wind-up and the attack, and work A and B are animation frames: the same character at the same size, the body in the same spot inside its box, only the limbs, weapon and tool moving. In the wide boxes the character stands in the left half and the reach, tool, prop or effect fills the right half.
All nine sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, the standing height about 75% of the box height. Every box is self-contained: the character and everything in their pose fit whole inside that one box; nothing touches or crosses a box line; for example, a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.
Every sprite shows the whole body, head to feet. Every drawing of the character has exactly two arms and two legs. Any other person in a pose (a patient, a customer, a rival) is drawn as a plain dark silhouette. In every pose except hurt, the clothes are whole and undamaged.`;
const BG = 'Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their tools and their spell effects.';

function prompt(mode, st, sp) {
  if (mode === 'splash') return `${useLine(sp)} a full-body splash.
${who(sp).replace(' drawn ten times', ' drawn once').replace('The same character, identical design, drawn once. ', '')}
${splashLine(sp, 'Splash')}
${STYLE}
${RENDER_C}
Background: plain flat solid magenta (#FF00FF); the image holds only the figure, what they hold and their effects.`;
  if (mode === 'sprites' || mode === 'spritesref') return `${mode === 'spritesref' ? 'The reference image is this character\'s splash art: draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.\n' : ''}${useLine(sp)} nine in-battle and at-work sprites for a side-view auto-battler and a colony base.
${who(sp).replace('drawn ten times', 'drawn nine times')}
Layout: the whole image is divided into nine boxes that fill it edge to edge, each ${BOX}, separated by thin magenta gaps.
${sprites(sp)}
${STYLE}
${SPRITE[st]}
${BG}`;
  return `${useLine(sp)} a full-body splash plus nine in-battle and at-work sprites for a side-view auto-battler and a colony base.
${who(sp)}
Layout: the whole image is divided into ten boxes that fill it edge to edge, each ${BOX}, separated by thin magenta gaps. ${mode === 'one3072' ? 'The left third of the image is one square box holding the splash; the right two thirds hold the nine sprite boxes.' : mode === 'one1024' ? 'The left third of the image is one tall box holding the splash; the right two thirds hold the nine sprite boxes.' : 'The left two fifths of the image is one tall box holding the splash; the right three fifths hold the nine sprite boxes.'}
${splashLine(sp, mode === 'one3072' ? 'Splash (the square left box)' : 'Splash (the tall left box)')}
${sprites(sp, mode === 'one3072')}
${STYLE}
${RENDER_C}
${SPRITE[st]} The splash keeps the style above; the sprites are the same character drawn small in the sprite style.
${BG}`;
}

const args = process.argv.slice(2), mode = args[0];
let st, ck, q = process.env.QUALITY || 'low'; // QUALITY overrides for splash/sprites (price check, 2026-11-13)
if (mode === 'one' || mode === 'one1024' || mode === 'one3072') [, st, ck, q] = args; else if (mode === 'sprites' || mode === 'spritesref') [, st, ck] = args; else if (mode === 'splash') [, ck] = args;
if (!['one', 'one1024', 'one3072', 'splash', 'sprites', 'spritesref'].includes(mode) || !SP[ck] || (mode !== 'splash' && !SPRITE[st]) || !['low', 'medium'].includes(q)) { console.error('usage: see header'); process.exit(1); }
const size = process.env.SIZE || { one3072: '3072x1024', one1024: '2048x1024', one: '2560x1536', splash: '1024x1536', sprites: '1536x1536', spritesref: '1024x1024' }[mode]; // SIZE overrides (designer: "can you try 1024 x 1024 for the splash art")
const tag = `${mode === 'one' ? 'r3b' : mode === 'one1024' ? 'r3c' : mode === 'one3072' ? 'r3d' : 'r3'}-${mode.startsWith('one') ? 'one' : mode}-${[st, ck, mode.startsWith('one') ? q : null].filter(Boolean).join('-')}${process.env.SIZE ? '-' + process.env.SIZE : ''}${process.env.TAG ? '-' + process.env.TAG : ''}`;
const p = prompt(mode, st, SP[ck]);
fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
if (process.env.DRY) { console.log(p); process.exit(0); }
const t0 = Date.now();
let r;
if (mode === 'spritesref') {
  const fd = new FormData();
  fd.append('model', 'gpt-image-2'); fd.append('prompt', p); fd.append('size', size); fd.append('quality', q);
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw', `r3-splash-${ck}-1024x1024-a.png`))], { type: 'image/png' }), 'splash.png');
  r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
} else r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
  body: JSON.stringify({ model: 'gpt-image-2', prompt: p, size, quality: q, n: 1 }) });
const j = await r.json();
const u = j?.usage, imgIn = u?.input_tokens_details?.image_tokens || 0, cost = u ? ((u.input_tokens - imgIn) * 5 + imgIn * 8 + u.output_tokens * 30) / 1e6 : 0;
const costFile = path.join(here, 'cost.json');
const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
log.push({ at: new Date().toISOString(), tag, size, quality: q, status: r.status, in: u?.input_tokens ?? null, imgIn, usage: u ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', tag, size, q, 'out', u.output_tokens, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
