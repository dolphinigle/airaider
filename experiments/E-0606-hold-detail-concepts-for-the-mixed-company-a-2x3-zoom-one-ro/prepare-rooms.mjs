// E-0606 detail 2b: more single rooms for the mixed company (the designer, after pt 1872): thrall cells, Dormitory (resting mercs
// posed in their own sprites, not on the room's bunks), a prestige building, a morale building, the Farm, a building without
// workers, the Gate, the Torture Chamber and a production building; the walkway decorations and their positions varied, the tiers
// varied. One template, the accepted one-room Smithy's (prompts/R3.txt + pt 1872), so the set stays one look.
// Writes prompts/rooms/<id>.txt. Run: node prepare-rooms.mjs
// Each picture gets two attached pictures: raw/refs/room.png (the accepted one-room Smithy: format, figure size, finish) and
// raw/refs/X<tier>.png (the accepted mixed fort at that tier: materials). draw: bash draw.sh rooms/<id> raw/refs/room.png raw/refs/X<t>.png
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Every figure: ${spr.style.proportions} ${spr.style.rendering} Chibi in head size only: adult shoulders, chests and hips.`;

// The tier's look: the facade's arch, the basement framing, the walkway (E-0605 pt 1865), the season seen through windows (pt 1857).
const TIER = {
  1: { arch: 'a rough log frame', walls: 'rough log walls with clay chinking', base: 'rough timber props and packed earth',
       walk: 'a walkway of plain timber planks', face: 'its front face a plain plank board', rail: 'a plank rail on thin wooden posts',
       season: 'spring, a fresh clear morning' },
  2: { arch: 'a honey-coloured timber frame', walls: 'honey-coloured timber framing with whitewashed plaster', base: 'dark timber framing, rough stone and pit props',
       walk: 'a walkway of honey-coloured squared timber planks', face: 'its front face whitewashed plaster over a timber beam', rail: 'squared honey-coloured timber posts under a terracotta-red top rail',
       season: 'high summer, a warm golden afternoon' },
  3: { arch: 'a round arch of dressed grey stone', walls: 'dressed grey stone', base: 'dressed stone and heavy timber',
       walk: 'a walkway of grey stone flagstones on carved stone brackets', face: 'its front face a band of dressed grey stone', rail: 'short round grey stone balusters under a dark stone top edge',
       season: 'autumn, a bright late afternoon' },
  4: { arch: 'an arch of carved pale stone with gold trim', walls: 'carved pale stone and dark wood with gold trim', base: 'carved stone, dark beams and iron',
       walk: 'a walkway of polished dark wood boards edged in carved pale stone', face: 'its front face carved pale stone with a thin gold line', rail: 'slim black wrought-iron posts under a polished dark wood top rail, gilded ball finials on the end posts',
       season: 'winter, a clear cold afternoon with light snow falling' },
};

// The rooms. back: the room background (layer 1); strip: the worker strip (layer 2); front: the room foreground (layer 3);
// walker / decor: the walkway's walker and placed decorations (v5 data/decor.ts), their positions varied (the designer).
const ROOMS = [
  { id: 'dormitory', name: 'the Dormitory', tier: 2, below: false,
    back: 'two bunk beds with blue blankets, neatly made and empty, a tall wardrobe, pegs with cloaks and packs, a window showing the summer sky',
    strip: 'In the worker strip, three figures side by side with space between them: at the left, the maid, a broad-shouldered grown dragonkin woman with a human face, horns and a tail, in a plain work dress and apron, standing and shaking out a blue blanket; in the middle, a resting orc mercenary man sitting on his own rolled bedroll on the floor with his back against his own travel pack, eyes closed, dozing; at the right, a resting wolfman mercenary reclining on his own bedroll laid on the floor, propped up on his own pack, arms behind his head, smiling, his bedroll about twice a standing figure\'s width. The resting men use only their own bedrolls and packs, never the bunks.',
    front: 'a low wooden clothes chest at the far left of the floor\'s front edge; a small lantern hung high from a beam',
    walker: null,
    decor: 'two of the company\'s placed decorations: at the far left end of the walkway, a brass parrot cage on a stand with a red parrot; at the far right end, a tall blue-and-white porcelain vase' },
  { id: 'cells', name: 'the thrall cells, a Prison', tier: 1, below: true,
    back: 'three cells side by side fill the room from its back wall to the front of its floor, divided by plank walls, each with straw on the floor and a water bucket, lit by a torch',
    strip: 'In the worker strip, three captives in one row, one in each cell, each in a plain long-sleeved, knee-length linen smock, plain iron cuffs on their wrists: at the left, a broad, bearded grown human man, gripping the bars, angry; in the middle, a tall, strong grown human woman in her thirties with a strong jaw, arms folded, defiant; at the right, a heavy grown orc man sitting on a low stool, head down, weary.',
    front: 'the cells\' fronts: floor-to-ceiling rough wooden bars along the front edge of the floor, in front of the captives, with wide gaps so each captive\'s face shows plainly between two bars (the one foreground piece taller than the knees)',
    walker: 'A broad orc mercenary guard walks along the walkway from right to left, a ring of keys in his hand',
    decor: 'one of the company\'s placed decorations at the far right end of the walkway: a bleached dragon skull on a low wooden stand' },
  { id: 'museum', name: 'the Museum, a prestige hall', tier: 4, below: false,
    back: 'gilded display pedestals holding an ancient golden mask, a cracked stone idol of a beast and a jewelled dagger, a great beast\'s fossil skull on the back wall, glass cases, red velvet drapes, a tall window showing the snowy winter sky',
    strip: 'In the worker strip, its one worker: the archaeologist, a broad-shouldered grown elf man in his forties with a short beard, in a fine dark coat, standing at his own small pedestal and brushing dust from a stone tablet carved with a beast, pleased.',
    front: 'two knee-high brass posts with a red velvet rope between them at the front of the floor; a small crystal chandelier hung high at the top edge',
    walker: 'A grey wolfman mercenary in blue armour walks along the walkway from left to right',
    decor: 'two of the company\'s placed decorations: at the far left end of the walkway, a white marble winged lion statue on a low plinth; and a tall gold candelabra with lit candles standing just in front of the walking wolfman, overlapping his legs and one side, he plainly visible from the chest up' },
  { id: 'tavern', name: 'the Tavern, a morale building', tier: 3, below: false,
    back: 'big barrels stacked along the back wall, a long bar counter, shelves of bottles and tankards, a warm hearth with a red glow, a round window showing the autumn sky',
    strip: 'In the worker strip, three figures side by side with space between them: at the left, the barkeep, a full-figured grown human woman in her thirties with a strong jaw, in a high-necked blouse under a laced bodice and an apron, standing at her own short counter end, pouring ale from a jug; in the middle, a resting dragonkin mercenary man standing and laughing, raising a foaming tankard; at the right, a resting human mercenary man with a beard, sitting on his own stool, a tankard in his hand, telling a story.',
    front: 'a small three-legged stool and a dropped tankard at the front of the floor; strings of dried hops hanging from a beam',
    walker: null,
    decor: 'two of the company\'s placed decorations: at the far right end of the walkway, a stuffed boar standing on a wooden base; at the far left end, a bronze gong on a dark wooden frame' },
  { id: 'farm', name: 'the Farm', tier: 1, below: false,
    open: true,
    back: 'no back wall: the side walls and roof end a short way behind the opening, and the back is a low wattle fence with a spring meadow and blossoming trees beyond it, no buildings; a shed corner with hanging tools at the left; rows of young green crops run across the floor through the worker strip',
    strip: 'In the worker strip, three farmers side by side with space between them, each at their own task: at the left, a broad grown human thrall man in a patched tunic, hoeing between the crop rows at his feet; in the middle, a broad-shouldered grown orc thrall woman with a human face and green skin, in a worn work dress, watering the rows from a big watering can; at the right, a wolfman mercenary carrying a bundle of hay on his shoulder.',
    front: 'a basket of turnips and a low wooden handcart at the front edge of the floor; a string of onions hanging from the beam',
    walker: 'A human mercenary man with a crossbow on his back walks along the walkway from right to left',
    decor: 'one of the company\'s placed decorations at the far left end of the walkway: a stone sundial on a short pillar' },
  { id: 'warehouse', name: 'the Warehouse, a building with no workers', tier: 2, below: true,
    back: 'tall wooden racks along the back wall loaded with crates, sacks of grain, rolled cloth and barrels, a rope hoist hanging from a beam, lit by lanterns',
    noPeople: true,
    strip: 'The Warehouse has no workers: the worker strip is a band of floor with crates and sacks stacked on it and no people.',
    front: 'a stack of two crates and a sack at the front of the floor; the hoist\'s rope and hook hanging above',
    walker: 'A broad grown orc thrall man in a worn tunic walks along the walkway from left to right, carrying a wooden crate on his shoulder',
    decor: 'one of the company\'s placed decorations: a knee-high gold-banded treasure chest with its lid shut, standing just in front of the walking orc, overlapping his shins, he plainly visible from the knees up' },
  { id: 'gate', name: 'the Gate', tier: 3, below: false,
    open: true,
    back: 'no back wall: the back of the bay is a second, open round gateway of dressed grey stone with its iron portcullis raised at its top, and through it a dirt road winds away over autumn fields toward rust and gold woods on the hills',
    strip: 'The Gate has no workers. Far down the road, two tiny figures walk toward the gate with packs on their backs (scenery, smaller than the figure scale). The worker strip holds only a newly arrived mercenary at the right, a broad grown dragonkin man in from the back gateway, a pack on his back, looking around with a grin.',
    front: 'two low iron lanterns at the front corners of the floor',
    walker: 'A full-figured grown human mercenary woman in her thirties with a strong jaw walks along the walkway from left to right, turning to wave back at the newcomer',
    decor: 'two of the company\'s placed decorations: at the far left end of the walkway, a captured enemy banner, ragged and dark red with a black boar emblem, on a pole in a stand; at the far right end, a gilded laurel wreath on a wooden stand' },
  { id: 'torture', name: 'the Torture Chamber', tier: 4, below: true,
    back: 'a dark stone back wall, a flat wooden stretching table with rollers, a table of iron tools laid out in rows, glowing braziers, lit by firelight',
    strip: 'In the worker strip, three figures side by side with space between them: at the left, a third torturer, a broad grown orc mercenary man in a heavy canvas apron, polishing iron tools at his own small workbench, bored; (no captive: the Torture Chamber\'s Torturers make Control by their own work, round 2) in the middle, a torturer, a broad human mercenary man with a shaved head and a heavy brown canvas apron, tending his own brazier with iron tongs, grim; at the right, a second torturer, a dragonkin mercenary man with a ring of keys at his belt and a closed ledger under his arm, watching, stern.',
    front: 'a wooden bucket and a coil of heavy chain at the front of the floor; a small iron cage hung high at the top edge',
    walker: null,
    decor: 'one of the company\'s placed decorations at the far right end of the walkway: a grey stone gargoyle crouching on a low plinth' },
  { id: 'scriptorium', name: 'the Scriptorium, a production workshop', tier: 2, below: false,
    back: 'shelves of books and scroll racks along the back wall, a hanging rack of drying pages, a window showing the summer sky; every page, book and scroll shows only fine grey wavy lines and small beast drawings, no letters',
    strip: 'In the worker strip, three scribes side by side with space between them, each standing at their own slanted writing desk: at the left, a full-figured grown human mercenary woman in her thirties with a strong jaw, copying a big book with a quill, focused; in the middle, a broad-shouldered grown elf man in his forties with a short beard, holding a page up to the light, pleased; at the right, a broad grown human thrall man in a worn tunic, grinding ink in a stone bowl, tired.',
    front: 'a stack of blank parchment and a pot of quills at the front of the floor; a lantern hanging from a beam',
    walker: 'A broad human mercenary man reading an open scroll walks along the walkway from right to left',
    decor: 'two of the company\'s placed decorations: at the far right end of the walkway, a brass clockwork owl on a perch; and a small lemon tree in a wooden tub, no taller than his waist, standing just in front of the walking man, overlapping his legs, he plainly visible from the waist up' },
];

// Round 2 (the designer: "torture chamber doesnt have thralls. add: training pit and training grounds instead. also add embassy,
// thrall mess (where they leisure animation is used), and broker hall"). In v5 the Torture Chamber's Torturers make Control by their
// own work: no captive is in it (its picture is edited to three torturers, prompts/rooms/torture-e.txt). The thralls and captives
// are in the Training Pit (a thrall trainee or a captive's conversion) and the Broker's Hall (Handlers train a captive's Obedience).
// The Thrall Mess has no Job: its thralls are at leisure, posed in their own sprites (pt 1873's rule).
ROOMS.push(
  { id: "trainingpit", name: "the Training Pit", tier: 1, below: false,
    back: "a sanded floor ringed at the back by a rope on wooden stakes, a rack of wooden practice swords and shields, a window showing the spring morning",
    strip: "In the worker strip, two figures side by side with space between them: at the left, the trainer, a broad grown orc mercenary man with a scarred face, holding a wooden staff and barking an order; at the right, his trainee, a broad, bearded grown human thrall man in his thirties in a patched tunic, swinging a wooden practice sword at a straw-stuffed sparring post that stands beside him in the row, sweating, determined.",
    front: "a bucket of water with a ladle and a dropped wooden shield at the front of the floor; a coil of rope hanging from a beam",
    walker: "A grey wolfman mercenary walks along the walkway from left to right",
    decor: "two of the company's placed decorations: at the far left end of the walkway, a giant's huge wooden club leaning on a stand; and an empty suit of plain black plate armour on a wooden stand, as tall as the walker's chest, no tabard and no emblem, at the very front of the walkway directly in front of the walking wolfman, overlapping his legs and one side, he plainly visible from the chest up" },
  { id: "trainingground", name: "the Training Ground", tier: 3, below: false,
    sanded: true,
    back: "racks of spears and swords, an archery target, a round window showing the autumn sky; the floor is sanded",
    strip: "In the worker strip, three figures side by side with space between them: at the left, a trainer, a broad scarred grown human mercenary man in his forties with a grey beard, arms folded, watching and calling out advice; in the middle, the trainee, a broad, bearded grown human mercenary man in his thirties, thrusting a spear at a straw dummy standing beside him in the row, focused; at the right, a second trainer, a dragonkin mercenary man showing a sword stance beside his own straw dummy in the row, stern.",
    front: "a basket of practice arrows and a dropped wooden sword at the front of the floor; a lantern hanging from a beam",
    walker: null,
    decor: "two of the company's placed decorations: halfway along the walkway, a golden trophy cup on a short pedestal; at the far right end, two crossed battle axes on a wooden stand" },
  { id: "embassy", name: "the Embassy", tier: 4, below: false,
    back: "hanging banners of foreign lands, each with a different beast emblem (a bear, an eagle, a serpent), a big map of the lands on the back wall showing only coastlines and mountains, no compass rose, a cabinet of letters closed with plain round wax seals, a tall window showing the snowy winter sky",
    strip: "In the worker strip, three envoys side by side with space between them, each beside their own waist-high writing stand: at the left, a full-figured grown human mercenary woman in her thirties with a strong jaw, in a fine coat, pressing a wax seal onto a folded letter, smiling; in the middle, a broad-shouldered grown elf mercenary man in his forties with a short beard, holding up a rolled letter tied with a ribbon, thoughtful; at the right, a broad grown orc mercenary man in a formal coat, pointing at a small globe on his stand, persuasive. Every letter, map, paper and globe shows no writing.",
    front: "a small chest of gifts and a stack of sealed letters at the front of the floor; a small chandelier hung high at the top edge",
    walker: "A broad human mercenary man in a red cloak walks along the walkway from right to left",
    decor: "two of the company's placed decorations: at the far left end of the walkway, a small red velvet throne with gold legs, its seat at a standing figure's knee; at the far right end, a model sailing ship with full white sails set, on a stand" },
  { id: "thrallmess", name: "the Thrall Mess", tier: 2, below: false,
    back: "a long pale scrubbed-wood table pushed flat against the back wall with its benches tucked under it, a hearth with a big pot of stew at the left, shelves of bowls and cups at the right, a window showing the summer sky",
    strip: "The Thrall Mess has no workers: its thralls are at leisure in the worker strip, each apart from the others, in one row: at the left, a broad, bearded grown human thrall man in a patched tunic, sitting on his own stool, eating stew from a bowl, content; in the middle, a full-figured grown human thrall woman in her thirties with a strong jaw, in a plain, whole work dress, standing with a wooden cup raised, laughing; at the right, a heavy grown orc thrall man sitting on the floor with his back against his own grain sack, eyes closed, dozing.",
    front: "a wooden bucket of water and a basket of bread at the front of the floor; strings of garlic hanging from a beam",
    walker: "A broad grown orc thrall man in a plain tunic walks along the walkway from left to right, carrying a covered basket",
    decor: "one of the company's placed decorations: a songbird cage with two yellow birds on a low stand, the cage top level with his waist, at the very front of the walkway, directly in front of the walking orc, overlapping his legs and hip, he plainly visible from the waist up" },
  { id: "broker", name: "the Broker's Hall", tier: 3, below: false,
    back: "a raised wooden platform with a rail, a broker's desk with a ledger and a scale, empty iron cages along the back wall, banners with a beast emblem, a round window showing the autumn sky",
    strip: "In the worker strip, four figures evenly spread across the full width: at the left, a handler, a broad grown human mercenary man in a leather coat, holding a closed ledger and giving an order with a raised finger, stern; next, a captive, a broad grown human man in his thirties with a beard, in a plain long-sleeved knee-length linen smock, his wrists in iron cuffs joined by a short chain, standing straight and still with his eyes down, sullen, unhurt; next, a second handler, a full-figured grown human mercenary woman in her thirties with a strong jaw, in a high-collared coat, arms folded, watching and appraising; at the right, a third handler, a wolfman mercenary counting coins into a pouch, smug.",
    front: "a coil of rope and a small strongbox at the front of the floor; an iron lantern hanging from a beam",
    walker: null,
    decor: "two of the company's placed decorations: at the far left end of the walkway, a bronze hourglass on a small pedestal; at the far right end, a snowy owl on a wooden perch" },
);

// Pt 1876: every first draw copied the Smithy reference's one window (arched, right of centre) and most a bare cobbled floor. Each
// room now names its own windows and floor (the placements the fourteen were edited to, prepare-vary.mjs); a new room picks a
// place and a floor no neighbour uses.
const LOOK = {
  dormitory: ['one small square window with open wooden shutters in the left third, just above the left-hand bunk bed', 'warm wooden floorboards with a long braided rag rug in faded blue and red'],
  museum: ['one round window high in the middle, just under the ceiling', 'polished black-and-white chequered marble with a long red carpet runner'],
  tavern: ['no window: hanging tankards on pegs instead', 'cobbles with a round faded red rug in the middle'],
  scriptorium: ['no wall window: a square skylight in the ceiling at the left, its light falling on the desks', 'stone pavers with a long woven green-and-cream rug'],
  thrallmess: ['one small square window high at the far right, above the shelf of bowls, a single open pane with a wooden shutter', 'packed earth strewn with dry rushes'],
  trainingground: ['one wide, low window in the middle, sill at waist height, shutters folded back', 'sand with two woven straw practice mats'],
  trainingpit: ['one small shuttered square window low, at shoulder height, a little left of centre', 'sand, scuffed where the trainee swings'],
  embassy: ['two tall narrow arched windows in the middle, one at each side of the big map, each one tall clear pane', 'a large patterned carpet in deep blue and gold'],
  broker: ['one small window with iron bars high in the left third', 'flagstones with a big worn brown hide rug'],
  cells: [null, 'packed earth with straw heaped in each cell'],
  torture: [null, 'large square stone slabs with an iron drain grate in the middle'],
  warehouse: [null, 'heavy wide timber floorboards dusted with spilled grain'],
};
// Round 4 (the designer, after pt 1876: "i dont think you want to attach smithy as reference, because it causes color issue. al of
// them are kindaj ust \"brown\"?"). Measured: the Smithy reference is 90% warm brown and red with no blue or green, and the rooms
// came out the same (0-5% blue, no green), while the tier forts hold 13-22% blue. So a room is drawn with the tier fort alone
// (materials), its framing and depth in words, and the forts' colour treatment (COLOURS). Run: node prepare-rooms.mjs colour [ids...] -> <id>-c.txt
// The designer, on seeing the plan: "i dont want you to COLOR CODE the rooms. just make them more colorful ... or basically make
// them not \"saturated\"." So no palette per room: one colour line for every room (measured: the rooms ran at saturation
// 0.48-0.64 against the forts' 0.36-0.44, and one warm cast over everything).
const COLOURS = 'Colour: every thing in its own natural colour, as in the attached fort picture: stone grey, plaster white, wood in several different tones, metal, cloth and banners in their own dyes, plants green, the sky blue. Clear, neutral light and soft, moderate saturation, like the attached picture, with no single colour cast over the room.';
const COLOUR = process.argv[2] === 'colour';
const prompt = (r) => {
  const look = LOOK[r.id] || [];
  const t = TIER[r.tier];
  const where = r.below
    ? `It is a basement room dug below the ground, its walls framed in ${t.base}, with no window, lit by its own lamps and fire.`
    : `Its walls are ${t.walls}${r.id === 'farm' || r.id === 'gate' ? '' : look[0] ? `; ${COLOUR ? 'its windows: ' : 'its windows are its own, not the first picture\'s: '}${look[0]}${/no window|no wall window/.test(look[0]) ? '' : `, showing ${t.season}`}` : `, and its window shows ${t.season}`}.`;
  const floor = look[1] ? ` Its floor: ${look[1]}.` : '';
  return [
    COLOUR
      ? `The attached picture shows this game's whole fort at this upgrade tier. Draw a new picture of one room of that fort, close up: ${r.name}, in the same finished 2D side-view fantasy management game art, the scene only, no interface. 16:9 landscape, 1920 × 1080. Take only the building materials from the attached picture. The room's colours are its own.`
      : `The first attached picture shows how one room of this game's fort is drawn; the second shows the whole fort at this upgrade tier. Draw a new picture of one room of the same fort in the same way: ${r.name}, in the same finished 2D side-view fantasy management game art, the scene only, no interface. 16:9 landscape, 1920 × 1080. Take the room's framing, scale, figure size and finish from the first picture, and only the materials and colours from the second.`,
    `The room fills the frame: one wide room cut open at the front and seen straight from the side, very slightly from above so its floor shows, ${t.arch} framing the opening, with only a sliver of the fort's wall at each side edge; no other rooms, and no sign anywhere. ${where}${floor} It is built in three layers from back to front, ${COLOUR ? 'a shallow room: the back wall stands just behind the people, and the floor between them and the walkway is a narrow band' : 'only as deep as the room in the first picture'}:\n1. The room itself: ${r.open ? `${r.back}` : `its back wall a short way behind the opening, with the room's things along it and the ceiling beams along the top: ${COLOUR && look[0] ? r.back.replace(/,? an? (?:tall |round )?window showing the [a-z ]+?(?=[;,.]|$)/, '') : r.back}`}.\n2. The worker strip: a clear band of floor in front of that, where the room's people stand, sit or lie side by side in one row.\n3. The room's foreground: low pieces at the front edge of the floor, below the people's knees, and things hanging from above their heads.`,
    `${r.strip}${r.noPeople ? '' : ' Every person\'s face shows how they feel.'} The room's foreground: ${r.front}. Everything in the room stays inside it, behind the walkway.`,
    `In front of the room runs the corridor: ${t.walk}, one step lower than the room floor, along the whole bottom of the frame, about a fifth of the frame's height, ${t.face}. Its front edge carries a low rail only as tall as a boot: ${t.rail}. ${r.walker ? `${r.walker}, along the back half of the walkway, ${r.walker.includes('woman') ? 'her' : 'his'} boots behind the rail.` : 'No one walks on the walkway.'} The walkway also holds ${r.decor}; each decoration is in the same chunky outlined sprite finish as the figures and stands on the walkway's narrow front lip, in front of the rail${r.walker ? ', hiding any part of a walker behind it' : ''}.`,
    `The people are humans, elves, dragonkin, orcs and wolfmen. Wolfmen are always men; dragonkin men are fully scaled with dragon heads, and a dragonkin woman has a human face with horns and a tail; every woman has a human face. Mercenaries wear their own gear; thralls and captives are good-looking adults. Every figure is a grown adult: the women have mature womanly figures and defined adult faces, the men broad adult builds with thick arms and wide shoulders. The figures are game sprites, adults chibi only in head size, each about half the room's height, all the same full height as one another when standing (distant scenery figures aside); there are no slim, slight or short figures and no round childlike faces. Every woman wears a full top, dress or shift that covers her chest. Every banner bears only a beast emblem.`,
    [style, sprites, ill.constraints, 'Background: opaque, painted to every edge.'].join('\n\n'),
  ].join('\n\n');
};

// The colour round's fixes to the shared lines (two prompt readers, round 4): the reference only for the tier's build, a ranked
// palette, no brown-pulling style words, the rail set back so decorations have a lip, figure size in frame terms, no roster of
// absent peoples, adult faces named.
const colourFix = (text, r) => {
  const F = [
    ['Take only the building materials from the attached picture. The room\'s colours are its own.',
     'Take the building materials and the colour treatment from the attached picture. ' + COLOURS],
    ['high summer, a warm golden afternoon', 'high summer, a bright clear day', 'optional'],
    ['the ceiling beams along the top', 'the ceiling along the top', 'optional'],
    ['Its front edge carries a low rail only as tall as a boot:', 'A low rail only as tall as a boot stands a hand\'s width back from its front edge, leaving a narrow front lip:'],
    ['The people are humans, elves, dragonkin, orcs and wolfmen.', 'In this world the peoples are humans, elves, dragonkin, orcs and wolfmen; this picture shows only the people named above.'],
    ['each about half the room\'s height', 'each standing figure about two-fifths of the frame\'s height'],
    ...(r.id === 'gate' ? [] : [[' (distant scenery figures aside)', '']]),
    ['Every banner bears', 'Every window is one clear pane or has only upright bars, never crossing bars. Any banner bears'],
    ['lived-in surfaces, layered depth and small props', 'cared-for surfaces and small props'],
    ['warm midtones', 'clean midtones'],
    ['Super-deformed anime miniatures', 'Super-deformed anime figures'],
    ['Expressive anime eyes,', 'Expressive anime eyes in defined adult faces,'],
  ];
  for (const [a, b, opt] of F) { if (!opt && !text.includes(a)) throw new Error(`${r.id}: missing "${a.slice(0, 50)}"`); text = text.split(a).join(b); }
  return text;
};

mkdirSync('prompts/rooms', { recursive: true });
const only = process.argv[2] === 'round2' ? new Set(['trainingpit', 'trainingground', 'embassy', 'thrallmess', 'broker'])
  : COLOUR && process.argv.length > 3 ? new Set(process.argv.slice(3)) : null;
for (const r of ROOMS.filter(r => !only || only.has(r.id))) {
  const text = COLOUR ? colourFix(prompt(r), r) : prompt(r);
  writeFileSync(`prompts/rooms/${r.id}${COLOUR ? '-c' : ''}.txt`, text + '\n');
  console.log(r.id, `T${r.tier}`, text.split(/\s+/).length, 'words');
}
