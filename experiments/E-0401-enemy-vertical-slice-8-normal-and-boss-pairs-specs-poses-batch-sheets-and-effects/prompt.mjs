// E-0401: the enemy vertical slice's prompts (D-1103 point 274). Two calls a boss, one a normal foe, all gpt-image-2.5-sunburst medium:
//   boss  1. splashPrompt(spec): the mercs' splash-and-faces call (E-0206 prompt-final.mjs splashFacesPrompt), a monster's ADULT line
//            swapped for E-0393's MONSTER line. images/generations, 1024x1024.
//         2. sheetPrompt(spec, {splash: true}): the E-0393 foe sheet (third layout) drawn from the splash: template, splash, style strip.
//   normal   sheetPrompt(spec): the E-0393 foe sheet: template and style strip (no splash, point 244: splash for bosses only).
// The sheet draws no painted effects (point 261; E-0399 painted.mjs "clean" lines), a corpse that reads dead (E-0393's open point: the
// orc and the drake looked asleep), and never the bulge phrase (pose-writer-rules: splash only).
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), EXP = path.join(here, '..');
const dir = p => path.join(EXP, fs.readdirSync(EXP).find(d => d.startsWith(p + '-')));
const E93 = await import(path.join(dir('E-0393'), 'foe-prompt.mjs'));
const E206 = await import(path.join(dir('E-0206'), 'prompt-final.mjs'));
export const { lineCm, scaleOf } = E93;

const ADULT = 'They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.';
const MONSTER = 'A cool, fearsome monster drawn with clean, appealing shapes, never grotesque: no gore.';
export function splashPrompt(sp) {
  const s = E206.splashFacesPrompt({ furry: false, persona: '', faces: {}, details: '', ...sp, clothes: sp.clothes ?? 'nothing (its own body)' });
  return sp.people ? s : s.replace(ADULT, MONSTER).replace(' wearing nothing (its own body);', '')
    .replace(/in each square box the same character from the chest up, the head large,[^.]*\. The same face, hair, outfit and colors as the splash/, 'in each square box the same creature close up, its eyes and mouths large, in three-quarter view turned about 30 degrees to the right, the eyes looking at the viewer; the body moves with each expression. The same shape and colors as the splash')
    .replace('In the splash the clothes are whole and undamaged.\n', '').replace('Every layer the outfit names is drawn in full and opaque.\n', '');
}
const CLEAN = [
  'Every held weapon, tool, focus or shield is drawn whole in every box, in a clear silhouette, never cut off by the box or hidden behind the body.',
  'The move reads in the pose: the wind-up drawn pulled back and loaded, the attack at full extension past the end of its swing, the cast with the casting hand, mouth or focus thrust forward and clear of the body.',
  'No effects are painted at all: no motion arcs or trails, no fire, glows, rings, waves, bursts, spit, spells or breath streams (the game draws every effect); a thrown weapon or rock is drawn only where the pose says, just leaving the hand.',
  'Gear the subject names is drawn where it says it is worn; nothing else is added.',
];
const DEAD = 'clearly dead, never asleep or resting: lying flat on the ground, the limbs limp and splayed, the eyes blank, the whole body inside its narrow box';
const DEAD_BLOB = 'clearly dead, never asleep or resting: collapsed flat and still, the eyes blank, the whole body inside its narrow box';
// A creature with no clothes or limbs (a slime) takes the monster's lines where the people lines name garments, a chest or hero proportions.
const MONSTER_HURT = 'a mark only where the blow lands (a crack, a dent, scuffed fur or scales, a few chips or drops flying), the body whole';
const blob = sp => !sp.people || sp.jelly;
const SPLASH_REF = 'The second input image is this enemy\'s splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, skin, outfit, colors and gear. The third input image shows four of the game\'s hero sprites, a style reference only';
export function sheetPrompt(sp, { splash = false } = {}) {
  const s = { ...sp, clothes: sp.clothes ? E206.noBulge(sp.clothes) : sp.clothes };
  let t = E93.sheetPrompt(s)
    .replace('the reach, projectile or spell fills the right half', 'the reach fills the right half')
    .replace(' and an effect is drawn short, a burst just leaving the hand or weapon.', '.')
    .replace('the figures, their gear and small effects.', 'the figures and their gear.')
    .replace('limp and lifeless where the figure stood, in the middle of its box and no wider than the figure standing, like a fallen enemy in Darkest Dungeon', blob(sp) ? DEAD_BLOB : DEAD);
  if (blob(sp)) t = t
    .replace(/sexy but safe for work: a few rips on the sleeves[^;]*; the top stays whole[^.]*?from the waist to the knee/, `${MONSTER_HURT}, the gold breastplate whole and in place over the bust`)
    .replace('the chest heaved up, the shoulders raised, the body and gear shifted with the breath', 'the body swelled up with the breath');
  if (!sp.people) t = t.replace('the same head-to-body proportions, line weight,', 'the same line weight,');
  if (splash) t = t.replace('The second input image shows four of the game\'s hero sprites, a style reference only', SPLASH_REF);
  return [t, ...CLEAN].join('\n');
}
