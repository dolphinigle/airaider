// E-0393: the foe sprite sheet prompt, third layout (D-1103 point 174). E-0391 foe-prompt.mjs on a three-row sheet of four 320 px
// units a row (341 px rows):
//   row 1: idle A (base-1), idle B (base-2), damaged, battle cry (four narrow boxes);
//   row 2: injured (kneeling; alternates with idle A in the game for a debuffed unit), attack wind-up, attack (wide);
//   row 3: defeated (a narrow corpse pile, dead, in place like Darkest Dungeon), cast wind-up, cast (wide).
// A box stands for 2.2 m, as the mercs' (155 px a metre); the template's yellow head line sits at min(height_cm, 200). A figure over 2 m
// is drawn to the 2 m line and the game scales it up by height_cm / 200 (scaleOf).
// The style lines (MINI, NO_TEXT, LAYERS) are the mercs' own, imported, so the foes sit beside them. No splash (point 172).
import { MINI, NO_TEXT, LAYERS } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';

export const BOX_CM = 220, LINE_MAX = 200;
export const lineCm = sp => Math.min(sp.height_cm, LINE_MAX);
export const scaleOf = sp => +(Math.max(1, sp.height_cm / LINE_MAX)).toFixed(3);
const ROW = 341;
// A people foe (humans and humanoids: orcs, vampires, demons, mermen) follows the mercs' art rules; a monster is cool, never grotesque.
const ADULT = 'They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.';
const MONSTER = 'A cool, fearsome monster drawn with clean, appealing shapes, never grotesque: no gore.';
const isPeople = sp => sp.people === true;
const useLine = 'Use: one enemy\'s art sheet for a Japanese anime mobile gacha game:';
const colorText = cs => cs.join(', ').replace(/, ([^,]*)$/, ' and $1');
const who = sp => (isPeople(sp) ? `an attractive ${sp.name.toLowerCase()} with ${sp.body}` : `a fearsome ${sp.name.toLowerCase()}: ${sp.body}`);
// a natural weapon is fought with, not carried ("its own huge clawed paws")
const gearLine = sp => (/^(its|her|his) own\b/.test(sp.gear) ? `fighting with ${sp.gear}` : `carrying ${sp.gear}`);
const subject = sp => [who(sp), sp.face, `personality: ${sp.personality}`, sp.details,
  ...(sp.clothes ? [`wearing ${sp.clothes}`] : []), gearLine(sp), `color scheme: ${colorText(sp.colors)}`].join('; ');
const rules = sp => (isPeople(sp) ? ADULT : MONSTER);
const ragged = sp => /\b(torn|tattered|ragged|frayed|shredded)\b/i.test(sp.clothes ?? '');
const pct = sp => Math.round((lineCm(sp) / BOX_CM) * 100);
// Over 2 m: the figure is drawn as if 2 m tall, its head on the line; the words say so plainly and leave the true height to the game.
const heightText = sp => sp.height_cm > LINE_MAX
  ? `this figure is drawn as if it were ${LINE_MAX / 100} m tall (the game enlarges it later)`
  : `this figure is ${sp.height_cm} cm tall`;
const TEMPLATE = sp => `The first input image is the empty sprite sheet: draw the sprites into it, keeping its cyan boxes exactly where they are, the inside of every box transparent. In every narrow box a thin yellow dashed line marks the top of the head WHEN STANDING: ${heightText(sp)} in a box that stands for ${BOX_CM / 100} m, the line at about ${pct(sp)}% of the box height, so every standing figure's head top (not counting horns or ears) touches that yellow line, never above it; crouching, slumped and fallen poses sit lower at the same scale, and the wide boxes use the same scale.`;
// E-0388 trial 2: the style strip (four cut merc idle frames on grey) as the last input image keeps the mercs' proportions and finish.
const STYLE_REF = 'The second input image shows four of the game\'s hero sprites, a style reference only (not this enemy, and not part of the sheet): draw every sprite in exactly their style: the same head-to-body proportions, line weight, cel shading, colouring and finish.';
const LAYOUT = `Layout: the image (1280 by 1024 pixels) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, transparent inside, separated by thin empty gaps, in 3 rows of equal height (${ROW} pixels each). Top row: four narrow boxes (320 pixels wide each). Middle row and bottom row: two narrow boxes, then one wide box as wide as two narrow ones.`;
const IDLE_A = 'full body in three-quarter view facing right';
const IDLE_B = 'the same stance as idle A breathing in: the chest heaved up, the shoulders raised, the body and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite';
// Hurt (pose-writer-rules "Hurt"): the people foes keep the mercs' sexy-but-safe tears; a monster takes a mark where it is struck.
const hurtLine = sp => !isPeople(sp)
  ? 'a mark only where the blow lands (a crack, a dent, scuffed fur or scales, a few chips or drops flying), the body whole'
  : sp.gender === 'man'
    ? 'sexy but safe for work: any garment over his chest bursts and rips open to show his chest; if he is bare-chested, his straps, cords and wraps tear instead, and the belt that holds up his lower garment stays fastened; more tears on sleeves, pant legs and outer layers, and the trousers, shorts or loincloth stay whole and in place from the belt to mid-thigh'
    : 'sexy but safe for work: a few rips on the sleeves, the outer layer (coat, cloak, cape, sash) and the stockings or trouser legs below the knee, scuffs on the boots; the top stays whole, opaque and in place over the bust, and the skirt or dress, the shorts, leggings or underskirt under it, and any trousers stay whole and opaque from the waist to the knee';
const FRAMES = 'Idle A and B, idle A and the injured stance, the wind-up with the attack, and the cast wind-up with the cast are animation frames: the same figure at the same size, the body in the same spot inside its box, only the pose changing. In the attack and cast boxes the figure stands in the left half and the reach, projectile or spell fills the right half, ending inside the box.';
const SCALE = 'All sprites face right, toward the enemy side, and share one scale, each standing on a ground line just above the bottom of its box. Every box is self-contained: the whole body, head to feet, and everything in the pose fit inside that one box; nothing touches or crosses a box line; in the narrow boxes a long weapon stands upright close to the body and an effect is drawn short, a burst just leaving the hand or weapon.';
// The corpse is back in one narrow cell (point 174): it replaces the standing figure in its slot, Darkest Dungeon style, and reads as
// dead (E-0391: the bear and the drake looked asleep), so the line says dead, limp and lifeless.
const CORPSE = 'limp and lifeless where the figure stood, in the middle of its box and no wider than the figure standing, like a fallen enemy in Darkest Dungeon';
// The injured stance alternates with idle A in the game (a debuffed unit), so it keeps idle A's place, size and gear, only lowered.
const KNEEL = 'hurt but still fighting, the same size and spot as idle A, only lower';
const clothesLine = sp => !sp.clothes ? null : ragged(sp)
  ? 'Every box wears the same outfit, nothing taken off, added or changed; outside the damaged and defeated boxes it has the same worn edges and no new tears.'
  : 'Every box wears the same outfit, nothing taken off, added or changed; outside the damaged and defeated boxes the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line.';
// The mercs' MINI line, word for word, for the people foes; a monster keeps its shapes and loses the people clause.
const MINI_MONSTER = MINI.replace('compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face and the same build (muscles, curves) as the splash', 'compact, chunky proportions: a big head, a bold body, big claws, paws or limbs, the same shape and build as described');
// E-0388 trial 1: with the words alone the orc drew about 5.5 heads tall against the mercs' 4, so the head's share is said in numbers.
const BIGHEAD = m => m.replace('big head, broad body', 'a big head about a quarter of the standing height, broad body');
const miniFor = sp => isPeople(sp) ? BIGHEAD(MINI.replace(' as the splash', ' as described')) : MINI_MONSTER;
// D-1103 point 283: real transparency (the API's transparent background), never a key colour; the Background line is last (point 279).
const BG = 'Background: transparent inside every box, nothing behind the figures; the image holds only the boxes, the figures, their gear and small effects.';

export function sheetPrompt(sp) {
  const p = sp.poses;
  return [
    TEMPLATE(sp),
    STYLE_REF,
    `${useLine} ten animation sprites for a side-view auto-battler.`,
    `Subject: ${subject(sp)}. The same figure, identical design, drawn ten times. ${rules(sp)}`,
    LAYOUT,
    `Top row, left to right: 1 idle A, ${IDLE_A}, ${p.idle}; 2 idle B, ${IDLE_B}; 3 damaged by a blow from the right, ${p.hurt}, the same face as every other box, ${hurtLine(sp)}; 4 battle cry, ${p.cry}.`,
    `Middle row, left to right: 5 injured, ${p.kneel}, ${KNEEL}; 6 attack wind-up, ${p.windup}; 7 (wide) attack to the right, ${p.attack}.`,
    `Bottom row, left to right: 8 defeated, ${p.corpse}, ${CORPSE}; 9 cast wind-up, ${p.castWindup}; 10 (wide) cast to the right, ${p.cast}.`,
    FRAMES,
    SCALE,
    clothesLine(sp),
    sp.clothes ? LAYERS(sp) : null,
    NO_TEXT,
    miniFor(sp),
    BG,
  ].filter(Boolean).join('\n');
}
