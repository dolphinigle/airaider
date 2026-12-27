// engine/data/names.ts: the Research screen's hand-written words for every building (D-0491: each step a roleplaying name, never
// "Tier N"; docs/design/research-screen.md "Data needed"). Data only: names, a role line, a flavour line per step, the extras' player
// names. Every number on a node is made by the engine (week/research.ts) from the tree and params, never written here. Drafts by
// Claude for the designer to review in play.

import { P } from '../params';
import { ARSENAL_FREE, BATTLE_ITEMS, type BattleItemDef } from './battleItems';

/** The Arsenal's upgrade lines (its card's special labels): each unlock's items and goods, read off battleItems.ts. */
function arsenalLines(): Record<string, string> {
  const out: Record<string, string> = {};
  const groups = new Map<string, BattleItemDef[]>();
  for (const x of BATTLE_ITEMS) groups.set(x.unlock, [...(groups.get(x.unlock) ?? []), x]);
  for (const [label, xs] of groups) {
    if (ARSENAL_FREE.includes(label)) continue; // D-1103 point 788: comes with the Arsenal, no upgrade node
    const x = xs[0]!, goods = [...new Set(xs.flatMap(i => i.goods))].join(', '), who = x.who === 'any' ? '' : `, for ${x.who} mercs`;
    out[label] = xs.length === 1 ? `unlocks ${x.name} (${goods})${who}: ${x.text}` : `unlocks ${xs.map(i => i.name).join(', ')} (${goods})${who}`;
  }
  return out;
}

/** A named step (the building at tier 2, 3, 4) and its one-sentence flavour line (no facts in it). */
export interface StepName { name: string; flavour: string }

export interface BuildingNames {
  icon: string;                       // a stand-in glyph for the building (the GUI shows its step picture)
  role: string;                       // what the building is for, one line
  build: string;                      // the Build node's flavour line
  steps: [StepName, StepName, StepName]; // tier 2, 3, 4
  card?: string;                      // the research card's line (else made from what it serves or makes)
  noun?: string;                      // what its extras are called ("dishes"), for "opens 4 dishes"
  gold?: string;                      // the gold-only repeatable branch (D-0491): a production building's (one card per good), else its one node
  verb?: string;                      // a yield's verb: "also grows flax"
  items?: Record<string, string>;     // a ledger upgrade's label (or a need item's label) → its player name
  specials?: Record<string, string>;  // a ledger special's label → its effect line (specials only)
}

const s = (name: string, flavour: string): StepName => ({ name, flavour });
/** D-1103 point 1790: the three Control buildings' escape upgrade reads the same. */
const ESCAPE_LINE = `captives and thralls try to escape less often: ${P.threats.escapeLocks.addWeeks} more weeks between attempts (adds up over the three Control buildings)`;

export const BUILDING_NAMES_DATA: Record<string, BuildingNames> = {
  // ---------------------------------------------------------------- Morale
  Dormitory: {
    icon: '🛏️', gold: 'Softer Beds', role: 'Mercs sleep here. Each room is one more merc you can hire, and what they keep in their rooms is their Quarters Morale.', build: 'Bunks, a door, a lamp.', noun: 'furnishings', // D-1136: Quarters
    steps: [s('Bunkhouse', 'Proper bunks and a stove in the corner.'), s('Barracks', 'Stone walls and a locker for every blade.'), s("Officers' Quarters", 'A room each, and a key to it.')],
    card: 'Rooms and Quarters for your mercs', items: { Blankets: 'Blankets', Furniture: 'Chairs and Cots', Cushions: 'Cushions', 'Velvet drapes': 'Velvet Drapes', 'Luxury furniture': 'Upholstered Suites' },
  },
  'Mess Hall': {
    icon: '🍲', gold: 'Hearty Portions', role: 'Mercs eat here. What they eat is their Food Morale.', build: 'Lay the tables.', noun: 'dishes',
    steps: [s('Long Tables', 'Room for the whole company at once.'), s('Stone Hall', 'Flagstones and a real hearth.'), s('Feast Hall', 'Banners on the beams, songs every night.')],
    items: {
      Vegetables: 'Raw Vegetables', Soup: 'Soup Pot', Meal: 'Cooked Meals', Meat: 'Grilled Meat', Bread: 'Fresh Bread', Jerky: 'Jerky Strips',
      'Preserved food': 'Pickle Jars', Sweets: 'Cheesecakes', Feast: 'Feast Nights', Roast: 'Herb Roast',
    },
  },
  Tavern: {
    icon: '🍺', gold: 'Deeper Kegs', role: 'Mercs drink here. What they drink is their Drink Morale.', build: 'Roll in a barrel.', noun: 'drinks',
    steps: [s('Taproom', 'A long bar and a lot of stools.'), s('Alehouse', 'Casks in the cellar, a fire in the grate.'), s('Grand Inn Bar', 'Polished brass and a bard on Fridays.')],
    items: {
      Water: 'Well Water', Milk: 'Fresh Milk', Juice: 'Pressed Juice', Grog: 'Grog', Beer: 'House Ale', Wine: 'Red Wine', Mead: 'Honey Mead',
      Liqueur: 'Sweet Liqueur', 'Mulled wine': 'Mulled Wine', 'Iced drinks': 'Iced Drinks',
    },
  },
  Bathhouse: {
    icon: '🛁', gold: 'Hotter Water', role: 'Mercs wash here. Their baths and kit are their Hygiene Morale.', build: 'Heat the first tub.', noun: 'comforts',
    steps: [s('Sauna', 'Hot stones and a cold plunge.'), s('Tiled Baths', 'Warm tiles, clean water.'), s('Marble Thermae', "A bath fit for a lord's guard.")],
    items: {
      'Hot bath': 'Hot Bath', 'Privy paper': 'Privy Paper', 'Bath oil': 'Bath Oil', 'Lye wash': 'Lye Wash', Soap: 'Soap Bars', Incense: 'Incense Steam',
      Towels: 'Wool Towels', Perfume: 'Perfume', Lotions: 'Lotions', 'Steam room': 'Ember Steam Room',
    },
  },
  Laundry: {
    icon: '🧥', gold: 'Stronger Lye', role: 'Mercs get their kit mended here. What they wear is their Clothing Morale.', build: 'String a washing line.', noun: 'garments',
    steps: [s('Wash House', 'Tubs, paddles and a drying yard.'), s('Tailor Room', 'Needles, thread and a patient hand.'), s('Outfitters', 'Every merc dressed like a captain.')],
    items: {
      Linen: 'Linen Shirts', 'Basic clothes': 'Work Clothes', Boots: 'Sturdy Boots', Hats: 'Hats', Buckles: 'Belts and Buckles',
      Cloak: 'Travel Cloaks', Gloves: 'Wool-lined Gloves', 'Fine clothes': 'Fine Clothes', 'Fine boots': 'Fine Boots', Mail: 'Mail Shirts',
    },
  },
  Infirmary: {
    icon: '💊', gold: 'Clean Linens', role: 'Mercs are patched up here. Their care is their Medicine Morale.', build: 'A cot and a bucket.', noun: 'remedies',
    steps: [s('Sick Ward', 'Clean beds in a row.'), s('Surgery', 'A table, a saw, steady hands.'), s('Hospice', 'Quiet halls where wounds close.')],
    items: {
      Herbs: 'Herb Poultice', Bandages: 'Clean Bandages', Salve: 'Healing Salve', Splints: 'Splints', Potion: 'Potions', 'Wound wash': 'Wound Wash',
      'Holy water': 'Holy Water', Medicines: 'Medicines', 'Spirit essence': 'Blessed Rites', Prosthetics: 'Prosthetics', 'Patient beds': 'Patient Beds',
    },
    specials: { 'Patient beds': 'opens the Patient beds: a bed heals one injury a week' }, // D-0799
  },
  'Common Room': {
    icon: '🎻', gold: 'Livelier Nights', role: 'Mercs unwind here. The fun on offer is their Entertainment Morale.', build: 'Benches, a fire, a fiddle.', noun: 'pastimes',
    steps: [s('Gaming Hall', 'Dice, cards and loud arguments.'), s('Music Hall', 'A fiddle, a drum and a lot of shouting.'), s('Playhouse', 'A stage, a curtain, a full house.')],
    // D-1103 points 517, 532 (D-1136): every pastime draws a good; the rooms with no good (the Den, the Brawling Cage, the Theatre) are gone
    items: { Smokeleaf: 'Smoke Breaks', Games: 'Dice and Cards', Art: 'Sketch Corner', Pipeweed: 'Pipe Nights', 'Sweet resin': 'Resin Pipes', 'Reading nights': 'Reading Nights', Figurines: 'Painted Figures', 'Opium den': 'Opium Den', 'Fine art': 'Gallery Wall', Magicians: 'Magic Shows' },
  },
  // ---------------------------------------------------------------- Captives
  Prison: {
    icon: '⛓️', role: 'Captives and thralls are kept here: the thralls in cells, the captives in the pens.', build: 'Bars on a cellar door.',
    steps: [s('Lockup', 'A row of cells and a jailer.'), s('Cell Block', 'Iron doors and a watch room.'), s('Stockade', 'Walls nobody climbs.')],
    card: 'Cells for thralls, pens for captives',
  },
  // D-1068: the Inn for captives (Claude's words, for the designer to review in play)
  'Captive Market': {
    icon: '🏷️', gold: 'Louder Criers', role: 'A Trafficker brings one captive Unknown a week, free. Built, captives can be sold.', build: 'A block, a bell and a ledger.',
    steps: [s('Slave Block', 'Buyers on one side, ropes on the other.'), s('Auction Yard', 'A crier, a gallery, a cage for the lots.'), s('Flesh Exchange', 'Caravans of the bound come from three borders.')],
    card: 'Captives for sale', items: { 'Wanted notice': 'Order Book', 'Kin notice': 'Catch List', 'Sharp notice': 'Keen Spotters', 'Exact notice': 'Master Hunters', 'Rope Lines': 'Rope Lines', 'Cage Wagons': 'Cage Wagons', 'Binding Sigils': 'Binding Sigils' },
  },
  // FT-109 (captives.md "The rework"): its Handlers train the captives' Obedience; side quests ask for trained captives (names Claude's)
  "Broker's Hall": {
    icon: '⚖️', gold: 'Smoother Talk', role: 'Its Handlers train captives to obedience, so they sell at their full price; side quests ask for trained captives and pay a bonus.', build: 'A bench, a bell and a ledger of buyers.',
    steps: [s('Back Room', 'Two buyers and a whisper.'), s('Brokerage', 'A crier calls the wants of the week.'), s('Grand Exchange', 'Houses from three borders send their agents.')],
    card: 'Trains captives · side quests', items: { 'Second Request': 'Buyer Ledgers' },
    specials: { 'Second Request': 'one side quest more on the board' },
  },
  'Torture Chamber': {
    icon: '🔗', gold: 'Sharper Irons', role: 'Torturers (Intimidation) work here. Their work is Control, which holds the thralls\' Defiance down.', build: 'A cold room under the keep.', noun: 'tools',
    steps: [s('Dungeon', 'Chains on the walls.'), s('Inquisitory', 'Questions, and the means to ask them.'), s('Black Keep', 'Nobody speaks of it above ground.')],
    items: { 'Rawhide Whips': 'Rawhide Whips', Chains: 'Chains', 'Shock Collars': 'Shock Collars' },
    specials: { 'Iron Locks': ESCAPE_LINE }, // D-1103 points 1240, 1790
  },
  // D-1103 points 1784, 1786: the other two Control buildings (the steps' names Claude's)
  'Pillory Hall': {
    icon: '🔗', gold: 'Heavier Clubs', role: 'Punishers (Melee) work here. Their work is Control, which holds the thralls\' Defiance down.', build: 'One pillory and a stout club.', noun: 'tools',
    steps: [s('Punishment Hall', 'Pillories down both walls.'), s('Hall of Shame', 'Everyone walks past, so everyone learns.'), s('House of Correction', 'They come out very polite.')],
    items: {},
    specials: { 'Leg Irons': ESCAPE_LINE },
  },
  Watchtower: {
    icon: '🔗', gold: 'Sharper Eyes', role: 'Overseers (Ranged) work here. Their work is Control, which holds the thralls\' Defiance down.', build: 'A ladder, a platform and a bow.', noun: 'gear',
    steps: [s('Guard Tower', 'Thick walls, narrow windows.'), s('Signal Tower', 'One flash and every guard comes running.'), s('Eagle Tower', 'Nothing in the yard moves unseen.')],
    items: {},
    specials: { 'Night Patrols': ESCAPE_LINE },
  },
  'Thrall Mess': {
    icon: '🥣', gold: 'Fuller Troughs', role: 'Thralls eat here. What they eat is their Food Terror.', build: 'A trough and a ladle.', noun: 'rations',
    steps: [s('Slop Hall', 'Benches bolted to the floor.'), s('Ration Hall', 'A cook, a bell, a queue.'), s('Feeding Hall', 'Hot food, and they know who gives it.')],
    items: {
      'Raw vegetables': 'Turnip Sacks', Water: 'Water Trough', Gruel: 'Gruel Pot', Grog: 'Rough Grog', Milk: 'Skimmed Milk', Fish: 'Salt Fish',
      Bread: 'Black Bread', 'Meat scraps': 'Meat Scraps', Cheese: 'Cheese Rinds', Beer: 'Small Beer',
      'Roast reward': 'Roast Reward', Meal: 'Hot Meals', Wine: 'Watered Wine', 'Preserved food': 'Pickled Rations',
    },
  },
  'Discipline Yard': {
    icon: '🪓', gold: 'Longer Drills', role: 'Thralls are drilled and punished here. Their work under the lash is their Discipline Terror.', build: 'A post and a rope.', noun: 'drills',
    steps: [s('Work Yard', 'Logs to haul and a man to watch.'), s('Drill Ground', 'Whistles, lines, and no talking.'), s('Iron Yard', 'Every thrall knows the sound of the gate.')],
    items: {
      'Hauling wood': 'Hauling Wood', 'Scutching flax': 'Scutching Flax', 'Rope binds': 'Rope Binds', 'Breaking stone': 'Breaking Stone', 'Scrubbing the yard': 'Scrubbing the Yard', 'Leather straps': 'Leather Straps',
      Irons: 'Iron Irons', 'Acid burns': 'Acid Burns', Cages: 'Hanging Cages', Cudgels: 'Cudgels', 'Steel irons': 'Steel Irons', Beasts: 'The Pit Beasts', 'Dark rites': 'Dark Rites', Brands: 'Branding Irons',
    },
  },
  'Captive Yard': {
    icon: '🩹', gold: 'Tighter Watch', role: 'Thralls are kept clothed and patched up here, and captives are broken. Their care is their Wellbeing Terror.', build: 'A fence and a washtub.', noun: 'comforts',
    steps: [s('Work Pen', 'A yard with a gate and a roof.'), s('Labour Camp', 'Huts, a washhouse, a bell.'), s('Thrall Village', 'They almost forget the walls.')],
    items: {
      Herbs: 'Herb Pouches', Rags: 'Hide Rags', 'Basic clothes': 'Rough Smocks', Cots: 'Cots', Bandages: 'Bandages', Salve: 'Salve Pots',
      Cushions: 'Straw Cushions', Potion: 'Tonics', 'Chamber pots': 'Chamber Pots', Soap: 'Soap', Medicines: 'Medicine Chest', 'Balm for the lash': 'Balm for the Lash', Cloak: 'Cloaks', Gloves: 'Work Gloves',
    },
  },
  'Training Pit': {
    icon: '🥊', gold: 'Longer Lessons', role: 'Trainers teach a thrall a skill it holds, or make a captive a thrall or a merc.', build: 'Dig a sandy pit.',
    steps: [s('Sparring Pit', 'Ropes round the edge, sand in the pit.'), s('Cage Arena', 'Bars all round and a crowd above.'), s('Beast Pit', 'Something with teeth waits behind the gate.')],
    items: { Ropes: 'Ring Ropes', 'Cage Fights': 'Cage Fights', 'Beast Bouts': 'Beast Bouts' },
  },
  // ---------------------------------------------------------------- Production: Gatherers
  Farm: {
    icon: '🌾', role: 'Farmers grow vegetables here, and flax, grain, fruit, flowers and smokeleaf, and at the end mandrake.', build: 'Turn the first furrow.', noun: 'crops', gold: 'Richer Harvest', verb: 'grows',
    steps: [s('Homestead', 'A barn, a cart and a fence.'), s('Orchard Farm', 'Rows of trees beside the fields.'), s('Great Estate', 'Fields as far as the eye can see.')],
    items: { Watering: 'Watering', Fertilizing: 'Manure Carts', 'Rich Soil': 'Rich Soil' },
  },
  Pasture: {
    icon: '🐄', role: 'Herders keep goats and hens here, and later meat, wool, honey, manure, bones and silk.', build: 'Fence a meadow.', noun: 'herds', gold: 'Fatter Herds', verb: 'raises',
    steps: [s('Paddock', 'A shelter for the herd.'), s('Ranch', 'Barns, a dairy, a smokehouse.'), s('Grand Ranch', 'Herds that darken the hills.')],
    items: { 'Animal Treats': 'Animal Treats', 'Salt Lick': 'Salt Lick', 'Blessed Herd': 'Blessed Herd' },
  },
  "Hunter's Lodge": {
    icon: '🏹', role: 'Hunters bring in hides here, and with upgrades herbs, fish and mushrooms, and later catch beasts.', build: 'A hut at the forest edge.', gold: 'Keener Eyes', verb: 'brings in',
    steps: [s('Trapper Camp', 'Snares on every trail.'), s('Hunting Lodge', 'Antlers over the door.'), s("Ranger's Hall", 'The woods have no secrets left.')],
    items: { Snares: 'Snares', 'Trail Rations': 'Trail Rations', 'Hunting Hounds': 'Hunting Hounds' },
  },
  'Work Yard': {
    icon: '🪓', role: 'Laborers cut wood here, and draw water, dig sand and clay, fire bricks and fell hardwood.', build: 'Clear a yard.', gold: 'Sharper Axes', verb: 'draws',
    steps: [s('Timber Sheds', 'Dry wood stacks faster.'), s('Lumber Camp', 'Saw pits and a log slide.'), s('Great Lumber Yard', "Cranes, carts and a foreman's bell.")],
    items: { 'yield:water': 'Dig a Well', 'yield:sand': 'Sand Pit', 'yield:clay': 'Clay Pit', 'Work Boots': 'Work Boots', 'Hobnailed Boots': 'Hobnailed Boots' },
  },
  Mine: {
    icon: '⛏️', role: 'Miners quarry stone here, and later ore, salt, coal and gems.', build: 'Sink the first shaft.', gold: 'Deeper Shafts', verb: 'digs',
    steps: [s('Quarry', 'Open cuts in the hillside.'), s('Deep Mine', 'Timbered tunnels and a winch.'), s('Mountain Hold', 'Halls carved into the stone.')],
    items: { Lamps: 'Miner Lamps', Blasting: 'Blasting Charges', 'Steel Tools': 'Steel Picks' }, // D-0993: Blasting (bombs) replaced Iron Tools
  },
  // ---------------------------------------------------------------- Production: Workshops
  Workshop: {
    icon: '🪚', role: 'Carpenters twist rope here, and later planks, furniture, glassware and fine furniture.', build: 'A bench and a saw.', gold: 'Steady Hands', verb: 'makes',
    steps: [s('Joinery', 'Planes, chisels and a glue pot.'), s('Craft Hall', 'Every trade under one roof.'), s('Guild Works', 'Masters and apprentices by the dozen.')],
    items: { Blueprints: 'Blueprints', 'Iron Tools': 'Iron Chisels', 'Lightning Lathes': 'Lightning Lathes' },
  },
  Tailor: {
    icon: '🧵', role: 'Tailors weave linen here, and later clothes, boots and bandages.', build: 'A loom by the window.', gold: 'Finer Thread', verb: 'makes',
    steps: [s('Weaver Shop', 'Two looms and a spinning wheel.'), s('Clothier', 'Cutting tables and bolts of cloth.'), s('Couturier', 'Silk, velvet and a waiting list.')],
    items: { Fulling: 'Fulling', 'Iron Needles': 'Iron Needles', 'Steel Needles': 'Steel Needles' },
  },
  Smithy: {
    icon: '⚒️', role: 'Smiths make iron, steel, chains, tools, arms and armour here.', build: 'An anvil and a fire.', gold: 'Hotter Fire', verb: 'smelts',
    steps: [s('Smithy Yard', 'Bellows and a quench tub.'), s('Foundry', 'Molten iron in clay moulds.'), s('Master Smithy', 'Steel that sings when struck.')],
    card: 'Metal from Foundry', items: { "Smith's Gloves": "Smith's Gloves", 'Coal Hearth': 'Coal Hearth', 'Fire Forge': 'Fire Forge' },
  },
  'Alchemy Lab': {
    icon: '⚗️', role: 'Alchemists press oil here, and later lye, soap, bombs, dyes, acid, perfume, growth serum and elixir.', build: 'A still and a shelf of jars.', gold: 'Purer Reagents', verb: 'brews',
    steps: [s('Still Room', 'A copper still and a shelf of jars.'), s('Distillery', 'Copper coils and a steady flame.'), s('Arcane Lab', 'Smoke of every colour.')],
    items: { 'Coal Burner': 'Coal Burner', Glassware: 'Glass Retorts', Catalysts: 'Catalysts' },
  },
  // D-1070: the Doctor skill's workshop, split from the Alchemy Lab, the Tailor and the Kitchen (Claude's words, for the designer to review in play)
  Apothecary: {
    icon: '🩹', role: 'Apothecaries roll bandages here, and later salves, potions and medicines.', build: 'A counter, a mortar and a drawer of herbs.', gold: 'Steadier Hands', verb: 'prepares',
    steps: [s('Herb Shop', 'Bundles drying from the rafters.'), s('Dispensary', 'Labelled jars to the ceiling.'), s('Physic House', 'A remedy for everything, and a dose for anyone.')],
    items: { 'Wooden Mortars': 'Wooden Mortars', Tinctures: 'Tinctures' },
  },
  Kitchen: {
    icon: '🍳', role: 'Cooks make gruel here, and later soup, bread, cheese, meals and feasts.', build: 'A pot over a fire.', gold: 'Bigger Pots', verb: 'cooks',
    steps: [s('Bakehouse', 'An oven that never cools.'), s('Smokehouse', 'Hams and fish hung over the coals.'), s('Banquet Kitchen', 'Spits, ovens and a head cook.')],
    items: { Firewood: 'Firewood', Crockery: 'Crockery', 'Ice Cellar': 'Ice Cellar' },
  },
  Shrine: {
    icon: '⛩️', role: 'Priests carve charms here, and later candles, incense, holy water and spirit essence.', build: 'A stone altar.', gold: 'Longer Prayers', verb: 'makes', // D-1009: charms first, tier 3
    steps: [s('Chapel', 'Candles and a bell.'), s('Temple', 'Pillars and a choir.'), s('Sanctum', 'Light that falls from nowhere.')],
    items: { 'Honey Offerings': 'Honey Offerings', Libations: 'Libations', 'Altar Fire': 'Altar Fire' }, // D-1009
  },
  'Mage Tower': { // D-1103 points 1132-1133: the Laboratory renamed, opening at T1 with mana
    icon: '🔮', role: 'Mages draw mana here, and later carve runestones, ink magic scrolls and draw the element essences: lightning, frost, fire and dark.', // D-0574: the one Magic building
    build: 'A stone ring over a ley-line well.', gold: 'Deeper Wells', verb: 'draws',
    items: { 'Scribed Sigils': 'Scribed Sigils', 'Brewed Reagents': 'Brewed Reagents' },
    steps: [s('Rune Hall', 'Chalk circles and humming stones.'), s('Spire', 'Scrolls stacked to the rafters.'), s('Storm Spire', 'It hums all night.')],
  },
  // D-1103 points 553, 558-562 (D-1136): the three new workshops (names Claude's for the designer to review in play)
  Brewery: {
    icon: '🍻', role: 'Brewers press juice here, and later brew grog, mead, beer and wine and distil moonshine.', build: 'A press and a row of casks.', gold: 'Older Casks', verb: 'brews',
    steps: [s('Brewhouse', 'Mash tuns and a hop loft.'), s('Distillery', 'A copper still that never cools.'), s('Cellar Vaults', 'Barrels to the ceiling, and a key nobody lends.')],
  },
  Scriptorium: {
    icon: '🪶', role: 'Scribes make parchment here, and later ink, bound books and tomes.', build: 'A sloped desk and a pot of quills.', gold: 'Sharper Quills', verb: 'makes',
    steps: [s('Copy Room', 'Three desks and good light.'), s('Bindery', 'Presses, thread and leather.'), s('Great Scriptorium', 'Every desk full from dawn.')],
  },
  Atelier: {
    icon: '🎨', role: 'Artists make games here, and later rugs, pottery, art, figurines, jewelry and fine art.', build: 'An easel by the window.', gold: 'Finer Brushes', verb: 'makes',
    steps: [s('Studio', 'Canvas, clay and a north window.'), s('Workshop of Masters', 'Apprentices grind the colours.'), s('Grand Atelier', 'Patrons queue at the door.')],
  },
  // ---------------------------------------------------------------- Prestige
  Library: {
    icon: '📚', gold: 'Gilded Shelves', role: "Librarians keep the company's records. Your first Prestige building: any Prestige building opens research.", build: 'Shelves, a desk, a lamp.',
    steps: [s('Reading Room', 'Chairs, a fire, quiet.'), s('Archive Hall', 'Desks in rows; the scratch of pens.'), s('Grand Archive', 'Every deed of the company, shelved.')],
    card: 'Opens research and Prestige', items: { Copying: 'Copy Desks', 'Reading Room': 'Reading Room', 'Arcane Archive': 'Arcane Archive' },
  },
  Garden: {
    icon: '🌷', gold: 'Trimmed Hedges', role: 'Gardeners tend a garden visitors admire.', build: 'A bed of flowers.',
    steps: [s('Rose Walk', 'Gravel paths between the beds.'), s('Water Garden', 'Fountains and a lily pond.'), s('Hanging Gardens', 'Terraces spilling green.')],
    items: { 'Running Water': 'Running Water', Fertilizing: 'Compost Heaps', 'Rich Soil': 'Rich Soil' },
  },
  'Guild Hall': {
    icon: '🏛️', gold: 'Polished Brass', role: 'Stewards host the guild masters here.', build: 'A hall with a long table.',
    steps: [s('Meeting Hall', 'Benches and a speaking stone.'), s('Guildhouse', 'Banners of every trade.'), s('Grand Exchange', 'Deals struck under a painted ceiling.')],
    items: { Carpets: 'Fine Carpets', 'Guest Ale': 'Guest Ale', Sweetmeats: 'Sweetmeats' },
  },
  Museum: {
    icon: '🏺', gold: 'Better Lighting', role: 'Archaeologists dig up old finds and show off your relics to visitors.', build: 'A glass case and a plinth.',
    steps: [s('Gallery', 'Paintings in gilt frames.'), s('Exhibition Hall', 'Crowds file past the cases.'), s('Grand Museum', 'Treasures of a hundred campaigns.')],
    items: { Sketches: 'Sketches', 'Runestone Hall': 'Runestone Hall', 'Portrait Gallery': 'Portrait Gallery' }, // D-1103 point 1268: Runestone Hall (runestones) for Talismans
  },
  Armory: { // D-1103 point 1268: back beside the Tournament Grounds, Smithing's Prestige Job
    icon: '⚔️', gold: 'Polished Steel', role: 'Quartermasters keep the company\'s arms in parade order for visitors.', build: 'A rack of spears.',
    steps: [s('Arms Room', 'Racks along the walls.'), s('Armoury Hall', 'Rows of polished mail.'), s('Grand Arsenal', 'Arms enough for an army, gleaming.')],
    items: { Oiling: 'Oiling', 'Weapon Racks': 'Weapon Racks', 'Armour Fittings': 'Armour Fittings' },
  },
  Port: { // D-1103 point 1268: Crafting's Prestige Job; the ground floor or below only
    icon: '⚓', gold: 'Tarred Hulls', role: 'Shipwrights build and berth ships at the company\'s own dock.', build: 'A slipway and a rowing boat.',
    steps: [s('Jetty', 'A plank pier and a skiff.'), s('Dockyard', 'A ship on the slipway.'), s('Grand Harbour', 'Masts from every coast.')],
    items: { 'Sailor Charms': 'Sailor Charms', 'Salted Cargo': 'Salted Cargo', 'Tea Clippers': 'Tea Clippers' },
  },
  'Tournament Grounds': { // D-1103 point 1191, 1193; the Armory is back beside it (point 1268)
    icon: '🏹', gold: 'Finer Targets', role: 'Marksmen shoot for prizes while the gentry watch and wager.', build: 'A straw butt and a chalk line.',
    steps: [s('Shooting Field', 'Straw targets in a row.'), s('Tourney Lists', 'Pennants and a stand for the gentry.'), s('Royal Tournament', 'Contests the whole realm talks of.')],
    items: { 'Steel-Tipped Arrows': 'Steel-Tipped Arrows' },
  },
  Salon: {
    icon: '🍷', gold: 'Finer Wine', role: 'Courtiers entertain the nobility here.', build: 'Two chairs and a decanter.',
    steps: [s('Parlour', 'Cushions, candles, gossip.'), s('Drawing Room', 'Music from the next room.'), s('Grand Salon', 'Every noble wants an invitation.')],
    items: { 'Gaming Tables': 'Gaming Tables', 'Wine Service': 'Wine Service', 'Perfumed Rooms': 'Perfumed Rooms' },
  },
  Zoo: {
    icon: '🦁', gold: 'Bigger Pens', role: 'Keepers show strange beasts to paying crowds.', build: 'A cage and a curious beast.',
    steps: [s('Menagerie', 'A row of cages and a gate fee.'), s('Beast Garden', 'Moats instead of bars.'), s('Royal Zoo', 'Beasts from the edge of the map.')],
    items: { Grazing: 'Grazing', Feeding: 'Feeding Time', 'New Stock': 'New Stock' },
  },
  // D-1103 point 1826: the fort's gate, a Prestige building nobody works (its names Claude's)
  Gate: {
    icon: '🏯', role: 'Everyone comes and goes by it. It gives Prestige by itself, with nobody at work; each step gives more.', build: 'It has stood since the first day.',
    steps: [s('Timber Gate', 'New doors that close without a shove.'), s('Stone Gatehouse', 'Travellers slow down to look at it.'), s('Grand Gate', 'Known by sight three towns away.')],
    card: 'Gives ◆ by itself',
  },
  Colosseum: {
    icon: '🏟️', gold: 'Grander Games', role: 'Gladiators fight for the crowd here.', build: 'A sand ring and some benches.',
    steps: [s('Arena', 'Tiered seats round the sand.'), s('Amphitheatre', 'Ten thousand voices at once.'), s('Grand Colosseum', 'The whole city comes to watch.')],
    items: { Cutmen: 'Cutmen' },
  },
  // ---------------------------------------------------------------- Quests
  'War Room': {
    icon: '🗺️', gold: 'Better Maps', role: 'Plan quests here. Its work brings harder, richer quests.', build: 'A table and a map.',
    steps: [s('Map Room', 'Pins, string and tired scouts.'), s('Strategy Hall', 'A sand table of the whole region.'), s('High Command', 'Messengers come and go all day.')],
    card: 'Richer quests', items: { 'Medium quests': 'Medium Quests', 'Reward targeting': 'Scout Reports', 'Hard quests': 'Hard Quests', 'Nightmare quests': 'Nightmare Quests', 'Strong lean': 'Informants', 'Do not drop': 'Standing Orders', 'Super lean': 'Spymaster' },
    // D-0804, D-0991 (the Quest Rework's ladder): the upgrades that add cards to the board; D-0940: the one that opens quests for three
    specials: { 'Medium quests': "the board holds four quests, two easy and two medium (War Room tier 2)", 'Reward targeting': 'choose what quests pay (gold, goods, recruits, captives or relics)', 'Hard quests': "adds the week's hard quest: one easy, two medium and one hard", 'Strong lean': 'a ticked reward kind weighs 6x in the loot instead of 4x', 'Do not drop': 'pick one reward kind (not gold) to come 80% less often', 'Super lean': 'a ticked reward kind weighs 8x in the loot instead of 6x', 'Nightmare quests': 'adds a nightmare quest, the richest, that stays on the board up to 4 weeks (one try, a new one once a squad is sent), and a second hard quest in place of a medium: five quests in all' },
  },
  Market: {
    icon: '🛒', gold: 'Louder Criers', role: 'Goods for sale, as many as you want; each stall upgrade opens more goods.', build: 'A stall and an awning.', // D-1122: no Trader, no toggles; D-1138: goods only
    steps: [s('Bazaar', 'Stalls in a row.'), s('Trading Post', 'Wagons from three kingdoms.'), s('Merchant Quarter', 'Gold changes hands by the hour.')],
    card: 'Buy goods',
  },
  // D-1122 (D-1103 points 351-355, 364): the Embassy, the Envoys' house; its tiles make favour with the factions they lobby
  Embassy: {
    icon: '🏛️', gold: 'Finer Gifts', role: 'Envoys win favour with the factions, each tile lobbying one.', build: 'A guest hall with a flag for every people.', verb: 'wins',
    steps: [s('Envoys\' Hall', 'Letters, seals and a patient clerk.'), s('Consulate', 'Each people has its own room.'), s('Grand Embassy', 'Kings send their best to dine here.')],
    card: 'Favour with the factions',
  },
  Inn: {
    icon: '🏨', gold: 'Warmer Welcome', role: 'A Recruiter finds new mercs here.', build: 'A room with a bed for strangers.',
    steps: [s('Roadside Inn', 'A sign, a stable, a warm meal.'), s('Coaching Inn', 'Coaches stop here every day.'), s('Grand Hostel', 'Every sword for hire passes through.')],
    card: 'Finds recruits', items: { 'Wanted notice': 'Wanted Notice', 'Kin notice': 'Kin Notice', 'Sharp notice': 'Sharp-Eyed Notice', 'Exact notice': 'Exact Description', Hearth: 'Big Hearth', 'Guest Ale': 'Guest Ale', 'Fine Rooms': 'Fine Rooms' },
  },
  // D-1179: the Inn for relics (Claude's words, for the designer to review in play)
  Reliquary: {
    icon: '⚱️', gold: 'Finer Catalogues', role: 'Opens the Relic menu. Its Effectiveness strengthens every held relic.', build: 'A locked cabinet and a ledger of curios.',
    steps: [s('Curio Room', 'Shelves of odd things, each with a tag.'), s('Reliquary Hall', 'Glass cases and a keeper who knows them all.'), s('Treasure Vault', 'Dealers from three borders bring their finds here.')],
    card: 'Strengthens relics', items: {},
  },
  'Training Ground': {
    icon: '🎯', gold: 'Harder Drills', role: 'Trainers teach one merc the skills they hold, up to their own level.', build: 'Posts, dummies and a yard.',
    steps: [s('Drill Yard', 'Lines painted in the dust.'), s('Fencing School', 'Masters with long memories.'), s('War Academy', 'Veterans teach the next war.')],
    card: 'Teaches skills', items: { 'Trainer slot': 'Second Trainer', Manuals: 'Manuals', 'Armed Drills': 'Armed Drills', 'Steel Drills': 'Steel Drills' },
  },
  // D-0968: the Warehouse, no staff: its tiers raise the effectiveness that slows decay; the Combinator at tier 3, Guild Vaults at tier 4
  Warehouse: {
    icon: '📦', gold: 'Tighter Lids', role: 'Keeps the stock and the gold from wasting away, and opens the Inventory.', build: 'A long shed with dry shelves.',
    steps: [s('Storehouse', 'Racks, crates and a lock.'), s('Depot', 'Clerks count every barrel.'), s('Guild Warehouse', 'Sealed vaults and sworn keepers.')],
    card: 'Slows decay · opens the Inventory', items: { Combinator: 'Combinator', 'Guild Vaults': 'Guild Vaults' },
    specials: { Combinator: 'two loose relics become one new relic as the week ends, for gold', 'Guild Vaults': 'stock and gold decay slower: the Warehouse counts 10% more a level (up to 8 levels)' }, // D-0968
  },
  Arsenal: { // D-0978, D-0991: the staffless building of the battle items
    icon: '🛡️', gold: 'Oiled Racks', role: 'Unlocks the battle items your mercs pack for medium and harder quests.', build: 'A rack of kit by the gate.',
    steps: [s('Kit Room', 'Bandages, maps and a whetstone on a peg.'), s('Quartermastery', 'Bombs in sand, scrolls in tubes.'), s('Grand Arsenal', 'Something for every horror out there.')],
    card: 'Battle items for quests',
    specials: arsenalLines(), // D-1009: made from the items, so the goods named never drift from battleItems.ts
  },
  'Contracts Office': {
    icon: '📜', gold: 'Thicker Ledgers', role: 'Adds side quests: supply runs and Merc loans.', build: 'A desk and a notice board.',
    steps: [s('Notice Board', 'Pinned offers flap in the wind.'), s('Brokerage', 'Clerks, ledgers and a strongbox.'), s('Trade Bureau', 'Every contract in the land comes here first.')],
    card: 'Side quests: supplies and loans', specials: { 'Second Offer': 'one side quest more on the board' }, // D-1103 points 1164, 1166
  },
};
