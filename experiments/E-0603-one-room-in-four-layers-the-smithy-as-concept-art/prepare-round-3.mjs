// E-0603 round 3 (archived; round 4 is prepare.mjs) (pt 1835): writes prompts/<id>.txt. Earlier rounds: prepare-round-1.mjs, prepare-round-2.mjs.
// The designer's points: a merc is about half the room's height; rooms are drawn for three workers; each worker shows its OWN work-pose
// sprite with its station inside the sprite (not an action made for the workplace); the room foreground is the room's own fixed pieces,
// low at the floor's front or hanging from above; the corridor foreground may be a rail that covers only the corridor; rooms are also
// battle stages (D-1224: the room's painted art is the stage); and four adjacent rooms in 2x2 to find the room separator.
// Geometry (v5 geom.ts, fractions of one room's height): floor ends 0.82 down; workers' heads ~0.30, feet ~0.81; walkers' feet ~0.88.
// Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;
const game = 'from a finished 2D side-view fantasy management game, as it looks in play';
const sprite = 'Every mercenary is a small game sprite about half their room\'s height. Each worker loops their own trade\'s work pose with their own work station drawn as part of the sprite, standing in place.';

const smithy = 'The Smithy: soot-dark stone walls, thick oak ceiling beams, a brick forge with an orange fire against the back wall, tool racks and stacked iron bars, a small window with late-afternoon golden light.';
const smiths = 'Three workers spaced evenly across the floor: a burly dragonkin man, fully scaled, hammering at his own small anvil; an elf woman sharpening a blade at her own foot-pedalled grindstone; a stocky human man filing a buckle at his own little bench vise.';
const smithyFg = 'The room\'s foreground, its own fixed pieces in front of the workers: low stacks of iron ingots and a water bucket along the front edge of the floor, no higher than the workers\' knees; and from the ceiling, iron chains with hooks and a hanging lantern, ending above the workers\' heads.';
const walkway = 'The corridor: a wooden plank walkway at floor level along the front of the room, across the bottom fifth of the frame, running to the bottom edge; the room\'s stone floor ends four fifths of the way down.';
const rail = 'The corridor foreground: a wooden rail along the walkway\'s front edge with a few pots of red geraniums, its top level with the room\'s floor edge so it covers only the walkway and the lower legs of anyone walking it, never the room.';
const walker = 'A walker on the walkway at the far right, past the last worker, just entering the frame: a human woman in a wool cloak carrying a coil of rope, mid-stride.';

const one = (scene, people) => [
  `One room ${game}. 16:9 landscape, 1920 × 1080. The room fills the frame, seen straight from the side like a dollhouse cut open, a stone pillar at each side edge.`,
  `Scene: ${scene}`, people, style, sprites, ill.constraints, 'Background: opaque, the painted room runs to every edge.',
].join('\n\n');

const ROOMS = 'Top left, the Library: golden bookshelves and a brass globe; one worker, an elf scribe writing at her own lectern; foreground: a low stack of books at the floor\'s front and a brass lamp hanging from the ceiling. ' +
  'Top right, the Infirmary: white linen curtains and cots; two workers, a human healer grinding herbs at her own small table and a catfolk woman with cat ears and tail rolling bandages at her own stool; foreground: a low basin and folded linen at the floor\'s front and bundles of drying herbs hanging from the ceiling. ' +
  'Bottom left, the Smithy: soot-dark stone, an orange forge; three workers, a dragonkin man hammering at his own small anvil, an elf woman at her own grindstone, a human man at his own bench vise; foreground: low ingot stacks at the floor\'s front and chains with hooks hanging from the ceiling. ' +
  'Bottom right, the Mess Hall: green cloth, copper pots, a long table against the back wall; one worker, a wolfman, furry all over, ladling stew from his own big pot, and two mercenaries resting at the table; foreground: a long low bench at the floor\'s front and strings of garlic hanging from the ceiling.';
const SEP = {
  C: 'Oak frame: the rooms sit in the grid of a half-timbered house cut open. Thick dark oak posts stand between neighbouring rooms and a heavy oak beam runs between the storeys, with pegged joints.',
  D: 'Stone piers and arches: rough grey stone piers stand between neighbouring rooms, each room under its own shallow stone arch that rises only a little across the room\'s top, and a thick stone floor slab with a carved edge runs between the storeys.',
  E: 'Plaster facade: the fort\'s white lime-plaster wall stays between the rooms, each room seen through its own wide opening framed in oak, with the room\'s walkway and rail inside the opening along its bottom; a terracotta tile ledge runs between the storeys and a red banner hangs on the wall between neighbouring rooms.',
  F: 'Thin and open: slim posts bound with iron and thin floor beams, the rooms almost touching so the four read as one busy interior.',
};
const grid = (sep) => [
  `Four adjacent rooms ${game}, zoomed so two rooms fill the width and two storeys the height. 16:9 landscape, 1920 × 1080. The fort is cut open and seen straight from the side like a dollhouse; each room is a wide 16:9 bay.`,
  `Room separators: ${sep} The frame\'s outer side and top edges cut through the next rooms\' separators, the same as between these rooms.`,
  `Rooms: ${ROOMS}`,
  `Each storey: the rooms\' floor ends a fifth of a room above the storey\'s bottom; across that bottom strip runs a wooden plank walkway in front of both rooms, edged by a rail with geranium pots that covers only the walkway. One mercenary walks each walkway, in a gap between workers so no face or station is covered. Room foreground pieces stay low at the floor\'s front or hang above the workers\' heads, so faces and work stations stay in view.`,
  sprite, 'Late-afternoon golden hour outside, oil lanterns lit inside.',
  style, sprites, ill.constraints, 'Background: opaque, painted to every edge.',
].join('\n\n');

const P = {
  A: one(smithy, `Depth, back to front, all in one picture:\n- The room: back wall, forge and racks.\n- ${smiths}\n- ${smithyFg}\n- ${walkway}\n- ${walker}\n- ${rail}\n${sprite} The workers stand on the room floor, the tops of their heads about a third of the way down the frame.`),
  B: one(smithy + ' The room picture alone is the battle stage: no walkway, rail or foreground pieces, and its stone floor runs to the bottom edge.',
    'A raid on the fort, mid-fight on the Smithy floor. On the left, two mercenaries: a furry wolfman, fur all over, swinging a broad axe, and an elf woman lunging with a sword. On the right, two raiders in dark patched leather with clubs, hooded but faces bare, one reeling from a hit. Drawn effects: the axe leaves a short bright arc, sparks and a white impact flash where the sword strikes, dust kicked up from the floor. Every fighter is a small game sprite about half the room\'s height, standing on the floor in a side-on battle line, all faces visible and fierce.'),
  ...Object.fromEntries(Object.entries(SEP).map(([k, v]) => [k, grid(v)])),
};

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries(P)) {
  writeFileSync(`prompts/round-3/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
