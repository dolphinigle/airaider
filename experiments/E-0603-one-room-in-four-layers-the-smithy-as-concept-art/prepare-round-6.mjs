// E-0603 round 6 (archived; round 7 is prepare.mjs) (pt 1842): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs to prepare-round-5.mjs.
// Facade bays vary at random (banners on a few only); basements take their own facade (round 5 D); five columns; uneven, read by Claude
// as columns of different heights and basement depths (a roof on each column's top), and in B also rooms of 2x1 and 1x2 (pt 1810).
// Tier 2 facade (timber framing and whitewashed plaster). Layers as round 4 (pt 1836). Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';

const shape = 'The fort is five columns of room bays, each bay a wide 16:9 room, and the columns stand at uneven heights like a town that grew one room at a time. Left to right, the columns rise 2, 4, 5, 3 and 2 storeys above ground, counting the ground floor, and go down 1, 2, 2, 1 and 0 basements. Each column ends in its own terracotta roof at its own height, so the skyline steps up and down; between storeys runs only a plain band with one dark beam.';
const facade = "Above ground the facade is honey-coloured timber framing with whitewashed lime plaster, and every bay is its own small variation, no two neighbours alike: a small round window, ivy climbing the plaster, an iron lantern bracket, a hanging shield, a painted crest, a flower box under the opening, a patch of bare timber, a wooden shutter. Red banners hang on only two bays in the whole fort.";
const below = 'Below the ground line the basements have their own facade: dark timber framing with rough stone walls between the openings, each opening braced by heavy timber mine props, lanterns on a few of the props, packed earth and rock around the fort.';
const gate = 'In the middle column of the ground floor stands the Gate: a broad open stone arch, open through to fields and a road running to the horizon.';
const rooms = 'The other openings show rooms told apart by their furniture and light: bunk rooms with blue blankets, a library with golden shelves, an infirmary with white curtains, a war room with a map table, a smithy with an orange forge, a mess hall with copper pots, a farm plot with cabbages; underground, a brewery with copper vats, a storeroom of sacks and barrels and a mine with blue crystals.';
const lite = "Each opening has a raised plank boardwalk along its bottom with a low geranium rail; small mercenaries work in the rooms and walk the boardwalks, each about half their room's height.";
const overview = (extra) => [
  `The whole fort ${game}, zoomed out to show all of it. 16:9 landscape, 1920 × 1080. The fort stands in the middle of the picture, its ground line about two thirds of the way down, countryside to both sides above ground and cut rock below.`,
  shape + (extra ? ' ' + extra : ''), facade, below, gate, rooms, lite,
  'Late-afternoon golden hour, long blue shadows; lanterns lit inside.',
  style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
].join('\n\n');

const P = {
  A: overview(''),
  B: overview("Some rooms take more than one bay: on the ground floor, a Mess Hall two bays wide right of the Gate; in the leftmost column, one Dormitory bunk hall two storeys tall with an inner stair, a single tall opening with no band across it; on the fourth storey counting the ground floor as the first, a Library two bays wide across the second column's top storey and the middle column's fourth. The rest are single bays."),
  C: [
    `Part of the fort ${game}, zoomed in to play: three columns across, the second, middle and fourth, showing their top storeys, so three room bays fill the width. 16:9 landscape, 1920 × 1080.`,
    "The columns stand at uneven heights: the middle column rises one storey above the column on its left and two above the column on its right, and each column ends in its own terracotta roof at its own height, with sky above the lower roofs. Between storeys runs only a plain band with one dark beam.",
    facade.replace(' in the whole fort', ' in view'),
    "The view is three bays wide and three storeys tall, the top three storeys of the middle column. The middle column's roof rises above the top edge, out of frame. Top row: sky with the left column's roof on the left, the war room in the middle (a map table; one worker, a human woman studying her own small chart stand), sky on the right. Middle row: the library on the left, the left column's top storey (golden shelves; one worker, an elf man writing at his own lectern); a bunk room in the middle (blue blankets; a mercenary resting on a bunk); on the right, the right column's roof and sky. Bottom row: a storeroom of sacks and barrels on the left (one worker, a wolfman, furry all over, stacking his own crate); a mess hall in the middle (copper pots; one worker ladling stew from his own big pot); the infirmary on the right, the right column's top storey (white curtains; two workers, a human healer grinding herbs at her own small table and a catfolk woman with cat ears and tail rolling bandages at her own stool).",
    "Inside each opening, back to front: the room, seen very slightly from above so a thin strip of its floor shows; its workers at the back of the floor strip; its room foreground at the front of the floor strip or hanging above the workers' heads (a low stack of books, a basin, a row of sacks, hanging herbs, a brass lamp, strings of garlic); a raised wooden plank boardwalk along the bottom fifth of the opening, its back lip hiding the bases of the room foreground; a low rail with small geranium pots on the boardwalk's front edge, its top at a walker's ankle height, the boardwalk's deck visible behind it; then the facade in front of all. One mercenary walks a boardwalk, passing in front of a room foreground piece.",
    "Every worker and mercenary is a small game sprite about half their room's height. Each worker loops their own trade's work pose with their own work station drawn as part of the sprite, standing in place at the back of their room's floor strip.",
    'Late-afternoon golden hour, the low sun warming the roofs; lanterns lit inside.',
    style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
  ].join('\n\n'),
};

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries(P)) {
  writeFileSync(`prompts/round-6/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
