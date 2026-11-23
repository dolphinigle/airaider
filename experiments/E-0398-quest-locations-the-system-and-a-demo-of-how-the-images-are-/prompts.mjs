// E-0398: the demo's image prompts (D-1103 point 200). Two pairs: Greenskins in the forest (outdoors) and Vampires in the keep hall
// (indoors, the sky through windows). Three ways of making a location: A one whole painted image, B the same with the sky left magenta
// (code fills it), C separate layers (far, mid, ground), each with magenta where the layers behind show. Plus three skies for B and C.
// Claude never views the outputs (point 197); checks.py measures them and the designer judges the demo page.

const STAGE = 'A side-view backdrop for a 2D fantasy autobattler, hand-painted digital art with soft light, clear readable shapes and rich colour, dark fantasy in mood. The camera looks straight ahead at standing height, like a theatre stage seen from the stalls. The bottom third is an open, level walking ground running the full width from left to right, clear for the game\'s characters to stand on; the scene\'s detail sits behind that ground and at the left and right edges. The place is empty of figures: it waits for the units the game places on it.';
const DAY = 'Lit by plain, even midday daylight, so the game can tint it for any hour.';
const SKY_KEY = 'Every part of the picture where sky would show, including each gap of sky between trees or through windows, is flat pure magenta (#FF00FF) with crisp edges; the land and buildings themselves hold no magenta.';

const FOREST_CAMP = 'A dark pine and oak forest where an orc and goblin warband has camped: crude hide tents, a smoking cookfire ring of stones, spiked log barricades, a crooked totem hung with skulls and tusks, torn red war banners, scattered bones and broken crates. The sky shows through gaps between the tall trees.';
const KEEP_HALL = 'The great hall of a vampire lord\'s castle keep: tall gothic arched windows along the back wall looking out to the sky, long dark red banners, black stone pillars, iron candelabras, a long feast table with spilled goblets, cobwebs in the corners, and a cold marble floor running the full width.';

export const IMAGES = {
  // A: one whole painted image a scene; three scenes of one pair show the pool idea (a quest walks through several spots)
  'forest-camp-A': `${STAGE} ${FOREST_CAMP} ${DAY}`,
  'forest-path-A': `${STAGE} A trail through the same dark pine and oak forest, deep in orc and goblin land: crude warning totems with skulls, a spiked palisade glimpsed between the trunks, a smashed cart, arrows stuck in the tree trunks. The sky shows through gaps between the tall trees. ${DAY}`,
  'forest-lair-A': `${STAGE} The orc warband's lair at the forest's heart: a huge hollow tree fortified with spiked logs and a gate of lashed timbers, crude trophy racks, and a heap of looted gold, chests and weapons at the centre back, where a warlord would stand guard. The sky shows through gaps in the canopy. ${DAY}`,
  'keep-hall-A': `${STAGE} ${KEEP_HALL} ${DAY}`,
  'keep-lair-A': `${STAGE} The vampire lord's throne room deep in the keep: a raised dais with a bat-winged black throne and an open stone coffin, heaped gold and silver treasure, tall arched windows high on the back wall looking out to the sky. ${DAY}`,
  // B: the sky left magenta, filled by code
  'forest-camp-B': `${STAGE} ${FOREST_CAMP} ${DAY} ${SKY_KEY}`,
  'keep-hall-B': `${STAGE} ${KEEP_HALL} ${DAY} ${SKY_KEY}`,
  // C: layers, each drawn alone
  'forest-far-C': `A side-view background layer for a 2D fantasy autobattler, hand-painted digital art, dark fantasy in mood. Only the far distance of a dark pine and oak forest in orc and goblin land: a long line of misty tree-tops and a rocky crag with a crude wooden orc watchtower, painted softly with distance haze, filling the lower half of the picture from edge to edge. ${DAY} Above the tree line the whole sky is flat pure magenta (#FF00FF) with crisp edges.`,
  'forest-mid-C': `A side-view middle layer for a 2D fantasy autobattler, hand-painted digital art, dark fantasy in mood. Only the middle distance of a dark pine and oak forest where an orc and goblin warband has camped: tall tree trunks, hide tents, a crooked skull totem and spiked log barricades, standing along the full width. ${DAY} Everything behind and above them, where the far land or the sky would show, is flat pure magenta (#FF00FF) with crisp edges, and the bottom fifth of the picture is flat pure magenta too, where the ground layer goes.`,
  'forest-ground-C': `A side-view ground layer for a 2D fantasy autobattler, hand-painted digital art, dark fantasy in mood. Only the ground the characters walk on: a forest path of packed earth, roots, ferns and stones, seen from standing height, filling the bottom third of the picture from edge to edge, with a few tufts of grass and a broken orc arrow. ${DAY} Everything above the ground is flat pure magenta (#FF00FF) with crisp edges.`,
  // skies for B and C
  'sky-day': 'A wide painted sky alone, filling the whole picture, for a 2D fantasy game backdrop: a clear daytime sky, deep blue at the top fading paler toward the horizon, with soft high clouds. Hand-painted digital art.',
  'sky-dusk': 'A wide painted sky alone, filling the whole picture, for a 2D fantasy game backdrop: a dusk sky, sunset orange low down rising through rose to violet, with long lit clouds. Hand-painted digital art.',
  'sky-storm': 'A wide painted sky alone, filling the whole picture, for a 2D fantasy game backdrop: a dark storm sky of heavy rolling grey-blue clouds, a faint lighter band low on the horizon. Hand-painted digital art.',
};
