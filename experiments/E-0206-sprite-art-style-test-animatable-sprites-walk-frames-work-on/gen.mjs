// E-0206: one gpt-image-2 low images/edits call per (style, character): the character's current splash (E-0041) is the reference
// image; the model redraws the same character as a 10-cell animation sheet in one sprite style.
//   node gen.mjs <style> <char>      writes raw/<style>-<char>.png, raw/<style>-<char>.txt (prompt); cost appended to cost.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();

export const CHARS = {
  wolf: { who: 'a burly bara wolfkin warrior (furry all over: husky grey and white fur, white muzzle and chest, red leather chest harness, short red cape, brown leather pants, fur-cuffed boots) with an oversized two-handed greatsword; a grown adult man',
    attack: 'a two-handed greatsword swing to the right: (6) wind-up, blade raised back over the shoulder; (7) the strike, blade swept out to the right at full reach',
    work: 'mining with a two-handed pickaxe at a small rock at his right: (8) pickaxe raised high; (9) pickaxe striking the rock, a few chips flying' },
  alch: { who: 'a green-haired human alchemist woman (goggles on her head, purple long coat, brown corset top and shorts, purple thigh-high stockings, brown boots, potion flasks on her belt); a grown adult woman',
    attack: 'throwing a potion flask to the right: (6) wind-up, flask drawn back; (7) the throw, arm out to the right, flask just leaving the hand',
    work: 'brewing at a small bubbling cauldron at her right: (8) stirring with a long spoon, spoon to the left; (9) stirring, spoon to the right, a puff of green steam' },
};

export const STYLES = {
  hibit: { label: 'Hi-bit pixel art', line: 'Style: detailed 16-bit era pixel art sprites, like a modern hi-bit pixel RPG: every figure about 96 pixels tall drawn on a visible square pixel grid, a limited palette of about 24 colors, one dark outline around the figure, 2-3 shading steps per color, crisp hard pixels, no anti-aliasing, no blur, no gradients. Normal adult proportions about 6 heads tall.' },
  lobit: { label: 'Low-bit pixel art', line: 'Style: chunky low-resolution pixel art sprites: every figure only about 40 pixels tall drawn with big visible square pixels, a small palette of about 12 colors, a single dark outline, flat shading with one shadow tone, crisp hard pixels, no anti-aliasing, no blur. Readable silhouette first, tiny face details. Compact adult proportions about 4 heads tall.' },
  mini: { label: 'Chunky mini anime', line: 'Style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, but clearly a grown adult with an adult face and the same build (muscles, curves) as the reference. Thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.' },
  flat: { label: 'Clean flat anime', line: 'Style: clean anime game sprites at the same adult proportions as the reference splash, simplified for small size: a thick even dark outer outline, thin inner lines, flat colors with exactly one hard cel-shadow tone, no ink hatching, no texture, no painted shading, fewer small details (straps, folds, buckles merged into big shapes), bold readable silhouette.' },
  flat2: { label: 'Clean flat anime (tall)', line: 'Style: smooth clean vector-like anime game sprites, not pixel art, at the SAME tall adult proportions as the reference splash, about 7 heads tall: long legs, small head, the full adult body and build of the splash. Simplified for small size: a thick even dark outer outline, thin inner lines, flat colors with exactly one hard cel-shadow tone, no ink hatching, no texture, small details merged into big shapes, a bold readable silhouette.' },
  topview: { label: 'Top-view pawn', line: 'Style: simple top-down colony-sim pawns seen from high above at a steep three-quarter top-down angle: a big round head with the hair and face visible and a compact rounded body below it, short simple arms, tiny feet barely visible, a thick dark outline, flat colors with one shadow tone, very simple shapes like a board-game token. Small and readable.' },
};

export const prompt = (s, c) => `Use: an animation sprite sheet for a fantasy mercenary-management game: the character in the reference image (its full-body splash art), redrawn as small in-game sprites in a new style. Keep the identical character design: the same hair, face, fur or skin, outfit, colors and gear as the reference.
Subject: ${c.who}.
Layout: 10 cells in a grid of 5 columns and 2 rows, one sprite centered in each cell, with wide empty gaps between cells. All sprites share one scale and stand on one shared ground line just above the bottom of their cell, about 70% of the cell height tall, with a clear empty margin on all four sides; nothing crosses into another cell.
Top row, left to right: (1) idle, standing ready facing right; (2) (3) (4) a three-frame walk cycle to the right: (2) left leg forward, (3) passing, legs together, body slightly raised, (4) right leg forward; (5) hurt, flinching back from a blow from the right.
Bottom row, left to right: ${c.attack}; ${c.work}; (10) celebrate, one arm raised.
The frames of the walk, the attack and the work are animation frames: the same character at the same size and position, changing only the pose, so they loop when flipped through. All sprites face right. Every drawing has exactly two arms and two legs. Clothes whole in every pose.
${s.line}
Background: plain flat solid magenta (#FF00FF); the image holds only the ten figures, their tools and small effects.`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [sk, ck] = process.argv.slice(2);
  const s = STYLES[sk], c = CHARS[ck];
  if (!s || !c) { console.error('usage: node gen.mjs <' + Object.keys(STYLES).join('|') + '> <' + Object.keys(CHARS).join('|') + '>'); process.exit(1); }
  const p = prompt(s, c), tag = `${sk}-${ck}`, t0 = Date.now();
  fs.writeFileSync(path.join(here, 'raw', tag + '.txt'), p);
  const fd = new FormData();
  fd.append('model', 'gpt-image-2'); fd.append('prompt', p); fd.append('size', '2048x1024'); fd.append('quality', 'low');
  fd.append('image[]', new Blob([fs.readFileSync(path.join(here, 'raw/ref', ck + '.png'))], { type: 'image/png' }), 'ref.png');
  const r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  const j = await r.json();
  const u = j?.usage, img = u?.input_tokens_details?.image_tokens || 0;
  const cost = u ? (img * 8 + (u.input_tokens - img) * 5 + u.output_tokens * 30) / 1e6 : 0;
  const costFile = path.join(here, 'cost.json');
  const log = fs.existsSync(costFile) ? JSON.parse(fs.readFileSync(costFile, 'utf8')) : [];
  log.push({ at: new Date().toISOString(), tag, status: r.status, in: u?.input_tokens ?? null, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data });
  fs.writeFileSync(costFile, JSON.stringify(log, null, 2));
  if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 300).replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…')); process.exit(1); }
  fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
  console.log('ok', tag, '$' + cost.toFixed(4), (Date.now() - t0) / 1000 + 's');
}
