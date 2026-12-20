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
  1: { up: [1, 2, 2, 1, 1], down: [0, 0, 1, 0, 0] },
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
const TALL = { 1: 'only about two fifths', 2: 'about half', 3: 'a little over half', 4: 'about three fifths' };
const WIDE = { 1: 'about three quarters of', 2: 'about two thirds of', 3: 'about three fifths of', 4: 'about half' };
const DECOR = { 1: ['a potted palm', 'a weapon rack'], 2: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest'],
  3: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe'],
  4: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe', 'a lion fountain', 'a black knight\'s helm on a post', 'a bronze gong'] };

// Each building once: its job by one strong shape and colour (pt 1243 families: company rooms, workshops, prestige halls, captive rooms).
const B = {
  war: 'the War Room (crimson banners and a big map table painted with land shapes only, no writing, under one bright lamp, a tall window behind)', dorm: 'a Dormitory (rows of bunks with bright sky-blue blankets, a small window)',
  mess: 'the Mess Hall (sunny yellow walls, a long white-clothed table, pale yellow lamplight)', kitchen: 'the Kitchen (blue-and-white tiled walls, red hams hanging over a hearth)',
  smithy: 'the Smithy (a blazing orange forge and anvil, sparks)', library: 'the Library (deep purple walls, shelves of red, green and blue books under a cool white lamp, a round window)',
  infirmary: 'the Infirmary (clean white walls, cots with rose-pink blankets, hanging herbs, plain wooden medicine chests, a bright window)', tavern: 'the Tavern (teal-painted walls, red lanterns, foaming mugs)',
  training: 'the Training Ground (a red sparring mat, straw dummies, weapon racks, a wide window)', workshop: 'the Workshop (a bright green-painted workbench and tool wall, blue sky through the window)',
  tailor: 'the Tailor (bolts of magenta, yellow and teal cloth, a loom)', alchemy: 'the Alchemy Lab (bubbling green glass and coloured smoke in the dark)',
  shrine: 'the Shrine (a glowing blue crystal on a stone altar among white candles)', guild: 'the Guild Hall (white and gold, a long table with gold plates, a tall window)',
  arsenal: 'the Arsenal (steel-grey racks of spears and armour stands under red banners)', museum: 'the Museum (dark green walls, white marble statues on a black-and-white checkered floor)',
  scriptorium: 'the Scriptorium (a long copying desk under a tall bright window, pale blue walls, stacks of white scrolls)',
  contracts: 'the Contracts Office (green-shaded lamps over a long desk, rolled maps tied with red ribbon)',
  salon: 'the Salon (pink velvet sofas under a crystal chandelier)', atelier: 'the Atelier (white walls hung with bright paintings, easels, a skylight)',
  apothecary: 'the Apothecary (turquoise shelves of coloured jars)', trainingPit: 'the Training Pit (a round sand pit lit by orange torches)',
  laundry: 'the Laundry (white sheets on lines, steaming tubs, a window)', warehouse: 'the Warehouse (red-painted crates and yellow grain sacks under a white lantern)',
  mine: 'the Mine (a rock face glinting with blue crystals, an ore cart, pit props)', brewery: 'the Brewery (big copper vats on teal tiles)',
  prison: 'a Prison (iron bars and straw)', reliquary: 'the Reliquary (glowing relics on purple velvet)',
  thrallMess: 'the Thrall Mess (a plank table and wooden bowls)', pillory: 'the Pillory Hall (a standing wooden pillory)', watch: 'the Watchtower (arrow slits and a brazier)',
  market: 'the Captive Market (a raised wooden auction block with a rope rail, a ledger desk)',
  farm: 'the Farm (rows of crops as the season has them, its back wall open to the same sky as outside)', pasture: 'the Pasture (a golden straw pen with a brown cow and two white sheep, its back open to the same sky as outside)',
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
  B.farm = `the Farm (${FARM[t]}, its back wall open to the same sky as outside)`;
  B.pasture = t === 4 ? 'the Pasture (a snowy straw pen, a brown cow and two white sheep in thick winter coats, its back open to the same winter sky)' : 'the Pasture (a golden straw pen with a brown cow and two white sheep, its back open to the same sky as outside)';
  let u = 0, d = 0, g = 0;
  const rows = [], seen = new Set();
  const name = (k) => { const n = B[k]; if (seen.has(k)) return n.replace(/^(the|a) /, 'another '); seen.add(k); return n; };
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
  for (let s = 1; s < top; s++) { const k = f.up.findIndex(n => n >= s + 1); stairs.push(`from the ${ORD[s - 1]} up to the ${ORD[s]}, a flight in front of the ${COLN[k]} column`); }
  for (let s = 1; s <= deep; s++) { const k = f.down.findIndex(n => n >= s); stairs.push(`from the ${s === 1 ? 'ground floor' : BORD[s - 2]} down to the ${BORD[s - 1]}, a flight in front of the ${COLN[k]} column`); }
  const heights = f.up.map(n => NUM[n]).join(', ');
  const empty = f.up.some(n => n === 0) ? ' Where a column has no storey yet, there is only open ground and sky.' : '';
  const pop = t <= 2 ? 'Every room but the Gate holds one figure at their work' : 'Every room but the Gate holds one or two figures at their work';
  return [
    `The whole home base of ${co.who}, ${game}. The view is zoomed all the way out: the fort stands in the middle of the frame, ${WIDE[t]} the frame wide, with its land open on both sides. 16:9 landscape, 1920 × 1080.`,
    `The fort is a row of exactly five equal columns of room bays standing side by side, cut open and seen straight from the side. Every room bay is a wide landscape rectangle, twice as wide as it is tall, never square or narrow; from the ground line to its highest roof the fort rises ${TALL[t]} of the frame's height, with open sky above. The ground line runs across the frame about two thirds of the way down, with a strip of ${t === 4 ? 'snowy' : 'grassy'} ground along it on both sides of the fort. Counting the ground floor, the columns stand at uneven heights, from left to right ${heights} storeys, each column ending in its own ${tr.roof} at its own height, the tallest roof well below the top edge.${empty} The facade is ${tr.facade}; the piers and eaves between the open bays each carry their own small variation (ivy, a small window, a shutter and flower box, a lantern bracket, a patch of bare wall), never a front wall over a room, with the company's banner, ${co.banner}, on only two bays.${co.facadeCue} The Gate is the middle column's ground floor: ${tr.gate}, filling its bay; its back is open, and through it shows the same land as around the fort, the same fields, hills and mountains at the same horizon, in the same season and light, with a dirt road running from the arch straight back into those fields and winding away toward the hills.`,
    deep ? `Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots, and the basement storeys are dug into it, framed in ${tr.base}. Every basement room is a finished, lit room with a back wall and its own corridor; under columns with no basement the earth is solid and uncut.`
      : 'Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots; nothing is dug into it yet.',
    `The rooms, each lit, with a back wall, its job plain at a glance from its one strong shape and its own vivid main colour and light; no room fades to brown, and no two neighbouring rooms share a main colour. Above ground most rooms have a window in their back wall showing the sky outside. ${rows.join(' ')}`,
    `The corridors: along the foot of every storey runs that storey's corridor, one continuous wooden plank walkway, its deck level with the room floors, running straight across the face of every pier, unbroken from the storey's first room to its last, about a fifth as tall as a room. Its deck boards are plainly visible, with a low rail of thin posts along its front edge that hides only the walkers' feet. The corridor's front face, with one dark beam under its deck, is the only band between one storey and the next: no roof or ledge between storeys. At this distance the walkways read as clear light plank stripes, one under each row of rooms, with a walker on a few of them.`,
    `Stairs, never ladders: each is a broad, gently slanting wooden stair flight with its steps clearly drawn and a plain handrail, standing in the very front of the picture in front of the rooms, its foot on one corridor's deck and its top on the next corridor's deck through gaps in their rails. ${stairs.length} flights in all, every one drawn as plainly as the others: ${stairs.join('; ')}. One walker climbs a flight.`,
    `The company's decorations stand on the corridors' decks at the front edge, in front of the walkers, each a single placed object between knee and shoulder height on a walker, in the same chunky outlined sprite finish as the figures: ${DECOR[t].join(', ')}.`,
    `${pop}, each worker's work station drawn as part of their sprite. The people are of several peoples: humans, elves and orcs, men and women, and wolfmen and dragonkin, who are always men, the wolfmen furry all over, the dragonkin fully scaled. The elf women are tall and full-figured, the elf men broad-shouldered. Every woman has a human face. ${people(c, seen)} Every figure is a grown adult: the women have mature womanly figures and defined adult faces, the men broad adult builds.${c === 'M' ? '' : ' Thralls are good-looking adults in rags or worn-out work clothes, their restraints ranging from none to heavy, in rough dark iron, rope and rawhide.'} Every face shows how that person feels. The figures are tiny game sprites, adults chibi only in head size, about half their room's height, all the same full height as one another; every figure is broad-built, the men with thick arms and wide shoulders, the women with full womanly figures; there are no slim, slight or short figures anywhere, no round childlike faces, and every figure stands upright; none sits, kneels or crouches. Every woman wears a full tunic, shirt or bodice that covers her chest${c === 'M' ? '' : '; a thrall woman in rags wears a ragged tunic'}.${seen.has('infirmary') ? ' The Infirmary\'s healer wears a plain white apron.' : ''} Every shield and banner bears only a beast emblem.`,
    `Behind the fort the land is painted as three separate layers, one behind another, each with its own clean silhouette and a band of haze between them: far pale mountains, middle wooded hills, near fields, hedgerows and a few trees; each farther layer paler and softer, running to both edges of the frame. The horizon sits low, about level with the top of the Gate arch, the hills and mountains rising high above it, and a dirt road winds across the near fields toward the hills, the same road seen through the Gate. ${tr.season}`,
    [style, sprites, ill.constraints, 'Background: opaque, painted to every edge.'].join('\n\n'),
  ].join('\n\n');
};

mkdirSync('prompts/final', { recursive: true });
for (const c of ['M', 'T', 'X']) for (const t of [1, 2, 3, 4]) {
  const text = prompt(c, t);
  writeFileSync(`prompts/final/${c}${t}.txt`, text + '\n');
  console.log(`${c}${t}`, text.split(/\s+/).length, 'words');
}
