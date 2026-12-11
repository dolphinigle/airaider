// Staging varies in scale from the patch underfoot to a painted fragment of a room.
const work = {
  Nature: ['a patch of garden soil fading out around a low split-rail fence', 'a painted greenhouse corner with a bed of leafy starts and a shelf of clay pots'],
  Athletics: ['a dusty loading-yard patch with a knotted rope in the dirt', 'a painted work-yard corner with timber ends in a rack and rope at a pulley'],
  Cooking: ['a patch of flagstones at a low hearth lip', 'a painted kitchen corner with a brick hearth and ceramic bowls on a shelf'],
  Crafting: ['a curled strip of shavings on worn workshop boards', 'a painted bench alcove with hanging hand tools and drawers of wooden stock'],
  Tailoring: ['a patch of workroom floor with one folded cloth offcut', 'a painted sewing-room corner with fabric rolls on a low rack and a basket under the window'],
  Mining: ['a seam in the exposed stone underfoot with scattered fragments', 'a painted quarry recess with an exposed ore seam and an oil lantern on a stone ledge'],
  Artistry: ['a patch of paint-marked floor near a low closed art case', 'a painted studio corner with pigment jars on a shelf and folded study panels leaning below'],
  Negotiation: ['a worn market flagstone with a single closed parcel near the heel', 'a painted market-stall corner with a low counter and folded wares on two shelves'],
  Leadership: ['a rubbed yard flagstone at one short route marker', 'a painted company yard fragment behind a low peg board and stacked supply crates'],
  Intimidation: ['a scraped patch of yard beside a low boundary marker', 'a painted yard entrance with a heavy gate ajar and a length of rope hung from a peg'],
  Lore: ['a small patch of archive floor beside two closed folios', 'a painted archive alcove with low shelves of bound books and clay catalog tags'],
  Smithing: ['soot-dark hearth stones fading out around the anvil feet', 'a painted forge corner with a low red hearth and a tool shelf off one shoulder'],
  Roguery: ['a worn warehouse plank with a loose wooden peg near the foot', 'a painted backroom fragment with trapdoor boards and short shelves of small wooden boxes'],
  'Animal Handling': ['a patch of yard straw next to one low hitch peg', 'a painted stable corner with a half-open stall gate, straw and folded tack on a rail'],
  Doctor: ['a patch of clean paving with a folded piece of spare linen', 'a painted infirmary corner with a shaded lamp and stacks of folded dressings on a shelf'],
  Alchemy: ['a patch of worn lab stone next to a shallow ceramic dish', 'a painted laboratory alcove with scattered corks below a low shelf of stoppered jars'],
  Survival: ['a patch of trail gravel with a flat stone and windblown dry leaves', 'a painted shelter opening with a low windbreak, trailing grass and bundled provisions'],
};
const combat = {
  Melee: ['a broken patch of yard paving with a length of worn practice rope', 'a painted training-yard corner with a low stone arcade and a rack of spare practice shields'],
  Ranged: ['a patch of packed earth fading out before a knee-high boundary stake', 'a painted range corner with an earthen bank and a few small target markers set far behind the figure'],
  Magic: ['a few grounded stones on a worn circle of dark soil', 'a painted practice chamber fragment with a shallow stone recess and small unlit lamps'],
  Spirit: ['a patch of old paving with two fallen leaves', 'a painted shrine-court fragment with a low plaster wall and an offering bowl on its ledge'],
};

const styleSettings = {
  'Two-handed heavy': ['a few chips of guard-yard stone near the forward boot', 'a painted gatehouse opening with worn masonry steps and a low weapon rack'],
  'Two-handed graceful': ['a few fallen ribbons on pale hall paving', 'a painted fencing-hall corner with the foot of a tall window and folded practice jackets on a bench'],
  'Weapon and shield': ['a patch of paving against a low hitching block', 'a painted gate-room fragment with a low shield stand and a row of pegs under an arch'],
  'Natural weapons': ['a patch of leaf mold and low roots underfoot', 'a painted forest edge with angled roots, fern tips and a distant weathered trunk'],
  'Beast form': ['a patch of moss around a split stone', 'a painted woodland clearing fragment with exposed roots and an old fallen log'],
  'Single weapon': ['a few weathered bricks under the forward foot', 'a painted passage fragment with a half-open door onto a cobbled yard'],
  Unarmed: ['a little patch of packed ring dirt and the foot of a rope post', 'a painted wooden fighting-yard corner with a low rope rail and a folded towel on a bench'],
  Bow: ['a patch of short grass around two fallen leaves', 'a painted woodland verge with two pale trunks and a low target butt among the ferns'],
  Crossbow: ['a patch of stone and the lip of a low firing shelf', 'a painted stone gallery fragment with one low arched opening and a rack of bolt boxes'],
  Firearm: ['a little patch of swept paving and a closed shot pouch', 'a painted armory corner with a low shot box and a closed powder chest below two tall wall pegs'],
  Fire: ['a few warm cinders over dark stone underfoot', 'a painted furnace-room fragment with one red hearth opening and two spare iron stands'],
  Frost: ['a shallow trace of rime across a few stones at the sole', 'a painted cellar landing with rime on its steps and a stoppered metal basin to one side'],
  Lightning: ['a little patch of rain-slick stone with one low copper pin', 'a painted observatory platform with a distant copper post and a fragment of rain-dark parapet'],
  Dark: ['a few black petals across a patch of masonry', 'a painted crypt recess with low dark stairs and two spent candles on a rough sill'],
  Elemental: ['a patch of weathered inlaid stone beneath the character', 'a painted courtyard fragment with a shallow stone pool and one age-worn column base'],
  Fae: ['a little patch of moss with two tiny flowers', 'a painted grove fragment with fern leaves and an open wood alcove below pale blossoms'],
  Holy: ['a little pool of warm candlelight on worn paving', 'a painted side chapel fragment with a low candle stand and a warm shaft of window light'],
  Faith: ['a worn step with one closed votive vessel', 'a painted cloister recess with a low offering shelf and a folded prayer cloth over a bench'],
  Draconic: ['a small patch of bronze-flecked basalt paving', 'a painted shrine fragment with carved stone scales, a small ceramic lamp and a cliff opening behind'],
  'Animal companion': ['a little patch of straw with one short rail end', 'a painted field-station fragment with a weathered gate and a closed feed bin beside it'],
};

const extraWork = {
  Nature: ['a strip of mulched ground beside a seed basket', 'a painted orchard shelter with a low split fence and shallow trays of seedlings', 'a painted garden shed entrance with a rake, bundled stakes and damp clay pots'],
  Athletics: ['a worn landing plank with a short rope coil', 'a painted loading dock with stacked tackle and a low timber pier', 'a painted weigh yard with stone weights and a planked loading ramp'],
  Cooking: ['a worn slab below a folded cloth and a little mixing bowl', 'a painted bakehouse corner with a small brick oven and a board of cooling loaves', 'a painted provisions room with dry herb bundles drooping over earthenware jars'],
  Crafting: ['a handful of curled shavings around a low cutting block', 'a painted wheelwright’s bay with a spare spoke rack and a half-built rim', 'a painted makers’ room with an offcut chest and wooden blanks against the wall'],
  Tailoring: ['a patch of workroom floor near a lidded thread basket', 'a painted sail loft with a folded sail, stitching frame and a lantern', 'a painted fitting room with a side stool, hanging fabric and a shallow thread case'],
  Mining: ['a dusty slate patch with a chipped ore sample', 'a painted sorting shed with a sieve, short bench and buckets of ore', 'a painted mine-mouth bay with a timber brace and a low pile of tailings'],
  Artistry: ['a scuffed wood patch beside a brush roll', 'a painted rehearsal bay with folded cloth wings and a small instrument case', 'a painted workshop corner with a tiled sample panel and two clay pigment dishes'],
  Negotiation: ['a patch of market paving near a low weighing block', 'a painted weigh-house corner with open scales and twine on a goods shelf', 'a painted warehouse counter with a receipt spike and two plain freight boxes'],
  Leadership: ['a short run of yard boards with two painted tally pegs', 'a painted watch hut with a low map table, a folded pennant and a shaded lamp', 'a painted quartermaster station with a route board beside stacked supply baskets'],
  Intimidation: ['a strip of scuffed yard paving near a mooring ring', 'a painted drill yard entrance with a boundary rope and weathered watch gong', 'a painted gate landing with a shuttered lamp and a short row of worn key pegs'],
  Lore: ['a patch of dark floor near a clay catalog tag', 'a painted records room with an unrolled survey and tied scroll bundles', 'a painted reading recess with a small map stool and a low folio chest'],
  Smithing: ['a patch of soot-dark flagstones beside a low quench bucket', 'a painted smithy bay with iron blanks stacked on a shelf and a quench tub', 'a painted armourer’s shed with hanging tools and a half-finished plate on a bench'],
  Roguery: ['a strip of old boards beside a dented latch plate', 'a painted canal shed with two wrapped parcels and a tied boat hook', 'a painted back stairs fragment with a loose board and a small shuttered lamp'],
  'Animal Handling': ['a ring of straw near a coiled short lead', 'a painted feeding bay with a low trough and a wicker scoop on the fence rail', 'a painted stable aisle fragment with hoof cloths and a wooden feed bin'],
  Doctor: ['a short strip of swept paving near a folded linen stack', 'a painted treatment room with a basin, dressings and a low lamp', 'a painted infirmary sideboard with a medicine case and two rolled splints'],
  Alchemy: ['a patch of dark tile near a cork and a shallow mortar', 'a painted still room with a condenser, stoppered bottles and a narrow work shelf', 'a painted reagent alcove with a glass flask and a dry herb tray'],
  Survival: ['a patch of trampled grass near a short shelter peg', 'a painted trail camp fragment with an angled windbreak and a rolled blanket', 'a painted way shelter with a stack of firewood and a closed water cask'],
};

const extraCombat = {
  Melee: ['a strip of worn paving beside a wrapped shield peg', 'a painted courtyard passage with one gate leaf and a low shield stand', 'a painted empty guardroom with an old bench and two spare shield straps'],
  Ranged: ['a patch of packed range earth with a chipped boundary stone', 'a painted overlook with low stone rail and a case of practice marks', 'a painted archery shelter with spare targets and a low stretch of earthen bank'],
  Magic: ['a trace of chalk on dark flagstone with two grounded stones', 'a painted casting alcove with veined stone and two low lamp niches', 'a painted schoolroom fragment with a stone roundel and a stool draped with cloth'],
  Spirit: ['a short patch of shrine paving near a low offering bowl', 'a painted sanctum corner with votive lamps and faded garment folds on a stand', 'a painted shrine yard with a low boundary wall and an empty water basin'],
};

// Ground-level details and painted settings use different authored descriptions.
export function vignetteFor({ skill, style, variation, props, forge = false }) {
  const size = variation % 4;
  if (forge) {
    return size === 0
      ? 'a small forge vignette with a waist-high anvil and three swords hanging on a freestanding rack'
      : 'a painted forge corner with a waist-high anvil, three swords hanging on a rack, and a low red hearth';
  }
  const settings = work[skill] ?? combat[skill];
  const extra = extraWork[skill] ?? extraCombat[skill];
  const stylePair = styleSettings[style];
  if (!settings || !extra) throw new Error('Missing vignette setting for ' + skill);
  const options = size === 0 ? [settings[0], extra[0]] : [settings[1], extra[1], extra[2]];
  if (stylePair) options.push(stylePair[size === 0 ? 0 : 1]);
  const setting = options[Math.floor(variation / 4) % options.length];
  if (size === 0) return 'a small vignette of ' + (props ?? setting);
  return props ? setting + '; beside the figure, ' + props : setting;
}

// Give otherwise identical groups one compatible alternative without changing any action pose.
export function ensureVignetteVariety(looks, describe) {
  const first = looks[0]?.vignette;
  if (looks.length < 2 || looks.some(look => look.vignette !== first)) return;
  const alternate = looks.find(look => !look.legacyKey && !look.designerApproved && !look.splashScene);
  if (!alternate) throw new Error('No eligible look to diversify vignettes for ' + looks[0].name);
  alternate.vignette = describe(alternate, first.startsWith('a small ') ? 1 : 0);
}
