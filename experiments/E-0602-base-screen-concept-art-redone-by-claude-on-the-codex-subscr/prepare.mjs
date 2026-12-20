// E-0602: writes the four Base screen prompts to prompts/<id>.txt from the shared style files (art.md section 2).
// Run from this folder: node prepare.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));

const frame = (view) => `A full-screen gameplay screenshot of a finished 2D fantasy management game for PC, 16:9 landscape, 1920 × 1080, no device frame. ${view}`;

const place = 'The home base of a mercenary company: a fort cut open and seen straight from the side, like a dollhouse. Every storey is a row of equal room bays with straight walls and level floors. Each bay is a wide landscape room, 16:9, nearly twice as wide as it is tall; some rooms span two bays. White lime plaster, oak beams, terracotta roof tiles, red cloth banners. Outside it is late summer at golden hour, warm sun from the left and long blue shadows; inside, oil lanterns are just lit.';

const gate = (arch = 'a broad open stone arch filling the bay') => `In the middle bay of the ground floor stands the Gate: ${arch} with red banners either side. Through it a road winds away over fields and low hills to the horizon.`;

const layers = (close, gateOn = true) => close
  ? `Each storey is built in four depths, back to front: the room with its furniture; the mercenaries working in it; the room's own foreground piece in front of their legs; then a continuous wooden walkway along the whole storey where other mercenaries walk past, edged by a low rail with flower boxes.${gateOn ? ' The rail opens at the Gate so the road runs straight in.' : ''} Every room shows its trade at a glance by its shape, furniture and one strong colour.`
  : 'Each storey is a row of rooms behind a continuous wooden walkway with a low rail, open at the Gate. Every room shows its trade at a glance by its shape, furniture and one strong colour.';

const people = (close) => 'The mercenaries are small game sprites, adult men and women of several peoples: humans, elves, furry wolfmen with fur all over, fully scaled dragonkin, in worn leather, wool and linen.' +
  (close ? ' Each one is busy with a different task and their faces show how they feel about it.' : '');

const hud = (h) => `Interface, painted over the scene as floating panels of dark navy enamel with thin gold trim, crisp and readable:
- Top left: a round calendar medallion reading "Week ${h.week}" with a small sun.
- Top centre: one slim bar with a gold coin "${h.gold}", a violet diamond "${h.pres}" beside a short violet gauge, and a smiling face "${h.mor}".
- Left edge: a narrow column of small goods icons, each with a small count: ${h.goods}.
- Right edge: a column of ${h.mercs} square mercenary portrait cards, each with a small level number.
- Bottom centre: three tabs "Rooms" "Jobs" "Build", with "${h.tab}" highlighted.
- Bottom right: a large vermilion button "End week".
The panels are slim and sit at the very edges, overlapping only the outer margin of the scene. Lettering and numbers appear only inside these panels, never in the scene.`;

const MID = { week: 19, gold: '1,240', pres: '86', mor: '72', goods: 'bread, grain, timber, iron bars, ale barrel, cloth, potion, arrows', mercs: 'six', tab: 'Rooms' };

const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Mercenary sprites: ${spr.style.proportions} ${spr.style.rendering}`;
const bg = 'Background: opaque, the painted scene runs to every edge behind the panels.';

const P = {
  A: {
    close: true, hud: MID,
    view: 'Zoomed in to play: three wide 16:9 room bays fill the width edge to edge and three storeys fill the height, the ground floor across the middle.',
    scene: `${gate()} Two mercenaries walk up the road towards it; the nearer is about to step under the arch. Left of the Gate, the Farm, a garden plot under an open trellis, its low back wall showing the fields: a farmer kneels behind a row of cabbages, pulling one up. Right of the Gate, the Smithy with an orange forge glow: a dragonkin smith hammers behind the anvil. On the storey above, the War Room sits over the Gate: a captain leans on the far side of a big map table. Beside it, a bunk room and an infirmary with white curtains. Below the ground floor, the cellar storey: a barrel store and a kitchen with a big hearth.`,
  },
  B: {
    close: true, hud: MID, gate: false,
    view: 'Zoomed in to play: three wide 16:9 room bays fill the width edge to edge and three storeys fill the height, high in the fort.',
    scene: 'Rooms of different sizes fit together. Right bay, top two storeys: one two-storey Dormitory bunk hall, still a full bay wide, with blue blankets, an inner stair and a gallery joining its two levels; one merc climbs the stair, one sits on a bunk. Left two bays, middle storey: a wide Mess Hall with copper pots and green cloth: mercenaries eat behind a long bench table. Above it, a Library with golden bookshelves and a brass globe (an elf reads behind a stack of books on a desk) and an Infirmary with white curtains (a healer bandages an arm behind a cot). Bottom storey: a Tavern with a bar counter and a training room with straw dummies. The walkway runs in front of every room, the Dormitory hall on both its levels; a wolfman carries a sack along it.',
  },
  C: {
    close: false, hud: MID,
    view: 'Zoomed far out: the whole fort fits on screen, small and detailed.',
    scene: `${gate()} The fort is one straight-sided building under a single stepped roofline, crowded: five storeys of rooms above the ground floor and five basements cut into the rock below, five wide bays across, so the whole fort is a little taller than wide, with short stairs at the ends of each walkway. Upper storeys: bunk rooms, a library, an infirmary, archery butts and a red War Room. Ground floor: the farm, a saw yard and a smithy. Basements: kitchens, brewery vats, an armoury, a treasury and, deepest, a mine with blue crystals. Countryside stretches either side above ground, cut rock below. Dozens of tiny mercenaries work in the rooms and walk the walkways.`,
  },
  D: {
    close: false, hud: { week: 3, gold: '180', pres: '12', mor: '64', goods: 'bread, grain, timber', mercs: 'three', tab: 'Build' },
    view: 'Zoomed out so the whole young fort fits on screen with countryside around it.',
    scene: `The fort is small and new, two storeys of five bays under a terracotta roof. ${gate('a broad plain timber arch filling the bay')} Ground floor, left to right: an empty plot, the Farm with one farmer hoeing behind a crop row, the Gate, a Dormitory of bunks, an empty plot. Upper storey: the War Room over the Gate with a map table, and empty plots in the other four bays. Each empty plot is a bare bay with scaffolding and a faint glowing gold plus sign floating in its middle. Only three mercenaries: the farmer, and two walking the walkway, one stopping to look at an empty plot.`,
  },
};

mkdirSync('prompts', { recursive: true });
for (const [id, p] of Object.entries(P)) {
  const text = [frame(p.view), `Scene: ${place} ${p.scene}`, `Layout of each storey: ${layers(p.close, p.gate !== false)}`, `People: ${people(p.close)}`, hud(p.hud), style, sprites, bg].join('\n\n');
  writeFileSync(`prompts/${id}.txt`, text + '\n');
  console.log(id, text.split(/\s+/).length, 'words');
}
