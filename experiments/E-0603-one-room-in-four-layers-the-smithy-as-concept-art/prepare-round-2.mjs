// E-0603 round 2 (archived; round 3 is prepare.mjs) (pt 1833 and "also demo with two workers"): writes prompts/<id>.txt. Round 1's generator is prepare-round-1.mjs.
// Geometry from v5/src/web/hold/geom.ts, as fractions of the room's height (the frame is the room, 16:9): the room floor ends 0.82 down
// (the corridor band covers the bottom 48 of 270); workers' feet 0.81 down, walkers' 0.88 down; a merc is 140 of 270, about 0.52, so a
// worker's head top is about 0.30 down and a walker's about 0.36. The corridor foreground stays below 0.86: only the walkers' feet.
// Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));

const room = 'The Smithy of a mercenary company\'s fort, seen straight from the side like a dollhouse cut open: soot-dark stone walls, thick oak ceiling beams, a brick forge with an orange fire on the left, leather bellows, tongs and hammers on wall racks, stacked iron bars, a small window on the back wall with late-afternoon golden light. A stone pillar stands at each side edge where the neighbouring rooms begin.';
const smith = 'a burly dragonkin man, fully scaled, in a scorched leather apron, hammering a glowing blade, face fierce and focused';
const elf = 'an elf woman in a leather apron, plunging a glowing bar held in tongs into the trough in a burst of steam, face intent';
const walker = 'a human woman mercenary in a wool cloak carrying a coil of rope over her shoulder, mid-stride, looking ahead';
const fg = 'The room\'s foreground pieces, each hiding its worker from the waist down while arms, tools and face stay clear: a heavy iron anvil on an oak stump right of centre, and a stone quench trough left of centre, both standing at the front edge of the stone floor.';
const walkway = 'The corridor: a wooden plank walkway at floor level along the whole front of the room, across the bottom fifth of the frame and running to the bottom edge, its plank edge nearer the viewer than the room\'s stone floor, which ends four fifths of the way down.';
const scale = 'Scale and placement: every mercenary is about half the room\'s height. The workers stand on the room floor just behind their foreground pieces, the tops of their heads about a third of the way down the frame. Walkers stand on the walkway, slightly lower and nearer.';
const RAIL = {
  low: 'The corridor foreground, small and low: a low edging plank along the walkway\'s front edge with a few tiny pots of red geraniums; edging, pots and flowers all stay inside the bottom seventh of the frame, no higher than a walker\'s ankles. It covers only the walkers\' feet and leaves the room, its foreground pieces and the workers fully in view.',
  sparse: 'The corridor foreground, small and sparse: only a small low flower box of red geraniums at the foot of each side pillar, flowers included no higher than a walker\'s ankles and inside the bottom seventh of the frame; the rest of the walkway\'s front edge is open. It never covers the room, its foreground pieces or the workers.',
};

const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;
const view = (rail, people) => [
  'One room from a finished 2D side-view fantasy management game, as it looks in play. 16:9 landscape, 1920 × 1080.',
  `Scene: ${room}`,
  `Depth, back to front, all in one picture:\n- The room: back wall, forge and racks.\n- ${people}\n- ${fg}\n- ${walkway}\n- A walker on the walkway to the right of the anvil, passing in front of its right end: ${walker}.\n- ${RAIL[rail]}\n${scale}`,
  style, sprites, ill.constraints,
  'Background: opaque, the painted room runs to every edge.',
].join('\n\n');
const two = `Two workers on the room floor: behind the quench trough, ${elf}; behind the anvil, ${smith}, sparks flying from the blade.`;

const P = {
  A: view('low', two),
  B: view('sparse', two),
  C: [
    'Four frames of one room from a finished 2D side-view fantasy management game, as it looks in play, in a 2×2 grid. 16:9 landscape, 1920 × 1080; each frame 16:9, divided by thin dark lines running edge to edge.',
    `The room in every frame: ${room} ${fg.replace(', each hiding its worker from the waist down while arms, tools and face stay clear', '')} ${walkway} ${RAIL.low} Room, foreground pieces, walkway and edging are identical in all four frames; only the mercenaries change.`,
    `- Top left: the room empty, nobody in it.
- Top right: one worker: behind the anvil, ${smith}, hidden from the waist down.
- Bottom left: two workers: the same smith, and behind the quench trough, hidden from the waist down, ${elf}.
- Bottom right: the same two workers, and ${walker}, walking along the walkway to the right of the anvil, passing in front of its right end, her feet behind the low edging.
${scale}`,
    style, sprites, ill.constraints,
    'Background: opaque, each frame painted to its edges.',
  ].join('\n\n'),
};

mkdirSync('prompts', { recursive: true });
for (const [id, text] of Object.entries(P)) {
  writeFileSync(`prompts/round-2/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
