// E-0600: the Gate's room (D-1103 point 1826), one 16:9 picture a tier, from E-0428's room template (its tier ladder, floor and style lines), the
// centre piece an open arch onto the road; then one 2x2 sheet of its square icons, the four rooms attached.   node gen.mjs  writes prompts/
import fs from 'node:fs';
import { MERC, WHERE } from '../E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/art.mjs';
const here = new URL('.', import.meta.url).pathname;
const STYLE = 'Style: clean modern game illustration with crisp dark lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const rooms = [1, 2, 3, 4].map(t => [
  'Use: one room picture for a 2D side-view fantasy fort-building game: the gate of a mercenary company\'s fort, on the ground floor, drawn from inside the fort looking straight out. It stands in a row of rooms beside the fort\'s other rooms, and the game\'s characters walk up the road toward the viewer and in through this arch, so the way through stays empty.',
  'The attached picture is another room of the same fort at the same tier, shown for its drawing style and materials only: the same lineart weight, flat colour blocks, cel shading, timber and stone. Take none of its furniture or layout.',
  'View: a wide landscape picture seen straight on at standing height, the eye line level with the horizon outside. The back wall fills the picture edge to edge.',
  'The gate: one big open archway in the exact centre of the back wall, as wide as the middle third of the picture, its top near the ceiling and its foot on the floor line at three quarters of the way down. Its two tall doors stand folded open flat against the wall on each side. Through the arch a pale dirt road starts at the threshold at full width and runs straight away from the viewer, narrowing to a small point on the horizon at the centre of the arch, through green fields with a few round trees and soft blue hills under a bright clear sky. The road and the arch are empty.',
  'The sides: on the left, a guard\'s spear rack and a hanging lantern; on the right, a round wooden winch with its chain and a small barrel. A plain royal blue banner hangs on the wall on each side, outside the doors.',
  'Floor: the bottom quarter of the picture is the room\'s own level floor, clear and empty, running from edge to edge and down to the bottom edge; the road outside meets it at the threshold.',
  `Materials and light: ${MERC.ladder.above[t - 1].replace(/the three pieces[^.;]*[.;]?/g, '').replace(/^Tier \d,\s*/, '').replace(' through two small plain windows, the plainest-lit tier', '').replace(/[;,]\s*$/, '.')}`,
  STYLE,
  'No people, no animals, no writing.',
].join('\n'));
rooms.forEach((p, i) => fs.writeFileSync(here + `prompts/room-t${i + 1}.txt`, p));
console.log(rooms[0]); console.log(MERC.ladder.above.slice(0, 4).join('\n'));
