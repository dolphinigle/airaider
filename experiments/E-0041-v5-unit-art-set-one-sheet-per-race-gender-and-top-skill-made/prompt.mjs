// E-0041: the fixed sheet template (D-0319's prompt, E-0037 gen2.mjs GRIDW), shared by gen.mjs and the review page.
// Designer, 2026-11-02: keep D-0319's style line ("the previous style instruction is better, revert to it"); the sprites match the splash's quality;
// every hurt pose tears the clothes (SFW), and only that pose (designer: "the damaged clothes is only for the damaged art"); the work pose needn't be mid-action; sprites face right where they have a choice; "kemono (furry)" only for furry units.
// Designer, 2026-11-02: dynamic splash poses stay ("the first one where you made wolfkin leap forward for the splash art is amazing"); the splash only has to show the whole body ("my only concern before was the elf not being full body shown"). Heights are set by the game.
// Designer, 2026-11-02: furry units are furry all over ("right now its legs and arms are human which is very wrong, body too"; run 13's wolfkin had a wolf head on a bare human body). The fix is the body line naming a furry build ("try: A heavily muscled bara furry build"); a Fur line and words like "fully furred" made him too furry (designer). Anthro dragons get a Scales line (run 15 worked).
// Designer, 2026-11-02: the splash face is always visible, a rule ("the wolfkin one angle is terrible. it should be a rule"; run 12's leap hid his face behind his raised arms).
// Designer, 2026-11-02: the splash line no longer ends "with bright light streaks and sparks" (removed at the designer's word).
export const STYLE = `Style: modern anime cel-shaded illustration with smooth clean digital coloring. Crisp, sharp, clean lineart with controlled line weight. Flat color blocks with hard-edged cel shadows, glossy highlights and a strong rim light on the splash. Vivid saturated colors.`;
// Designer, 2026-11-02: every splash full body, with fixed heights per race and gender so units compare ("otherwise their heights will feel off").
// Run 10: the model ignores asked pixel heights (every figure fills ~88-92% of the panel, the 156 cm catkin as tall as the 192 cm wolfkin), so the prompt asks
// for a full body filling the panel and the game crops to the figure and scales it by HEIGHTS onto one baseline (samples/run10-splash-scaled-in-code.jpg).
export const HEIGHTS = { // cm, top of head (ears and horns not counted)
  human: { man: 178, woman: 166 }, elf: { man: 186, woman: 176 }, wolfkin: { man: 192, woman: 178 },
  catkin: { man: 168, woman: 156 }, dragonkin: { man: 205, woman: 188 }, orc: { man: 200, woman: 184 },
};
// Run 11 (designer: "i like the wolfkin style better though, wish it can be put on everyone"): two variants, VARIANT=a|b|c.
// a: describe the wolfkin's rendering in words, after D-0319's style line. b: name the art tradition (bara and kemono gacha) for every sheet, saying plainly when the hero has no fur.
export const RENDER_A = `Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows, a rugged, gritty finish.`;
// c is the default (designer, 2026-11-02: "yup third one is great"). c: a without "rugged, gritty finish", which read as worn, ragged clothes in every pose (run 11a).
export const RENDER_C = `Rendering: richly detailed, hand-inked: bold dark outlines, dense ink hatching in the shadows of muscles, cloth and leather, textured strokes on hair and fur, painted shading layered over the cel shadows.`;
const useLine = (furry, v) => v === 'b'
  ? `Use: one character's art sheet for a Japanese mobile gacha game drawn in the bara and kemono art tradition, with a cast of humans, elves and beastfolk${furry ? '; this hero is a kemono (furry)' : '; this hero has human skin and no fur'}:`
  : `Use: one character's art sheet for a Japanese anime mobile gacha game${furry ? ' with kemono (furry) heroes' : ''}:`;
// Designer, 2026-11-02 (run 19): a kneeling ranger splash, scaled up by the game to his height, "looks like a giant when posed with others"; for low splash poses only,
// "tell them that when standing it should fill the height, so adjust appropriate for kneeling"; wording: "drawn at a scale where, standing upright, a tall character would fill the panel full height". `posture` is set in the spec for those; standing splashes keep "large and filling it".
const LOW = { kneeling: 'about two thirds', crouching: 'about two thirds', sitting: 'a little over half' };
const splashSize = posture => LOW[posture] ? `drawn at a scale where, standing upright, a tall character would fill the panel's full height, so ${posture} here the figure fills only ${LOW[posture]} of that height` : 'large and filling it';
// Designer, 2026-11-02 (run 19): attack poses tend to go wide, so the attack and work cells are twice as wide ("making it wider is good", "you can make the poses wider too").
// Run 23: the line made the axe amazon fully furry, but the frost maiden (pale silver fur, a human hime cut) came out a human with wolf ears; the line now names the wolf's head and the muzzle.
// Designer, 2026-11-02 (run 22: the wolfkin fire temptress still read as red skin): wolfkin women need fur said very plainly ("probably need to be very specifically 'fur' for wolfkin women because its kinda niche"), and only for them ("make sure the prompt is only for her"). The men keep the plain body line (run 14's Fur line made them too furry).
const FUR = { 'wolfkin woman': 'Fur: she is a fully furry anthro wolf woman, a kemono with a wolf\'s head: a long furry muzzle with a black nose, fur on her cheeks and brow, her hair growing out of her head fur; soft fur covers her neck, shoulders, arms, back, chest, belly, hips and legs, drawn with visible fur texture and fluffy tufts at the cheeks, chest, elbows and tail; wherever her clothes leave her open, fur shows; her hands are furry with small claws.' };
export const sheet = ({ who, furry, foe, posture, race, gender, splash, idle, attack, hurt, cheer, work, variant = process.env.VARIANT ?? 'c' }) => `${useLine(furry, variant)} a full-body splash plus six in-battle sprites for a side-view auto-battler.
Subject: ${who}. The same character, identical design, drawn seven times.${FUR[race + ' ' + gender] ? '\n' + FUR[race + ' ' + gender] : ''}${furry === 'scales' ? '\nScales: a fully scaled anthro dragon: the same scales cover the whole body, the chest, belly, arms, hands and legs included, with scaled, clawed hands and a thick dragon tail; the skin never shows.' : ''}
Layout: the left third of the image holds the splash; the right two thirds hold the six sprites in 2 rows of 3 cells, the first two cells of each row narrow and the third cell twice as wide for the wide poses, one sprite centered in each cell, with wide empty gaps between cells.
Splash (left third): the whole body from head to feet inside the panel, ${splashSize(posture)}, the face fully visible and turned toward the viewer; ${splash}.
Top row, left to right: 1 idle, full body in three-quarter view facing right, ${idle}; 2 walk, mid-stride walking to the right, one leg forward; 3 (wide cell) attack to the right, ${attack}.
Bottom row, left to right: 4 hurt by a blow from the right, ${hurt}, clothes torn and scuffed in this pose only (tasteful, safe for work: the tears are on sleeves, hems, legs and outer layers, and the chest and hips stay fully covered); 5 celebrate, ${cheer}; 6 (wide cell) ${foe ? 'a signature move' : 'at their trade'}, ${work}.
All six sprites face right, toward the enemy side, unless the pose says otherwise, and share one scale, each standing on its cell's bottom edge, the tallest about 85% of the cell height, every sprite whole inside its own cell.
In every pose except hurt, the clothes are whole and undamaged. Draw every sprite at the same quality, detail and finish as the splash: the same character art at a smaller size, never a simplified or downgraded version.
${STYLE}${variant === 'a' ? '\n' + RENDER_A : variant === 'c' ? '\n' + RENDER_C : ''}
Background: plain flat solid magenta (#FF00FF); the image holds only the seven figures, their tools and their spell effects.`;
