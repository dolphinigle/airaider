// E-0603 round 4 (archived; round 5 is prepare.mjs) (pt 1836): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs to prepare-round-3.mjs.
// The plaster facade separates rooms (round 3 E). The foreground layers stay in combat. The room foreground stands on the room floor
// BEHIND the walkway (its base hidden by the walkway's top edge, which v5 puts at the workers' feet: geom.ts CORR_TOP 48, POST 50) or
// hangs from the ceiling; the corridor foreground stands only on the walkway's front edge, its top no higher than the room floor's edge.
// Claude's, to confirm: the facade is the front layer (walkers pass behind its piers); in a raid the fighters stand on the walkway.
// A merc is about half the room's height; three workers; each works its own generic pose with its station inside the sprite.
// Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';

const facade = "The fort's white lime-plaster facade frames the room: a wide oak-framed opening in the plaster, a terracotta tile ledge along its top and a band of plaster wall at each side with a red banner.";
const smithy = 'Inside the opening, the Smithy: soot-dark stone walls, thick oak ceiling beams, a brick forge with an orange fire against the back wall, tool racks, a small window with late-afternoon golden light.';
const smiths = 'a burly dragonkin man, fully scaled, hammering at his own small anvil; an elf woman sharpening a blade at her own foot-pedalled grindstone; a stocky human man filing a buckle at his own little bench vise';
const roomFg = "stacks of iron bars and a water bucket standing at the front of the floor strip, in front of the workers, their bases hidden by the walkway's top edge, no higher than the workers' knees; and iron chains with hooks and a lantern hanging from the ceiling, ending above the workers' heads";
const walkway = "a raised wooden plank boardwalk along the bottom of the opening, a low step above the room's floor, across the bottom fifth of the room and running to the bottom edge; its back lip cuts across the front of the floor strip, below the workers' feet, and hides the bases of the room foreground";
const rail = "a low wooden rail with a few small pots of red geraniums standing on the boardwalk's front edge, its top at a walker's ankle height, with bare planks showing between it and the boardwalk's back lip; it hides only the feet and ankles of anyone walking there";
const walker = "a human woman in a wool cloak carrying a coil of rope, mid-stride, her feet on the planks, passing in front of a stack of iron bars right of centre";
const sizeLine = "Every mercenary is a small game sprite about half the room's height.";
const workLine = "Each worker loops their own trade's work pose with their own work station drawn as part of the sprite, standing in place at the back of the floor strip, the tops of their heads about a quarter of the way down the room.";

const depth = (people, walkerLine) => `Depth, back to front:
- Room: back wall, forge and racks, and a thin strip of the stone floor in front of them.
- ${people}
- Room foreground: ${roomFg}.
- Corridor: ${walkway}.
- ${walkerLine}
- Corridor foreground: ${rail}.
- Facade: the plaster frame, in front of everything.`;

const one = (body, scale) => [
  `One room ${game}. 16:9 landscape, 1920 × 1080, seen from the side and very slightly above, so a thin strip of the room's floor shows.`,
  `Scene: ${facade} ${smithy}`, body, scale, style, sprites, ill.constraints,
  'Background: opaque, painted to every edge.',
].join('\n\n');

const ROOMS = 'Top left, the Library: golden bookshelves and a brass globe; one worker, an elf scribe writing at her own lectern; room foreground: a low stack of books at the front of the floor and a brass lamp hanging from the ceiling. ' +
  'Top right, the Infirmary: white linen curtains and cots; two workers, a human healer grinding herbs at her own small table and a catfolk woman with cat ears and tail rolling bandages at her own stool; room foreground: a low basin at the front of the floor and bundles of drying herbs hanging from the ceiling. ' +
  `Bottom left, the Smithy: soot-dark stone, an orange forge; three workers: ${smiths}; room foreground: low stacks of iron bars at the front of the floor and chains with hooks hanging from the ceiling. ` +
  'Bottom right, the Mess Hall: green cloth, copper pots, a long table against the back wall; one worker, a wolfman, furry all over, ladling stew from his own big pot, and two mercenaries resting at the table; room foreground: a long low bench at the front of the floor and strings of garlic hanging from the ceiling.';

const P = {
  A: one(depth(`Workers: three, spaced evenly across the floor: ${smiths}.`, `Walker on the walkway: ${walker}.`), `${sizeLine} ${workLine}`),
  B: [
    'A layer breakdown sheet for one room of a 2D side-view fantasy game, the kind an art director pins up to show how the scene is built. 16:9 landscape, 1920 × 1080.',
    `The room: ${facade} ${smithy}`,
    `Show this room as seven flat side-on layers pulled apart in depth like the layers of a theatre set, the stack turned to a three-quarter angle and fanned from the back on the left to the front on the right, each foreshortened and overlapping the one behind it. Only the first layer has a backing; the others are cut-out shapes with nothing around them:
- "Room": the empty room, back wall, forge, racks and stone floor.
- "Workers": the three smiths, ${smiths}, each with their own station.
- "Room foreground": the iron bar stacks and bucket, and the hanging chains and lantern.
- "Corridor": the raised wooden plank boardwalk, a long strip.
- "Walker": a human woman in a wool cloak carrying a coil of rope.
- "Corridor foreground": the low rail with geranium pots, ankle-high to the walker.
- "Facade": the white plaster frame with its oak-framed opening, tile ledge and banners.
Thin dotted guide lines run between the layers' outer edges. Mercenaries are drawn at the scale they have in the room, about half its height.`,
    style, sprites,
    'Lettering: only the seven quoted labels, each in small plain white capitals under its layer. No other text.',
    'Background: a plain dark slate-grey sheet behind the layers.',
  ].join('\n\n'),
  C: [
    `Four adjacent rooms ${game}, zoomed so two rooms fill the width and two storeys the height. 16:9 landscape, 1920 × 1080. The fort is seen from the side and very slightly above, so a thin strip of each room's floor shows; each room is a wide 16:9 bay.`,
    "Room separators: the fort's white lime-plaster facade runs between the rooms, each room seen through its own wide oak-framed opening; a terracotta tile ledge runs between the storeys and a red banner hangs on the plaster between neighbouring rooms. The picture's edges crop the facade beyond.",
    `Rooms: ${ROOMS}`,
    "Each opening, back to front: the room; its workers; its room foreground standing at the front of the floor strip or hanging above the workers' heads; a raised wooden plank boardwalk along the bottom fifth of the opening, a low step above the floor, its back lip cutting across the front of the floor strip below the workers' feet and hiding the bases of the room foreground; a low rail with small geranium pots on the boardwalk's front edge, its top at a walker's ankle height, bare planks showing above it; then the plaster facade in front of all. One boardwalk runs along each storey through both openings. One mercenary walks inside one opening on each storey, feet on the planks, passing in front of a room foreground piece.",
    "Every mercenary is a small game sprite about half their room's height. Each worker loops their own trade's work pose with their own work station drawn as part of the sprite, standing in place at the back of their room's floor strip, the tops of their heads about a quarter of the way down their room.",
    'Late-afternoon golden hour outside, oil lanterns lit inside.',
    style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
  ].join('\n\n'),
  D: one(depth('No workers: the floor is clear.',
    'Fighters on the boardwalk, feet on the planks, a raid mid-fight in front of the iron bar stacks: on the left, a furry wolfman, fur all over, swinging a broad axe, and an elf woman lunging with a sword; on the right, two raiders in dark patched leather with clubs, hooded but faces bare, one reeling from a hit. Drawn effects: a short bright arc from the axe, sparks and a white impact flash where the sword strikes, dust from the planks. All faces visible and fierce; their feet and ankles behind the rail, the effects above it.'), sizeLine.replace('Every mercenary is', 'Every fighter, mercenaries and raiders alike, drawn in the same super-deformed sprite style, is')).replace('in front of the workers, ', '').replace(', below the workers\' feet,', ',').replaceAll("the workers' ", "a standing person's "),
};

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries(P)) {
  writeFileSync(`prompts/round-4/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
