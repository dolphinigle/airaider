// E-0206 final prompt tests: variants of prompt-final.mjs for A/B draws (gen-final.mjs VARIANT=<name>). Test arms only; the game uses prompt-final.mjs.
// A record, not a tool: each arm edited prompt-final.mjs as it stood in its round (prompt-final-notes.md lists the rounds), so against today's
// module most of these replacements match nothing. The exact prompt of every draw is saved beside its image as raw/final-*.txt.
import * as F from './prompt-final.mjs';
const OLD_MINI = 'Sprites only: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands, feet and weapon, clearly a grown adult with an adult face and the same build (muscles, curves) as the splash; a thick clean dark outline of even weight, flat cel colors with one hard shadow tone and one highlight, no hatching, no texture, simple bold shapes that read at small size.';
// keepstyle: the r13 style block (the splash STYLE line, then the old "Sprites only:" line) and the two-arms line, on the new prompt.
export const keepstyle = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => F.spritePrompt(sp).replace(F.MINI, F.STYLE + '\n' + OLD_MINI).replace('Outside the hurt box', 'Every drawing of the character has exactly two arms and two legs. Outside the hurt box') };
// numbered: the r13 box numbers 1-14 back in the row lines (rounds 2-13 all numbered the boxes; one draw in about forty wrote the numbers in).
const LABELS = ['idle A,', 'idle B,', 'leisure,', 'rest A:', 'rest B:', 'serious,', 'hurt by', 'victory,', 'work A,', 'work B,', 'walk A,', 'walk B,', 'attack wind-up,', 'the wide box, attack'];
const number = p => p.split('\n').map(l => { if (!/^(Top|Middle|Bottom) row/.test(l)) return l; for (const [i, lab] of LABELS.entries()) l = l.replace(new RegExp(`(: |; )${lab}`), `$1${i + 1} ${lab}`); return l.replace('the attack in the wide box', 'the attack in box 14').replace('14 the wide box, attack', '14 (wide) attack'); }).join('\n');
export const numbered = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => number(F.spritePrompt(sp)) };
// face: the face line back in the sprite call's subject (hair length drifted long without it?).
export const face = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => F.spritePrompt(sp).replace(`; wearing ${sp.clothes}`, `; ${sp.face}; wearing ${sp.clothes}`) };
// Row-height arms (the new prompt's rows drifted more than r12/r13's): each puts one r13 piece back.
// touch: "nothing touches or crosses a box line" back in the self-contained sentence.
export const touch = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => F.spritePrompt(sp).replace('fit inside that one box; for example', 'fit inside that one box; nothing touches or crosses a box line; for example') };
// upright: round 1's weapon clause instead of r13's example.
export const upright = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => F.spritePrompt(sp).replace('for example, a long weapon held at rest is angled up to fit, and', 'a long weapon is held upright or steeply angled in a narrow box, and') };
// walkc: the weapon named inside the two walk items (the sentence in the frames paragraph left most walks unarmed).
const walkc = p => p.replace('; the weapon stays in hand or on the back, the same in both', '').replace('11 walk A, step:', '11 walk A, the weapon carried as in idle, step:').replace('12 walk B, passing:', '12 walk B, the weapon carried the same way, passing:');
export const walkcV = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => walkc(F.spritePrompt(sp)) };
// px: walkc plus pixel sizes in the layout line, as call 1's layout has (its lines land within 3 px).
export const px = { splashFacesPrompt: F.splashFacesPrompt, spritePrompt: sp => walkc(F.spritePrompt(sp)).replace('Layout: the image is divided', 'Layout: the image (1280 by 1024 pixels) is divided').replace('in 3 rows of equal height. Top row: five narrow boxes.', 'in 3 rows of equal height (341 pixels each). Top row: five narrow boxes (256 pixels wide each).') };
