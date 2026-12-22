// E-0606 detail 3, pt 1876: the designer, "the windows are all located at the same location? vary them. the floor too, maybe some
// carpets, etc." (Haiku: every windowed room had one arched window centre-right, upper-middle, from the Smithy reference; four
// floors the same grey cobbles, no rug anywhere). One edit per room on its accepted picture, changing only the window and the
// floor; merge.py keeps the rest. Writes prompts/rooms/<id>-v.txt. Run: node prepare-vary.mjs; draw: bash draw.sh rooms/<id>-v <base>
import { writeFileSync } from 'node:fs';
// Lesson (dormitory, museum, round 1): "the window is gone ... instead a window at the left" only restyled the window where it was;
// removing it worked (tavern) and so did a skylight (scriptorium). What moves it: close up the old window, open a new one named by
// the third of the picture and the object it sits by, and state that it is the only one (dormitory-v2, museum-v2).
const CLOSE = (wall) => `Close up the window on the back wall at the right of centre: there the wall becomes plain ${wall}, like the rest of the wall, with no window, no frame and no shutters.`;
const V = {
  // round 1 (base = the accepted picture): dormitory, museum, tavern, scriptorium as first written (git history); kept: tavern,
  // scriptorium. Round 2 below: window and floor together, or the window alone on a round-1 picture (-v2).
  'dormitory-v2': { base: 'dormitory-vm', win: [CLOSE('whitewashed plaster between timber beams'), 'Open a new small square window with open wooden shutters in the LEFT third of the picture, in the back wall just above the left-hand bunk bed, showing the summer sky.'] },
  'museum-v2': { base: 'museum-vm', win: [CLOSE('carved pale stone'), 'Open one new round window high in the MIDDLE third of the picture, just under the ceiling and centred left to right, showing the snowy winter sky.'] },
  'thrallmess-v': { base: 'thrallmess-m', win: [CLOSE('whitewashed plaster between timber beams'), 'Open one new small square window high in the back wall at the FAR RIGHT of the picture, just above the shelf of bowls and mugs, showing the summer sky.'],
    floor: 'the stone pavers become a packed earth floor strewn with dry rushes' },
  'trainingground-v': { base: 'trainingground', win: [CLOSE('dressed grey stone'), 'Open one new wide, low window in the MIDDLE third of the picture, its sill at the people\'s waist height, its wooden shutters folded back, showing the autumn sky.'],
    floor: 'the wooden planks become a sanded floor, with two square woven straw practice mats lying on it under the people' },
  'trainingpit-v': { base: 'trainingpit-m', win: [CLOSE('rough logs with clay chinking'), 'Open one new small square window with wooden shutters LOW in the back wall, at about the people\'s shoulder height, a little LEFT of the centre of the picture, showing the spring sky.'],
    floor: 'the sanded floor stays, with a few footprints and a worn, scuffed patch where the trainee swings' },
  'embassy-v': { base: 'embassy-m', win: [CLOSE('carved pale stone'), 'Open two new tall narrow arched windows in the MIDDLE third of the picture, one at each side of the big map, showing the snowy winter sky.'],
    floor: 'the plank floor is covered by a large patterned carpet in deep blue and gold under the envoys' },
  'broker-v': { base: 'broker', win: [CLOSE('dressed grey stone'), 'Open one new small window with iron bars high in the LEFT third of the picture, showing the autumn sky.'],
    floor: 'the flagstones stay, and a big worn brown hide rug lies in the middle of the floor' },
  'cells-v': { base: 'cells', floor: 'the plank floor becomes packed earth, with straw heaped in each cell' },
  'torture-v': { base: 'torture-m', floor: 'the cobbled floor becomes large square stone slabs with an iron drain grate in the middle of the floor' },
  'warehouse-v': { base: 'warehouse', floor: 'the cobbled floor becomes heavy wide timber floorboards with a dusting of spilled grain and sawdust' },
};
const KEEP = 'Edit the attached picture. Keep everything else in it exactly as it is: the framing, the people in the room (same faces, bodies, clothes and poses), everything they hold, the room\'s furniture, the walkway with its rail, its walker and its decorations, the light, the colours and the art style.';
const only = process.argv[2] ? new Set(process.argv.slice(2)) : null;
for (const [id, v] of Object.entries(V)) {
  if (only && !only.has(id)) continue;
  const parts = [];
  if (v.win) parts.push(`The windows:\n1. ${v.win[0]}\n2. ${v.win[1]}\nAfter the edit ${/two new/.test(v.win[1]) ? "those two are the only windows" : "that is the only window"} in the room.`);
  if (v.floor) parts.push(`The room's floor (the floor the people stand on, not the walkway): ${v.floor}. The people stand on the new floor exactly where they stood.`);
  writeFileSync(`prompts/rooms/${id}.txt`, `${KEEP} Change only ${parts.length > 1 ? 'these two things' : 'this'}:\n\n${parts.join('\n\n')}\n\nNo text, letters or numbers anywhere.\n`);
  console.log(id, v.base);
}
