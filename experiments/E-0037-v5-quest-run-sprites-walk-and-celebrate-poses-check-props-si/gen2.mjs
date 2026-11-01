// E-0037 run 2 (designer: "the images are worste then before though? ... what if you make it larger? pls experiment until we have a good one. use the wolf for baseline"):
// the wolf only, gpt-image-2 low. Variants:
//   four <size> <tag>        the E-0035/D-0314 four-figure prompt verbatim (the baseline)
//   six <size> <tag>         run 1's six-figure prompt (splash + idle, walk, attack, hurt, celebrate)
//   extra <sheet.png> <size> <tag>   a second call: walk + celebrate, drawn from a four-figure sheet as the reference image (images/edits)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const env = fs.readFileSync(path.resolve(here, '../../.env'), 'utf8');
const KEY = process.env.OPENAI_API_KEY || env.match(/^OPENAI_API_KEY=(.*)$/m)?.[1].trim();
const WOLF = 'a handsome, burly, heavily muscled wolfkin mercenary (bara build: broad chest, thick arms and thighs), silver-grey fur with a white chest, a confident fanged grin, a sleeveless open-chested crimson battle coat with gold trim, a wide belt, fitted dark shorts and armored boots, a curved sabre';
const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.`;
const FOUR = `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus three in-battle sprites.
Subject: ${WOLF}. The same character, identical design, drawn four times in a row with wide empty gaps between them:
1 (left, tallest, filling the full image height): splash art, a dynamic action pose leaping toward the viewer, with bright light streaks and sparks.
2: battle sprite, idle, full body in three-quarter view facing right, standing ready with the sabre lowered.
3: battle sprite, attack, slashing the sabre forward to the right.
4: battle sprite, hurt, guarding with the sabre raised in front of the chest, braced against a blow from the right.
Sprites 2 to 4 share one scale and baseline, each about 70% of the image height, with a wide empty margin on every side.
${STYLE}
Background: plain flat solid magenta (#FF00FF); the image holds only the four figures and the splash's effects.`;
const SIX = `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus five in-battle sprites for a side-view auto-battler.
Subject: ${WOLF}. The same character, identical design, drawn six times in a row with wide empty gaps between them:
1 (left, tallest, filling the full image height): splash art, a dynamic action pose toward the viewer, with bright light streaks and sparks.
2: battle sprite, idle, full body in three-quarter view facing right, standing ready.
3: battle sprite, walk, mid-stride walking to the right, one leg forward.
4: battle sprite, attack, striking forward to the right.
5: battle sprite, hurt, flinching back from a blow from the right.
6: battle sprite, celebrate, cheering in victory with the weapon raised high.
Sprites 2 to 6 share one scale and baseline, each about 65% of the image height, with a wide empty margin on every side.
${STYLE}
Background: plain flat solid magenta (#FF00FF); the image holds only the six figures and the splash's effects.`;
const EXTRA = `Use: two more in-battle sprites for the character in the reference sheet, for a side-view auto-battler.
Subject: the exact character from the reference image: same face, fur, coat, belt, shorts, boots and sabre, same proportions, same line and coloring. Drawn twice in a row with a wide empty gap between them:
1 (left): battle sprite, walk, full body in three-quarter view, mid-stride walking to the right, one leg forward, sabre held low.
2 (right): battle sprite, celebrate, full body, cheering in victory with the sabre raised high.
Both at the same scale as the reference's battle sprites, about 70% of the image height, sharing one baseline, with a wide empty margin on every side.
${STYLE.replace(' and a strong rim light on the splash', '')}
Background: plain flat solid magenta (#FF00FF); the image holds only the two figures.`;
// grid (designer, 2026-11-02: "alternatively make the sprite 2d, eg one big splash art at left, then the sprites are in grid of 3x2")
const GRID = `Use: one character's art sheet for a Japanese anime mobile gacha game with kemono (furry) heroes: a splash portrait plus six in-battle sprites for a side-view auto-battler.
Subject: ${WOLF}. The same character, identical design, drawn seven times.
Layout: the left third of the image holds the splash; the right two thirds hold the six sprites in a grid of 3 columns and 2 rows, one sprite centered in each cell, with wide empty gaps between cells.
Splash (left third, filling its full height): a dynamic action pose toward the viewer, with bright light streaks and sparks.
Top row, left to right: 1 idle, full body in three-quarter view facing right, standing ready; 2 walk, mid-stride walking to the right, one leg forward; 3 attack, striking forward to the right.
Bottom row, left to right: 4 hurt, flinching back from a blow from the right; 5 celebrate, cheering in victory with the weapon raised high; 6 down, kneeling on one knee, beaten and exhausted.
All six sprites share one scale, each standing on its cell's bottom edge, the tallest about 85% of the cell height, every sprite whole inside its own cell.
${STYLE}
Background: plain flat solid magenta (#FF00FF); the image holds only the seven figures and the splash's effects.`;
// run 4 (designer, 2026-11-02: "instead of downed pose, the last pose should be a WORKING pose i think. eg pick their strongest non battle skill (eg doctoring) then picture them doing that"): the wolf's best work skill is Smithing
const GRIDW = GRID.replace('5 celebrate, cheering in victory with the weapon raised high; 6 down, kneeling on one knee, beaten and exhausted.',
  '5 celebrate, cheering in victory with the weapon raised high; 6 working at his trade, smithing: hammering a glowing blade on a small anvil, side view facing right.').replace('the seven figures', 'the seven figures, the anvil');
const [kind, a1, a2, a3] = process.argv.slice(2);
let r, tag, size;
if (kind === 'extra') {
  [size, tag] = [a2, a3];
  const fd = new FormData();
  fd.append('model', 'gpt-image-2'); fd.append('prompt', EXTRA); fd.append('size', size); fd.append('quality', 'low');
  fd.append('image[]', new Blob([fs.readFileSync(a1)], { type: 'image/png' }), 'ref.png');
  r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
} else {
  [size, tag] = [a1, a2];
  r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
    body: JSON.stringify({ model: 'gpt-image-2', prompt: kind === 'four' ? FOUR : kind === 'grid' ? GRID : kind === 'gridw' ? GRIDW : SIX, size, quality: a3 || 'low', n: 1 }) });
}
const j = await r.json();
if (!j.data) { console.error('FAIL', tag, r.status, JSON.stringify(j).slice(0, 400)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', tag + '.png'), Buffer.from(j.data[0].b64_json, 'base64'));
const u = j.usage;
console.log('ok', tag, size, JSON.stringify(u), 'cost $' + ((u.input_tokens_details?.image_tokens || 0) * 8 / 1e6 + (u.input_tokens - (u.input_tokens_details?.image_tokens || 0)) * 5 / 1e6 + u.output_tokens * 30 / 1e6).toFixed(4));
