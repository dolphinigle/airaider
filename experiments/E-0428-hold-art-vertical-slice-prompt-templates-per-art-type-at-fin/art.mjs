// E-0428 (D-1103 point 833): the hold's art as prompt templates, one per art type, filled from scenario and building data, drawn at
// medium quality (point 835). Every type shares one STYLE line; every call after the room sheets also gets a finished room picture as a style
// reference (images/edits), so all types read as one game.
//   node art.mjs <job> [--dry]          jobs: room-<building> open chibi-<building> decor stairs pano
//   node art.mjs --all-dry              print every rendered prompt (for the zero-context read)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const MODEL = 'gpt-image-2.5-sunburst', QUALITY = 'medium'; // D-1103 point 835: medium only; quality high never without the designer's explicit permission (the slice's first 12 calls ran at high by mistake)

// ---------- shared lines (every art type) ----------
const STYLE = 'Style: clean modern game illustration with crisp dark lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text, letters or numbers anywhere.';
const STYLE_REF = 'The attached picture is a finished room from this game: draw in exactly its art style (the same lineart weight, flat colour blocks, cel shading, palette and light). Take only the style from it, none of its content or layout.';
const STYLE_REF_ROOM = 'The attached picture is one panel from this game\'s rooms, shown only for its drawing style: draw with the same lineart weight, flat colour blocks and cel shading. Each tier keeps its own materials, colours and light as written below, and the room\'s pieces come from this text, not from the picture. Draw the full six-panel grid, not one panel like the attached picture.';
const FLOOR = 'In every panel the walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, solid everywhere; only its wide, flat top shows, running on past the bottom edge toward the viewer; every piece of furniture stands with its feet on the three-quarter line, and nothing stands in the bottom quarter.';
const INSIDE = 'Each panel is filled edge to edge by the room\'s inside: no outer walls, no ground or sky around the room. The panels are unlabelled.';
// round 1: asked for a transparent window sky at quality high, the model painted a fake checkerboard (Dormitory) or white (Kitchen); a flat sky colour is keyable
const WINDOW_SKY = 'Windows: every window shows only a flat, plain pale-blue daytime sky, one even colour with no clouds, scenery or pattern.';
const TRANSPARENT = 'Background: fully transparent everywhere around the objects.';

// ---------- scenario data ----------
export const MERC = {
  owner: 'a mercenary company',
  ladder: {
    above: [
      'Tier 1, a makeshift start: walls of rough grey logs chinked with mud, a sagging canvas ceiling, a bare earth floor, soft grey daylight through two small plain windows, the plainest-lit tier, patched sacking; the three pieces cobbled together from scraps.',
      'Tier 2, a proper timber hall: honey-coloured planed wood frames with whitewashed plaster between them, a warm plank floor, red brick footings, bright warm daylight; the three pieces sturdy and new.',
      'Tier 3, a stone keep: cool blue-grey dressed stone walls with round arches, a grey flagstone floor, black iron fittings and hanging iron lamps.',
      'Tier 4, a fine manor: dark polished wood panelling, a floor of dark polished parquet boards, brass lamps glowing amber, gold trim, rich hangings.',
      'Tier 5, a royal palace: gleaming white-and-gold marble, its two windows given arched tops and gilded frames, the same size and height as in every other tier, ivory and gold trim, crystal chandeliers, the three pieces gilded and carved.',
      'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue swirling vine and knotwork lines, polished silver fittings, small floating orbs of light drifting high under the ceiling, the three pieces at their most magnificent.',
    ],
    below: [
      'Tier 1, a rough cellar: bare brown rock walls held up by rough timber props, a floor of rough dark planks laid level on the dirt, two hanging lanterns, patched sacking; the three pieces cobbled together from scraps.',
      'Tier 2, a bright cellar: smooth whitewashed plaster walls between honey-coloured timber posts and beams, a floor of pale cream stone flags, many bright warm oil lamps so the whole room glows; the three pieces sturdy and new.',
      'Tier 3, a stone vault: cool blue-grey dressed stone with round vaulted arches, a grey flagstone floor, black iron fittings and iron lamps.',
      'Tier 4, a fine undercroft: dark polished wood panelling under carved stone vaults, a floor of dark polished parquet boards, brass lamps glowing amber, gold trim.',
      'Tier 5, a palace vault: gleaming white-and-gold marble vaults, ivory and gold trim, crystal chandeliers, the three pieces gilded and carved.',
      'Tier 6, legendary and enchanted: dark green-black marble inlaid with softly glowing pale-blue swirling vine and knotwork lines, polished silver fittings, small floating orbs of light drifting high under the ceiling, the three pieces at their most magnificent.',
    ],
  },
  // the icon tiers, short, in step with the ladder
  icons: { above: ['tier 1: rough grey logs with mud chinking, scrap wood', 'tier 2: honey wood frames and whitewash, a plank floor'], below: ['tier 1: bare brown rock, rough timber props, scraps', 'tier 2: whitewash between honey timber posts, a cream stone floor'] },
  iconsUp: [ 'tier 3: blue-grey stone and iron', 'tier 4: dark wood panelling, a rich rug, gold trim', 'tier 5: white-and-gold marble, a chandelier', 'tier 6: dark marble inlaid with glowing blue swirling lines and small floating orbs of blue light'],
  open: {
    above: 'a new timber foundation, built but still empty: a level floor of fresh pale planks, only its flat top showing, a bare frame of new posts and beams marking the room\'s walls and roof line with nothing between them, a few stacked spare planks, a coil of rope and a wooden ladder leaning on a post; no furniture and no walls, so the frame stands open, and behind it there is nothing at all: no landscape, no horizon, no ground',
    below: 'a freshly dug room, still empty: rough-hewn brown rock walls and ceiling, three rough timber props holding the ceiling, a level packed-earth floor, one lantern hanging from a prop, a pickaxe and a shovel leaning on the left prop and a small heap of loose stones; no furniture at all',
  },
  tierStairs: {
    // point 838: no handrails
    above: ['rough log steps on one log stringer', 'honey-coloured planed plank steps on a timber stringer', 'grey dressed stone steps on a stone stringer with black iron bolts', 'dark polished wood steps with a deep red runner and brass nosings', 'white-and-gold marble steps with gilded nosings, bare steps, open above', 'dark green-black marble steps edged with a softly glowing pale-blue inlaid line of small repeating diamonds, silver nosings, bare steps, open above'],
    below: ['rough-hewn rock steps on a timber stringer', 'pale cream stone steps on a honey-coloured timber stringer', 'blue-grey dressed stone steps on a stone stringer', 'carved stone steps with a deep red runner and brass nosings', 'white-and-gold marble steps with gilded nosings, bare steps, open above', 'dark green-black marble steps edged with a softly glowing pale-blue inlaid line of small repeating diamonds, silver nosings, bare steps, open above'],
  },
  tierCorridor: {
    above: ['rough grey log boards laid on a round log beam', 'honey-coloured planks on a squared timber beam with a red brick course below', 'grey flagstones on a dressed blue-grey stone ledge with black iron bolts', 'dark polished floorboards with a deep red runner on a carved dark wood beam with gold trim', 'white-and-gold marble on a gilded marble ledge', 'dark green-black marble with a softly glowing pale-blue band of simple repeating geometric marks along its front, silver trim'],
    below: ['packed brown earth held by rough timber edge boards', 'pale cream stone flags on a whitewashed ledge framed in honey timber', 'grey flagstones on a dressed blue-grey stone ledge with black iron bolts', 'a carved stone floor with a deep red runner on top, its front edge carved stone with dark wood and gold trim', 'white-and-gold marble on a gilded marble ledge', 'dark green-black marble with a softly glowing pale-blue band of simple repeating geometric marks along its front, silver trim'],
  },
  // point 841: a roofline (cornice + parapet), not a slab
  tierRoof: ['a cornice of rough grey logs, and a parapet of rough stakes with turf and moss along its top', 'a cornice of squared honey-coloured timber beams, and a low parapet of planks capped with red clay tiles', 'a cornice of dressed blue-grey stone on corbels, and a crenellated stone parapet', 'a carved dark wood cornice with gold trim, and a turned dark wood balustrade', 'a white marble cornice with gilded mouldings, and a white-and-gold marble balustrade', 'a dark green-black marble cornice with a softly glowing pale-blue inlaid line of small repeating diamonds, and a silver balustrade'],
  tierPillars: {
    above: ['a rough grey log post on a flat stone, a rough log bracket', 'a square honey-coloured timber post on a red brick footing, a timber bracket', 'a blue-grey dressed stone pillar with black iron bands, a round stone capital', 'a dark polished wood column with gold trim on a stone base, a carved bracket', 'a white-and-gold marble column with a gilded capital', 'a dark green-black marble column inlaid with softly glowing pale-blue runes, a silver capital'],
    below: ['a rough timber prop on a brown rock footing, a timber cross-piece', 'a whitewashed pier framed in honey-coloured timber, a timber bracket', 'a blue-grey dressed stone pier, a round stone capital', 'a carved stone pier faced with dark polished wood and gold trim', 'a white-and-gold marble pier with a gilded capital', 'a dark green-black marble pier inlaid with softly glowing pale-blue runes, a silver capital'],
  },
  stairs: { above: 'rough weathered wooden steps on one wooden stringer, a pole handrail on wooden posts', below: 'dressed grey stone steps on a thin sloping stone slab with empty space below it, a black iron handrail' },
  region: {
    land: 'a green temperate valley: rolling hills, a pine and oak forest, a small farming village of a dozen houses with chimneys and a stone bridge over a river, a lake in the middle distance, and blue snow-capped mountains on the horizon',
    seasons: [
      'Spring: fresh light green grass, blossoming trees in pink and white, the river full and bright.',
      'Summer: deep green fields and forest, golden wheat fields near the village, the strongest colours.',
      'Autumn: orange, red and gold trees, brown harvested fields, haystacks by the village.',
      'Winter: everything under clean white snow, dark green pines dusted white, the river and lake frozen pale blue.',
    ],
  },
};

// ---------- building data (the room's three pieces, the signature's shape named, its cloth colour) ----------
export const B = {
  kitchen: { place: 'above', name: 'the Kitchen, where the company\'s cooks make its meals', short: 'the Kitchen', left: 'a long work table with a chopping board', centre: 'an arched hearth with a big cauldron hanging over the fire, the same arch shape in every tier', right: 'a tall pantry shelf of jars and sacks', icon: 'an arched hearth with a big cauldron over the fire', cloth: 'warm orange', clothOn: 'curtains, aprons and sack covers' },
  dormitory: { place: 'above', name: 'the Dormitory, where four of the company\'s mercenaries sleep', short: 'the Dormitory', left: 'a two-high bunk bed', centre: 'a big wardrobe with a round-topped mirror, the same round top in every tier', right: 'a second two-high bunk bed, the same as the first', icon: 'one big two-high bunk bed with soft blue blankets, the wardrobe small beside it', cloth: 'soft blue', clothOn: 'blankets, curtains and cushions', extra: 'Exactly four beds in every tier: the two bunk beds, two beds each, made up with the same soft blue blankets in every tier. The mirror shows only a pale silvery sheen, no reflection.' },
  smithy: { place: 'below', name: 'the Smithy, where the company\'s smith forges weapons and armour', short: 'the Smithy', left: 'a water quench barrel and a tool rack', centre: 'a round-mouthed forge with a hood above it and the anvil in front, the same hooded round shape in every tier', right: 'a rack of swords and shields', icon: 'a round-mouthed hooded forge with an anvil in front', cloth: 'deep red', clothOn: 'aprons, banners and the bellows\' leather' },
};
export const WHERE = { above: 'This room stands above ground: two windows high on its back wall, in the gaps above the left piece and the right piece, their sills above the tops of those pieces, in the same places in every tier, show the sky.', below: 'This room is dug below ground: no windows, lit by its own fire and lamps.' };

// ---------- decorations: the catalogue grows by data; one sheet draws twelve ----------
export const DECOR = [
  'a gilded trophy cup on a dark wooden plinth', 'a mounted dragon skull on a carved wooden stand', 'a marble bust of a bearded hero on a column',
  'a tall potted palm in a blue glazed pot', 'a weapon rack holding a greatsword, a halberd and a round shield', 'a stone fountain basin with a lion head spout, its water drawn as solid stylised blue',
  'a brass telescope on a wooden tripod', 'a stuffed bear standing on its hind legs on a log base', 'a big world globe on a brass stand',
  'a lit iron candelabra as tall as a man', 'a domed brass cage on a tall stand with a live bright red parrot inside', 'a captured enemy war banner, torn and black with a plain white skull shape, on a pole stand',
];

// ---------- templates ----------
const grid = (n) => n === 6
  ? 'Layout: a grid of six equal panels, two across and three down, each panel a wide 16:9 rectangle, with thin dark gutters between them. Reading order: top row tiers 1 and 2, middle row tiers 3 and 4, bottom row tiers 5 and 6.'
  : 'Layout: two equal panels stacked one above the other, each a wide 16:9 rectangle, with a thin dark gutter between them.';
const STEP = 'Each tier is plainly a step up from the one before: a different wall material, a different floor and a different light, so no two neighbouring tiers could be mistaken for each other.';

export const T = {
  room: (s, b, ref) => [
    `Use: six close-up room views of one room of ${s.owner}'s hold in a 2D side-view fantasy game, the same room at its six upgrade tiers, each tier clearly richer than the one before; each is shown full screen when the player opens the room, and the game's characters walk and fight across it like actors on a stage.`,
    ...(ref ? [STYLE_REF_ROOM] : []), grid(6),
    'View: every panel is a wide interior view of the room, seen from inside it by a viewer standing on its floor, looking straight ahead across it at the back wall; every piece stands against or near the back wall. Rich detail on every surface.',
    `Subject: ${b.name}. ${b.animals ? 'No people; the only animals are the ones named below.' : 'No people or animals.'}`,
    WHERE[b.place],
    `The same room in all six panels, with the same pieces in the same places at the same size: on the left ${b.left}; in the centre ${b.centre}; on the right ${b.right}. Walls, floor and trim follow the tier; the room's own cloth (${b.clothOn}) is ${b.cloth} in every tier.${b.extra ? ' ' + b.extra : ''}`,
    FLOOR, INSIDE, STEP, ...s.ladder[b.place], STYLE, ...(b.place === 'above' ? [WINDOW_SKY] : []),
  ].join('\n'),

  open: (s) => [
    `Use: the two pictures of an open, empty room slot in ${s.owner}'s hold in a 2D side-view fantasy base-building game. The player has paid to open the slot but has not put a building in it yet; it is shown at the same size as the finished rooms.`,
    STYLE_REF, grid(2),
    'View: each panel is a wide view seen by a viewer standing on its floor, looking straight ahead. No people or animals. The panels are unlabelled.',
    `Top panel, above ground: ${s.open.above}.`,
    `Bottom panel, below ground: ${s.open.below}.`,
    'In both panels the walking ground fills the whole bottom quarter, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken floor, only its flat top showing; every standing object rests its base on the three-quarter line. In the top panel the roof beams run across the top of the frame; in the bottom panel the lantern hangs from the middle of the three props.',
    'Both panels are plainly unfinished and empty, ready for a building, yet tidy and inviting.',
    STYLE, 'Sky: in the top panel, everywhere behind and around the open frame is fully transparent, with crisp edges and no haze; the frame, the floor and all the bottom panel are fully opaque.',
  ].join('\n'),

  chibi: (s, b) => [
    `Use: six square room icons for a fantasy base-building game\'s small buttons, the same room at its six upgrade tiers; each square is plain painted art reaching its edges, with no button frame, border or card shape, and must read as this room at a glance, even very small.`,
    'The attached picture is this same room painted at its six tiers in two columns: its top row is tiers 1 and 2, its middle row tiers 3 and 4, its bottom row tiers 5 and 6. Make each icon the matching tier of that room, simplified, keeping its colours and materials.',
    'Layout: a wide picture holding six equal squares in a new arrangement, three across and two down, unlike the attached picture\'s two columns. Top row, left to right: tier 1, tier 2, tier 3. Bottom row, left to right: tier 4, tier 5, tier 6. Each square filled edge to edge by its room, with even straight dark gutters between them. Each square shows its tier only through the richness of its walls, floor and trim; the squares carry no stars, badges, frames, marks or labels.',
    'Every icon: the room seen from the front as a tiny cutaway, drawn as cute toy-like miniature objects with plain surfaces, like dollhouse furniture, with no faces: chunky rounded shapes, thick dark outlines, flat clean colours with one soft shade, each tier in its material\'s true tone (weathered grey-brown for tier 1, light and warm for tiers 2 and 5, cool blue-grey for tier 3, deep and dark for tiers 4 and 6), very few details. The room\'s signature piece is big, whole and centred, and keeps the same outline, size, position and main colours in all six squares, kept bright against the walls; each tier adds only a trim in its own material. The room\'s other pieces are small at the square\'s left and right edges; behind it the back wall fills the square from the floor band up to the top edge; under it a flat floor band along the bottom edge.',
    `The room: ${b.iconRoom ?? b.short}; its signature piece: ${b.icon}; the room\'s cloth, a ${b.cloth} curtain at the back wall and a ${b.cloth} cushion or runner by the signature piece, the same colour in all six squares. ${b.animals ? 'No people; the only animals are the ones named here.' : 'No people or animals.'}`,
    ...[...s.icons[b.place], ...s.iconsUp].map((t, k) => `Icon ${k + 1}, ${t}.`),
    'Style: cute chibi game icon art like a cosy mobile game, the same palette and outline colour as the attached picture, bold and readable at a small size. No text, letters or numbers anywhere.',
  ].join('\n'),

  decor: (s, list) => [
    `Use: ${list.length} separate decorations that the player wins and places in the corridors of ${s.owner}'s hold in a 2D side-view fantasy management game, purely for looks; they are trophies and treasures the company shows off.`,
    STYLE_REF,
    `Layout: exactly ${list.length} separate objects in an even grid of four columns and ${Math.ceil(list.length / 4)} rows, each centred in its own equal cell, with clear empty space between them so none touch. Reading order: left to right, top row first.`,
    'Every object: seen straight from the front at standing height, standing upright on its own base, with no shadow; all share one scale: the tallest (as tall as a person) fill their cell\'s height and everything else keeps its true size beside them, so a small treasure on its waist-high pedestal is about half the cell; small treasures stand on waist-high pedestals so they read; flames and lit glass are solid flat shapes with no glow, light or smoke around them; no floor, no wall, no scenery around it. No people; animals only where named, and then as stuffed or caged trophies.',
    ...list.map((d, i) => `Object ${i + 1}: ${d}.`),
    STYLE, TRANSPARENT,
  ].join('\n'),

  // D-1103 point 835: stairs change per tier; pillars separate the rooms, per tier too (a stair takes its room's tier, a pillar the higher neighbour's)
  // point 838: about 20 small steps spanning one floor; both places in one wide sheet
  stairs12: (s) => [
    `Use: twelve staircases that link the floors of ${s.owner}'s hold in a 2D side-view base-building game: one staircase at its six upgrade tiers above ground, and one at its six tiers below ground, matching the rooms' tiers; the game's characters walk up and down them in front of the rooms, from one floor to the next.`,
    STYLE_REF,
    'Layout: twelve separate staircases in an even grid of six across and two down, each centred in its own equal tall cell, with clear empty space between them so none touch. Top row: the above-ground staircase, the plainest on the left, each one richer to the right. Bottom row: the below-ground staircase, the same way.',
    'Every staircase: seen exactly from the side, flat on; one straight, steep flight of twenty small, even steps, many and tightly packed, each riser taller than its tread is deep, the same in every cell, rising from lower left to upper right at about fifty-five degrees, about two thirds as wide as it is tall; the flight fills its cell with an even margin all round, its bottom step near the lower left and its top step a flat tread near the upper right, ending cleanly inside the margin; the steps sit on a notched side stringer that follows each step\'s sawtooth profile, and the triangle under the flight is empty and see-through; the step edges are the top edge of the drawing, with open air above them. No floor, no wall, no landing, no scenery, no people.',
    ...s.tierStairs.above.map((t, k) => `Top row, ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][k]}: ${t}.`),
    ...s.tierStairs.below.map((t, k) => `Bottom row, ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][k]}: ${t}.`),
    STYLE, 'Background: fully transparent everywhere around and under the staircases.',
  ].join('\n'),

  // point 838: a flat roof per tier over the top floor's rooms
  roof6: (s) => [
    `Use: the flat roof on top of the rooms of ${s.owner}'s hold in a 2D side-view base-building game, at its six upgrade tiers, matching the rooms' tiers. It sits along the top of the highest floor of rooms; the game repeats a strip side by side to any length.`,
    STYLE_REF,
    'Layout: exactly six very wide horizontal strips of equal height stacked from top to bottom, each strip the full width of the picture, with thin transparent gaps between them. Order: the plainest at the top, each one richer, down to the richest at the bottom.',
    'Every strip: the top of a flat-roofed building seen exactly from the side, flat on, no perspective, like the roofline of a fortress or a town house: along the bottom, a thick cornice that juts out and forms the strip\'s bottom edge, with no wall below it; above it, a low parapet wall or balustrade with its coping along the top, as tall as the cornice is thick; the roof behind the parapet is flat, so nothing rises above the parapet. It fills the strip from its top to its bottom; the pattern repeats evenly and its left and right ends match, so strips can sit end to end with no visible join. No sloped roof, no chimneys, no towers, no scenery, no people.',
    ...s.tierRoof.map((t, k) => `${['Top', 'Second', 'Third', 'Fourth', 'Fifth', 'Bottom'][k]} strip: ${t}.`),
    STYLE, 'Background: fully transparent in the gaps between the strips.',
  ].join('\n'),

  // D-1103 point 845: end pieces where the roof and the walkways stop (the game mirrors each for the right end), and the dirt walk outside on the ground floor
  edges: (s) => [
    `Use: the end pieces of ${s.owner}'s hold in a 2D side-view base-building game, at its six upgrade tiers. The hold's flat roof and the walkway in front of each floor of rooms are long strips; where a strip stops, at the hold's left and right sides, one of these pieces stands over the strip's cut end so it looks finished. The game mirrors each piece for the right side.`,
    'The three attached pictures show the strips these pieces finish, each as six strips stacked from the plainest at the top to the richest at the bottom: first the flat roof, second the above-ground walkway, third the below-ground walkway. They are a guide to materials, view and size only: draw only short end pieces, never the long strips. Match each piece to the same tier\'s strip: the same materials, colours and trim, in the same art style.',
    'Layout: a grid of four rows and six columns of separate pieces, each centred in its own cell with clear empty space around it so none touch. Columns: tiers 1 to 6 from left to right, the plainest on the left. Rows from top to bottom: roof ends, upper walkway ends, ground walkway ends, below-ground walkway ends (the upper and ground ends both finish the above-ground walkway).',
    'Every piece: seen in the same view as its attached strip (a walkway end shows the same sliver of floor top as the walkway strip), upright, a compact shape that reads at a small size; its right side is a straight upright edge, its left side the finished outer end. All pieces in a row are the same height, and each piece\'s floor and front edge are as tall as its strip\'s, in the attached pictures\' proportions.',
    'Roof ends (top row): a corner pier of the same tier\'s roof strip: a short square pier as tall as the roof strip from the cornice\'s bottom edge to a little above the parapet\'s top, about as wide as it is tall, with the cornice wrapping round its foot and a small cap or finial on top.',
    'Upper walkway ends (second row): the outer end of the same tier\'s above-ground walkway on an upper floor, hanging in the air: a sturdy end block of the walkway\'s floor and its front edge, about as wide as it is tall, with a diagonal bracket below it, as tall again, running from low on the piece\'s right edge up to the underside of the block\'s left end.',
    'Ground walkway ends (third row): the outer end of the same tier\'s above-ground walkway on the ground floor, where it meets a dirt path at the same level: the same end block, its floor flush with the path, finished on its left side with a low, wide threshold sill in the walkway\'s material; nothing below it.',
    'Below-ground walkway ends (bottom row): the outer end of the same tier\'s below-ground walkway: the same end block set into rough brown rock, the rock showing as a small rough-cut chunk around its left side and below it.',
    ...s.tierRoof.map((t, k) => `Tier ${k + 1}: roof ${t}; above-ground walkway ${s.tierCorridor.above[k]}; below-ground walkway ${s.tierCorridor.below[k]}.`),
    STYLE, 'Background: fully transparent everywhere around the pieces, with crisp edges and no haze; the pieces themselves are fully opaque.',
  ].join('\n'),

  dirtwalk: (s) => [
    `Use: the dirt path outside ${s.owner}'s hold in a 2D side-view base-building game, in four seasons. The ground floor's walkway runs out of the hold at both sides and carries on as this path along the grass; the game's characters walk along it, decorations stand on it, and the game repeats a strip side by side to any length.`,
    'The attached picture shows the hold\'s walkway as six strips, one per building tier: take only its view, size and art style; draw only four season strips, and the path and its front edge are all earth and grass, never wood or stone. The path\'s walking surface and front edge sit at the same heights within the strip as the walkway\'s floor and front edge, so the path continues it.',
    'Layout: exactly four very wide, short horizontal strips stacked from top to bottom, each strip the full width of the picture and the same height, with thin transparent gaps between them. Order from top to bottom: spring, summer, autumn, winter.',
    'Every strip: seen from the front and a little above, at a gentle downward angle with no vanishing point, like the attached walkway: a wide flat band of packed brown earth across the top two thirds of the strip, trodden smooth with a few small pebbles, deep enough for people and objects to stand on; along the bottom third, its front edge is a low bank of earth with a short grass verge in front; the pattern repeats evenly and its left and right ends match, so strips can sit end to end with no visible join. No fences, no signs, no furniture, no scenery above the path, no people.',
    'Spring: fresh light green grass with a few small white and yellow flowers on the verge. Summer: deep green grass, the earth dry and light. Autumn: yellow-green grass with orange and red fallen leaves on the path and verge. Winter: clean white snow on the verge and along the path\'s edges, the trodden middle of the path brown and clear.',
    STYLE, 'Background: fully transparent above each strip and in the gaps between the strips, with crisp edges and no haze; the strips themselves are fully opaque.',
  ].join('\n'),

  // D-1103 point 836: the corridor (the walkway in front of each floor, D-1195) is art too, per tier
  corridor6: (s, place) => [
    `Use: the walkway in front of the rooms of ${s.owner}'s hold in a 2D side-view base-building game ${place === 'above' ? 'above ground' : 'below ground'}, at its six upgrade tiers, matching the rooms' tiers. Each floor of rooms has this walkway running along its front edge; the game's characters walk along it, and the game repeats a strip side by side to any length.`,
    STYLE_REF,
    'Layout: six very wide, short horizontal strips stacked from top to bottom, each strip the full width of the picture and the same height, with thin transparent gaps between them. Order: the plainest at the top, each one richer, down to the richest at the bottom.',
    'Every strip: seen from the front and a little above, at a gentle downward angle with no vanishing point, so the walking surface shows as a wide flat band across the top two thirds of the strip, deep enough for people and objects to stand on, and the floor\'s front edge fills the bottom third; the pattern repeats evenly and its left and right ends match, so strips can sit end to end with no visible join. No railings, no walls, no furniture, no scenery, no people.',
    ...s.tierCorridor[place].map((t, k) => `${['Top', 'Second', 'Third', 'Fourth', 'Fifth', 'Bottom'][k]} strip: ${t}.`),
    STYLE, 'Background: fully transparent in the gaps between the strips and in every opening of the parapets: between balusters, between merlons and between stakes.',
  ].join('\n'),

  pillars6: (s, place) => [
    `Use: the pillars of ${s.owner}'s hold in a 2D side-view base-building game ${place === 'above' ? 'above ground' : 'below ground'}, the same pillar at its six upgrade tiers, matching the rooms' tiers. Rooms sit side by side in rows; a pillar stands in front of the seam where two room pictures meet and at the outer ends of each row, holding up the floor above. The game stretches each pillar to a room's height.`,
    STYLE_REF,
    'Layout: six separate upright pillars side by side, each centred in its own sixth of the picture, with clear empty space between them so none touch. Reading order: left to right, tiers 1 to 6.',
    'Every pillar: seen straight from the front, flat front face, no perspective; a tall narrow upright about eight times as tall as it is wide, filling the full height of the picture, with a base at the bottom and a short bracket or capital at the top spreading to both sides, no wider than three quarters of its sixth; drawn as a flat front-on shape, round columns shown only by flat shading bands; the same outline in every tier, plain and sturdy so it reads at a small size. No floor, no wall, no scenery, no people.',
    ...s.tierPillars[place].map((t, k) => `Tier ${k + 1}: ${t}.`),
    STYLE, 'Background: fully transparent everywhere around the pillars.',
  ].join('\n'),

  stairs: (s) => [
    'Use: two staircases that link the floors of a 2D side-view fantasy management game; the game\'s characters walk up and down them in front of the rooms.',
    STYLE_REF,
    'Layout: two separate staircases side by side, each centred in its own half of the picture, with clear empty space between them so they do not touch.',
    'Each staircase: seen exactly from the side, one straight flight of about twelve steps rising from its bottom left to its top right at forty-five degrees, as wide as it is tall, centred in its half, with a handrail on posts along it; open underneath so the space below the flight shows through; no floor, no wall, no landing, no scenery.',
    `Left staircase, for the upper floors: ${s.stairs.above}.`,
    `Right staircase, for the cellar floors: ${s.stairs.below}.`,
    STYLE, 'Background: fully transparent everywhere around and under the staircases.',
  ].join('\n'),

  pano: (s) => [
    `Use: the distant landscape behind ${s.owner}'s hold in a 2D side-view fantasy base-building game. The game draws its own sky and everything in front, so this picture is only the far land on the horizon, seen from the side, with nothing in front of it.`,
    STYLE_REF,
    `Layout: four very wide horizontal strips stacked from top to bottom, each strip the full width of the picture and the same height, with thin transparent gaps between them. The same view in all four strips, ${s.region.same ?? 'the same hills, village, lake and mountains'} in the same places at the same size; only the season changes. From top to bottom: spring, summer, autumn, winter.`,
    `Subject: ${s.region.land}. No people or animals.`,
    `In every strip ${s.region.low ?? 'the low hills'} take up the bottom two thirds and the land runs unbroken from the left edge to the right edge; its bottom edge is a straight, flat band of ${s.region.bottom ?? 'meadow or field (snow-covered in winter)'} across the whole width, with no river, road or water touching it; only ${s.region.high ?? 'the mountain peaks'} reach up into the top third, and the highest point stays clearly below the top of its strip.`,
    `Drawn exactly like the attached room: every ${s.region.shapes ?? 'hill, tree clump, house, field and mountain'} has a crisp dark outline and is filled with flat colour blocks and one cel-shade step, like the background of a modern anime mobile game; few, big, simple shapes${s.region.simple ?? ', with trees as rounded clumps and the village as a handful of simple houses'}.`,
    `Depth: ${s.region.depth ?? 'the near hills strongest in colour, the far mountains paler and bluer with thinner outlines'}, so the land sits calmly behind the rooms.`,
    ...s.region.seasons,
    STYLE,
    'Sky: everywhere above the land is fully transparent, with crisp edges along the hilltops and mountains and no haze; the land itself is fully opaque.',
  ].join('\n'),
};

// ---------- jobs: template, size, transparency, style reference ----------
const REF_STYLE = path.join(here, 'ref', 'style.png');            // a finished room panel (made by ref.py from the room sheets)
const JOBS = {
  'room-kitchen': { p: () => T.room(MERC, B.kitchen), size: '3072x2592' },
  'room-dormitory': { p: () => T.room(MERC, B.dormitory), size: '3072x2592' },
  'room-smithy': { p: () => T.room(MERC, B.smithy), size: '3072x2592' },
  // the full set's room sheets: the style reference attached too (medium drifted painterly on tiers 1 and 3-6 without it, check16)
  'room-kitchen-r': { p: () => T.room(MERC, B.kitchen, true), size: '3072x2592', ref: [REF_STYLE] },
  'room-smithy-r': { p: () => T.room(MERC, B.smithy, true), size: '3072x2592', ref: [REF_STYLE] },
  open: { p: () => T.open(MERC), size: '1536x1728', bg: 'transparent', ref: [REF_STYLE] },
  'chibi-kitchen': { p: () => T.chibi(MERC, B.kitchen), size: '1536x1024', ref: [path.join(here, 'ref', 'room-kitchen.png')] },
  'chibi-dormitory': { p: () => T.chibi(MERC, B.dormitory), size: '1536x1024', ref: [path.join(here, 'ref', 'room-dormitory.png')] },
  'chibi-smithy': { p: () => T.chibi(MERC, B.smithy), size: '1536x1024', ref: [path.join(here, 'ref', 'room-smithy.png')] },
  decor: { p: () => T.decor(MERC, DECOR), size: '1536x1024', bg: 'transparent', ref: [REF_STYLE] },
  // round 1's stairs6 sheets (six a call, about twelve steps) were drawn by the earlier stairs6 template, now replaced
  stairs12: { p: () => T.stairs12(MERC), size: '3072x1536', bg: 'transparent', ref: [REF_STYLE] },
  roof6: { p: () => T.roof6(MERC), size: '3072x1536', bg: 'transparent', ref: [REF_STYLE] },
  'corridor6-above': { p: () => T.corridor6(MERC, 'above'), size: '3072x1024', bg: 'transparent', ref: [REF_STYLE] },
  'corridor6-below': { p: () => T.corridor6(MERC, 'below'), size: '3072x1024', bg: 'transparent', ref: [REF_STYLE] },
  'pillars6-above': { p: () => T.pillars6(MERC, 'above'), size: '1536x1024', bg: 'transparent', ref: [REF_STYLE] },
  'pillars6-below': { p: () => T.pillars6(MERC, 'below'), size: '1536x1024', bg: 'transparent', ref: [REF_STYLE] },
  stairs: { p: () => T.stairs(MERC), size: '1536x1024', bg: 'transparent', ref: [REF_STYLE] },
  edges: { p: () => T.edges(MERC), size: '3072x2048', bg: 'transparent', ref: [path.join(here, 'raw', 'roof6.png'), path.join(here, 'raw', 'corridor6-above.png'), path.join(here, 'raw', 'corridor6-below.png')] },
  dirtwalk: { p: () => T.dirtwalk(MERC), size: '3072x1024', bg: 'transparent', ref: [path.join(here, 'raw', 'corridor6-above.png')] },
  pano: { p: () => T.pano(MERC), size: '3840x2048', bg: 'transparent', ref: [REF_STYLE] },
};

export { JOBS, QUALITY, MODEL };
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
async function main() {
const arg = process.argv[2];
if (arg === '--all-dry') { for (const [k, j] of Object.entries(JOBS)) console.log(`===== ${k} (${j.size}${j.bg ? ', transparent' : ''}${j.ref ? ', reference: ' + j.ref.map(f => path.basename(f)).join(', ') : ''})\n${j.p()}\n`); process.exit(0); }
const job = JOBS[arg];
if (!job) { console.error('jobs: ' + Object.keys(JOBS).join(' ')); process.exit(1); }
const prompt = job.p();
if (process.argv.includes('--dry')) { console.log(prompt); process.exit(0); }
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('No OPENAI_API_KEY'); process.exit(1); }
for (const d of ['raw', 'prompts']) fs.mkdirSync(path.join(here, d), { recursive: true });
fs.writeFileSync(path.join(here, 'prompts', `${arg}.txt`), prompt);
const t0 = Date.now(); let r, j;
try {
  if (!job.ref) {
    r = await fetch('https://api.openai.com/v1/images/generations', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + KEY },
      body: JSON.stringify({ model: MODEL, prompt, size: job.size, quality: QUALITY, n: 1, output_format: 'png', ...(job.bg ? { background: job.bg } : {}) }) });
  } else {
    const fd = new FormData();
    for (const [a, b] of Object.entries({ model: MODEL, prompt, size: job.size, quality: QUALITY, n: '1', output_format: 'png', ...(job.bg ? { background: job.bg } : {}) })) fd.append(a, b);
    for (const f of job.ref) fd.append('image[]', new Blob([fs.readFileSync(f)], { type: 'image/png' }), path.basename(f));
    r = await fetch('https://api.openai.com/v1/images/edits', { method: 'POST', headers: { Authorization: 'Bearer ' + KEY }, body: fd });
  }
  j = await r.json();
} catch (e) { j = { error: { message: e.message } }; }
const u = j?.usage, img = u?.input_tokens_details?.image_tokens || 0;
const cost = u ? ((u.input_tokens - img) * 5 + img * 8 + u.output_tokens * 30) / 1e6 : 0;
const rec = { at: new Date().toISOString(), job: arg, model: MODEL, size: job.size, quality: QUALITY, ref: !!job.ref, status: r?.status ?? null, in: u?.input_tokens ?? null, inImg: img, out: u?.output_tokens ?? null, cost: +cost.toFixed(5), ms: Date.now() - t0, ok: !!j?.data };
if (!j?.data) rec.error = String(j?.error?.message ?? '').replace(/sk-[A-Za-z0-9_*.-]+/g, 'sk-…').slice(0, 300);
const cf = path.join(here, 'cost.json'), log = fs.existsSync(cf) ? JSON.parse(fs.readFileSync(cf, 'utf8')) : [];
log.push(rec); fs.writeFileSync(cf, JSON.stringify(log, null, 2));
if (!j?.data) { console.error('FAIL', JSON.stringify(rec)); process.exit(1); }
fs.writeFileSync(path.join(here, 'raw', `${arg}.png`), Buffer.from(j.data[0].b64_json, 'base64'));
console.log('ok', arg, job.size, rec.in, rec.out, rec.cost, Math.round(rec.ms / 1000) + 's');
}
