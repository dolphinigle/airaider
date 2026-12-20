// E-0603: writes the one-room, four-layer prompts to prompts/<id>.txt from the shared style files (art.md section 2).
// Geometry from v5/src/web/hold/geom.ts: a room is 480 x 270 (16:9); the corridor band covers the room's bottom 48 (18%) and overhangs 12;
// workers' feet 50 above the floor line, walkers' feet 32 above it; a merc frame is 140 high (about half the room). Run: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));

const room = 'The Smithy of a mercenary company\'s fort, seen straight from the side like a dollhouse cut open: soot-dark stone walls, thick oak ceiling beams, a brick forge with an orange fire on the left, leather bellows, tongs and hammers on wall racks, stacked iron bars, a small window on the back wall with late-afternoon golden light. A stone pillar stands at each side edge where the neighbouring rooms begin.';
const smith = 'a burly dragonkin man, fully scaled, in a scorched leather apron, hammering a glowing blade, face fierce and focused';
const anvil = 'a heavy iron anvil on an oak stump beside a quench trough, standing just right of centre, its left end reaching the middle of the room';
const walkway = 'a wooden plank walkway at floor level along the front of the room, its plank edge and posts nearer the viewer than the room\'s stone floor';
const rail = 'a low solid plank rail with two flower boxes of red geraniums, just tall enough to hide a walker\'s feet and shins, a sliver of walkway showing below it';
const walker = 'a human woman mercenary in a wool cloak carrying a coil of rope over her shoulder, mid-stride, looking ahead';
const scale = 'Every mercenary stands about half the room\'s height.';

const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenaries: ${spr.style.proportions} ${spr.style.rendering}`;

const P = {
  A: [
    'One room from a finished 2D side-view fantasy management game, as it looks in play. 16:9 landscape, 1920 × 1080.',
    `Scene: ${room}`,
    `Depth, back to front, all in one picture:
- The room: back wall, forge and racks; its stone floor ends about four fifths of the way down the frame.
- The worker on the room floor, right of centre: ${smith}. Sparks fly from the blade.
- The room's foreground piece: ${anvil}, standing in front of the smith and hiding him from the waist down; his arms, blade and face stay clear above it.
- The corridor: ${walkway}, across the bottom fifth of the frame and running to the bottom edge.
- A walker on the walkway, left of centre, her body overlapping only the anvil's left end so the smith stays clear: ${walker}.
- The corridor foreground: ${rail} along the walkway's front edge, covering only the walker's feet and shins.
${scale}`,
    style, sprites, ill.constraints,
    'Background: opaque, the painted room runs to every edge.',
  ],
  B: [
    'A layer breakdown sheet for one room of a 2D side-view fantasy game, the kind an art director pins up to show how the scene is built. 16:9 landscape, 1920 × 1080.',
    `The room: ${room}`,
    `Show the same room as six flat layers pulled apart in depth like the layers of a theatre set, seen from a three-quarter angle and fanned from the back on the left to the front on the right, each foreshortened and overlapping the one behind it. Only the room layer has a backing; the other five are cut-out shapes with nothing around them:
- "Room": the empty room with its back wall, forge, racks and floor, opaque.
- "Worker": ${smith}, alone.
- "Room foreground": the anvil and quench trough, alone.
- "Corridor": the wooden walkway alone, a long plank strip with posts.
- "Walker": ${walker}, alone.
- "Corridor foreground": the low rail with its geranium boxes, alone.
Each layer is a flat side-on picture; only the stack is turned to a three-quarter angle. Thin dotted guide lines run between the layers' outer edges to show how they stack. The two mercenaries are drawn at the same scale as in the room, about half its height.`,
    style, sprites,
    'Lettering: only the six quoted labels, each in small plain white capitals under its layer. No other text.',
    'Background: a plain dark slate-grey sheet behind the layers.',
  ],
  C: [
    'Four frames of one room from a finished 2D side-view fantasy management game, as it looks in play, in a 2×2 grid. 16:9 landscape, 1920 × 1080; each frame 16:9, divided by thin dark lines running edge to edge.',
    `The room in every frame: ${room} Its stone floor ends four fifths of the way down each frame. Across the bottom fifth runs ${walkway}. Along its front edge runs ${rail}. The anvil and quench trough stand right of centre in front of where the worker stands. Room, anvil, walkway and rail are identical in all four frames; only the mercenaries change.`,
    `- Top left: the room empty, nobody in it.
- Top right: the worker, ${smith}, behind the anvil, hidden from the waist down.
- Bottom left: the same smith at work, and ${walker}, walking left along the walkway left of centre, overlapping only the anvil's left end so the smith stays clear, her shins behind the rail.
- Bottom right: a different worker, an elf woman in a leather apron, behind the anvil, plunging a glowing bar held in tongs into the quench trough in a burst of steam; a furry wolfman, fur all over, walks right along the walkway at the far left, carrying a wooden crate, his shins behind the rail.
${scale}`,
    style, sprites, ill.constraints,
    'Background: opaque, each frame painted to its edges.',
  ],
};

mkdirSync('prompts', { recursive: true });
for (const [id, parts] of Object.entries(P)) {
  const text = parts.join('\n\n');
  writeFileSync(`prompts/round-1/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
