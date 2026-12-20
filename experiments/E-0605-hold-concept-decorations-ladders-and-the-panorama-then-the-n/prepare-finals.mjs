// E-0605 finals (pts 1856, 1857): the finished base concept, twelve prompts: a merc (M), a thrall (T) and a mixed (X) company at tiers 1-4.
// Writes prompts/final/<C><tier>.txt. Run: node prepare-finals.mjs
// One template: the whole base zoomed out, the scene only. What changes by tier: the facade, roofs and Gate (the Gate's tier ladder,
// scene-art.md), how much of the fort is built (Claude's: the fort grows with the tier), the season (Claude's lean: spring, summer,
// autumn, winter), the count of decorations and people. What changes by company: which buildings stand and who works them (pt 1846).
// Pt 1865: the corridors, rails and stairs then follow the tier; T2-T4 were EDITED from these draws by prepare-tiered.mjs (draw-tiered.sh).
// A fresh redraw from this brief should take the walkway materials from prepare-tiered.mjs WALK into its corridor and stair paragraphs.
// Stairs: foreground flights, one per storey link (pt 1856). The corridor, decorations, figures and land as E-0605 rounds 2-3's fixed text.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

const ill = JSON.parse(readFileSync('../../v5/src/unitart/illustration-style.json', 'utf8'));
const spr = JSON.parse(readFileSync('../../v5/src/unitart/sprite-prompt.json', 'utf8'));
const style = [ill.rendering, ill.characters, ill.setting, ill.lighting].join('\n');
const sprites = `Every figure: ${spr.style.proportions} ${spr.style.rendering} Chibi in head size only: adult shoulders, chests and hips.`;
const game = 'game scene art from a finished 2D side-view fantasy management game, the scene only, no interface';

// The fort by tier: storeys above ground (counting the ground floor) and basements, per column left to right; the Gate is column 3's ground floor.
const FORT = {
  1: { up: [1, 2, 2, 1, 0], down: [0, 0, 1, 0, 0] },
  2: { up: [2, 2, 3, 2, 1], down: [0, 1, 1, 0, 0] },
  3: { up: [2, 3, 4, 3, 2], down: [0, 1, 2, 1, 0] },
  4: { up: [3, 4, 5, 4, 3], down: [1, 2, 2, 2, 1] },
};
const TIER = {
  1: { facade: 'rough round logs with clay chinking', roof: 'wooden shingle roof', gate: 'a gateway of rough logs, an open timber arch', base: 'rough timber props and packed earth', season: 'Spring, a fresh clear morning: blossom on the trees, the fields bright green, soft gold light.' },
  2: { facade: 'honey-coloured timber framing with whitewashed lime plaster', roof: 'terracotta tile roof', gate: 'an open timber-framed arch with plastered piers', base: 'dark timber framing, rough stone and pit props', season: 'High summer, clear late-afternoon golden hour: hay in the fields, the sky deep blue overhead and warm gold at the horizon.' },
  3: { facade: 'dressed grey stone with round arches', roof: 'blue-grey slate roof', gate: 'an open round arch of dressed stone', base: 'dressed stone and heavy timber', season: 'Autumn, a bright clear afternoon: the woods rust and gold, a few leaves blowing, long warm shadows.' },
  4: { facade: 'carved pale stone, dark wood and gold trim', roof: 'dark slate roof with a gilded ridge and finials', gate: 'an open arch of carved stone with gold trim', base: 'carved stone, dark beams and iron', season: 'Winter, a clear cold afternoon with light snow falling: snow on every roof and on the fields, the sky pale blue, the rooms glowing warm.' },
};
const DECOR = { 1: ['a potted palm', 'a weapon rack'], 2: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest'],
  3: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe'],
  4: ['a potted palm', 'a weapon rack', 'a marble hero bust', 'a treasure chest', 'a lemon tree in a tub', 'a stuffed bear', 'a globe', 'a lion fountain', 'a black knight\'s helm on a post', 'a bronze gong'] };

// Each building once: its job by one strong shape and colour (pt 1243 families: company rooms, workshops, prestige halls, captive rooms).
const B = {
  war: 'the War Room (a big map table, red banners)', dorm: 'a Dormitory (bunks with blue blankets)', mess: 'the Mess Hall (a long table, copper pots)',
  kitchen: 'the Kitchen (a roaring hearth, hanging hams)', smithy: 'the Smithy (an orange forge and anvil)', library: 'the Library (tall golden bookshelves)',
  infirmary: 'the Infirmary (white cots, hanging herbs, plain wooden medicine chests)', tavern: 'the Tavern (big barrels, a warm red glow)', training: 'the Training Ground (straw dummies, weapon racks)',
  workshop: 'the Workshop (a workbench, saws, stacked timber)', tailor: 'the Tailor (bolts of bright cloth, a loom)', alchemy: 'the Alchemy Lab (green and purple bubbling glass)',
  shrine: 'the Shrine (candles and a glowing blue stone idol)', guild: 'the Guild Hall (a long banquet table with gold plates)', arsenal: 'the Arsenal (racks of spears and armour stands)',
  museum: 'the Museum (gilded display pedestals and statues)', laundry: 'the Laundry (wash tubs, white sheets on lines)', warehouse: 'the Warehouse (stacked sacks and crates)',
  mine: 'the Mine (a rock face, an ore cart, pit props)', brewery: 'the Brewery (huge wooden vats)', prison: 'a Prison (iron bars and straw)', reliquary: 'the Reliquary (glowing relics on velvet)',
  thrallMess: 'the Thrall Mess (a plank table and wooden bowls)', pillory: 'the Pillory Hall (a standing wooden pillory)', watch: 'the Watchtower (arrow slits and a brazier)',
  market: 'the Captive Market (a raised wooden auction block with a rope rail, a ledger desk)',
};
// Fill order: above ground, then below; a tier takes the first N of each.
const CO = {
  M: { who: 'a mercenary company', up: ['war', 'dorm', 'smithy', 'mess', 'library', 'dorm', 'infirmary', 'tavern', 'training', 'workshop', 'tailor', 'alchemy', 'shrine', 'guild', 'arsenal', 'museum', 'kitchen', 'dorm'],
    down: ['warehouse', 'mine', 'brewery', 'reliquary', 'warehouse', 'mine', 'brewery', 'warehouse'],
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

const prompt = (c, t) => {
  const co = CO[c], f = FORT[t], tr = TIER[t];
  let u = 0, d = 0;
  const rows = [], seen = new Set();
  const name = (k) => { const n = B[k]; if (seen.has(k)) return n.replace(/^(the|a) /, 'another '); seen.add(k); return n; };
  const top = Math.max(...f.up);
  for (let s = top; s >= 1; s--) {
    const cells = [];
    for (let k = 0; k < 5; k++) {
      if (f.up[k] < s) continue;
      if (s === 1 && k === 2) { cells.push('the Gate'); continue; }
      cells.push(name(co.up[u++]));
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
    `The whole home base of ${co.who}, ${game}. The view is zoomed all the way out: the fort stands in the middle of the frame, a little under half the frame wide, with its land open on both sides. 16:9 landscape, 1920 × 1080.`,
    `The fort is a row of five columns of wide room bays, each nearly twice as wide as it is tall, cut open and seen straight from the side. The ground line runs across the frame about two thirds of the way down, with a strip of grassy ground along it on both sides of the fort. Counting the ground floor, the columns stand at uneven heights, from left to right ${heights} storeys, each column ending in its own ${tr.roof} at its own height, the tallest roof well below the top edge.${empty} The facade is ${tr.facade}; every bay is its own small variation (ivy, a small window, a shutter and flower box, a lantern bracket, a patch of bare wall), with the company's banner, ${co.banner}, on only two bays.${co.facadeCue} The Gate is the middle column's ground floor: ${tr.gate}, filling its bay; its back is open, and through it a dirt road winds away over the land behind the fort.`,
    deep ? `Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots, and the basement storeys are dug into it, framed in ${tr.base}. Every basement room is a finished, lit room with a back wall and its own corridor; inside the fort's outline there is no bare earth.`
      : 'Below the ground line, across the full width of the frame, the earth is cut away like a cross-section, brown earth with stones and roots; nothing is dug into it yet.',
    `The rooms, each lit, with a back wall, its job plain at a glance from its one strong shape and colour. ${rows.join(' ')}`,
    `The corridors: along the foot of every storey runs that storey's corridor, one continuous wooden plank walkway, its deck level with the room floors, running straight across the face of every pier, unbroken from the storey's first room to its last, about a fifth as tall as a room. Its deck boards are plainly visible, with a low rail of thin posts along its front edge that hides only the walkers' feet. The corridor's front face, with one dark beam under its deck, is the only band between one storey and the next: no roof or ledge between storeys. At this distance the walkways read as clear light plank stripes, one under each row of rooms, with a walker on a few of them.`,
    `Stairs, never ladders: each is a broad, gently slanting wooden stair flight with its steps clearly drawn and a plain handrail, standing in the very front of the picture in front of the rooms, its foot on one corridor's deck and its top on the next corridor's deck through gaps in their rails. ${stairs.length} flights in all, every one drawn as plainly as the others: ${stairs.join('; ')}. One walker climbs a flight.`,
    `The company's decorations stand on the corridors' decks at the front edge, in front of the walkers, each a single placed object between knee and shoulder height on a walker, in the same chunky outlined sprite finish as the figures: ${DECOR[t].join(', ')}.`,
    `${pop}, each worker's work station drawn as part of their sprite. The people are of several peoples: humans, elves, dragonkin and orcs, men and women, and wolfmen, who are always men, furry all over. The elf women are tall and full-figured, the elf men broad-shouldered. Dragonkin men are fully scaled with dragon heads; dragonkin women have human faces with horns, a tail and a few scales. Every woman has a human face. ${people(c, seen)} Every figure is a grown adult: the women have mature womanly figures and defined adult faces, the men broad adult builds.${c === 'M' ? '' : ' Thralls are good-looking adults in rags or worn-out work clothes, their restraints ranging from none to heavy, in rough dark iron, rope and rawhide.'} Every face shows how that person feels. The figures are tiny game sprites, adults chibi only in head size, about half their room's height, all the same full height as one another; every figure is broad-built, the men with thick arms and wide shoulders, the women with full womanly figures; there are no slim, slight or short figures anywhere, no round childlike faces, and every figure stands upright; none sits, kneels or crouches. Every woman wears a full tunic, shirt or bodice that covers her chest; a thrall woman in rags wears a ragged tunic.${seen.has('infirmary') ? ' The Infirmary\'s healer wears a plain white apron.' : ''} Every shield and banner bears only a beast emblem.`,
    `Behind the fort the land is painted as three separate layers, one behind another, each with its own clean silhouette and a band of haze between them: far pale mountains, middle wooded hills, near fields, hedgerows and a few trees; each farther layer paler and softer, running to both edges of the frame. ${tr.season}`,
    [style, sprites, ill.constraints, 'Background: opaque, painted to every edge.'].join('\n\n'),
  ].join('\n\n');
};

mkdirSync('prompts/final', { recursive: true });
for (const c of ['M', 'T', 'X']) for (const t of [1, 2, 3, 4]) {
  const text = prompt(c, t);
  writeFileSync(`prompts/final/${c}${t}.txt`, text + '\n');
  console.log(`${c}${t}`, text.split(/\s+/).length, 'words');
}
