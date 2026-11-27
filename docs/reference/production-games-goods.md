# Production games: goods by tier, and how peoples want different goods

A web survey of 17 production and colony games, done on 2026-11-27 for the designer's goods expansion: more tiered goods, so that scenarios (FT-017) can differ by their goods. It holds each game's goods by tier, its race or region rule and its lessons; then about 60 candidate goods for airaider; then the patterns. It is read-only reference, not design. Nothing here is decided.

It builds on [crafting-and-economy-games.md](crafting-and-economy-games.md), which covers crafting acts, gold and orders, and on [songs-of-syx-factions-world.md](songs-of-syx-factions-world.md) (section 4, the species liking table); neither is repeated here.

**How to read this**

- **Markers.** **[M]** means the fact is from the researcher's memory, not a fetched page. **[S]** means it came only from a search snippet, because the page refused the fetch. Treat both as unverified. Facts without a marker came from a fetched page or its wiki source.
- **Access.** Fandom pages refuse direct fetches (HTTP 402), so they were read through the MediaWiki API. The Hooded Horse Against the Storm wiki, the Songs of Syx wiki.gg and the Farthest Frontier wiki refused all fetches; their facts come from guide sites that copy them, or from search snippets. In a later check on the same day, the Songs of Syx wiki.gg's MediaWiki API (`songsofsyx.wiki.gg/api.php`) did answer. Section 4 uses it, together with game-data extracts on GitHub.
- **Our goods.** Our goods, tiers and toggles are those in `docs/production-chains.html` (GATHER, MAKE, GOOD_TIER, NEEDS, TERROR, PRESTIGE) as of 2026-11-27.

## 1. The games

### Songs of Syx (Gamatron)

- **Goods.** Syx has 42 resources; the full list, checked against game-data extracts, is in [section 4](#4-songs-of-syx-the-full-resource-list-checked-2026-11-27). The foods are bread, eggs, fish, fruit, meat, mushroom, ration and vegetable; grain is a crop that is not edible raw. The drinks are Piva (grain beer) and Shedeh (fruit wine), both made at the Brewery. Herbs and opiates come from farms. The consumer goods are clothes and jewelry, both worn, plus fabric, furniture and pottery, which furnish homes and buildings. The war goods are bows, falcatas, flanxes, plate and leather armour, shields, spears, warhammers and war-beasts. Tools are a work good that workers equip ([wiki.gg Resources](https://songsofsyx.wiki.gg/wiki/Resources)). There are no tiers as such. The better homes and the nobles consume more of the consumer goods: for example, worn jewelry gives a citizen 0.5 standing and a noble 3 (section 4).
- **The race rule.** Each species has 2 to 4 preferred foods. This list comes from game data (section 4) and replaces an earlier list taken from wikis that listed mushroom for Cretonians:
  - **Cretonians**, who are vegetarian: vegetable, bread and fruit.
  - **Dondorians:** meat, fish and mushroom.
  - **Humans:** bread, meat, mushroom and eggs.
  - **Amevia:** fish, vegetable and eggs.
  - **Garthimi:** meat and fish.
  - **Tilapi:** meat, fruit and eggs.
  - **Argonosh** (not playable): meat, fish and eggs.
  - **Cantor** (not playable): eggs, meat and fish.
  - **Food Stalls.** A species gets its extra fulfilment for its preferred foods only at a Food Stall. Having several of its preferred foods adds a health bonus and a variety bonus ([wiki.gg Food](https://songsofsyx.wiki.gg/wiki/Food)). A player reports that stocking only one or two of the liked foods left the score at 50% ([Steam](https://steamcommunity.com/app/1162750/discussions/0/6297799115131047674) [S]).
  - **Structures.** Each species also rates building materials. Dondorians: mountain 5.5×, grand 0.7, stone 0.5, wood 0. Cretonians: wood 1.0, grand 1.0, mountain 0.5. Each species also has its own religion and climate.
  - **Odd needs.** Some species have a need nobody else has: Cantors are recruited only above 5% Sculpture fulfilment, and Argonosh need four times the temple service ([bloxodes](https://bloxodes.com/wiki/songs-of-syx/races)).
- **Lessons.**
  - A people is defined by 2-4 liked goods drawn from one shared pool, and the pools overlap. Meat is liked by six of the eight species and eggs by five, so a meat or egg chain pays off for most peoples at once. Mushroom (Humans and Dondorians) and vegetable (Cretonians and Amevia) each serve only two.
  - Full marks need all of the liked goods, not just one, so breadth is the goal.
  - A people can carry one odd need (Sculpture) that pulls in a chain nobody else uses.

### RimWorld (Ludeon; Ideology, Biotech, Royalty, Odyssey)

- **Goods by tier.**
  - **Food.** Raw food gives −7 "ate raw food"; berries, milk and insect jelly are exempt. Next come nutrient paste (−4), the simple meal, the fine meal (+5, vegetables plus meat) and the lavish meal (+12). Pemmican and the packaged survival meal are travel food that keeps ([Food](https://rimworldwiki.com/wiki/Food)).
  - **Fine and lavish variants.** The fine and lavish meals each have a vegetarian and a carnivore version. Odyssey adds a dozen fish.
  - **Drugs.** The social drugs are beer, psychite tea, smokeleaf joints and ambrosia. The hard drugs are flake, yayo, go-juice and wake-up ([Drugs](https://rimworldwiki.com/wiki/Drugs)).
  - **Medicine.** Herbal, industrial and glitterworld medicine [M].
  - **Textiles.** Cloth, devilstrand, hyperweave, about a dozen wools and leathers, human leather among them [M].
  - **Art.** Sculptures are made with the Artistry skill and only add beauty and wealth [M].
- **The race and belief rule.**
  - **Ideology precepts** change wants. Under "Cannibalism: required", a meal without human meat costs −4. "Drug use: essential" gives −10 after a long time without a drug. Most beliefs give −3 for cooked fungus, but the Tunneler meme loves fungus ([Precepts](https://rimworldwiki.com/wiki/Precepts), [Food](https://rimworldwiki.com/wiki/Food)).
  - **Biotech xenotypes** replace needs. A sanguophage needs hemogen (10 a day, from bloodfeeding or hemogen packs drawn from prisoners) and deathrest. Prisoners are the preferred donors ([Sanguophage](https://rimworldwiki.com/wiki/Sanguophage)).
  - **Royalty nobles** raise the bar by title. A Knight eats only fine or lavish meals and wants a harp in the throne room. A Praetor refuses fine meals. A Baron wants drapes and a harpsichord. An Archon wants a piano and a prestige robe ([Titles](https://rimworldwiki.com/wiki/Titles)).
- **Lessons.**
  - A belief or race can flip a good from liked to disliked (fungus, human meat), which is the cheapest way to make a scenario feel different.
  - The vampire case is solved in RimWorld by a new need fed from captives. FT-017's vampires can copy it directly: blood is drawn from thralls.
  - Instruments and drapes exist only to meet noble demands, a model for Prestige goods.

### Anno 1800 (Ubisoft Mainz)

- **Goods by tier** ([Needs](https://anno1800.fandom.com/wiki/Needs)). Basic needs grow the house; luxury needs give happiness.

  | Tier | Basic needs | Luxury needs |
  |---|---|---|
  | Farmers | Fish, Work Clothes | Schnapps |
  | Workers | + Sausages, Bread, Soap | + Beer |
  | Artisans | Canned Food, Sewing Machines, Fur Coats | Rum |
  | Engineers | Glasses, Coffee, Light Bulbs | Penny Farthings, Pocket Watches |
  | Investors | Champagne, Cigars, Chocolate, Steam Carriages | Jewellery, Gramophones |

  Higher tiers drop the lowest goods: Artisans no longer want Fish or Work Clothes.
- **The region rule.** Each region fills the same slots with its own goods:

  | Slot | Old World | New World | Enbesa | Arctic |
  |---|---|---|---|---|
  | Staple food | Fish | Fried Plantains | Goat Milk, Dried Meat | Pemmican |
  | Clothing | Work Clothes | Ponchos | Finery | Parkas |
  | Drink | Schnapps | Rum | Hibiscus Tea | Coffee |

  The New World's second tier, the Obreros, add Tortillas, Coffee, Bowler Hats and Cigars. The Enbesa Elders add Seafood Stew, Illuminated Script, Lanterns, Tapestries and Clay Pipes. The Arctic swaps its luxury category for "Heat" (Heater, Sleeping Bags, Parkas). Upper tiers pull goods across regions: Engineers need New World Coffee.
- **Lessons.**
  - The same need slots with a different goods list per region is the scenario engine we want.
  - A setting may rename a whole category (Arctic "Heat").
  - A few top-tier goods from outside the region are the reason to trade.

### Anno 1404 (Related Designs)

- **Goods by tier** ([Needs](https://anno1404.fandom.com/wiki/Needs)). Food, Drink, Clothing and Property are filled with goods; Company, Faith, Amusement and Security with buildings. Each goods need is a weighted mix whose shares shift as the tier grows:
  - **Peasants:** Food 100% Fish; Cider.
  - **Citizens:** Food 40% Fish and 60% Spices; Cider; Linen Garments.
  - **Patricians:** Food 20% Fish, 35% Spices and 45% Bread; Drink 30% Cider and 70% Beer; Clothing Linen and Leather Jerkins; Books and Candlesticks.
  - **Noblemen:** Meat; Wine; Fur Coats and Brocade Robes; Glasses.
- **The Orient rule.**
  - The Orient has its own two tiers. Nomads want Dates, Milk and Carpets. Envoys want Coffee, Pearl Necklaces, Perfume and Marzipan.
  - The Orient has no Clothing or Security need at all.
  - Several Occident luxuries need Oriental raw goods [M].
- **Lessons.**
  - A people can simply lack a need (the Orient has no Clothing), as FT-017's vampires lack Hygiene.
  - A weighted mix inside one need lets a new good take a share rather than replace one.

### Anno 117: Pax Romana (Ubisoft Mainz, 2025)

- **Goods by tier** ([anno-union devblog](https://www.anno-union.com/?p=20803), [Albion guide](https://news.ubisoft.com/en-us/article/2E5rwI4XBSJFJjUzcBxU2x/anno-117-pax-romana-a-guide-to-albion-part-1), [production chains](https://www.vodafone.de/featured/article/anno-117-pax-romana-alle-produktionsketten-im-ueberblick-242057), [fan wiki](https://anno117.fandom.com/wiki/Population), the last of low confidence).
  - **Latium, Liberti:** Sardines or Porridge; Tunics.
  - **Latium, Plebeians:** Bread, Garum, Sandals, Soap, Olive Oil.
  - **Latium, Equites:** Cheese, Wine, Togas, Fine Glass, Brooches, Writing Tablets.
  - **Latium, Patricians:** Oysters with Caviar, Hand Mirrors, Mosaics, Necklaces, Lyres.
- **The province rule.**
  - **Albion** starts with Waders, who want Cockles or Eels and Reed Shoes. The province then forks into a Celtic path and a Roman path.
  - **Celtic path:** Smiths want Cheese, Beer, Drinking Horns, Trousers, Torcs and Ceremonial Shields. Aldermen want Pelt Hats, Roast Beef and Latium Wine.
  - **Roman path:** Mercators want Sausages, Bread, Soap and Brooches.
  - **How needs score.** Needs are categories (Food, Fashion, Household) scored in points. Goods are substitutes inside a category, and higher-tier goods count for more.
- **Lessons.**
  - One start can fork into two cultures with two goods lists.
  - Substitutes inside a category mean a map that lacks one good can still be satisfied, which is close to our toggles, where any good of the tier counts.

### Against the Storm (Eremite Games)

- **Goods** ([keengamer](https://www.keengamer.com/articles/guides/against-the-storm-all-species-needs-requirements/), [switchblade](https://www.switchbladegaming.com/strategy-games/against-the-storm/clans-guide/), Hooded Horse wiki [S]).
  - **Raw foods:** berries, eggs, insects, meat, mushrooms, roots, vegetables and fish.
  - **Complex foods:** porridge, biscuits, pie, pickled goods, skewers, jerky and paste.
  - **Clothing:** coats and boots.
  - **Service goods, by service:** ale (Leisure), incense (Religion), scrolls (Education), wine (Luxury), training gear (Brawling) and tea (Treatment).
- **The species rule.** Each species wants 2-4 of the 7 complex foods, one or both clothes, and 1-3 services:

  | Species | Complex foods | Clothing | Services |
  |---|---|---|---|
  | Human | Porridge, Biscuits, Pie | Coats | Leisure, Religion |
  | Beaver | Biscuits, Pickled Goods | Coats | Leisure, Education, Luxury |
  | Lizard | Jerky, Skewers, Pie, Pickled Goods | Boots | Brawling |
  | Harpy | Jerky, Paste | Boots, Coats | Education, Treatment |
  | Fox | Porridge, Skewers, Pickled Goods | Boots | Religion, Treatment |
  | Frog | Porridge, Paste, Pie | Boots | Brawling, Religion, Luxury |
  | Bat | Biscuits, Paste, Skewers | Coats | Brawling, Education |

  - **Overlaps.** Each complex food is liked by 3 or 4 species. The Cookhouse makes skewers and biscuits, which feed two sets of species that do not overlap.
  - **Alternatives.** Nearly every recipe takes "any of 4-5 inputs": porridge is grain, vegetables, mushrooms, herbs or fish, plus water.
  - **Half value.** A service met without its good gives half its Resolve.
  - **Biomes and blueprints.** Each biome lacks some raw goods. Building blueprints are drawn at random each run [M].
- **Lessons.** This is the closest model to what the designer describes.
  - Each people likes a subset of a shared pool of goods at each tier, and the pools overlap. Choosing which chains to build means choosing which peoples you serve twice.
  - Recipes that accept alternatives keep every scenario solvable when its setting lacks a raw good.

### Dwarf Fortress (Bay 12)

- **Goods.**
  - **Underground crops:** the plump helmet (eaten raw or cooked, and brewed into dwarven wine), cave wheat (milled into flour, brewed into dwarven beer), the sweet pod (dwarven rum, and once syrup), the quarry bush (leaves, rock nuts) and the dimple cup (dye only) ([Crop](https://dwarffortresswiki.org/index.php/Crop), [Plump helmet](https://www.dwarffortresswiki.org/index.php/Plump_helmet) [S]).
  - **Pig tail** makes thread and cloth [M].
  - **Prepared meals** (biscuits, stew, roast) are graded by the number of ingredients [M].
- **The race rule [M].**
  - Each dwarf rolls personal likes: a food, a drink, a material and an item type. A meal or drink he likes gives a happy thought.
  - Dwarves need alcohol.
  - Elves refuse goods made of wood in trade; humans and goblins trade different goods.
- **Lessons.**
  - A whole cave economy runs on mushrooms: food, wine, flour, cloth and dye all come from cave crops. This is the reference for the designer's cave dwellers, mushroom soup and mushroom wine.
  - A people can refuse a material outright, as the elves refuse wood.

### Banished (Shining Rock)

- **Goods.**
  - **Foods:** fish, potato, venison, beef, berries, cherry, cabbage, onion, corn, squash, mushroom, apple, peach, pear, plum, pumpkin, eggs, chicken, wheat, walnut and pecan ([fandom Food](https://banished.fandom.com/wiki/Food)).
  - **Other goods:** ale, wool, leather, hide coats, wool coats, warm coats, tools, iron tools and firewood ([banished-wiki Food](https://www.banished-wiki.com/wiki/Food)).
  - **Wear.** Tools and clothes wear out with use ([Tool](https://www.banished-wiki.com/wiki/Tool)).
- **The scenario rule.** There are no races. A varied diet (grain, vegetable, fruit and protein) keeps people healthy [M], and the climate sets what grows.
- **Lessons.**
  - Many interchangeable foods that count by group (protein, fruit) make a map's foods differ without breaking the need.
  - Nuts count as a food group of their own.

### Farthest Frontier (Crate Entertainment)

- **Goods by tier.**
  - **Homestead:** 2 food types and herbs.
  - **Large House:** 3 food types and candles or pottery.
  - **Manor:** 3 food types and furniture or glassware.
  
  Clothing, soap and other goods add desirability ([bloxodes buildings](https://bloxodes.com/wiki/farthest-frontier/buildings) [S], [TechRaptor](https://techraptor.net/gaming/guides/farthest-frontier-desirability-guide) [S]).
- **The scenario rule.** Map fertility and difficulty set which foods are easy [M].
- **Lessons.**
  - "Candles or pottery" is a per-tier pair of substitutes, just like our toggles.
  - Candles are a plain, believable T3 household good.

### Manor Lords (Slavic Magic)

- **Goods by tier.**
  - **Level 2 burgage:** two food types, plus linen, leather or yarn, plus a church and a well.
  - **Level 3:** one more food type, shoes, clothes or cloaks, and a tavern with ale.
  
  The upgrades also cost planks and roof tiles ([PC Gamer](https://www.pcgamer.com/games/city-builder/manor-lords-how-to-upgrade-burgage-plots), [GamerGuides](https://www.gamerguides.com/manor-lords/guide/basics/buildings/upgrading-burgage-plot-levels)).
- **The scenario rule.** Each region's resources (fertility, rich deposits) set what a town can make itself, and what it must buy [M].
- **Lessons.** Plain medieval names ("roof tiles", "yarn", "cloaks") read well. Each level asks for "one of" a clothing group, as our toggles do.

### Caesar III and Pharaoh (Impressions)

- **Caesar III** ([Housing](https://impressionsgames.fandom.com/wiki/Housing_(Caesar_3))). One new good per house level: 1 food type, then pottery, furniture and oil, then 2 food types and wine, then 3 food types, then 2 kinds of wine. Losing any input drops the house a level.
- **Pharaoh** ([Housing](https://impressionsgames.fandom.com/wiki/Housing_(Pharaoh)), [Luxury Goods](https://impressionsgames.fandom.com/wiki/Luxury_Goods)).
  - **Ladder:** pottery, then beer, then linen, then 1-3 luxury types.
  - **Foods:** grain, meat, lettuce, chickpeas, pomegranates, figs, game meat and fish.
  - **Luxuries:** jewelry, ebony, ivory and incense. Only jewelry can be made at home.
- **The scenario rule.** Each mission's map decides which foods and goods exist, and the rest must be imported.
- **Lessons.**
  - "N types of food" counts variety, not named goods, so it works on any map.
  - Top-tier luxuries that cannot be made at home force trade.

### Going Medieval (Foxy Voxel)

- **Goods.** Raw food (−3 mood; raw meat −4), the nice meal (+4) and the exquisite meal (+8). Beer (+2), wine (+2) and ale (+1). Elegant apparel (+5) and ugly apparel (−5). Human leather and morbid items are disliked ([fandom Mood](https://goingmedieval.fandom.com/wiki/Mood), the game's data file).
- **The trait rule.** The Austere perk inverts the food ladder: raw food gives +1, the nice meal −1 and the exquisite meal −2. Cannibal settlers like cooked human flesh (+8), and others hate it (−10). Faith is a separate need.
- **Lessons.** A people that dislikes luxury, such as monks or a prison, is a cheap scenario twist: it inverts the tier bonus instead of needing new goods.

### Timberborn (Mechanistry)

- **Goods** ([Food](https://timberborn.wiki.gg/wiki/Food), [Needs](https://timberborn.wiki.gg/wiki/Needs)).

  | Faction | Raw foods | Cooked foods | Drink |
  |---|---|---|---|
  | Folktails | carrots, sunflower seeds | grilled potatoes, chestnuts, spadderdock; bread, cattail crackers, maple pastries | water |
  | Iron Teeth | kohlrabi, mangrove fruit | fermented cassava, soybean, mushroom; corn, eggplant, algae rations | water; coffee is its own need |

  Books give +3.
- **The faction rule.** Both factions share one need structure but use different goods and different leisure buildings (the Folktails' Dance Hall, the Iron Teeth's Motivatorium). Each distinct food eaten adds well-being.
- **Lessons.**
  - Same slots, entirely different goods: our six needs with a goods table per scenario.
  - Variety is the score, so each extra toggle on is worth chasing.

### Frostpunk 1 and 2 (11 bit studios)

- **Goods.** Raw food and rations, with soup by law (Frostpunk 1) [M]. Frostpunk 2's resources are food, materials, goods and heat ([gamepressure](https://www.gamepressure.com/frostpunk-2/economy/z5115e9)).
- **The scenario rule.** Each scenario changes the mechanism, not the goods list:
  - The Refugees adds a privileged class of Lords [M].
  - On the Edge has no local food at all [M].
  - Frostpunk 2's factions differ in laws, not in goods [M].
- **Lessons.** A single scenario rule ("no local food, trade only") can matter more than a re-skinned list. Soup is the classic stretch-the-food dish.

### Kenshi (Lo-Fi Games)

- **Goods** (fandom pages Food, Trade_Goods, Skeleton, Hive and Shek, read through the API).
  - **Foods:** dried meat, dried fish, bread, foodcubes, ration packs, rice bowls and chewsticks.
  - **Vices:** bloodrum, cactus rum, grog, hashish and sake.
  - **Animal goods:** claws, horns, teeth and the leviathan pearl.
  - **Other goods:** old maps, parchment and luxury goods.
- **The race rule.** Skeletons never eat but need repair kits. Hivers eat raw and foul meat. Sheks eat 1.25× as much. Town price modifiers make each town value goods differently.
- **Lessons.** Undead can swap Food for an upkeep good, the model for an undead scenario. Some peoples accept lower-tier food.

### Stronghold and Stronghold Crusader (Firefly)

- **Goods.**
  - **Foods:** apples, cheese, meat and bread. Each extra food type adds popularity: 2 types give +4, 3 give +9 and 4 give +15.
  - **Ale and candles** are separate popularity sources, through the inn and the church ([gamepressure](https://www.gamepressure.com/strongholdcrusader2/food-rations/z76d85), [stronghold-nation](https://www.stronghold-nation.com/article/142-food-buildings)).
- **The scenario rule.** Each map's land sets which food farms fit [M].
- **Lessons.** A rising reward for each added food type is the same shape as our toggles adding up within a tier.

### Oxygen Not Included (Klei)

- **Goods.** Food quality runs from −1 to +6 ([Food](https://oxygennotincluded.wiki.gg/wiki/Food)):
  - −1: mush bar.
  - +1: fried mushroom.
  - +2: omelette, pemmican.
  - +3: smoked fish, barbeque.
  - +4: fish taco, mushroom wrap.
  - +5: mushroom quiche, berry pie.
  - +6: frost burger.
- **The rule.** A duplicant's food expectation rises with their skills [M]. Each planet pack brings its own crops.
- **Lessons.** One raw good can climb a whole ladder: the mushroom goes from fried mushroom to mushroom wrap to mushroom quiche. Our mushrooms could run T1 mushrooms, T2 soup, T3 meal, T4 roast.

### The Settlers III (Blue Byte)

- **Goods.** Grain, bread, pigs and fish feed the mines. The alcohol depends on the race: Roman vineyards, Egyptian breweries, Asian rice distilleries and the Amazons' meadmakers each feed that race's temples ([StrategyWiki Goods](https://strategywiki.org/wiki/The_Settlers_III/Goods), read through the API).
- **The race rule.** Each race has the same temple slot but makes a different drink for it.
- **Lessons.** The cleanest one-slot swap: one drink per people (wine, beer, rice wine, mead), the same need.

## 2. Candidate goods for airaider

**Rules used.**

- **Inputs.** Each good's inputs are our goods of its tier or lower, with the designer's moves applied: fruit, mushrooms and fish go to T1.
- **Need wording.** "Food T2" means a toggle at that need building's tier 2.
- **Scenario names** are illustrations of FT-017, not designed scenarios.
- **Skills.** Only Artistry, Lore and Roguery are considered for new production buildings, and those buildings are candidates (see 2c). Leadership, Negotiation, Intimidation, Melee and Ranged are left out (the designer, 2026-11-27).
- **Usefulness.** A good is listed only where it fills a real slot. Rows marked *weak* have no use yet.

### 2a. The designer's moves and what they cause

- **Fruit, mushrooms and fish move to T1.** Food T1 then holds four raw foods (vegetables, fruit, mushrooms and fish), and a scenario deals three of them. Food T2 loses all three of its toggles (Fish, Fruit, Mushrooms), so it needs new cooked foods: soup, porridge, flatbread, smoked fish and eggs below.
- **Knock-on goods.** Juice (fruit, T2), wine (fruit, T3), dye and poison (from mushrooms) and oil (from fish) keep their tiers; their inputs only got cheaper.
- **Thralls.** The thralls' Food T2 "Fish" toggle can stay, since a need may use a lower-tier good.

### 2b. The candidate table

**Food**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| fruit (move) | 1 (was 2) | gathered | Farm, orchard · Nature | Food T1 | default; forest elves | Banished, Caesar III, Syx (Cretonians) |
| mushrooms (move) | 1 (was 2) | gathered | Hunter's Lodge · Survival | Food T1; thrall Food T1 | default; cave dwellers' staple | DF plump helmet, Syx (Humans, Dondorians), Timberborn Iron Teeth, ATS |
| fish (move) | 1 (was 2) | gathered | Hunter's Lodge, fishing · Survival | Food T1 | default; sea raiders | Anno 1800 Farmers, Anno 1404 Peasants, Anno 117 Sardines |
| soup | 2 | mushrooms + water; or fish + water (fish soup) | Kitchen · Cooking | Food T2; thrall Food T2 | default; cave dwellers (mushroom soup) | designer; Frostpunk soup; ATS porridge takes mushrooms; ONI mushroom ladder |
| porridge | 2 | grain + milk | Kitchen · Cooking | Food T2 | default; nobles' guard (breakfast) | ATS (Humans, Foxes, Frogs); Anno 117 Liberti |
| flatbread | 2 | grain + oil | Kitchen · Cooking | Food T2 (bread, with salt and an oven, stays T3) | desert nomads; default | Anno 1800 Tortillas (Obreros) |
| eggs | 2 | new raw: Pasture hens, fed grain | Pasture · Animal Handling | Food T2; input for pie and sweets | default | Syx (5 of 8 species), ATS, Banished, ONI omelette |
| smoked fish | 2 | fish + wood | Kitchen, smokehouse upgrade · Cooking | Food T2; it keeps, so it is not perishable | sea raiders; default | ONI smoked fish, Kenshi dried fish |
| nuts | 1 | new raw: gathered | Farm, orchard · Nature | Food T1 | forest elves | Banished (walnut, pecan), Timberborn chestnuts |
| dates | 1 | new raw: gathered | Farm, orchard · Nature | Food T1 | desert nomads only | Anno 1404 Nomads, Anno 117 Aegyptus, Pharaoh figs |
| seaweed | 1 | new raw: gathered | Hunter's Lodge, fishing · Survival | Food T1; thrall Food T1 | sea raiders only | ONI nori, Timberborn algae rations |
| grubs | 1 | new raw: gathered | Hunter's Lodge · Survival | Food T1; thrall Food T1 | cave dwellers; prison; lizardfolk | ATS insects, RimWorld insect meat and jelly |
| sausage | 3 | meat + grain | Kitchen · Cooking | Food T3 | default; nobles' guard | Anno 1800 Workers, Anno 117 Mercators |
| jerky | 3 | meat + salt | Kitchen · Cooking | Food T3; it keeps | desert nomads; sea raiders | ATS (Lizards, Harpies), Kenshi dried meat, Anno 1800 Enbesa dried meat |
| pickles | 3 | vegetables + salt + pottery | Kitchen · Cooking | Food T3; they keep | default; sea raiders | ATS pickled goods (Beavers, Lizards, Foxes) |
| pie | 3 | grain + meat + fruit | Kitchen, Bakery upgrade · Cooking | Food T3 | default | ATS (Humans, Lizards, Frogs), ONI berry pie |
| oysters | 3 | new raw: diving | Hunter's Lodge, diving upgrade · Survival | Food T3 | sea raiders; nobles' guard | Anno 117 Patricians, ONI shellfish |
| spices | 3 | new raw: bought or traded only | (no building; trade) | Food T3; alternative input for roast and feast | desert nomads; nobles' guard | Anno 1404 Citizens and Patricians |

**Drink**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| cider | 2 | fruit + woodenware (barrel) | Kitchen, Brewery upgrade · Cooking | Drink T2 | default | Anno 1404 Peasants and Citizens |
| mead | 3 | honey + water + pottery | Kitchen, Brewery upgrade · Cooking | Drink T3 | sea raiders; forest elves; default | Settlers III Amazons |
| grog | 3 | spirits + water | Alchemy Lab, Still · Alchemy | Drink T3; thrall Food T3 | sea raiders; prison | Kenshi grog |
| coffee | 3 | new raw: bought or traded only | (no building; trade) | Drink T3 | desert nomads; nobles' guard | Anno 1404 Envoys, Anno 1800 Engineers and Obreros, Timberborn Iron Teeth |

**Vampires' Blood need, which replaces Hygiene (FT-017)**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| beast blood | 1 | new raw: drawn from livestock | Pasture · Animal Handling | Blood T1 | vampires only | RimWorld sanguophage |
| thrall blood | 2 | new raw: drawn from thralls | Captive Yard · Doctor | Blood T2 | vampires only | RimWorld hemogen packs from prisoners |
| blood wine | 3 | blood + wine | Kitchen · Cooking | Blood T3 | vampires only | built on the RimWorld case |
| blood elixir | 4 | blood + dark essence | Laboratory · Magic | Blood T4 | vampires only | built on the RimWorld case |

**Clothing**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| straw hats | 2 | grain (the straw) | Tailor · Tailoring | Clothing T2 | default; desert | Anno 117 Pileus caps, Anno 1800 Bowler Hats |
| sandals | 2 | leather | Tailor · Tailoring | Clothing T2, in place of boots | desert nomads only | Anno 117 Plebeians |
| fur coat | 3 | hides + wool | Tailor · Tailoring | Clothing T3 | default in cold settings; sea raiders | Anno 1404 Noblemen, Anno 1800 Artisans, Banished warm coat |
| gambeson | 3 | linen + wool | Tailor · Tailoring | Clothing T3 | default (a merc's padded coat) | Battle Brothers padded armour [M] |
| torcs | 3 | iron | Smithy · Smithing | Clothing T3 | barbarian or Celtic settings | Anno 117 Celtic Smiths |
| silk | 4 | new raw: bought or traded only | (no building; trade) | input for silk robes | nobles' guard; forest elves | Anno 1404 silk and Brocade Robes |
| silk robes | 4 | silk + dye | Tailor · Tailoring | Clothing T4 | nobles' guard; forest elves | Anno 1404 Brocade Robes, RimWorld prestige robe |
| pearls | 4 | new raw: diving | Hunter's Lodge, diving upgrade · Survival | an alternative jewelry recipe (pearls + dye); Museum T4 | sea raiders | Anno 1404 Envoys' Pearl Necklaces, Kenshi leviathan pearl |

**Medicine and Upkeep**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| embalming oil | 3 | oil + salt + herbs | Apothecary · Doctor | the undead's Upkeep need, which replaces Food and Medicine | undead only | Kenshi skeleton repair kits |

**Entertainment and vice**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| pipeweed | 2 | herbs + woodenware (pipes) | Apothecary · Doctor | Entertainment T2; gives the Den a good | default; prison | RimWorld smokeleaf, Anno 1800 Cigars, Anno 1800 Enbesa Clay Pipes, Kenshi hashish, Syx opiates |
| incense | 2 | herbs + oil | Shrine · Spirit | the Faith need of a temple scenario; an alternative good for Fortune Telling | monastery; undead | ATS incense (Religion), Pharaoh incense |
| candles | 3 | honey (wax) or meat (tallow) | Workshop · Crafting | Library toggle; the Light need of a dark scenario | default; cave dwellers; vampires | Farthest Frontier Large House, Anno 1404 Candlesticks, Stronghold candles |

**Artistry goods** (if the Artistry workshop is built; see 2c)

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| games (move) | 2 | planks (dice) | new: Artistry workshop · Artistry, or stay at the Workshop | Entertainment T2; Salon T2 | default | — (already ours) |
| carvings | 2 | wood | new: Artistry workshop · Artistry | Museum T2 in place of linen draping; elves' Prestige | default; forest elves (no metal) | RimWorld wood sculptures (Artistry), DF figurines |
| trophies | 2 | hides + planks | new: Artistry workshop · Artistry | Guild Hall or Museum T2: the company shows its kills | default (merc company) | Battle Brothers taxidermist trophies, RimWorld skullspikes |
| instruments | 3 | planks + iron (strings) | new: Artistry workshop · Artistry | Entertainment T3 "Minstrels"; Salon T3 | default; nobles' guard | RimWorld harp and harpsichord for nobles, Anno 117 Lyres, Anno 1800 Gramophones, Anno Enbesa Musicians' Court |
| statues | 3 | stone + iron tools | new: Artistry workshop · Artistry | Garden or Museum T3 | default; nobles' guard | RimWorld stone sculptures, Syx Cantors' Sculpture need, Anno 117 Mosaics |
| paintings | 4 | linen + dye + oil | new: Artistry workshop · Artistry | Entertainment T4 "Painting" (today it uses ink); Museum or Salon T4 | default; nobles' guard | RimWorld art, Anno 117 Mosaics |
| tapestries | 4 | wool + dye | new: Artistry workshop · Artistry, or the Tailor | Guild Hall or Museum T4 | default; desert nomads (as carpets) | Anno 1800 Elders' Tapestries, Anno 1404 Nomads' Carpets, RimWorld drapes for Barons |
| banners | 4 | linen + dye | new: Artistry workshop · Artistry, or the Tailor | Guild Hall T4 (the company's colours) | default (merc company) | Battle Brothers banner [M] |

**Lore goods** (if the Lore workshop is built; see 2c)

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| parchment (move) | 2 | hides or flax | new: Lore workshop · Lore, or stay at the Workshop | Library T2; magic scrolls | default | Kenshi parchment |
| ink (move) | 3 (was 4; its inputs, coal and oil, are T2) | coal + oil | new: Lore workshop · Lore, or stay at the Alchemy Lab | Library T4 "Annals"; books | default | — |
| books | 3 | parchment + ink | new: Lore workshop · Lore | Entertainment T3 "Reading" (today it uses magic scrolls); Library T3 | default; monastery; scholars | Anno 1404 Patricians, ATS scrolls (Education), Timberborn books (+3), Anno 117 Writing Tablets, Anno Elders' Illuminated Script |
| maps | 3 | parchment + ink | new: Lore workshop · Lore | *weak*: no slot today; only if a Contracts Office or scouting toggle wants it | sea raiders | Kenshi old maps |

**Roguery goods** (if the Roguery workshop is built; see 2c)

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| bombs (move) | 3 | pottery + coal | new: Roguery workshop · Roguery, or stay at the Workshop | the Mine's Blasting; bomb battle items | default | — (already ours) |
| poison (move) | 3 | flowers or mushrooms + spirits | new: Roguery workshop · Roguery, or stay at the Apothecary | Discipline T3 "Venom"; Melee poisons; Coating | default; cave dwellers | — (already ours; rogues' poisons in RPGs) |
| traps | 2 | rope + planks | new: Roguery workshop · Roguery | a snare battle item; a Hunter's Lodge trapping upgrade (more hides and meat) | default; forest elves | RimWorld spike traps [M] |
| smoke bombs | 3 | pottery + herbs + coal | new: Roguery workshop · Roguery | a battle item (escape or blind) | default | — (RPG staple, no production game) |
| contraband | 3 | spirits + pipeweed | new: Roguery workshop · Roguery | *weak*: the captives' Wellbeing in a prison scenario | prison only | Kenshi vices and contraband |

**Build materials**

| Good | Tier | From | Building · skill | Serves | Scenario | Games |
|---|---|---|---|---|---|---|
| bricks | 3 | clay + coal | Workshop, kiln upgrade · Crafting | T3 build material, beside or in place of clay | default | Anno 1800 Bricks, ATS bricks, Manor Lords roof tiles |
| marble | 4 | new raw: quarried | Mine · Mining | T4 build material for the Prestige buildings | nobles' guard | Caesar III and Anno marble [M] |

**Dropped**

| Good | Why dropped |
|---|---|
| restraints | Cages already stand for restraints (the designer: "we can use cages to represnet restraints yes. not needed then"). Rope binds and Irons already fill the Discipline ladder too. |
| practice weapons, moved to Roguery | They are training gear, like ATS's training gear for Brawling, not rogue gear. They fit the Workshop (planks + rope) better. |
| lockpicks, disguises | Rogue staples, but nothing in the game would consume them. |
| kumis, leeches, war paint | No game evidence and no slot that another candidate does not fill better. |
| playing cards | Dice already fill Games. Cards need dye (T4) for one more Games good. |

### 2c. The three candidate workshops: honest verdicts

**Artistry: worth having, if each art good lands in a toggle.**

- **The gap it fills.** Entertainment is the need with the fewest goods: 4 of its 12 options are rooms with no good. The Prestige buildings borrow goods made for other needs: Museum linen, Salon wine, Guild Hall beer and sweets.
- **What it would make.** Games, carvings and trophies (T2), instruments and statues (T3), and paintings and tapestries (T4). Each one fills a slot that today reuses a good from elsewhere.
- **Precedent.** In RimWorld, Artistry makes sculptures whose only use is beauty and wealth. RimWorld nobles demand instruments and drapes, and Syx's Cantors demand sculpture.
- **What it needs to earn its place.** At least one Morale toggle per art good: Games, Minstrels and Painting in Entertainment, plus the Prestige slots. Otherwise it becomes a Prestige-only workshop.

**Lore: marginal as it stands.**

- **What it would make.** Parchment and ink moved in, plus books. Books are the one strong new good: Reading and the Library want them, and Anno 1404, ATS, Timberborn and Anno 117 all have one.
- **The weak spot.** Maps have no use today.
- **What it needs to earn its place.** Books replace magic scrolls at Reading, and the Library's three toggles all draw on Lore goods (parchment, books, ink). Optionally candles too, and a scholars or monastery scenario that leans on it.
- **The alternative.** Keep parchment and ink where they are, and make books at the Laboratory or the Library.

**Roguery: worth having only as the battle-tricks workshop.**

- **What it would make.** Bombs, poison, traps and smoke bombs: the consumable tricks a squad carries.
- **Its reach.** Discipline (Venom), the Mine's Blasting, and the battle items.
- **Precedent.** No production game has a rogue workshop. This one is only justified if battle items are a real line the player plans for.
- **Practice weapons** fit the Workshop better.

### 2d. Alternative recipes (not new goods)

These come from the games and widen a scenario without adding a good:

- **mushroom wine:** mushrooms + pottery, beside wine from fruit (DF's plump helmet wine).
- **fish soup:** fish + water, beside mushroom soup (listed above).
- **sea salt:** water + coal at the Work Yard, beside rock salt (sea raiders).
- **olive oil:** olives + water, a southern scenario's oil (Anno 117 Plebeians).
- **pearl jewelry:** pearls + dye, beside gems + dye.

### 2e. A sample deal, Food and Drink only

To show how scenarios would differ by their goods:

| Tier | Default merc company | Cave dwellers | Sea raiders |
|---|---|---|---|
| Food T1 | vegetables, fruit, fish | mushrooms, grubs, vegetables | fish, seaweed, vegetables |
| Food T2 | soup, porridge, smoked fish | soup, eggs, flatbread | smoked fish, soup, eggs |
| Food T3 | meal, bread, sausage | meal, pickles, jerky | jerky, pickles, oysters |
| Drink T2 | milk, juice, cider | milk, woodenware, juice | cider, milk, woodenware |
| Drink T3 | beer, wine, glassware | beer (mushroom), wine (mushroom), mead | mead, grog, beer |

## 3. Patterns: how good games make peoples want different goods

1. **The same slots, a different goods list per people** (Anno 1800 regions, Timberborn's factions, Anno 117's provinces, Settlers III's temple drinks). Need slots stay fixed and the goods in them change, as with Fish, then Plantains, then Goat Milk. For us, the six needs × four tiers × about 3 toggles stay; a scenario re-deals which goods sit in the toggles. FT-017 already plans this.
2. **Each people likes a subset of a shared pool, and the pools overlap** (ATS: 2-4 of 7 complex foods each, every food liked by 3-4 species; Syx: 3-4 preferred foods; DF: each dwarf's personal likes). For us, each need tier gets a pool of about 5-7 candidate goods, and a scenario deals 3. Neighbouring scenarios share 1-2 goods, so a chain learned in one game still pays off in another, and the pool, not one list, is what we balance.
3. **Variety is the score, not named goods** (Caesar III and Pharaoh "N food types", Stronghold's +4, +9, +15, Timberborn's per-food well-being, Syx's variety bonus). This already matches our toggles, since each tier's toggles add up. Because the score counts how many goods are toggled, not which, swapping goods per scenario needs no new rule.
4. **Recipes accept alternatives** (ATS porridge takes any of 5 inputs; Anno 117 substitutes; Farthest Frontier's "candles or pottery"). A scenario that lacks a raw good keeps its chains: soup from mushrooms or fish, wine from fruit or mushrooms. Our recipes already allow alternatives (dye, beer, gruel), so the pattern scales.
5. **A people may drop, rename or invert a need** (the Orient has no Clothing; the Arctic's "Heat"; RimWorld's hemogen; Kenshi's Skeletons need repair; Going Medieval's Austere perk inverts the food ladder). For us, a scenario's need swap gets its own small 4-tier ladder: vampires' Blood (beast blood, thrall blood, blood wine, blood elixir) and the undead's Upkeep (embalming oil). An inverted ladder (monks, a prison) needs no new goods at all.
6. **Top-tier goods come from outside** (Anno's cross-region luxuries, Pharaoh's ebony and ivory, Caesar's second wine). For us, a few T3-T4 goods can be trade-only in a scenario (coffee, spices, silk). This gives that scenario a reason to buy, with no building to design.
7. **Higher tiers drop the lowest goods** (Anno 1800: Artisans stop wanting Fish). This is optional for us. It is a way to cap the toggle count as tiers grow, if the lists get long.

## 4. Songs of Syx: the full resource list (checked 2026-11-27)

**Sources.** The designer pasted the in-game resource table, and that paste is the authoritative list. It has 43 rows. One of them, "Garthimi" from the Garthimi Breeder, is the species itself, bred as a unit, so it is not a good. That leaves **42 resources**. Four fetched sources agree on the same 42:
- the [wiki.gg Resources](https://songsofsyx.wiki.gg/wiki/Resources) page, read through its API;
- a game-data extract made on 2026-01-17 for V70 ([schneiderlin/sos-mod `resources.edn`](https://github.com/schneiderlin/sos-mod/tree/main/output/wiki/data));
- [nobody0/syx-vis `data/resources.js`](https://github.com/nobody0/syx-vis/tree/main/data), auto-generated from the game files, February 2026;
- the `STORED_*` list in the modding guide [4rg0n race.md](https://github.com/4rg0n/songs-of-syx-mod-example/blob/main/doc/config/race.md), updated July 2026, after V71.

The uses below come from the recipes and building data in those extracts, plus the wiki.gg page for each resource. **[mod]** marks a fact taken from a mod's copy of the V71 game files ([Songs of Anbennar](https://github.com/Amazonys/Songs-of-Anbennar) `V71/assets/init/race/home`, commit "V71 Init"). It matches wiki.gg's statements but was not checked against an install. Goods such as glass, salt, rope, planks, gold and rice, which players mention, come from mods (for example Songs of Spirit). They are not in vanilla.

### 4a. The resources and their uses

| Category | Resource (made by) | Use in Syx |
|---|---|---|
| Food | Bread (Bakery: grain + wood or coal) | Food Stall food; Ration input |
| Food | Egg (Globdien Pasture) | food; keeps a long time |
| Food | Fish (Fishery) | food; Ration input; fed at the Amevia nursery |
| Food | Fruit (farm, orchard) | food; Shedeh input; fed at the Human and Tilapi nurseries |
| Food | Meat (pastures, Hunter) | food; Ration input; fed at the Garthimi nursery |
| Food | Mushroom (Mushroom Farm) | food |
| Food | Vegetable (Vegetable Farm) | food; Ration input; fed at the Cretonian nursery |
| Food | Ration (Rationmaker: bread, meat or fish + herb; fruit or vegetable + Shedeh) | army supply; the Asylum; also edible |
| Drink | Piva (Brewery: grain + pottery + coal) | the Tavern (Thirst need); army supply |
| Drink | Shedeh (Brewery: fruit + pottery + coal) | the Tavern; army supply; preserves Rations |
| Material | Wood (Woodcutter) | building; bakery fuel; charcoal; furniture; paper; bows; shields |
| Material | Stone (Stone Mine) | building; cut stone; makeshift spears and hammers |
| Material | Cut Stone (Masonry) | fancy buildings; house upgrades; most later upgrades |
| Material | Clay (Claypit) | pottery; consumed by the Laboratory (research); building; home furnishing |
| Material | Coal (Coal Mine, Charcoaler) | fuel for the bakery, brewery, smelter and smithy; consumed by the Bath |
| Material | Ore (Ore Mine) | metal |
| Material | Metal (Smelter: ore + coal) | tools, weapons, armour, jewelry, machinery; building |
| Material | Fibre (Cotton Farm, Onx Pasture) | fabric |
| Material | Fabric (Weaver) | clothes; consumed by the Hospital; building (Tavern, Library, Stage, Inn); home furnishing; the Embassy |
| Material | Leather (Auroch Pasture, Hunter) | clothes, leather armour, bows, shields; consumed by the Library (research) |
| Material | Furniture (Carpenter: wood) | building and upkeep of most rooms; house upgrades; home furnishing; machinery |
| Material | Pottery (Pottery: clay) | the brewery's jars; building (Food Stall, Market, Tavern, Inn); home furnishing |
| Material | Paper (Papermaker: wood) | consumed by the School and Administration; builds the Embassy |
| Material | Machinery (Mechanic: furniture + metal) | late room upgrades; catapults |
| Material | Gem (Gem Mine) | jewelry; posh building upgrades; Humans like them stored |
| Material | Sithilon (Sithilon Mine) | no practical use; Dondorians hoard it; the Embassy; Dondorian army supply |
| Material | Herb (Herb Farm) | Ration preservative; consumed by restaurants |
| Material | Opiate (Opiate Farm) | consumed by the Hospital (survival odds) |
| Material | Livestock (pastures) | stocks new pastures; logistics buildings; Tilapi home furnishing |
| Consumer | Clothes (Tailor: fabric or leather) | worn by citizens (warmth, standing); army supply |
| Consumer | Jewelry (Jeweller: gem + metal) | worn (nobles get the most standing); home furnishing; the Embassy |
| Consumer | Tool (Smithy: metal + coal) | equipped by workers for faster production |
| Military | Bow; Leather Armour; Plate Armour; Shield; Spear; Warhammer; Falcata; Flanx; War-Beast | soldiers' equipment, through army supply; the War-Beast is a mount |

### 4b. Compared with our goods

Our side is GATHER, MAKE and GOOD_TIER in `docs/production-chains.html`, plus the goods the designer added in D-1103 point 517.

| Syx resource | Our equivalent | Suggestion |
|---|---|---|
| Bread, Fish, Fruit, Meat, Mushroom, Vegetable | same | already have |
| Egg | eggs (point 517) | already have |
| Ration | preserved food, jerky (point 517) | covered |
| Piva, Shedeh | beer, wine | already have |
| Wood, Stone, Clay, Coal, Gem, Grain, Herb, Leather, Pottery | same (gems, herbs) | already have |
| Ore, Metal | iron ore, iron, steel | already have |
| Fibre, Fabric | flax, linen (wool, silk) | covered |
| Cut Stone | bricks (point 517) | covered |
| Paper | parchment, books (point 517) | covered |
| Clothes | basic clothes, winterwear (point 517), and the rest | already have |
| Jewelry | jewelry | already have |
| Tool | iron tools, steel tools | already have |
| Livestock | beasts | covered by beasts |
| **Furniture** | none (planks, woodenware) | **worth adding.** It is Syx's most-used made good. For us it could be a T2-T3 building material between planks and iron, and a furnishing toggle (Salon, Guild Hall) |
| **Machinery** | none (steel, steel tools) | **worth adding, optional:** a T4 building material ("mechanisms", from iron + planks) for late upgrades; it could also drive a siege battle item |
| Sithilon | none (gems) | not fitting the default company; at most a scenario good, a hoard ore for a dwarf scenario |
| Opiate | none | not fitting: the designer ruled "drug bad" (D-1103 point 336) |
| Bow, armours, Shield, Spear, Warhammer, Falcata, Flanx | relics (gear); practice weapons | not fitting: our gear is relics |
| War-Beast | beasts | covered by beasts; mounts are not a good for us |

### 4c. Species preferences

Syx gives each species its own goods in five places:

- **Foods.** Section 1 lists each species' foods. Meat is liked by 6 of the 8 species and eggs by 5. Fish is liked by Amevia, Argonosh, Cantor, Dondorians and Garthimi; fruit by Cretonians and Tilapi; bread by Humans and Cretonians; mushroom by Humans and Dondorians; vegetable by Cretonians and Amevia.
- **Drinks.** Dondorians want only Piva, and Tilapi only Shedeh. Every other species takes both. Both game extracts agree.
- **Stored goods.** Humans want gems stored in warehouses, about 2-3 per human (wiki.gg Gem). Dondorians want Sithilon stored, and their army supply uses it (wiki.gg Sithilon; syx-vis races).
- **Worn goods.** Clothes give citizens the most standing (7), and jewelry gives nobles the most (3) (syx-vis equipment).
- **Home furnishings [mod]:**
  - Humans: wood, furniture, fabric, jewelry and pottery.
  - Dondorians: stone, wood, furniture, fabric, cut stone and Sithilon.
  - Cretonians: wood, clay, furniture, fabric, pottery and gems.
  - Amevia: cut stone, fish, leather and furniture.
  - Tilapi: wood, leather, fabric, furniture, pottery and livestock (wiki.gg confirms the livestock).
  - Garthimi: clay and stone.
  - Cantor: cut stone and gems.
  - Argonosh: clay and cut stone.

  wiki.gg confirms in general terms that "some species" furnish their homes with clay or fabric.
- **Lesson for us.** Syx differentiates its peoples with the same shared goods, not exotic ones: which foods, which drink, and what goes in the home. Only one good, Sithilon, exists for a single species.

## 5. The final pass (2026-11-27, D-1103 point 545)

Two more agents read the complete goods lists, mostly through each wiki's API. Their full reports, with every game's list of goods we lack and the full map from each game's item to our good:
- [production-games-goods-final-A.md](production-games-goods-final-A.md): RimWorld and its DLCs, Against the Storm, Dwarf Fortress, Going Medieval and Kenshi.
- [production-games-goods-final-B.md](production-games-goods-final-B.md): Anno 1800, 1404 and 117, Farthest Frontier, Manor Lords, Foundation, Medieval Dynasty and Settlers: Rise of an Empire.

**Verdict: the 112-good set is complete.** Every staple of the genre maps to a good we have.

**The candidates and why they fail:**
- **Silver.** Six of the eight games in one pass, and three of the five in the other, have a precious metal. The designer removed silver in D-0300 ("remove silver"), and gold is our currency.
- **Bones.** Removed in D-0300 ("remove bones").
- **Tallow and wax.** Oil and honey stand for them.
- **Sausage.** Jerky.
- **Pie.** Meal or sweets.
- **Cider.** Wine.
- **Mortar and lime.** Stone and bricks.
- **War rations.** Preserved food.
- **Arrows.** Battle items are not goods (D-0993); an arrows battle item could draw planks and iron.
- **Banners and coffins.** Too narrow; no rule would use them.
- **Hay and animal feed, vinegar, waterskins, sleeping bags, plaster, pearls.** No use.

**What the games do suggest are recipes, not goods:**
- Oil rendered from meat, the games' tallow.
- Soap from oil and lye, its real recipe. Ours is oil and flowers.
- Basic clothes from wool, in four games.
- Preserved food from fruit and honey (jam).
- Dye from fruit (berries).
