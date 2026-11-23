// E-0388: the foe sprite prompts. The merc pipeline (E-0206 prompt-final.mjs, E-0211 template, E-0213 runner) on the foe sheet of
// D-1103 point 169: two rows of equal height (512 px), each three narrow boxes (256 px) and one wide box (512 px):
//   row 1: base-1, base-2, wind-up, attack (wide); row 2: damaged, corpse, cast wind-up, cast (wide).
// A box stands for 3.3 m at the mercs' scale (155 px a metre); the template's yellow head line sits at the figure's height_cm.
// Two sheet paths (the designer, 2026-11-23: "one you generate the splash and sprite, the 2nd is just the sprite without the splash"):
//   sheetPrompt(sp)            : images/edits, one input image, the template; the whole character in the text (the game's path).
//   splashPrompt(sp) + sheetPrompt(sp, { splash: true }): the mercs' two calls, for the comparison on five types only.
// The style lines (STYLE, RENDER, MINI, NO_TEXT, LAYERS, DEFAULT_FACES) are the mercs' own, imported, so the foes sit beside them.
import { STYLE, RENDER, MINI, NO_TEXT, LAYERS, DEFAULT_FACES } from '../E-0206-sprite-art-style-test-animatable-sprites-walk-frames-work-on/prompt-final.mjs';

export const BOX_CM = 330;
const ROW = 512;
// A people foe (humans and humanoids: orcs, vampires, demons, mermen) follows the mercs' art rules; a monster is cool, never grotesque.
const ADULT = 'They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.';
const MONSTER = 'A cool, fearsome monster drawn with clean, appealing shapes, never grotesque: no gore.';
const isPeople = sp => sp.people === true;
const useLine = 'Use: one enemy\'s art sheet for a Japanese anime mobile gacha game:';
const colorText = cs => cs.join(', ').replace(/, ([^,]*)$/, ' and $1');
const who = sp => (isPeople(sp) ? `an attractive ${sp.name.toLowerCase()} with ${sp.body}` : `a fearsome ${sp.name.toLowerCase()}: ${sp.body}`);
// a natural weapon is fought with, not carried ("its own huge clawed paws")
const gearLine = sp => (/^(its|her|his) own\b/.test(sp.gear) ? `fighting with ${sp.gear}` : `carrying ${sp.gear}`);
const subject = (sp, full) => [who(sp), sp.face, ...(full ? [sp.expression] : []), `personality: ${sp.personality}`, sp.details,
  ...(sp.clothes ? [`wearing ${sp.clothes}`] : []), gearLine(sp), `color scheme: ${colorText(sp.colors)}`].join('; ');
const rules = sp => (isPeople(sp) ? ADULT : MONSTER);

// ───────────── the splash and four faces (the comparison only): E-0206 call 1, the foe's subject
const SPLASH_LAYOUT = 'Layout: the image is divided edge to edge into five parts, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside: on the left the splash panel, three quarters of the image wide (768 pixels) and its full height; on the right a column a quarter of the image wide (256 pixels) holding four equal square boxes (256 by 256 pixels) stacked top to bottom. Nothing touches or crosses a cyan line.';
const splashFrame = 'the whole body from head to feet inside the panel, large and filling it, seen from a full-body distance with the camera near chest height and a clear band of empty background above the head and below the feet, the face fully visible and turned toward the viewer, the splash showing only the figure, what it holds and its effects on the plain background';
const portraits = 'in each square box the same figure from the chest up, the head large, in three-quarter view: the head turned about 30 degrees to the right, the eyes looking at the viewer; the head and shoulders move with each expression (a tilt, the chin raised, a recoil). The same face, outfit and colors as the splash, drawn in the same style and rendering as the splash. The Subject\'s expression belongs to the splash; each portrait shows only its own expression';
const SPLASH_BG = 'Background: plain flat solid magenta (#FF00FF) inside the splash panel and every portrait box; the image holds only the panel, the boxes, the figure, what it holds and its effects.';
export function splashPrompt(sp) {
  const f = DEFAULT_FACES;
  return [
    `${useLine} a full-body splash on the left and four face portraits of the same figure on the right.`,
    `Subject: ${subject(sp, true)}. ${rules(sp)}`,
    SPLASH_LAYOUT,
    `Splash: ${splashFrame}; ${sp.poses.splash}.`,
    `Portraits: ${portraits}. Top to bottom: 1 neutral: ${f.neutral}; 2 happy and confident: ${f.happy}; 3 serious and angry: ${f.serious}; 4 shocked and flustered, comically: ${f.shocked}.`,
    ragged(sp) ? 'In the splash the clothes are worn exactly as described, no further damage.' : sp.clothes ? 'In the splash the clothes are whole and undamaged.' : null,
    sp.clothes ? LAYERS(sp) : null,
    NO_TEXT, STYLE, RENDER, SPLASH_BG,
  ].filter(Boolean).join('\n');
}

// ───────────── the sheet
const ragged = sp => /\b(torn|tattered|ragged|frayed|shredded)\b/i.test(sp.clothes ?? '');
const pct = sp => Math.round((sp.height_cm / BOX_CM) * 100);
const TEMPLATE = sp => `The ${'{first}'} input image is the empty sprite sheet: draw the sprites into it, keeping its cyan boxes and magenta background exactly where they are. In every narrow box a thin yellow dashed line marks the top of the head WHEN STANDING: this figure is ${sp.height_cm} cm tall in a box that stands for ${BOX_CM / 100} m, the line at about ${pct(sp)}% of the box height, so every standing figure's head top (not counting horns or ears) touches that yellow line, never above it; crouching, slumped and fallen poses sit lower at the same scale, and the wide boxes use the same scale.`;
const REF = 'The second input image is this enemy\'s splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this figure, with the same face, body, outfit, colors and gear.';
const LAYOUT = `Layout: the image (1280 by 1024 pixels) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, plain magenta inside, separated by thin magenta gaps, in 2 rows of equal height (${ROW} pixels each). Each row: three narrow boxes (256 pixels wide each), then one wide box as wide as two narrow ones.`;
const IDLE_A = 'full body in three-quarter view facing right';
const IDLE_B = 'the same stance breathing in: the chest heaved up, the shoulders raised, the body and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite';
// Hurt (pose-writer-rules "Hurt"): the people foes keep the mercs' sexy-but-safe tears; a monster takes a mark where it is struck.
const hurtLine = sp => !isPeople(sp)
  ? 'a mark only where the blow lands (a crack, a dent, scuffed fur or scales, a few chips or drops flying), the body whole'
  : sp.gender === 'man'
    ? 'sexy but safe for work: any garment over his chest bursts and rips open to show his chest; if he is bare-chested, his straps, cords and wraps tear instead, and the belt that holds up his lower garment stays fastened; more tears on sleeves, pant legs and outer layers, and the trousers, shorts or loincloth stay whole and in place from the belt to mid-thigh'
    : 'sexy but safe for work: a few rips on the sleeves, the outer layer (coat, cloak, cape, sash) and the stockings or trouser legs below the knee, scuffs on the boots; the top stays whole, opaque and in place over the bust, and the skirt or dress, the shorts, leggings or underskirt under it, and any trousers stay whole and opaque from the waist to the knee';
const FRAMES = 'Idle A and B, the wind-up with the attack, and the cast wind-up with the cast are animation frames: the same figure at the same size, the body in the same spot inside its box, only the pose changing. In each wide box the figure stands in the left half and the reach, projectile or spell fills the right half, ending inside the box.';
const SCALE = 'All sprites face right, toward the enemy side, and share one scale, each standing on a ground line just above the bottom of its box. Every box is self-contained: the whole body, head to feet, and everything in the pose fit inside that one box; nothing touches or crosses a box line; in the narrow boxes a long weapon stands upright close to the body and an effect is drawn short, a burst just leaving the hand or weapon.';
const CORPSE = 'like a fallen enemy in Darkest Dungeon: it lies where the figure stood, in the middle of its box, a compact low shape no wider than the figure standing';
const clothesLine = sp => !sp.clothes ? null : ragged(sp)
  ? 'Every box wears the same outfit, nothing taken off, added or changed; outside the damaged and corpse boxes it has the same worn edges and no new tears.'
  : 'Every box wears the same outfit, nothing taken off, added or changed; outside the damaged and corpse boxes the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line.';
// The mercs' MINI line, word for word, for the people foes; a monster keeps its shapes and loses the people clause.
const MINI_MONSTER = MINI.replace('compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face and the same build (muscles, curves) as the splash', 'compact, chunky proportions: a big head, a bold body, big claws, paws or limbs, the same shape and build as described');
// E-0388 trial1: with the words alone the orc drew about 5.5 heads tall against the mercs' 4, so the head's share is said in numbers.
const BIGHEAD = m => m.replace('big head, broad body', 'a big head about a quarter of the standing height, broad body');
const miniFor = (sp, splash) => isPeople(sp) ? BIGHEAD(splash ? MINI : MINI.replace(' as the splash', ' as described')) : MINI_MONSTER;
// E-0388 trial1: a style reference (style-ref.png: four cut merc idle frames on grey), the last input image, so the foes take the mercs'
// proportions and finish without a splash.
const ORD = ['first', 'second', 'third'];
const STYLE_REF = n => `The ${ORD[n]} input image shows four of the game's hero sprites, a style reference only (not this enemy, and not part of the sheet): draw every sprite in exactly their style: the same head-to-body proportions, line weight, cel shading, colouring and finish.`;
const BG = 'Background: plain flat solid magenta (#FF00FF) inside every box; the image holds only the boxes, the figures, their gear and small effects.';

export function sheetPrompt(sp, opts = {}) {
  const p = sp.poses;
  return [
    TEMPLATE(sp).replace('{first}', opts.splash || opts.style ? 'first' : 'only'),
    ...(opts.splash ? [REF] : []),
    ...(opts.style ? [STYLE_REF(opts.splash ? 2 : 1)] : []),
    `${useLine} eight animation sprites for a side-view auto-battler.`,
    `Subject: ${subject(sp, false)}. The same figure, identical design, drawn eight times. ${rules(sp)}`,
    LAYOUT,
    `Top row, left to right: 1 idle A, ${IDLE_A}, ${p.idle}; 2 idle B, ${IDLE_B}; 3 attack wind-up, ${p.windup}; 4 (wide) attack to the right, ${p.attack}.`,
    `Bottom row, left to right: 5 damaged by a blow from the right, ${p.hurt}, the same face as every other box, ${hurtLine(sp)}; 6 defeated, ${p.corpse}, ${CORPSE}; 7 cast wind-up, ${p.castWindup}; 8 (wide) cast to the right, ${p.cast}.`,
    FRAMES,
    SCALE,
    clothesLine(sp),
    sp.clothes ? LAYERS(sp) : null,
    NO_TEXT,
    miniFor(sp, opts.splash),
    BG,
  ].filter(Boolean).join('\n');
}
