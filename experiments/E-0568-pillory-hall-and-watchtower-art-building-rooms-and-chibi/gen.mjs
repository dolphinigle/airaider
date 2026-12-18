// Pillory Hall's and the Watchtower's art (D-1103 point 1786): E-0476's prompts with two new rows, drawn on the Codex subscription (pt 1689).
//   node gen.mjs            writes prompts/<id>.txt      ./draw.sh ID   draws one to raw/<id>.png      python3 cut.py   cuts and installs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { T, MERC } from '../E-0428-hold-art-vertical-slice-prompt-templates-per-art-type-at-fin/art.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const ROWS = [{
  key: 'Pillory Hall', slug: 'pilloryhall', short: 'the Pillory Hall',
  name: 'the Pillory Hall, where a mercenary company\'s strongest fighters punish unruly thralls in wooden pillories',
  left: 'a tall wooden rack holding heavy clubs and cudgels, with an iron-bound bucket beside it',
  centre: 'a low wooden platform with three empty standing pillories in a row, each a thick post carrying a hinged board with one large round hole between two small ones, the same three pillories in every tier',
  right: 'a small brick forge glowing with hot coals, three long branding irons resting in it, and a heavy anvil block beside it, all standing on the floor line',
  icon: 'one empty wooden pillory on a small platform, a heavy club leaning on it',
  cloth: 'rust orange', clothOn: 'the long banners between the pieces and the cloth over the platform\'s front',
  subj: {
    subject: 'the Pillory Hall, where a mercenary company punishes unruly thralls in wooden pillories.',
    anchors: 'the row of pillories in the center, the club rack along the left wall, the small forge with branding irons in the top right corner',
    t1: 'a humble timber room on a dirt floor: one rough wooden pillory, a barrel of clubs, a small fire pit.',
    t2: 'plank walls and a plank floor: two sturdy pillories on a low platform, a rack of bone clubs, a brick hearth.',
    t3: 'stone walls and a flagstone floor: three iron-banded pillories, a full weapon rack, a forge with glowing branding irons, rust orange banners.',
    t4: 'a grand hall of polished dark stone: three carved hardwood pillories with gold trim on a stepped platform, a long trophy rack of clubs, an ornate forge, rich rust orange carpets.' },
}, {
  key: 'Watchtower', slug: 'watchtower', short: 'the Watchtower',
  name: 'the Watchtower, the lookout room where a mercenary company\'s best archers keep watch over its thralls',
  left: 'a tall rack of longbows and crossbows with full quivers, beside a stack of spare arrows',
  centre: 'a raised brick firing platform with a low crenellated parapet, a large mounted crossbow on a swivel stand on top of it, the same one mounted crossbow in every tier',
  right: 'an iron signal brazier burning on a tall stand, and a big bronze alarm bell hanging from a wooden frame, both standing on the floor line',
  icon: 'a small round stone watchtower with a crenellated top and a signal fire burning on it, a bow leaning at its foot',
  cloth: 'sky blue', clothOn: 'the long pennants between the pieces and the cloth over the parapet',
  subj: {
    subject: 'the Watchtower, the lookout room where a mercenary company\'s archers keep watch over its thralls.',
    anchors: 'the mounted crossbow on its platform in the center, the bow rack along the left wall, the signal brazier and the bell in the top right corner',
    t1: 'a humble timber lookout on rough boards: a wooden platform, a plain bow rack, a stool, a small brazier.',
    t2: 'plank walls and a plank floor: a brick parapet around the platform, a mounted crossbow, a rack of bows and quivers, a bell.',
    t3: 'stone battlements and a flagstone floor: a larger mounted crossbow, racks of bows and crossbows, an iron signal brazier, a bronze bell, sky blue pennants.',
    t4: 'a grand tower top of polished pale stone: a gilded mounted crossbow, carved bow racks, an ornate brazier burning bright, a great golden bell, rich sky blue carpets.' },
}];
const src = fs.readFileSync(path.join(here, '../E-0476-port-art-building-rooms-and-chibi/gen.mjs'), 'utf8');
const promptOf = new Function('b', 'return ' + src.match(/const promptOf = b => (`[\s\S]*?`);/)[1]); // E-0476's building-sheet prompt, verbatim
const sized = (p, w, h) => p.replace('\n', `\nExact size: ${w}x${h} pixels.\n`);
const at = (r, place) => ({ ...r, place, clothOn: place === 'below' ? r.clothOn.replace('banners', 'wall hangings') : r.clothOn });
// one tier of T.room's sheet as its own picture: the sheet's lines kept word for word, the six-panel ones made one
function single(r, t) {
  const L = T.room(MERC, r).split('\n'), line = re => L.find(x => re.test(x)) ?? (() => { throw new Error(String(re)); })();
  return [
    "Use: one wide close-up view of a room of a mercenary company's hold in a 2D side-view fantasy game, shown full screen; the game's characters walk and fight across it like actors on a stage.",
    'Exact size: 1920x1080 pixels, a wide 16:9 landscape picture: one single room filling the whole picture, no panels, grid or border.',
    `The attached picture is a small sheet of this same room at six upgrade tiers. Draw the tier ${t} room alone, large and in full detail: the same three pieces in the same places.`,
    'View: a wide interior view of the room, seen from inside it by a viewer standing on its floor, looking straight ahead across it at the back wall; every piece stands against or near the back wall. Rich detail on every surface.',
    line(/^Subject:/), line(/^This room /).replace(', in the same places in every tier,', ','),
    `The pieces: on the left ${r.left}; in the centre ${r.centre.replace(/, the (same|one)[^,]* in every tier/, '')}; on the right ${r.right}. The room's own cloth (${r.clothOn}) is ${r.cloth}.`,
    'The walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands with its feet on the three-quarter line, and nothing stands in the bottom quarter.',
    "The picture is filled edge to edge by the room's inside: no outer walls, no ground or sky around the room.",
    line(new RegExp(`^Tier ${t},`)).replace(', the same size and height as in every other tier', ''),
    line(/^Style:/), ...(r.place === 'above' ? [line(/^Windows:/)] : []),
  ].join('\n');
}
fs.mkdirSync(path.join(here, 'prompts'), { recursive: true }); fs.mkdirSync(path.join(here, 'raw'), { recursive: true });
const put = (id, p) => { fs.writeFileSync(path.join(here, 'prompts', id + '.txt'), p); console.log(id, p.length); };
for (const r of ROWS) {
  put(`building-${r.slug}`, sized(promptOf(r.subj), 1024, 1024));
  for (const place of ['above', 'below']) put(`room-${r.slug}-${place}`, sized(T.room(MERC, at(r, place)), 3072, 2592));
  // the subscription's sheets come at about 1536 wide, too small for a room shown full screen: each tier drawn again alone, its sheet attached
  for (const place of ['above', 'below']) for (let t = 1; t <= 6; t++) put(`tier-${r.slug}-${place}-${t}`, single(at(r, place), t));
  put(`chibi-${r.slug}`, sized(T.chibi(MERC, at(r, 'above')), 1536, 1024));
}
