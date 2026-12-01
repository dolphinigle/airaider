// E-0398 version 24: the room prompt for the vertical slice, built from a LOCATION file (curios/out/<type>/<enemy>.json).
// Carries the settled parts: the anime film painting style, text only (point 202); the sky left transparent for code (method B, point 201; magenta until point 283);
// nothing on or in front of the walking ground (point 202); rooms after the first take the first as a style reference (round 2).
// New: the look staged (the walking ground first, the rest behind it); a boss room keeps the hoard's patch clear. Particles are not prompted:
// the central particle system reads them off the finished image (point 229).
// Usage: node prompts3.mjs curios/out/wilderness/bandits.json "Forest track"   (or --all: every room's prompt as JSON)
import fs from 'node:fs';

const STYLE = 'Art style: a hand-painted anime film background, like the backgrounds of a Japanese animated feature film: simplified, clean shapes, soft visible brushwork, gentle gradients, clear light and fresh, bright colour, a little softer and lower in contrast than the cel-shaded characters that will stand in front of it.';
// round B (the slice's first rooms all copied room 1): one shared palette line instead of room 1 as an input image
// one palette a location type (the slice's second LOCATION showed the woods' palette did not fit a castle, point 239)
const PALETTES = {
  'Wilderness': 'fresh leaf greens, golden-brown earth, grey-green stone, soft midday light',
  'Mountains / Frozen North': 'snow white, cold blue shadow, grey granite, dark pine green, pale clear light',
  'Caves / Undercity': 'deep slate and umber stone, damp green moss, dark water, cool shadow with warm lamplight',
  'Waterside': 'sea and lake blues, wet sand, weathered grey wood, white foam, bright open light',
  'Wastes': 'sun-baked ochre and rust, pale sand, bleached bone, hard bright light',
  'Ruins': 'mossy grey stone, faded ochre plaster, creeping green, soft dusty light',
  'Settlement': 'warm timber browns, whitewashed walls, red tile roofs, cobble grey, friendly daylight',
  'Stronghold': 'cold grey castle stone, deep crimson and black hangings, dark oak, warm candle gold, pale light through tall windows',
  'Sanctum': 'pale marble and limestone, gold leaf, coloured glass, soft holy light',
  'Otherworld': 'strange violets and teals, glowing pale accents, dreamlike soft light',
};
const palette = (type) => `The palette for the whole place: ${PALETTES[type] || PALETTES.Wilderness}.`;
// a sign that is a creature (bats, crows) would break "no creatures": skip it here; the particle read adds flocks where the image has a roost
const CREATURE = /^(bats|crows|ravens|rats|spiders|flies|gulls)$/i;
// D-1103 point 806 (E-0425): the walking ground is the whole bottom quarter down to the bottom edge, and any water, drop or wall lies
// beyond its far edge; "a theatre stage from the stalls" had invited a stage lip with a drop in front, and some looks' water or
// cliff landed under the units' feet (the stage's walking line is 0.865 of the height, inside that quarter)
const ROOMLINE = 'This picture is one room of a walk through a single place, seen by a viewer standing on this same ground, looking straight ahead across it. The walking ground fills the whole bottom quarter of the picture, from three quarters of the way down to the very bottom edge and from the left edge to the right edge: one flat, unbroken, bare stretch of this spot\'s own ground (its stone floor, packed earth, planks, sand or grass), solid to stand on everywhere, so characters walk in from the left, stand anywhere on it and walk out to the right. The place shows no people or creatures (statues and carvings are part of the place): it waits for the units the game places on it. Scale: an adult standing on the walking ground would be about two fifths of the picture\'s height, so draw doors, furniture, crates and trees to that scale. Lit by plain, even daylight.';
// after the room's own look, so it governs whatever the look names its ground (zero-context reads: "ledge", "shelf", "jetty deck",
// "a sinkhole dropping into darkness" each pulled a lip with a drop or water under it into the bottom quarter)
const GROUND = 'However this room names its walking ground, only its wide, flat top surface shows, filling the bottom quarter: its one edge is its far edge at the three-quarter line, and toward the viewer it runs on past the bottom edge of the picture. Any water, cliff, drop, pit, wall or rubble stands behind it, above the three-quarter line, further back.';
const SKY = 'Every part of the picture where sky would show, the open sky and each gap of sky between trees or through windows, is left fully transparent, with crisp edges and no haze, mist or soft fading into it; the land and buildings themselves are fully opaque.'; // D-1103 point 283: real transparency, never magenta
const SAME = 'The input image is an earlier room of this same place: keep its art style, palette, materials and light exactly; this is a different spot further along the same walk.';
// a boss room keeps the back centre clear: the game places the hoard's curios there behind the boss (points 176-178)
const HOARD = 'At the back of the walking ground at the centre, keep an open, empty patch of the same floor: the game places a treasure pile there.';

export function roomPrompt(loc, room, first, signs, line, i = 0) {
  const sg = signs.split(', ').filter((x) => !CREATURE.test(x)), sign = sg[i % sg.length]; // one sign of the enemy a room, in turn (round B); no creatures
  return [
    STYLE, palette(loc.locationType), ROOMLINE,
    `The place: ${loc.location.replace(/^The /, 'the ')}, ${line}, held by ${loc.enemy.toLowerCase()}; in this spot one small sign of them shows in the background at one side, above the three-quarter line: ${sign}.`,
    `This room: ${room.look}.`, GROUND,
    room.hosts.includes('boss') ? HOARD : '',
    SKY,
  ].filter(Boolean).join(' ');
}

// a curio sheet (point 231): four quadrants, a row a curio, unopened then opened; cut out on real transparency; placed by the game on a room's walking ground
// the curios take the sprites' art style (point 233), the mercs' style strip (E-0393 style-ref.png) as the input image, not the rooms' painting
// D-1103 point 243: no image is sent with a curio request any more (text only); the style is said in words
const CURIO_STYLE = 'Art style: 2D game props in the style of a Japanese anime mobile gacha game, matching its cel-shaded character sprites: clean anime illustration with crisp, even, dark-brown outlines round every shape; flat cel shading, each colour area with one base tone and one hard-edged shadow tone, a few small sharp highlights; bright, clear, saturated colours; adult anime proportions for any person (never chibi); no painterly brushwork, no texture noise, no soft airbrushed gradients, no realistic or 3D rendering.';
const SIZE_WORD = { small: 'a small thing, knee to waist high', medium: 'about a person\'s size', large: 'large, a little taller and wider than a person' };
// D-1103 point 243 (the middle ground): a sheet with a character (a person curio) sends the sprites' style strip as the input image
// and names it; a sheet of objects is text only ("almost no difference" for objects, but characters drift from the mercs' look)
const CURIO_REF = ' The input image shows four of the game\'s hero sprites, a style reference only: match their line, shading and colouring; the picture shows only the props described below.';
export const sheetHasCharacter = (a, b) => a.form === 'person' || b?.form === 'person';
export function curioSheetPrompt(a, b, type = 'Wilderness', ref = sheetHasCharacter(a, b)) {
  const row = (c, which) => `${which} row, ${c.name.toLowerCase()} (${SIZE_WORD[c.size]}): the left cell shows ${c.look}; the right cell shows ${c.opened}.`;
  return [
    CURIO_STYLE + (ref ? CURIO_REF : ''), palette(type).replace('the whole place', 'these props'),
    'This picture is a sheet of four separate cut-out game props in a 2 × 2 grid: each cell is one quarter of the picture, and wide empty gaps lie between the cells.',
    row(a, 'The top'), b ? row(b, 'The bottom') : 'The bottom row is left empty.',
    'Each prop is seen side-on at standing height, as it will stand on the ground of a side-on game stage: whole, centred in its cell, its base on the lower part of the cell, never touching the cell\'s edges. The two cells of a row are the same prop at the same size, position and view; only its state changes. Each prop\'s front faces the left side of the picture, where the heroes walk in from (point 234). No text, no labels, no frames or grid lines. Lit by plain, even daylight. Any person shown is an adult, kept unspecific (no named or famous look; the face shows only as much as the scene needs) and attractive in the game\'s way: a man is a hunk or a bara (broad and muscular), a woman sexy (curvy and fit); tasteful and non-explicit.',
    'The background is fully transparent: no floor, no ground band, no scenery, no sky, no glow or vignette, only a small soft shadow right under each prop.', // last (D-1103 point 279)
  ].join(' ');
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const loc = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const inp = JSON.parse(fs.readFileSync(new URL('./curios/input.json', import.meta.url), 'utf8'))[loc.locationType].find((x) => x.enemy === loc.enemy);
  if (process.argv[3] === '--all') console.log(JSON.stringify(loc.rooms.map((r, i) => roomPrompt(loc, r, i === 0, inp.signs, inp.line, i))));
  else { const i = loc.rooms.findIndex((r) => r.name === process.argv[3]); console.log(roomPrompt(loc, loc.rooms[i], i === 0, inp.signs, inp.line, i)); }
}
