// E-0603 round 5 (archived; round 6 is prepare.mjs) (pt 1838): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs to prepare-round-4.mjs.
// The facade follows the Gate's tier along the rooms' four-tier ladder (E-0428 art.mjs MERC.ladder.above; the Gate's steps in names.ts).
// No roof or tile ledge between storeys; the roof only along the top. The 2x2 is two rooms above ground over two below, the basement facade
// the same (A) and different (B). Layers as round 4 (pt 1836): floor strip, workers at its back, room foreground at its front or hanging,
// a raised boardwalk whose back lip hides the room foreground's bases, an ankle-high rail, the facade in front.
// Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';

const TIER = [
  'facade tier 1: rough grey logs chinked with mud, patched sacking hung at the sides, OPENING framed by unbarked poles',
  'facade tier 2: honey-coloured timber framing with whitewashed lime plaster between, OPENING framed in oak, red banners on the plaster',
  'facade tier 3: cool blue-grey dressed stone, OPENING under a round stone arch, black iron fittings and iron lanterns',
  'facade tier 4: pale carved stone with dark polished wood pilasters and gold trim, OPENING framed in carved wood, brass lanterns and rich hangings',
];
const storeyBand = 'Between storeys runs only a plain band of the facade with one dark beam; the only roof is the terracotta roof along the very top of the fort.';
const T = (i, one) => TIER[i].replace('OPENING', one ? 'the opening' : 'each opening');
const layers = "Inside each opening, back to front: the room, seen very slightly from above so a thin strip of its floor shows; its workers at the back of the floor strip; its room foreground at the front of the floor strip or hanging above the workers' heads; a raised wooden plank boardwalk along the bottom fifth of the opening, a low step above the floor, its back lip hiding the bases of the room foreground; a low rail with small pots of red geraniums on the boardwalk's front edge, its top at a walker's ankle height, the boardwalk's deck visible behind it; then the facade in front of all.";
const sprite = "Every worker and mercenary is a small game sprite about half their room's height. Each worker loops their own trade's work pose with their own work station drawn as part of the sprite, standing in place at the back of their room's floor strip, the tops of their heads about a quarter of the way down their room.";

const ROOMS = 'Top left, above ground, the Smithy: soot-dark stone, an orange forge; three workers: a dragonkin man, fully scaled, hammering at his own small anvil, an elf woman at her own grindstone, a human man at his own bench vise; room foreground: low stacks of iron bars at the front of the floor and chains with hooks hanging from the ceiling. ' +
  'Top right, above ground, the Mess Hall: green cloth, copper pots, a long table against the back wall; one worker, a wolfman, furry all over, ladling stew from his own big pot, and two mercenaries resting at the table; room foreground: a long low bench at the front of the floor and strings of garlic hanging from the ceiling. ' +
  'Bottom left, underground, the Brewery: copper vats and stacked casks under a vaulted cellar ceiling; two workers, a catfolk woman with cat ears and tail stirring her own mash tub and a human man rolling his own small cask; room foreground: a row of low barrels at the front of the floor and hop garlands hanging from the ceiling. ' +
  'Bottom right, underground, the Mine: a rough rock gallery with veins of blue crystal; two workers, a dragonkin woman with horns and a tail swinging her own pick at a rock face and a human man shovelling ore into his own cart; room foreground: low heaps of ore at the front of the floor and a lantern on a chain hanging from the ceiling.';
const walkers = 'One boardwalk runs along each storey through both openings. On each storey one mercenary walks inside one opening, feet on the planks, passing in front of a room foreground piece: a human woman in a wool cloak with a coil of rope above ground, an elf man carrying a sack of grain underground.';

const grid = (below) => [
  `Four adjacent rooms ${game}, zoomed so two rooms fill the width and two storeys the height. 16:9 landscape, 1920 × 1080. The fort is seen from the side; each room is a wide 16:9 bay.`,
  `The top storey is the ground floor, above ground; the bottom storey is a basement below it. Between them runs the ground line: grass and soil meeting the facade, with dark soil around the lower facade and no daylight below the grass.`,
  `Facade above ground: ${T(1)}. Facade underground: ${below} ${storeyBand} The roof is out of frame above; the picture's edges crop the facade beyond.`,
  `Rooms: ${ROOMS}`,
  layers, walkers, sprite,
  'Late-afternoon golden hour above ground; underground, lit by oil lanterns.',
  style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
].join('\n\n');

const P = {
  A: grid('the same honey timber framing and whitewashed plaster, continuing down below the ground line, with lanterns hung on the plaster.'),
  B: grid('rough cut rock and packed earth with roots, each opening braced by heavy timber mine props and a lintel beam, lanterns hung on the props.'),
  C: [
    `Four frames ${game}, in a 2×2 grid, each showing the same single room with the fort's facade at one of four upgrade tiers. 16:9 landscape, 1920 × 1080; each frame 16:9, divided by thin dark lines running edge to edge.`,
    'In every frame the same room fills the opening: the Smithy, soot-dark stone walls, an orange forge, tool racks; three workers at the back of the floor strip (a dragonkin man, fully scaled, hammering at his own small anvil; an elf woman at her own grindstone; a human man at his own bench vise); low stacks of iron bars at the front of the floor and chains hanging from the ceiling; a raised plank boardwalk along the bottom fifth with an ankle-high rail of geranium pots. Only the facade framing the opening changes, from plain to grand:',
    `- Top left: ${T(0, 1)}.\n- Top right: ${T(1, 1)}.\n- Bottom left: ${T(2, 1)}.\n- Bottom right: ${T(3, 1)}.`,
    "Every worker is a small game sprite about half the room's height, in the mercenary sprite style below. Each worker loops their own trade's work pose with their station drawn as part of the sprite.",
    style, sprites, ill.constraints, 'Background: opaque, each frame painted to its edges.',
  ].join('\n\n'),
  D: [
    `The whole fort ${game}, zoomed out: three room bays wide, five storeys above ground and two basements below. 16:9 landscape, 1920 × 1080. The fort stands in the middle of the picture, taller than wide, each bay a wide 16:9 room; the ground line lies about two thirds of the way down, countryside to both sides above it and cut rock below.`,
    `Facade: ${T(1)}, on every storey above ground; underground, rough cut rock with each opening braced by timber mine props. ${storeyBand}`,
    'In the middle of the ground floor stands the Gate: a broad open stone arch, and through it a painted view of fields and a road to the horizon. The other openings show a mix of rooms told apart by their furniture and light: bunk rooms, a library, an infirmary with white curtains, a war room with a map table, a smithy with an orange forge, a mess hall with copper pots; underground, a brewery with copper vats and a mine with blue crystals.',
    "Each opening has a raised plank boardwalk along its bottom with a low geranium rail; small mercenaries work in the rooms and walk the boardwalks, each about half their room's height.",
    'Late-afternoon golden hour, long blue shadows; lanterns lit inside.',
    style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
  ].join('\n\n'),
};

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries(P)) {
  writeFileSync(`prompts/round-5/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
