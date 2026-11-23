// E-0398 round 2 (D-1103 point 201): method B only (the sky left magenta, filled by code), a LOCATION as four ROOMS walked through
// left to right, and the art style moved to the units' (anime gacha sprites, cel shading, clean lines). Two styles to compare:
//   anime: the mercs' style strip (E-0393 style-ref.png) as an input image, the backdrop in their finish, a little softer;
//   film:  text only, anime film background painting (soft painted detail, clean shapes).
// Rooms 2-4 of a location also take its room 1 as an input image, so the rooms read as one place.

const ROOMLINE = 'This picture is one room of a walk through a single place, seen side-on like a theatre stage from the stalls, at standing height. The walking ground is open and level across the full width, its top edge three quarters of the way down from the top, so the ground fills the bottom quarter, and it runs out through the left edge and the right edge at that same height, so characters can walk in from the left and out to the right. The scene\'s detail stands behind the ground and at the sides. The place shows no people or creatures (statues and carvings are part of the place): it waits for the units the game places on it. Lit by plain, even daylight.';
const SKY = 'Every part of the picture where sky would show, the open sky and each gap of sky between trees or through windows, is flat pure magenta (#FF00FF) with crisp edges; the land and buildings themselves hold no magenta.';
const STYLE = {
  anime: 'Art style: a battle background for a Japanese anime mobile gacha game, drawn to sit behind the game\'s character sprites: clean anime background art with crisp lineart, cel shading in flat colour areas with one soft shadow tone, bright clear colours. The first input image shows four of the game\'s hero sprites, a style reference only; the picture shows only the place: match their line, shading and colouring, drawn a little softer and lower in contrast than them so the characters stand out against it.',
  film: 'Art style: a battle background for a Japanese anime mobile gacha game, in the manner of anime film background painting: clean readable shapes, soft painted detail, clear light and fresh, bright colour, a little softer and lower in contrast than the cel-shaded characters that will stand in front of it.',
};
const SAME = style => `${style === 'anime' ? 'The second input image' : 'The input image'} is an earlier room of this same place: keep its art style, palette, materials and light exactly; this is a different spot further along the same walk.`;

export const LOCS = {
  forest: { what: 'an old pine and oak forest where an orc and goblin warband has made its territory: crude hide tents, skull totems, spiked log barricades, torn red war banners',
    rooms: [
      ['forest-1', 'the forest edge: a dirt trail between the first big trunks, a crude skull totem warning travellers off, a broken cart by the trail'],
      ['forest-2', 'the warband\'s camp in a clearing: hide tents, a ring-of-stones cookfire, weapon racks, torn red banners on poles'],
      ['forest-3', 'a stream crossing: a wide log bridge that is the walking ground across the full width, the shallow rocky stream showing below and in front of it, spiked barricades on the far bank, arrows stuck in the trunks'],
      ['forest-4', 'the warband\'s lair at the forest\'s heart: a huge hollow tree walled with spiked logs, trophy racks, and a heap of looted gold and chests at the centre back where the warlord stands guard'],
    ] },
  castle: { what: 'a vampire lord\'s castle: black stone, long dark red banners, iron candelabras, bat motifs, cobwebs',
    rooms: [
      ['castle-1', 'the castle courtyard: flagstones, a dry fountain with a bat-winged statue, the keep\'s gate and walls behind, the open sky above the walls'],
      ['castle-2', 'the great hall: tall gothic arched windows along the back wall, black pillars, a long feast table with spilled goblets, red banners'],
      ['castle-3', 'a portrait gallery: a long stone corridor of pale painted portraits in gilded frames, tall narrow windows, candelabras, a red runner on the floor'],
      ['castle-4', 'the throne room, the lord\'s lair: a raised dais with a bat-winged black throne and an open stone coffin, heaped gold and silver treasure, tall arched windows high on the back wall'],
    ] },
};
export const prompt = (loc, i, style) => [STYLE[style], ROOMLINE, `The place: ${LOCS[loc].what}.`, `This room: ${LOCS[loc].rooms[i][1]}.`, SKY, i > 0 ? SAME(style) : ''].filter(Boolean).join(' ');
