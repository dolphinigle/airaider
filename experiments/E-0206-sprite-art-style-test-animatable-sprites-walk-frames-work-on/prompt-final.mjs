// E-0206: the refined unit art prompts (D-0565 FINAL design, with D-0566, D-0567, D-0568). Two calls a merc on gpt-image-2.5-sunburst, medium:
//   1. splashFacesPrompt(spec): images/generations, 1024x1024: a 768x1024 splash panel and four 256x256 face portraits.
//   2. spritePrompt(spec):      images/edits, 1280x1024, call 1's whole image supplied: the 5x3 sprite sheet (14 boxes).
// The designer, 2026-11-13: "the prompt should serve as the BASE for when we later decide to finally allow making images 'on hte fly' ...
// by BASE i mean ofc itll have to write new stuffs, but it has the fundamnetal parts". So this file is a template:
//   FIXED parts (the constants below): layout, grid, style, scale and framing, the animation-frame rules, the art rules, the background.
//                They hold for any race, gender, build, class and weapon. Change them only with a measured reason.
//   SLOTS (everything read from `spec`): who the character is and what each pose shows. A spec writer fills them (SPEC_FIELDS,
//                pose-writer-rules.md); specs-final.json has the two test mercs.
// The module stands alone: STYLE, RENDER and the subject text come from E-0041 (prompt.mjs, units.mjs), copied here.
// Why each line reads as it does, and what was measured (91 test calls): prompt-final-notes.md.

// ───────────────────────────── SLOTS: what a spec holds ─────────────────────────────
export const SPEC_FIELDS = {
  name: 'Race and role in three or four words, e.g. "Wolfkin greatsword vanguard". Drawn as "an attractive <name>".',
  race: 'human | elf | orc | wolfkin | catkin | dragonkin.',
  gender: '"man" or "woman".',
  furry: 'true for furry men (wolfkin, catkin; the sheet says furry), "scales" for dragonkin men, false for everyone else (ears-only men and all women are human-skinned).',
  body: 'The build in one phrase, adult. Furry men: put "furry" on the muscle words ("huge furry pecs").',
  face: 'Hair or fur, skin, eyes and the features that make the face theirs. Furry men: name a lighter muzzle and chest color.',
  details: 'One or two small marks: a scar, an earring, a pin.',
  clothes: 'The outfit, top to boots, whole and well kept; a ragged outfit only when the sheet chose one (D-0586).',
  gear: 'The weapon or tools they carry, and a companion if the sheet gives one (at most tiger-sized, D-0586).',
  transform: 'Beast form mercs only (D-0580, D-0586): the beast form they change into, one line. Shown only where a pose names it.',
  colors: 'Three color names, main first; a [name, hex] pair is fine, only the name is used.',
  persona: 'Optional archetype word or two, e.g. "Golden himbo".',
  personality: 'Traits first, then "; " and one telling habit. The sprite call uses only the traits.',
  expression: 'The signature look for the splash only, e.g. "a cocky grin, laughing loudly".',
  height_cm: 'Standing height in cm. Not sent to the model (it ignores asked sizes, E-0211); the game scales the sprites so idle A stands at height_cm of a BOX_CM cell.',
  posture: 'Only when the splash pose is low: "kneeling", "crouching" or "sitting". Leave out for standing, leaping and lunging splashes.',
  faces: 'Optional: any of neutral, happy, serious, shocked, to replace DEFAULT_FACES with a look in the character\'s own manner. Each stays its mood.',
  poses: {
    splash: 'The big dynamic pose, the face turned to the viewer.',
    idle: 'The battle stance, facing right; says how the weapon is held.',
    attack: 'The signature attack to the right, written for a box twice as wide as the others: the body on the left, the strike reaching right, any effect only a short burst at the hand or weapon.',
    hurt: 'Hit from the right, and what tears. The only pose with torn clothes.',
    victory: 'The win pose.',
    windup: 'The wind-up before the attack, matched to it (same stance, the weapon or spell drawn back); Beast form mercs show the change under way (D-0586). Left out, the template line is used.',
    serious: 'A hard, held pose from their persona and kit (D-0566). It varies per merc.',
    leisure: 'Their own off-duty moment, held, from what they like or probably like (D-0567, D-0586); varies and reads apart from rest.',
    rest: '{ pose, a, b }: one compact off-duty rest (sitting, eating, dozing, etc.) and the small change in frame A and in frame B, so A and B loop (D-0566, D-0568).',
    work: '{ trade, pose, a, b }: the top non-battle skill as one motion with the tool and at most one small object; a and b are the two ends of the motion (default: its start and its end).',
  },
};
// The four faces and where the game shows them (D-0565): neutral = the base card; happy = quest success, level-ups; serious = facing a boss,
// losing Morale; shocked = a failed skill check, a botched job.
export const DEFAULT_FACES = {
  neutral: 'a calm, relaxed resting face, the mouth closed',
  happy: 'a confident, self-assured grin, the chin up',
  serious: 'a hard stare, the brows lowered, the jaw set',
  shocked: 'eyes wide, the mouth open in a gasp, a big sweat drop on the brow, a flush across the cheeks',
};

// ───────────────────────────── FIXED: shared by both calls ─────────────────────────────
// D-0319's style line and E-0041's rendering line, word for word (the designer: "the previous style instruction is better").
export const STYLE = 'Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.';
export const RENDER = 'Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows.';
// Art rule: adults only, said on every sheet.
const ADULT = 'They are a grown adult in their mid-twenties or older, with a mature adult face and adult proportions.';
// Art rule: tears belong to the hurt pose. The line says what a whole hem looks like, since "whole and undamaged" alone still drew ragged
// capes and coats. NEAT sits beside the outfit in call 1 (5 of 5 splashes clean there); WHOLE is call 2's line for every box but hurt.
const NEAT = 'all of it new and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line';
const WHOLE = 'the clothes are whole and neatly tailored, every hem and cloth edge a clean, smooth, unbroken line';
// Art rule: no readable writing (E-0354 checks: 9 splashes and 6 sheets drew legible kanji, Hangul, Latin words or digits on props, banners,
// tags and tattoos, mostly where a spec asked for a label, a number or a written character). Said in both calls.
export const NO_TEXT = 'Writing: any lettering on a prop, label, tag, scroll, banner, sign, brand or tattoo is drawn as abstract squiggles or plain marks, so no readable letters, digits or characters appear anywhere.';
// Art rule: every layer the outfit names is drawn, the covering under-layers too (E-0354 checks: 33 women's sheets and 5 splashes drew the
// shorts, leggings or underskirt the spec names under a slit, open or sheer layer as briefs, or dropped them). Said in both calls.
// It names only the covering layers this outfit has (a context-free read: a generic list could add a bodice or underskirt to a man).
const COVERS = [['bodice', /\bbodice\b/], ['band', /\b(breast|chest)[- ]?band\b|\bbandeau\b/], ['shorts', /\bshorts\b/], ['leggings', /\bleggings\b/], ['underskirt', /\bunderskirt\b|\bunder-kimono\b/], ['hose', /\bhose\b/]];
export const LAYERS = sp => {
  const c = (sp.clothes ?? '').toLowerCase(), have = COVERS.filter(([, re]) => re.test(c)).map(([n]) => n);
  const list = have.length ? `, the ${have.join(have.length > 2 ? ', the ' : ' and the ').replace(/, the ([^,]*)$/, ' and the $1')} included` : '';
  return `Every layer the outfit names is drawn in full and opaque${list}${have.includes('shorts') ? ', the shorts cut with legs over the upper thigh' : ''}.`;
};
// Art rule: "kemono (furry)" only when the hero is a furry or scaled man.
const useLine = sp => `Use: one character's art sheet for a Japanese anime mobile gacha game${sp.furry ? ' with kemono (furry) heroes' : ''}:`;
// Art rule: an anthro dragon is scaled all over (E-0041 run 15). Call 1 only; call 2 copies the reference.
const SCALES = 'Scales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.';

// ───────────────────────────── SLOT text: the subject ─────────────────────────────
const ANTHRO = { wolfkin: 'anthro wolf', catkin: 'anthro cat' };
const PERSONA_TEXT = { 'bishop cynic': 'bad-boy cynic', lecher: 'charming flirt' };
const colorText = cs => cs.map(c => Array.isArray(c) ? c[0] : c).join(', ').replace(/, ([^,]*)$/, ' and $1');
// E-0354: a human race says its people in the subject too, taken from the face line's opener ("a Nordic Viking face: ..." -> ", a Nordic Viking man,"),
// since the race sets the face (the designer: "human ones probably put race too yea since it affect face?").
const HUMAN_RACES = ['northerner', 'westerner', 'easterner', 'southerner'];
const people = sp => { const m = HUMAN_RACES.includes(sp.race) && /^(an? [^:,;]+?) face\b/i.exec(sp.face ?? ''); return m ? `, ${m[1]} ${sp.gender},` : ''; };
const who = sp => `${sp.tone === 'fearsome' ? 'a fearsome' : 'an attractive'} ${sp.name.toLowerCase()}${sp.furry === true && ANTHRO[sp.race] ? `, an ${ANTHRO[sp.race]} ${sp.gender},` : people(sp)} with ${sp.body}`;
const persona = sp => `${sp.persona ? (PERSONA_TEXT[sp.persona.toLowerCase()] ?? sp.persona.toLowerCase()) + ' archetype, ' : ''}`;
// Call 1 draws the character from this text alone, so it gets everything.
// The designer, 2026-11-13, on the Fable pass's splash: "for splash art, going out of border is fine. the before one is better than the new one."
// So call 1 is the accepted round-9 draw-c text again (the expression in the Subject, no NEAT, the r9 framing), minus only its "fit inside the
// panel with room to spare" clause.
// Beast form (D-0586): the subject names the beast form as an ability; only the boxes whose pose names it draw it.
const beast = sp => sp.transform ? `; in battle can change into ${sp.transform}, drawn only where a box says so, otherwise ${sp.gender === 'woman' ? 'her' : 'his'} own self` : '';
const subjectFull = sp => `${who(sp)}; ${sp.face}; ${sp.expression}; personality: ${persona(sp)}${sp.personality}; ${sp.details}; wearing ${sp.clothes}; carrying ${sp.gear}${beast(sp)}; color scheme: ${colorText(sp.colors)}`;
// Call 2 sees the character in the reference image, so it gets less: the build, the face line (without it the hair drifted long), the traits,
// the outfit and the gear (what the poses and the hurt tears name). The splash expression stays out: each box has its own.
// D-0835: the bulge phrase is for the splash only; the sprite call leaves it out (the designer, 2026-11-16: "pls add crotch shouldnt be mentioned in sprites,
// probably just confuse it"). It removes the large and xlarge phrases of pose-writer-rules.md, whatever garment they follow.
export const noBulge = c => c
  .replace(/\s*(?:whose crotch area bulges(?: out big and heavy)?|with a huge, heavy bulge at the crotch that strains the cloth|the crotch bulging out huge and heavy),\s*hiding an? (?:large|massive|very large) genital inside it, smooth and rounded, never outlining its shape,?/gi, ',')
  .replace(/,\s*,/g, ',').replace(/\s+,/g, ',').replace(/,(\s*)$/, '');
const subjectShort = sp => `${who(sp)}; ${sp.face}; ${persona(sp)}${sp.personality.split(';')[0]}; wearing ${noBulge(sp.clothes)}; carrying ${sp.gear}${beast(sp)}`;
// E-0354 checks: men's sheets dropped the moustache, stubble or beard in the small sprites, mostly in the hurt box, so the sprite call names his
// own facial hair (from the face line) for every box. Human-faced men only: a furry or scaled man's head is his muzzle. A clean-shaven man gets
// no line: clean-shaven is not childlike and young adults are fine (the designer, 2026-11-17: "clean shaven != child wtf, pls dont do that",
// "the definition of child is taken as loli/shota", "young adult is prefectly fine").
const FACIAL_HAIR = /\b(beard|moustache|mustache|stubble|goatee|sideburns)\b/i;
const facialHair = sp => (sp.face ?? '').split(/,\s*/).filter(x => FACIAL_HAIR.test(x) && !/clean-shaven|\bhead\b|\bscalp\b/i.test(x));
const manFace = sp => {
  if (sp.gender !== 'man' || sp.furry === true || sp.furry === 'scales') return '';
  const fh = facialHair(sp);
  return fh.length ? ` In every box, the hurt box and the walk included, he keeps the splash's face with ${fh.join(' and ')}.` : '';
};
// E-0354 checks: 3 sheets dropped the tail in every box (two under a long cloak). A tail the body line names is said once for all boxes.
const tailLine = sp => { const m = /\b(an? [^,;]*?\btail)\b/i.exec(sp.body ?? ''); return m && !/pony ?tail|hair/i.test(m[1]) ? ` ${sp.gender === 'woman' ? 'Her' : 'His'} ${m[1].replace(/^an? /i, '')} shows clearly in every box, out from under any cloak, cape or coat, curving out on the ground behind ${sp.gender === 'woman' ? 'her' : 'him'} in the sitting and kneeling boxes.` : ''; };

// ───────────────────────────── CALL 1: splash and four faces ─────────────────────────────
// FIXED: the 768 + 256 layout (D-0565).
const SPLASH_LAYOUT = 'Layout: the image is divided edge to edge into five parts, each outlined with a thin solid cyan (#00FFFF) line, transparent inside: on the left the splash panel, three quarters of the image wide (768 pixels) and its full height; on the right a column a quarter of the image wide (256 pixels) holding four equal square boxes (256 by 256 pixels) stacked top to bottom. Nothing touches or crosses a cyan line.';
// FIXED: splash framing (E-0041's line; the size now counts what they hold). A low pose is drawn smaller so the game's height scaling
// holds (E-0041 run 19).
const LOW = { kneeling: 'about two thirds', crouching: 'about two thirds', sitting: 'a little over half' };
const splashSize = posture => LOW[posture] ? `drawn at a scale where, standing upright, a tall character would fill the panel's full height, so ${posture} here the figure fills only ${LOW[posture]} of that height` : 'large and filling it';
const splashFrame = sp => `the whole body from head to feet inside the panel, ${splashSize(sp.posture)}, seen from a full-body distance with the camera near chest height and a clear band of empty background above the head and below the feet, the face fully visible and turned toward the viewer, the splash showing only the character, what they hold and their effects on the plain background`;
// FIXED: the portrait framing (D-0565: chest up, three-quarter view, one angle).
const snout = sp => sp.furry === true ? ', so the muzzle shows its length in profile' : sp.furry === 'scales' ? ', so the snout shows its length in profile' : '';
// The designer, 2026-11-13: "for the four faces you dont have to make all of them hold the exact same pose" (D-0573): three-quarter view stays
// the base; the pose may move with the expression (was "every portrait at the same angle").
const portraits = sp => `in each square box the same character from the chest up, the head large, in three-quarter view: the head turned about 30 degrees to the right${snout(sp)}, the eyes looking at the viewer; the head and shoulders move with each expression (a tilt, the chin raised, a recoil). The same face, hair, ${sp.furry === true ? 'fur, ' : sp.furry === 'scales' ? 'scales, ' : ''}outfit and colors as the splash, drawn in the same style and rendering as the splash. The Subject's expression belongs to the splash; each portrait shows only its own expression`;
// D-1103 point 283: real transparency (the API's transparent background), never a key colour; the Background lines stay last.
const SPLASH_BG = 'Background: transparent inside the splash panel and every portrait box; the image holds only the panel, the boxes, the character, what they hold and their effects.';

export function splashFacesPrompt(sp) {
  const f = { ...DEFAULT_FACES, ...(sp.faces ?? {}) };
  return [
    `${useLine(sp)} a full-body splash on the left and four face portraits of the same character on the right.`,
    `Subject: ${subjectFull(sp)}. ${ADULT}`,                                                                    // SLOT
    ...(sp.furry === 'scales' ? [SCALES] : []),
    SPLASH_LAYOUT,
    `Splash: ${splashFrame(sp)}; ${sp.poses.splash}.`,                                                // FIXED frame; SLOT pose
    `Portraits: ${portraits(sp)}. Top to bottom: 1 neutral: ${f.neutral}; 2 happy and confident: ${f.happy}; 3 serious and angry: ${f.serious}; 4 shocked and flustered, comically: ${f.shocked}.`, // FIXED frame; SLOT looks
    ragged(sp) ? 'In the splash the clothes are worn exactly as described, no further damage.' : 'In the splash the clothes are whole and undamaged.',                                              // FIXED art rule (r9 c wording)
    LAYERS(sp),
    NO_TEXT,
    STYLE,
    RENDER,
    SPLASH_BG,
  ].join('\n');
}

// ───────────────────────────── CALL 2: the 5x3 sprite sheet ─────────────────────────────
// FIXED: how to read the supplied image.
const REF = 'The reference image is this character\'s splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.';
// FIXED: the grid (D-0565). Rows of five narrow boxes, with the one wide box last in the bottom row, draw on the asked grid (round 8).
// The pixel sizes keep the three rows even, and with them the figures at one scale (rows over 10 px off: 2 of 14 sheets with them,
// 21 of 58 without).
const SPRITE_LAYOUT = 'Layout: the image (1280 by 1024 pixels) is divided into boxes that fill it edge to edge, each outlined with a thin solid cyan (#00FFFF) line, transparent inside, separated by thin empty gaps, in 3 rows of equal height (341 pixels each). Top row: five narrow boxes (256 pixels wide each). Middle row: five narrow boxes. Bottom row: three narrow boxes, then one wide box as wide as two narrow ones.';
// FIXED: the frames every merc shares. The boxes are numbered 1-14 in reading order, as in every round since round 2.
const IDLE_A = 'full body in three-quarter view facing right';
const IDLE_B = 'the same stance breathing in: the chest heaved up, the shoulders raised, the hair, clothes and gear shifted with the breath, a clearly visible change from idle A, like a classic tactics-RPG battle sprite';
// The walk: a step and a passing frame give two leg outlines; naming a leg (left/right, near/far) drew the same stride twice (rounds 4, 7).
// Each walk item names the weapon: without that the greatsword wolf walked unarmed on 13 of 15 sheets; with it he is armed on 6 of 6.
const STEP = 'step: mid-stride walking to the right, the legs spread wide apart, the character\'s left leg in front, reaching forward with the heel down, and the other leg stretched back on its toes, the arms swinging opposite to the legs';
// E-0211: tried a mid-shin passing line; the designer prefers the lifted knee ("the original wak is better imo where his legs is lifted"), so the original stands.
const PASSING = 'passing: walking to the right, the legs together under the body, the far leg straight and carrying the weight, the near knee lifted and bent as that foot passes forward, the body at its highest, the arms close to the sides';
const WINDUP = 'the moment before the attack in box 14, the weapon or arm drawn back';
// Art rule: hurt is sexy but safe for work, and the only torn pose (E-0041).
const hurtTears = sp => sp.gender === 'man'
  ? `sexy but safe for work: any garment over his chest bursts and rips open to show his chest${sp.furry === true ? ', covered in the same thick fur as the rest of him (fur under the tears, never bare skin)' : sp.furry === 'scales' ? ', covered in the same scales as the rest of him (scales under the tears, never bare skin)' : ''}; if he is bare-chested, his straps, cords and wraps tear instead, and the belt that holds up his lower garment stays fastened; more tears on sleeves, pant legs and outer layers, and the trousers, shorts or loincloth stay whole and in place from the belt to mid-thigh`
  : 'sexy but safe for work: a few rips on the sleeves, the outer layer (coat, cloak, cape, sash) and the stockings or trouser legs below the knee, scuffs on the boots; the top stays whole, opaque and in place over the bust, and the skirt or dress, the shorts, leggings or underskirt under it, and any trousers stay whole and opaque from the waist to the knee'; // E-0213: "the midriff, thighs" tore the top off the bust and the crotch open in 5 of 39 sheets; E-0354: "the hem below mid-thigh" still tore skirts to the hip and tops off the bust in 12 of 180 women's sheets
// FIXED: minimal props. The game stands these sprites on a building tile that already shows the room.
const PROPS = 'The leisure, rest and work boxes show only the character, what they hold and at most one small object: the game places them on a building tile that brings the furniture and the room.';
// FIXED: the animation-frame rules.
const FRAMES = 'Each A and B pair, and the wind-up with the attack, are animation frames: the same character at the same size, the body in the same spot inside its box, only the pose changing. The walk alternates step, passing, step, passing, so its two frames have clearly different leg outlines. The attacker stands in the left half of the wide box and strikes to the right; any effect stays a short burst at the hand or weapon.';
// FIXED: scale and framing, r13's wording with the whole-body sentence folded in.
// Heights (designer, 2026-11-14: "Not all of them should be as tall as the cell. i think youd want to try assigning HEIGHTS to the character"):
// a box stands for BOX_CM of height; with height_cm set, the standing figure is told its share of the box in percent and pixels.
export const BOX_CM = 220;
const heightLine = sp => {
  // E-0211 h1 (2026-11-14): asked 76% and 84%, the model drew 93-96% and 92-94%, as it ignored the 75% default (91-98% on all 8 t1 sheets).
  // So the prompt keeps one fill for everyone and the game scales each merc's sprites to height_cm in code (the E-0041 splash fix).
  return 'the standing height about 75% of the box height';
  const f = sp.height_cm / BOX_CM, px = Math.round(f * 341), gap = 341 - px - 8;
  return `each box is ${BOX_CM / 100} m tall from its ground line to its top and this character is ${sp.height_cm} cm tall, so standing upright the top of the head (not counting horns or ears) reaches only ${Math.round(f * 100)}% of the box height, about ${px} of the 341 pixels, leaving an empty band of about ${gap} pixels above the head in the standing boxes; crouching, kneeling and sitting poses are lower still at the same scale`;
};
const SCALE = sp => `All sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on a ground line just above the bottom of its box, ${heightLine(sp)}. Every box is self-contained: the whole body, head to feet, and everything in the pose fit inside that one box; nothing touches or crosses a box line; for example, a long weapon held at rest is angled up to fit, and a long spell or weapon effect is drawn short, a burst just leaving the hand or weapon.`;
// D-0586: a ragged outfit is a clothing choice (about one per table, clothing_subtype "ragged"): it keeps its own wear in every box, and hurt adds the new tears.
const ragged = sp => /\b(torn|tattered|ragged|frayed|shredded|scorched|slashed)\b/i.test(sp.clothes);
const CLOTHES_RAGGED = 'Every box wears the splash outfit, nothing taken off, added or changed; outside the hurt box it looks exactly as in the splash, the same worn edges and no new tears.';
// The designer, 2026-11-14: "the merc should wear the same clothes on every pose EXCEPT hur tpose".
const CLOTHES = `Every box wears the splash outfit, nothing taken off, added or changed; outside the hurt box ${WHOLE}.`;
// FIXED: the sprite style (mini anime), one line. The splash's STYLE line is left out of this call: sheets drawn with and without it
// looked the same.
export const MINI = 'Style: stylized "mini" anime game sprites with compact heroic proportions about 3.5 heads tall: big head, broad body, big hands and feet, clearly a grown adult with a mature adult face and the same build (muscles, curves) as the splash; modern anime cel shading with crisp clean lineart, a thick dark outline of even weight, smooth flat cel colors with one hard shadow tone and one glossy highlight, vivid saturated colors, simple bold shapes that read at small size.';
const SPRITE_BG = 'Background: transparent inside every box; the image holds only the boxes, the figures, their tools and small effects.';

// E-0211 tape variant (designer, 2026-11-14: "ask that before the leftmost blue bar, put a measurement tape from 0 to 2.2m at the left of each
// row"): a 40 px tape column on the left of every row gives the model a drawn scale to size each figure against its height_cm.
const TAPE_W = 40, NARROW = (1280 - TAPE_W) / 5;
const SPRITE_LAYOUT_TAPE = sp => `Layout: the image (1280 by 1024 pixels) has a measuring-tape column ${TAPE_W} pixels wide down its left edge, and boxes filling the rest edge to edge, each box outlined with a thin solid cyan (#00FFFF) line, transparent inside, separated by thin empty gaps, in 3 rows of equal height (341 pixels each). Top row: the tape, then five narrow boxes (${NARROW} pixels wide each). Middle row: the tape, then five narrow boxes. Bottom row: the tape, then three narrow boxes, then one wide box as wide as two narrow ones. The tape: in each row, left of the first box, a white measuring tape standing upright with black tick marks every 10 centimetres, running from 0 m at that row's ground line up to ${BOX_CM / 100} m at the top of the row, with the numbers 0.5, 1, 1.5 and 2 written beside their ticks. Use this tape as the guideline for drawing the sprites, so that WHEN STANDING the character's height is correct: ${sp.height_cm} cm, so about ${Math.round(sp.height_cm / BOX_CM * 100)}% of the whole box height, the top of the head level with the ${(sp.height_cm / 100).toFixed(2)} m mark.`;
const tapeScale = sp => `Every figure is drawn to the tape's scale, never stretched or shrunk to fill its box: this character is ${sp.height_cm} cm tall, so in every standing box the top of the head (not counting horns or ears) is level with the ${(sp.height_cm / 100).toFixed(2)} m mark on the tape beside that row, and the space above it stays empty; crouching, kneeling and sitting poses are lower at the same scale, and every box of this character uses that one scale.`;
// E-0211 template variant: the model gets the empty sheet (make-template.py: tape, boxes, a yellow dashed head line at height_cm) as the
// FIRST input image and the splash as the second, and draws into the template.
const REF_TEMPLATE = sp => `The first input image is the empty sprite sheet: draw the sprites into it, keeping its cyan boxes exactly where they are, the inside of every box transparent. In every narrow box a thin yellow dashed line marks the top of the head WHEN STANDING: this character is ${sp.height_cm} cm tall in a box that stands for ${BOX_CM / 100} m, the line at about ${Math.round(sp.height_cm / BOX_CM * 100)}% of the box height, so every standing figure's head top (not counting horns or ears) touches that yellow line, never above it; crouching, kneeling and sitting poses sit lower at the same scale, and the wide attack box uses the same scale. The second input image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, outfit, colors and gear.`;
// E-0211 strip variant (designer: "combine the splash art, face, with the line suggsetion? so after the face images, on its right, put the example
// where the lines / separators must be vertically"): one reference image, splash + faces + a narrow guide strip (make-refstrip.py).
const REF_STRIP = sp => `The reference image is this character's splash art (the large panel on the left), four face portraits (the middle column), and on the far right a narrow height guide with the sheet's three rows: in each row of the guide, the thin yellow dashed line marks the top of the head WHEN STANDING, at the same height as in the sheet's rows (this character is ${sp.height_cm} cm tall, the line at about ${Math.round(sp.height_cm / BOX_CM * 100)}% of the row height). In the sheet, draw that same thin yellow dashed line across every narrow box at that same height, and draw every standing figure so the top of the head (not counting horns or ears) barely touches the line, never above it; crouching, kneeling and sitting poses sit lower at the same scale, and the wide attack box uses the same scale. Draw the sprites as exactly the character in the splash and portraits, with the same face, hair, fur or skin, outfit, colors and gear; the guide strip is not part of the sheet.`;
// E-0211 mannequin variant (designer: "first you make the ai create a 'sample image' of just someone standing ... scale it ... according to the
// character height ... put on the template ... keep the head sizes similar"): the first input image holds a grey mannequin at height_cm in every box.
const REF_MANNEQUIN = sp => `The first input image is the empty sprite sheet: draw the sprites into it, keeping its cyan boxes exactly where they are, the inside of every box transparent. Every box holds a plain grey standing mannequin: it is only a size guide for this character, ${sp.height_cm} cm tall, not part of the art. In each box, replace the mannequin with the character in that box's pose: WHEN STANDING the character is exactly as tall as the mannequin, the top of the head (not counting horns or ears) level with the mannequin's head top, and the head the same size as the mannequin's head; crouching, kneeling and sitting poses use the same scale, so they are lower; the wide attack box uses the same scale. No grey mannequin remains anywhere in the finished sheet. The second input image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, build, outfit, colors and gear.`;
// E-0211 stand-in variant (designer: "try with both mannequin and the line. and instead of mannequin should be a character like a 'normal'
// character. and instruct to have the same head size ahnd height"): a plain person at height_cm plus the yellow head line in every box.
const REF_STANDIN = sp => `The first input image is the empty sprite sheet: draw the sprites into it, keeping its cyan boxes exactly where they are, the inside of every box transparent. Every box holds a plain stand-in person in a grey tunic, in a plain stock posture (standing, walking, sitting, kneeling, crouching or lunging), and the narrow boxes also have a thin yellow dashed line: both are only a size guide for this character, ${sp.height_cm} cm tall. In each box, replace the stand-in with the character in the pose written for that box below (the stand-in's posture only shows the size and how low the pose sits, not the pose itself): WHEN STANDING the character has the SAME HEIGHT as the stand-in, the top of the head (not counting horns or ears) touching the yellow line, and the SAME HEAD SIZE as the stand-in's head; crouching, kneeling and sitting poses use the same scale and the same head size, so they are lower; the wide attack box uses the same scale. No stand-in remains anywhere in the finished sheet; the yellow lines may stay. The second input image is this character's splash art (the large panel) and four face portraits (the column on the right): draw the sprites as exactly this character, with the same face, hair, fur or skin, build, outfit, colors and gear.`;
export function spritePrompt(sp, opts = {}) {
  const tape = (opts.tape || opts.line) && sp.height_cm, tmpl = opts.template && sp.height_cm, line = opts.line && !tmpl && sp.height_cm;
  // E-0211 line variant (designer: "ASK them to draw a yellow line (that you later remove) BEHIND the character denoting their full height when
  // standing (so x% of a cell height)"): no template; the model draws the guide itself, then the figure to it. The yellow is keyed out after.
  // E-0211 percent variant (designer: "draw a LINE at 70% of the cell -- this is the character height when standing still, the head should barely
  // touch this line"): no template, no metres, the line given as a share of the box.
  const pct = opts.pct && !tmpl && sp.height_cm ? Math.round(sp.height_cm / BOX_CM * 100) : 0;
  const PCT = pct ? `In every narrow box, draw a thin yellow (#FFFF00) dashed horizontal line across the box at ${pct}% of the box height, measured up from the bottom of the box (about ${Math.round(341 * (1 - pct / 100))} pixels below the top of the box), so ${100 - pct}% of the box is above it. This line is the character's height when standing still: in every standing box the top of the head (not counting horns or ears) should barely touch this line and never cross it. Crouching, kneeling and sitting poses sit lower at the same scale, and the wide attack box uses the same scale.` : null;
  const LINE = line ? `In every narrow box, first draw a thin yellow (#FFFF00) dashed horizontal line BEHIND the character marking their full height when standing: ${sp.height_cm} cm, at the ${(sp.height_cm / 100).toFixed(2)} m mark on the tape, about ${Math.round(sp.height_cm / BOX_CM * 100)}% of the box height up from the ground line. Then draw the character so that WHEN STANDING the top of the head (not counting horns or ears) touches that yellow line, never above it; crouching, kneeling and sitting poses sit lower at the same scale, and the wide attack box uses the same scale.` : null;
  const p = sp.poses, r = p.rest, w = p.work;
  return [
    tmpl && opts.standin ? REF_STANDIN(sp) : tmpl && opts.mannequin ? REF_MANNEQUIN(sp) : tmpl ? REF_TEMPLATE(sp) : opts.strip && sp.height_cm ? REF_STRIP(sp) : REF,
    `${useLine(sp)} fourteen animation sprites for a side-view auto-battler and a colony base.`,
    `Subject: ${subjectShort(sp)}. The same character, identical design, drawn fourteen times. ${ADULT}${manFace(sp)}${tailLine(sp)}`,       // SLOT
    tape ? SPRITE_LAYOUT_TAPE(sp) : SPRITE_LAYOUT,
    ...(LINE ? [LINE] : []),
    ...(PCT ? [PCT] : []),
    // SLOTS: idle, leisure, rest
    `Top row, left to right: 1 idle A, ${IDLE_A}, ${p.idle}; 2 idle B, ${IDLE_B}; 3 leisure, ${p.leisure}; 4 rest A: ${r.pose}, ${r.a}; 5 rest B: the same pose, ${r.b}.`,
    // SLOTS: serious, hurt, victory, work
    `Middle row, left to right: 6 serious, ${p.serious}; 7 hurt by a blow from the right, ${p.hurt}, the same face as every other box (the same age, head shape, ears, skin or fur colour, hair, facial hair, glasses and markings), clothes torn and scuffed in this pose only (${hurtTears(sp)}); 8 victory, ${p.victory}; 9 work A, the work is ${w.trade.toLowerCase()}: ${w.pose}, ${w.a ?? 'the start of the motion'}; 10 work B, the same work with the same tool, object and carried items, at the other end of its motion (the arms, hands and tool clearly moved from work A, not just the face): ${w.b ?? 'the end of the motion'}. ${PROPS}`,
    // SLOT: attack
    `Bottom row, left to right: 11 walk A, the weapon carried as in idle, ${STEP}; 12 walk B, the weapon carried the same way, ${PASSING}; 13 attack wind-up, ${p.windup ?? WINDUP}; 14 (wide) attack to the right, ${p.attack}.`,
    FRAMES,
    tape ? SCALE(sp).replace('the standing height about 75% of the box height', 'each figure sized by the tape on the left of its row') : SCALE(sp),
    ragged(sp) ? CLOTHES_RAGGED : CLOTHES,
    LAYERS(sp),
    NO_TEXT,
    MINI,
    SPRITE_BG,
  ].join('\n');
}
