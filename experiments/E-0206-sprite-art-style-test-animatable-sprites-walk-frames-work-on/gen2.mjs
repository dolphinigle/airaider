// E-0206 round 2 (designer, 2026-11-13: two-frame walk; splash and all sprites in one query; boxes against clipping; wide cells
// for strike and work; hi-bit pixel or mini anime). Nine sprites in boxed cells: top row six narrow boxes (idle, walk A, walk B,
// hurt, cheer, wind-up), bottom row three wide boxes (strike, work A, work B).
//   node gen2.mjs one <hibit|mini> <wolf|alch>   generations: the splash (E-0041's splash lines, its style) + nine sprites, 3072x1024
//   node gen2.mjs ref <hibit|mini> <wolf|alch>   edits: the existing E-0041 splash as reference, nine sprites only, 2048x1024
// Writes raw/r2-<mode>-<style>-<char>.png and .txt (prompt); cost appended to cost.json.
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
export const CHARS = {
  wolf: { sp: spec('wolfkin-man.json', 'Two-handed'),
    windup: 'attack wind-up: the greatsword raised back over his shoulder in both hands',
    strike: 'attack strike: the greatsword swept out to the right at full reach in both hands, a short slash trail',
    workA: 'mining: a two-handed pickaxe raised high above a small rock at his right',
    workB: 'mining: the pickaxe striking the rock at his right, a few chips flying',
    hurt: 'his harness straps snapped and his pants torn, his furry chest bare' },
  alch: { sp: spec('human-woman.json', 'Alchemy'),
    windup: 'attack wind-up: a bubbling flask drawn back behind her head',
    strike: 'attack throw: her arm out to the right at full reach, the flask just leaving her hand with a short green trail',
    workA: 'brewing at a small bubbling cauldron at her right, stirring with a long spoon tilted left',
    workB: 'brewing at the same cauldron, the spoon tilted right, a puff of green steam',
    hurt: 'rips on her sleeves, hems and stockings; the bust and hips stay fully covered' },
};
export const SPRITE = {
  hibit: 'Sprite style: detailed 16-bit era pixel art, like a modern hi-bit pixel RPG: each sprite about 96 pixels tall on a visible square pixel grid, a limited palette, one dark outline around the figure, 2-3 shading steps per color, crisp hard pixels, no anti-aliasing, no blur. Normal adult proportions about 6 heads tall.',
  mini: 'Sprite style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash. Thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.',
};
const LOW = { kneeling: 'about two thirds', crouching: 'about two thirds', sitting: 'a little over half' };
const splashSize = p => LOW[p] ? `drawn at a scale where, standing upright, a tall character would fill the panel's full height, so ${p} here the figure fills only ${LOW[p]} of that height` : 'large and filling it';

const boxes = (where) => `${where} nine sprites, each drawn inside its own box: a rectangle outlined with a thin solid cyan (#00FFFF) line, plain magenta inside. The boxes sit in 2 rows and never touch each other: a clear magenta gap between every two boxes and around the outside. Top row: six narrow boxes of equal size. Bottom row: three wide boxes, each as wide as two narrow boxes.
Every sprite, with its weapon, tool, prop and effect, stays fully inside its own box with a clear empty margin; nothing touches or crosses a box line. All nine sprites share one scale: the character's standing height is about 60% of the box height, feet on a ground line just above the box's bottom line.
Top row, left to right: (1) idle, standing ready facing right; (2) walk frame A: mid-stride to the right, left leg forward, right leg back; (3) walk frame B: mid-stride to the right, right leg forward, left leg back; (4) hurt, flinching back from a blow from the right, clothes torn and scuffed in this sprite only (${'HURT'}); (5) celebrate, one arm raised; (6) ${'WINDUP'}.
Bottom row, left to right (wide boxes): (7) ${'STRIKE'}; (8) ${'WORKA'}; (9) ${'WORKB'}.
The two walk frames, the wind-up and the strike, and the two work frames are animation frames: the same character at the same size, the body in the same spot inside its box, only the limbs, weapon and tool moving, so they loop when flipped through. In the wide boxes the character stands in the left half, facing right, and the reach, tool, prop or effect fills the right half. All sprites face right. Every drawing has exactly two arms and two legs. In every sprite except hurt, the clothes are whole.`;
const fill = (s, c) => s.replace('HURT', c.hurt).replace('WINDUP', c.windup).replace('STRIKE', c.strike).replace('WORKA', c.workA).replace('WORKB', c.workB);

export function prompt(mode, st, ck) {
  const c = CHARS[ck], sp = c.sp;
  if (mode === 'one') return fill(`Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry === true ? ' with kemono (furry) heroes' : ''}: a full-body splash plus nine small animation sprites for a side-view auto-battler and a colony base.
Subject: ${subject(sp)}. The same character, identical design, drawn ten times. They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.
Layout: the left third of the image holds the splash, with no box; the right two thirds hold the sprites.
Splash (left third): the whole body from head to feet inside the panel, ${splashSize(sp.posture)}, seen from a full-body distance with the camera near chest height and a clear band of empty background above the head and below the feet, the face fully visible and turned toward the viewer, the splash showing only the character, what they hold and their effects on the plain background; ${sp.poses.splash}.
${boxes('Sprites (right two thirds):')}
The splash and the sprites use two different styles:
Splash style: ${STYLE.replace(/^Style: /, '')}
${RENDER_C}
${SPRITE[st]}
Background: plain flat solid magenta (#FF00FF) everywhere outside the figures and the cyan box lines.`, c);
  return fill(`Use: an animation sprite sheet for a fantasy mercenary-management game: the character in the reference image (its full-body splash art), redrawn as small in-game sprites in a new style. Keep the identical character design: the same hair, face, fur or skin, outfit, colors and gear as the reference.
Subject: ${subject(sp)}. A grown adult with a mature adult face.
${boxes('Layout: the whole image holds')}
${SPRITE[st]}
Background: plain flat solid magenta (#FF00FF) everywhere outside the figures and the cyan box lines.`, c);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mode, st, ck] = process.argv.slice(2);
  if (!['one', 'ref'].includes(mode) || !SPRITE[st] || !CHARS[ck]) { console.error('usage: node gen2.mjs <one|ref> <hibit|mini> <wolf|alch>'); process.exit(1); }
  const p = prompt(mode, st, ck), tag = `r2-${mode}-${st}-${ck}`, size = mode === 'one' ? '3072x1024' : '2048x1024', t0 = Date.now();
  fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
  if (process.env.DRY) { console.log(p); process.exit(0); }
  let r;
  if (mode === 'one') r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: 'gpt-image-2', prompt: p, size, quality: 'low', n: 1 }) });
  else {
    const fd = new FormData();
    fd.append('model', 'gpt-image-2'); fd.append('prompt', p); fd.append('size', size); fd.append('quality', 'low');
    fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/ref', ck + '.png'))], { type: 'image/png' }), 'ref.png');
    r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  }
  const j = await r.json();
  const u = j?.usage, img = u?.input_tokens_details?.image_tokens || 0;
  const cost = u ? (img * 8 + (u.input_tokens - img) * 5 + u.output_tokens * 30) / 1e6 : 0;
  const costFile = path.join(here, 'cost.json');
  const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push({ at: new Date().toISOString(), tag, size, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
  fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
  fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', tag, size, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
}
