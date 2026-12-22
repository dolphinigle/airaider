// E-0605 finals (pts 1856, 1857): the finished base concept, twelve prompts: a merc (M), a thrall (T) and a mixed (X) company at tiers 1-4.
// Writes prompts/final/<C><tier>.txt. Run: node prepare-finals.mjs
// One template: the whole base zoomed out, the scene only. What changes by tier: the facade, roofs and Gate (the Gate's tier ladder,
// scene-art.md), how much of the fort is built (Claude's: the fort grows with the tier), the season (Claude's lean: spring, summer,
// autumn, winter), the count of decorations and people. What changes by company: which buildings stand and who works them (pt 1846).
// Stairs: foreground flights, one per storey link (pt 1856). The corridor, decorations, figures and land as E-0605 rounds 2-3's fixed text.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Every figure: ${spr.style.proportions} ${spr.style.rendering} Chibi in head size only: adult shoulders, chests and hips.`;
const game = 'game scene art from a finished 2D side-view fantasy management game, the scene only, no interface';

// The fort by tier: storeys above ground (counting the ground floor) and basements, per column left to right; the Gate is column 3's ground floor.
const FORT = {
  1: { up: [1, 2, 2, 2, 1], down: [0, 0, 1, 0, 0] },
  2: { up: [2, 2, 3, 2, 1], down: [0, 1, 1, 0, 0] },
  3: { up: [2, 3, 4, 3, 2], down: [0, 1, 2, 1, 0] },
  4: { up: [3, 4, 5, 4, 3], down: [1, 2, 2, 2, 1] },
};
const TIER = {
  1: { facade: 'rough round logs with clay chinking', roof: 'wooden shingle roof', gate: 'a gateway of rough logs, an open timber arch', base: 'rough timber props and packed earth', season: 'Spring, a fresh clear morning: blossom on the trees, the fields bright green, soft gold light.' },
  2: { facade: 'honey-coloured timber framing with whitewashed lime plaster', roof: 'terracotta tile roof', gate: 'an open timber-framed arch with plastered piers', base: 'dark timber framing, rough stone and pit props', season: 'High summer, clear late-afternoon golden hour: hay in the fields, the sky deep blue overhead and warm gold at the horizon.' },
  3: { facade: 'dressed grey stone with round arches', roof: 'blue-grey slate roof', gate: 'an open round arch of dressed stone', base: 'dressed stone and heavy timber', season: 'Autumn, a bright clear afternoon: the woods rust and gold, a few leaves blowing, long warm shadows.' },
  4: { facade: 'carved pale stone, dark wood and gold trim', roof: 'dark slate roof with a gilded ridge and round gilded finials', gate: 'an open arch of carved stone with gold trim', base: 'carved stone, dark beams and iron', season: 'Winter, a bright cold afternoon with a few snowflakes: snow on every roof and on the fields and ground, the sky pale blue, each room glowing in its own colour.' },
};
const INSIDE = { 1: 'bare and rough: plank floors and simple wooden furniture', 2: 'tidy: sturdy furniture, rugs and oil lamps', 3: 'comfortable: stone floors with carpets, carved furniture and iron chandeliers', 4: 'lavish: polished floors, rich carpets, gilded furniture and crystal lamps' };
const RT = { war: ['a trestle map table on bare planks', 'a sturdy map table on a rug', 'a carved map table on a carpet', 'a gilded map table on a rich carpet'],
  dorm: ['straw-pallet bunks', 'wooden bunks with rugs', 'carved curtained bunks', 'gilded four-poster bunks'], smithy: ['a clay forge', 'a brick forge', 'a stone forge under an iron hood', 'a great forge with gilded bellows'],
  mess: ['a bare plank table', 'a long table with a white cloth', 'a carved table with candelabra', 'a gilded banquet table with crystal'], warehouse: ['a few crates', 'stacked crates', 'iron-banded crates on shelves', 'gilded chests among the crates'] };
const FARMT = { 1: 'thick rows of bright green shoots in a small plot behind a stick fence', 2: 'neat rows of tall golden wheat and red tomatoes on trellises', 3: 'stone-edged raised beds of orange pumpkins with a water channel and a scarecrow', 4: 'a glass greenhouse with brass frames, green winter cabbages under the glass, snow on its roof, the landscape seen through its clear back glass' };
const PASTT = { 1: 'a rough stick pen with a red-painted gate on bright green grass, nothing built behind it, a black-and-white cow and one sheep', 2: 'a timber pen with a hay rack, a black-and-white cow and two white sheep', 3: 'a stone stable with stalls along its side walls, a black-and-white cow, two sheep and a horse', 4: 'a grand carved stable with gilded stall posts along its side walls, a fine horse and a black-and-white cow and sheep in thick winter coats' };
const GATET = { 1: 'a single torch on a post beside it', 2: 'two oil lanterns and a plain banner', 3: 'iron lanterns and a raised portcullis', 4: 'crystal lanterns, long banners and a raised gilded portcullis' };
const VERT = { 1: 'The ground line runs across the frame a little below the middle, with open sky above the fort.', 2: 'The ground line runs about two thirds of the way down the frame.', 3: 'The fort fills the frame from top to bottom, its highest roof just below the top edge and its deepest basement just above the bottom edge.', 4: 'The fort fills the frame from top to bottom, its highest roof just below the top edge and its deepest basement just above the bottom edge.' };
const TALL = { 1: 'only about two fifths', 2: 'about half', 3: 'a little over half', 4: 'about three fifths' };
const WIDE = { 1: 'about three quarters of', 2: 'about two thirds of', 3: 'about three fifths of', 4: 'about half' };
const DECOR = { 1: ['a potted palm', 'a weapon rack'], 2: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest'],
  3: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe'],
  4: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe', 'a lion fountain', 'a black knight\'s helm on a post', 'a bronze gong'] };

// Each building once: its job by one strong shape and colour (pt 1243 families: company rooms, workshops, prestige halls, captive rooms).
const B = {
  war: 'the War Room (crimson banners and battle flags on carved timber, a big map table painted with land shapes only, no writing, coloured pins, under one bright lamp, a tall window behind)', dorm: 'a Dormitory (rows of bunks with bright sky-blue blankets and white pillows, a small window)',
  mess: 'the Mess Hall (a long table set with yellow bowls, golden loaves and bright fruit, copper pots on the wall, warm lamplight)', kitchen: 'the Kitchen (a hearth hung with red hams and strings of orange onions and green herbs, shelves of blue-and-white crockery)',
  smithy: 'the Smithy (a blazing orange forge and anvil, sparks, tools on the wall)', library: 'the Library (floor-to-ceiling shelves of books in bright red, green and blue bindings, a rolling ladder, a globe, a round window open to the outside)',
  infirmary: 'the Infirmary (cots with rose-pink blankets, hanging herbs, plain wooden medicine chests, a bright window)', tavern: 'the Tavern (a bar of teal and green glass bottles, red lanterns, foaming mugs)',
  training: 'the Training Ground (a red sparring mat, straw dummies, racks of weapons with coloured grips, a wide window)', workshop: 'the Workshop (a tool wall of bright green-handled tools, a workbench, fresh timber, a window)',
  tailor: 'the Tailor (bolts of magenta, yellow and teal cloth stacked to the ceiling, a loom)', alchemy: 'the Alchemy Lab (bubbling green glass and coloured smoke in the dark)',
  shrine: 'the Shrine (a glowing blue crystal on a stone altar among white candles)', guild: 'the Guild Hall (a long table with gold plates and goblets, white tapestries trimmed in gold, a tall window)',
  arsenal: 'the Arsenal (racks of polished steel spears and armour stands under red banners)', museum: 'the Museum (white marble statues and green jade vases on a black-and-white checkered floor)',
  scriptorium: 'the Scriptorium (a long copying desk under a tall bright window, pots of red and blue ink, stacks of blank white scrolls)',
  contracts: 'the Contracts Office (green-shaded lamps over a long desk, rolled maps tied with red ribbon)',
  salon: 'the Salon (pink velvet sofas and cushions under a crystal chandelier)', atelier: 'the Atelier (bright paintings on easels and walls, jars of coloured paint, a big bright window)',
  apothecary: 'the Apothecary (shelves of turquoise, amber and violet glass jars)', trainingPit: 'the Training Pit (a round sand pit lit by orange torches)',
  laundry: 'the Laundry (white sheets on lines, steaming tubs, a high grated lamp, worked by tall, broad-shouldered grown washerwomen)', warehouse: 'the Warehouse (red-painted crates and yellow grain sacks under a white lantern)',
  mine: 'the Mine (a rock face glinting with blue crystals, an ore cart, pit props)', brewery: 'the Brewery (big gleaming copper vats, rows of green bottles)',
  prison: 'a Prison (iron bars and straw)', reliquary: 'the Reliquary (glowing relics on purple velvet)',
  thrallMess: 'the Thrall Mess (a plank table and wooden bowls)', pillory: 'the Pillory Hall (a standing wooden pillory)', watch: 'the Watchtower (arrow slits and a brazier)',
  market: 'the Captive Market (a raised wooden auction block with a rope rail, a ledger desk)',
  farm: '', pasture: '',
};
// Fill order: above ground, then below; a tier takes the first N of each.
const CO = {
  M: { who: 'a mercenary company', ground: ['farm', 'pasture'], up: ['war', 'dorm', 'smithy', 'mess', 'library', 'scriptorium', 'tavern', 'training', 'workshop', 'tailor', 'guild', 'museum', 'kitchen', 'salon', 'atelier', 'apothecary', 'laundry', 'arsenal'],
    down: ['warehouse', 'mine', 'brewery', 'contracts', 'laundry', 'alchemy', 'trainingPit', 'arsenal'],
    banner: 'red with a gold wolf', facadeCue: '' },
  T: { who: 'a company that runs on thralls, its few mercenaries their overseers', up: ['war', 'watch', 'smithy', 'thrallMess', 'kitchen', 'pillory', 'laundry', 'workshop', 'dorm', 'tailor', 'library', 'infirmary', 'market', 'thrallMess', 'arsenal', 'guild', 'museum', 'shrine'],
    down: ['prison', 'mine', 'prison', 'brewery', 'mine', 'prison', 'warehouse', 'prison'],
    banner: 'black with a white bull', facadeCue: ' Iron grilles cover some of the small windows.' },
  X: { who: 'a mercenary company that keeps some thralls', up: ['war', 'kitchen', 'smithy', 'dorm', 'laundry', 'library', 'mess', 'infirmary', 'tavern', 'laundry', 'training', 'workshop', 'thrallMess', 'tailor', 'alchemy', 'arsenal', 'shrine', 'museum', 'dorm'],
    down: ['prison', 'mine', 'warehouse', 'brewery', 'prison', 'mine', 'warehouse', 'reliquary'],
    banner: 'blue with a silver stag', facadeCue: '' },
};
// Who works where, naming only the rooms present.
const list = (ks, seen) => ks.filter(k => seen.has(k)).map(k => B[k].replace(/ \(.*$/, ''));
const and = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
function people(c, seen) {
  const cap = seen.has('prison') ? ' Captives stand behind the bars in the prisons, each in a plain knee-length linen shift.' : '';
  if (c === 'M') return 'Everyone is a mercenary in their own gear.';
  if (c === 'T') {
    const boss = list(['war', 'watch', 'pillory'], seen), work = [...seen].filter(k => !['war', 'watch', 'pillory', 'prison', 'market'].includes(k));
    return `Thralls do the work in ${and(list(work, seen))}; a few mercenaries in their own gear stand in ${and(boss)} as overseers and guards.${cap}`;
  }
  return `Most of the people are mercenaries in their own gear; thralls work beside them in ${and(list(['kitchen', 'laundry', 'smithy', 'mine'], seen))}.${cap}`;
}
const ORD = ['ground floor', 'second storey', 'third storey', 'fourth storey', 'fifth storey'];
const BORD = ['first basement', 'second basement'];
const COLN = ['first', 'second', 'middle', 'fourth', 'fifth'];
const NUM = ['no', 'one', 'two', 'three', 'four', 'five'];

const FARM = { 1: 'rows of young green shoots under spring blossom', 2: 'tall golden wheat and red tomatoes', 3: 'orange pumpkins among the stubble', 4: 'snow-covered rows with a few winter cabbages' };
const prompt = (c, t) => {
  const co = CO[c], f = FORT[t], tr = TIER[t];
  B.farm = `the Farm (${FARMT[t]}, its back wall missing, open to the outside)`;
  B.pasture = `the Pasture (${PASTT[t]}, its back wall missing, open to the outside above and behind the pen)`;
  let u = 0, d = 0, g = 0;
  const rows = [], seen = new Set();
  const name = (k) => { let n = B[k]; if (RT[k]) n = n.replace(/\)$/, `; at this tier ${RT[k][t - 1]})`); if (seen.has(k)) return n.replace(/^(the|a) /, 'another '); seen.add(k); return n; };
  const top = Math.max(...f.up);
  for (let s = top; s >= 1; s--) {
    const cells = [];
    for (let k = 0; k < 5; k++) {
      if (f.up[k] < s) continue;
      if (s === 1 && k === 2) { cells.push('the Gate'); continue; }
      cells.push(name(s === 1 && co.ground && g < co.ground.length ? co.ground[g++] : co.up[u++]));
    }
    rows.push(`The ${ORD[s - 1]}, left to right: ${cells.join('; ')}.`);
  }
  const deep = Math.max(...f.down);
  for (let s = 1; s <= deep; s++) {
    const cells = [];
    for (let k = 0; k < 5; k++) if (f.down[k] >= s) cells.push(`under the ${COLN[k]} column, ${name(co.down[d++])}`);
    rows.push(`The ${BORD[s - 1]}: ${cells.join('; ')}.`);
  }
  // Stairs: one flight per link, in front of the leftmost column that has both storeys (+s up, -s down).
  const stairs = [];
  const PREF = [3, 4, 1, 0, 2];
  for (let s = 1; s < top; s++) { const k = PREF.find(i => f.up[i] >= s + 1); stairs.push(`from the ${ORD[s - 1]} up to the ${ORD[s]}, a flight in front of the ${COLN[k]} column`); }
  for (let s = 1; s <= deep; s++) { const k = PREF.find(i => f.down[i] >= s); stairs.push(`from the ${s === 1 ? 'ground floor' : BORD[s - 2]} down to the ${BORD[s - 1]}, a flight in front of the ${COLN[k]} column`); }
  const heights = f.up.map(n => NUM[n]).join(', ');
  const empty = f.up.some(n => n === 0) ? ' Where a column has no storey yet, there is only open ground and sky.' : '';
  const pop = t !== 3 ? 'Every room but the Gate holds one figure at their work' : 'Every room but the Gate holds one or two figures at their work';
  return [
    `The whole home base of ${co.who}, ${game}. The view is zoomed all the way out: the fort spans nearly the whole width of the frame, leaving only a narrow strip of land at the left and right edges. 16:9 landscape, 1920 × 1080.`,
    `The fort is a row of exactly five equal columns of room bays standing side by side, cut open and seen straight from the side. Every room bay is a wide landscape rectangle, at least twice as wide as it is tall, wide enough for three mercenaries to stand side by side with space between them, never square or narrow. ${VERT[t]} A strip of ${t === 4 ? 'snowy' : 'grassy'} ground runs along the ground line in the narrow margins. Counting the ground floor, the columns stand at uneven heights, from left to right ${heights} storeys, each column ending in its own ${tr.roof} at its own height.${empty} The facade is ${tr.facade}; the piers and eaves between the open bays each carry their own small variation (ivy, a small window, a shutter and flower box, a lantern bracket, a patch of bare wall), never a front wall over a room, with the company's banner, ${co.banner}, on only two bays.${co.facadeCue} The Gate is the middle column's ground floor: ${tr.gate}, filling its bay, with ${GATET[t]}; its back is open onto the landscape behind the fort, and a dirt road runs from the arch straight back into its fields.`,
    deep ? `Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots, and the basement storeys are dug into it, framed in ${tr.base}. Every basement room is a finished, lit room with a back wall. Every basement storey has its corridor exactly like the storeys above: one continuous wooden plank walkway with a low open rail along the foot of its rooms, running unbroken across the front of every dug room of that storey, with a walker on it; the stair flights land on these basement corridors. Under columns with no basement the earth is solid and uncut.`
      : 'Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots; nothing is dug into it yet.',
    `The rooms, each lit, each with a back wall except the open-backed Farm, Pasture and Gate, its job plain at a glance. Each room is a rich, detailed, lived-in game interior: its walls keep their natural stone, timber and plaster, never painted a flat colour, and its back wall is crowded with shelves, racks, tapestries and props. Each room's own vivid colour comes from its things, the bedding, books, cloth, glass, banners and light, so no room fades to brown and no two neighbouring rooms share a colour. Above ground most rooms have one or two windows in their back wall. Every room's furniture shows the tier, ${INSIDE[t]}, while each room keeps its own wall colour. ${rows.join(' ')}`,
    `The corridors: along the foot of every storey runs that storey's corridor, one continuous wooden plank walkway, its deck level with the room floors, running straight across the face of every pier, unbroken from the storey's first room to its last, about a fifth as tall as a room. Its deck boards are plainly visible, with a low, open rail of thin posts along its front edge, the walkers' boots showing through it. The corridor's front face, with one dark beam under its deck, is the only band between one storey and the next: no roof or ledge between storeys. At this distance the walkways read as clear light plank stripes, one under each row of rooms, with a walker on a few of them.`,
    `Stairs, never ladders: each is a broad, gently slanting wooden stair flight with its steps clearly drawn and a plain handrail, standing in the very front of the picture in front of the rooms, its foot on one corridor's deck and its top on the next corridor's deck through gaps in their rails. ${stairs.length} flights in all, every one drawn as plainly as the others: ${stairs.join('; ')}. One walker climbs a flight.`,
    `The company's decorations stand on the corridors' decks at the front edge, in front of the walkers, each a single placed object between knee and shoulder height on a walker, in the same chunky outlined sprite finish as the figures: ${DECOR[t].join(', ')}.`,
    `${pop}, each worker's work station drawn as part of their sprite. The people are of several peoples: humans and orcs, men and women, and wolfmen and dragonkin, who are always men, the wolfmen furry all over, the dragonkin fully scaled. Every woman has a human face. ${people(c, seen)} Every figure is a grown adult: the women have mature womanly figures and defined adult faces, the men broad adult builds.${c === 'M' ? '' : ' Thralls are good-looking adults in rags or worn-out work clothes, their restraints ranging from none to heavy, in rough dark iron, rope and rawhide.'} Every face shows how that person feels. The figures are tiny game sprites, adults chibi only in head size, small: only about a third of their room's height, with a lot of empty wall above their heads, so each room looks large around the people in it, each seen full length from head to boots with their boots visible on the floor, all the same full height as one another; every figure is broad-built, the men with thick arms and wide shoulders, the women with full womanly figures; there are no slim, slight or short figures anywhere, no round childlike faces, and every figure stands upright; none sits, kneels or crouches. Every woman wears a full tunic, shirt or bodice that covers her chest${c === 'M' ? '' : '; a thrall woman in rags wears a ragged tunic'}.${seen.has('infirmary') ? ' The Infirmary\'s healer wears a plain white apron.' : ''} Every shield and banner bears only a beast emblem.`,
    `Behind the whole fort lies one continuous landscape, painted as three separate layers with a band of haze between them: far pale mountains, middle wooded hills, near fields, hedgerows and a few trees, each farther layer paler and softer. It is seen in the narrow margins beside the fort, above the roofs, and through every window and every open back in the fort, the Gate's arch and the Farm's and Pasture's open backs included. It is one single painting behind the whole fort: the same horizon line runs at the same height through every window, opening and margin, with the same hills, mountains, season and light, as if every back wall were cut from one landscape picture. The horizon, where the far fields meet the hills, is one straight line at the height of the Gate arch's top across the whole picture; the ground-floor openings show the fields and hills, the mountain peaks reach the second storey's windows, and every window higher up shows only sky. ${tr.season}`,
    [style, sprites, ill.constraints, 'Background: opaque, painted to every edge.'].join('\n\n'),
  ].join('\n\n');
};

mkdirSync('prompts/final', { recursive: true });
for (const c of ['M', 'T', 'X']) for (const t of [1, 2, 3, 4]) {
  const text = prompt(c, t);
  writeFileSync(`prompts/final/${c}${t}.txt`, text + '\n');
  console.log(`${c}${t}`, text.split(/\s+/).length, 'words');
}
