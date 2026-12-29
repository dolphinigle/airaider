# Goods: the core document

**Every good of the game: what it is, and the words the player reads about it.** Asked for by the designer (D-1103 point 3655: "pls create a core goods document with its concept and flavor text"). 121 goods, made at 16 buildings, tiers I to IV. *All concepts and flavor texts here are Claude's, waiting for the designer.*

- **Edit the words in [goods.txt](goods.txt), never here:** this page is written from it by `python3 mock/doc.py`, run in [E-0731](../../experiments/E-0731-the-good-s-popup-for-v6-what-a-good-does-and-its-numbers/README.md). Tier, recipes and uses come from v5's goods (`v5/src/engine/data/ledger.json`, `battleItems.ts`).
- **Pictures:** the icons are E-0670's, all accepted ([concept-art.md](concept-art.md)). Ideas for goods of tier V: [t5-goods.md](t5-goods.md).
- **Where the player sees it:** the good's popup (E-0731): name, flavor text, the week's sum, every use.

## The words

- **Concept:** one plain sentence that says what the thing is. Whoever draws it, names it or writes about it starts there. It is not shown in the game.
- **Flavor text:** one short line, 4 to 10 words, that says a basic fact: what the good is, looks like or is for. No story, no joke, no people of the fort. The designer's own example sets the tone (D-1103 point 3660): flowers, "A veritable mix of colorful flowers". No full stop. It is shown under the good's name.
- No numbers in figures, no rules and no advice: what a good does stands beside it as data.
- A new good gets a line in goods.txt when it gets its recipe.

## What a good can do

| Kind | What the player gets |
|---|---|
| **Need** | A merc who gets it has more Morale, a thrall more Terror. Each stands in one building (the Mess Hall's food, the Tavern's drinks) |
| **Toggle** | A building that uses it up each week works better: more Effectiveness while it is on |
| **Quest** | The Arsenal makes a battle item of it, taken along on a quest |
| **Made into** | Another good takes it |
| **Building** | New rooms and higher tiers are built with it: at I wood, stone, clay and hides; at II planks, bricks, iron and furniture; at III also steel, glassware, rugs and velvet; at IV machinery, hardwood and luxury furniture as well |

## The goods

### Farm

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Vegetables** | I | Cabbages, carrots and whatever else the farmers pull out of the ground. | Fresh cabbages, carrots and other greens | gathered | **needs:** Vegetables (Mess Hall), Raw vegetables (Thrall Mess); **made into:** milk, meat, wool, bones, gruel, sugar, meal, preserved food |
| **Grain** | I | Ripe wheat, cut and tied in sheaves. | Ripe golden wheat, ready for the mill | gathered | **made into:** milk, meat, wool, bones, hats, gruel, bread, beer |
| **Flax** | I | Tall green stems whose fibres are spun into thread. | A tall plant with strong fibres for thread | gathered | **needs:** Scutching flax (Discipline Yard); **made into:** rope, linen, oil, parchment |
| **Fruit** | I | Apples and oranges from the fort's own trees. | A basket of ripe apples and oranges | gathered | **needs:** Fruit (Mess Hall); **made into:** silk, sweets, juice, wine |
| **Flowers** | I | Bright flowers grown in rows for their colour and scent. | A veritable mix of colorful flowers | gathered | **made into:** soap, fragrance, dye, acid, tea, opium, honey |
| **Smokeleaf** | I | Broad leaves, dried golden brown for smoking. | Broad brown leaves, dried for smoking | gathered | **needs:** Smokeleaf (Common Room); **made into:** pipeweed, sweet resin |
| **Mandrake** | IV | A fat root shaped like a little man, which screams when it is pulled up. | A magical root that screams when it is pulled up | growth serum | **toggles:** Mandrake Root (Apothecary); **made into:** elixir, dark essence |

### Pasture

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Eggs** | I | Fresh hen's eggs. | A basket of fresh hen's eggs | gathered | **toggles:** Egg Tempera (Atelier); **made into:** meal, bread |
| **Milk** | I | Fresh milk in a wooden pail. | A pail of fresh, creamy milk | vegetables or grain | **needs:** Milk (Tavern), Milk (Thrall Mess); **made into:** lotions, tea, cheese |
| **Meat** | II | Raw cuts from the butcher's table. | Raw meat, fresh from the butcher | vegetables or grain | **needs:** Meat (Mess Hall), Meat scraps (Thrall Mess); **toggles:** Feeding (Zoo); **made into:** beasts, jerky, roast |
| **Wool** | II | A sheep's coat, sheared, washed and rolled up. | Soft, warm wool from the fort's sheep | vegetables or grain | **needs:** Towels (Bathhouse); **made into:** cushions, basic clothes, hats, cloak, gloves, rugs |
| **Fertilizer** | II | Dung and straw, rotted down into rich black earth. | Rich, dark compost that makes plants grow | gathered | **toggles:** Compost (Garden), Fertilizing (Farm); **made into:** bombs, growth serum |
| **Bones** | II | Clean bones left over by the butcher. | A pile of clean animal bones | vegetables or grain | **toggles:** Bone Clubs (Pillory Hall); **made into:** growth serum, medicines, figurines |
| **Silk** | IV | Shining thread, spun by silkworms and woven into cloth. | Smooth, shining cloth spun by silkworms | fruit + soap | **toggles:** Silk Weaving (Tailor), Silk Bowstrings (Watchtower); **made into:** fine clothes, fine art |

### Hunter's Lodge

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Hides** | I | Raw animal skins, scraped and stretched to dry. | Raw animal skins, ready for tanning | gathered | **needs:** Blankets (Dormitory); **quest:** Padded jack; **made into:** rags, leather, fine clothes, parchment |
| **Herbs** | I | Thyme, sage and healing plants, tied in bunches. | A bundle of fragrant and healing plants | gathered | **needs:** Herbs (Infirmary), Herbs (Captive Yard); **made into:** salve, potion, roast, beer, mulled wine, charms, incense |
| **Fish** | I | River fish, caught with net and line. | Fresh fish, caught in the river | gathered | **needs:** Fish (Thrall Mess); **made into:** oil, soup, meal, preserved food |
| **Mushrooms** | I | Mushrooms from the forest floor, some for the pot and some for poison. | Wild mushrooms, both tasty and poisonous | gathered | **made into:** dye, acid, soup, meal, roast |
| **Beasts** | IV | Bears and other wild animals, caught alive and kept in cages. | Wild animals, caught alive | cages + meat | **needs:** Beasts (Discipline Yard); **toggles:** New Stock (Zoo) |

### Work Yard

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Wood** | I | Freshly cut logs. | Sturdy logs, freshly cut from the forest | gathered | **needs:** Hot bath (Bathhouse), Hauling wood (Discipline Yard); **toggles:** Firewood (Kitchen); **made into:** woodenware, planks, iron, lye, charms, games |
| **Water** | I | Clean water from the fort's well. | Clean, cool water from the well | gathered | **needs:** Water (Tavern), Water (Thrall Mess); **made into:** lye, gruel, soup, grog, holy water |
| **Sand** | I | Yellow river sand, sieved clean. | Fine yellow sand from the riverbank | gathered | **toggles:** Arena Sand (Colosseum); **made into:** glassware |
| **Clay** | I | Wet red clay from the riverbank. | Soft red clay, easy to shape | gathered | **made into:** bricks, pottery |
| **Bricks** | II | Clay blocks baked hard over coal. | Hard red bricks, baked in a kiln | clay + coal | **toggles:** Brick Battlements (Watchtower) |
| **Hardwood** | IV | Heavy, dark beams from very old trees. | Dark, heavy timber from very old trees | steel tools | **toggles:** Aged Casks (Brewery), Hardwood Pillories (Pillory Hall); **made into:** luxury furniture, fine armaments |

### Mine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Stone** | I | Square blocks of grey stone. | Solid grey blocks, cut for building | gathered | **needs:** Breaking stone (Discipline Yard); **quest:** Whetstone; **made into:** gems, runestones, figurines |
| **Ore** | I | Rough rock with rusty veins of iron in it. | Rough rock with iron inside | gathered | **made into:** iron |
| **Salt** | I | White salt, broken out of the rock and ground fine. | Fine white salt, dug out of the rock | gathered | **needs:** Salt scrub (Bathhouse); **toggles:** Salt Lick (Pasture); **quest:** Smelling salts; **made into:** cheese, jerky, preserved food, roast |
| **Coal** | II | Black, shiny coal that burns hotter than wood. | Black coal that burns long and hot | gathered | **toggles:** Coal Hearth (Smithy); **made into:** bricks, glassware, iron, steel, bombs, moonshine, ink |
| **Gems** | IV | Red, blue and green stones, cut and polished. | A sparkling handful of cut gemstones | stone + bombs | **toggles:** Crystal Grotto (Garden), Lapis Blue (Atelier); **made into:** frost essence, jewelry |

### Workshop

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Planks** | I | Logs sawn into straight, smooth boards. | Smooth, straight boards for building | wood | **needs:** Plank bunks (Dormitory); **made into:** furniture, practice weapons, iron tools, armaments, steel tools |
| **Rope** | I | Flax twisted into a thick, strong coil. | A thick coil of strong flax rope | flax | **needs:** Rope binds (Discipline Yard); **toggles:** Snares (Hunter's Lodge), Leashes (Training Pit); **quest:** Climbing rope; **made into:** machinery |
| **Woodenware** | II | Bowls, cups and spoons, carved from wood. | Simple bowls, cups and spoons made of wood | wood | **toggles:** Wooden Mortars (Apothecary); **made into:** pipeweed, mead, beer, wine |
| **Furniture** | II | Plain, sturdy chairs, tables and beds. | Sturdy wooden chairs, tables and beds | planks | **needs:** Furniture (Dormitory), Cots (Captive Yard) |
| **Practice weapons** | II | Blunt wooden swords with leather grips. | Blunt wooden weapons for safe training | planks + leather | **needs:** Cudgels (Discipline Yard); **toggles:** Sparring (Training Ground) |
| **Cushions** | III | Linen cases stuffed with wool. | Soft linen cushions, stuffed with wool | linen + wool | **needs:** Cushions (Dormitory), Cushions (Captive Yard); **made into:** luxury furniture |
| **Glassware** | III | Clear jugs, tumblers and flasks, blown from hot sand. | Clear glass jugs, cups and flasks | sand + lye + coal | **toggles:** Glassware (Alchemy Lab); **made into:** fragrance, potion, opium, lightning essence |
| **Luxury furniture** | IV | Carved hardwood chairs with velvet seats and golden trim. | Fine carved furniture with velvet seats | hardwood + cushions + velvet | **needs:** Luxury furniture (Dormitory); **toggles:** Grand Hall (Guild Hall) |

### Tailor

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Linen** | I | Cool white cloth, woven from flax. | Light, cool cloth woven from flax | flax | **needs:** Linen (Laundry); **made into:** cushions, basic clothes, velvet, fine clothes, armour, bandages |
| **Rags** | I | Torn scraps, good enough to patch, wipe or wear. | Scraps of torn cloth | hides | **needs:** Rags (Captive Yard) |
| **Leather** | I | Hides, tanned until they are smooth and tough. | Tough, smooth leather made from hides | hides | **toggles:** Whips (Torture Chamber); **made into:** practice weapons, boots, buckles, gloves, fine boots, armaments, books |
| **Hats** | I | Wide hats of straw or wool. | A selection of straw and woollen hats | grain or wool | **needs:** Hats (Laundry) |
| **Basic clothes** | II | Plain tunics and trousers. | Simple tunics and trousers for every day | linen or wool | **needs:** Basic clothes (Laundry); **toggles:** Vestments (Shrine) |
| **Boots** | II | Sturdy brown leather boots. | Sturdy leather boots for long walks | leather | **needs:** Boots (Laundry); **toggles:** Work Boots (Work Yard) |
| **Buckles** | III | Strong metal buckles on leather belts. | Strong metal buckles for belts and straps | leather + iron | **needs:** Buckles (Laundry); **toggles:** Book Clasps (Scriptorium); **made into:** fine boots |
| **Cloak** | III | A long, warm cloak with a hood. | A long, warm cloak with a hood | wool + oil or velvet | **needs:** Cloak (Laundry), Cloak (Captive Yard); **toggles:** Work Cloaks (Work Yard) |
| **Gloves** | III | Leather gloves, lined with wool. | Warm leather gloves with a wool lining | leather + wool | **needs:** Gloves (Laundry), Gloves (Captive Yard); **toggles:** Smith's Gloves (Smithy) |
| **Velvet** | III | Soft, heavy cloth, dyed a deep purple. | Soft, heavy cloth in deep purple | linen + dye | **needs:** Velvet drapes (Dormitory); **toggles:** Velvet Banners (Guild Hall); **made into:** luxury furniture, cloak |
| **Fine clothes** | IV | A silk doublet with golden buttons and a fur collar. | Elegant silk clothes with golden buttons | silk + linen + hides | **needs:** Fine clothes (Laundry) |
| **Fine boots** | IV | Tall black boots with golden buckles. | Tall, polished boots with golden buckles | leather + buckles + dye | **needs:** Fine boots (Laundry); **toggles:** Hobnailed Boots (Work Yard) |

### Smithy

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Iron** | I | Bars of dark grey iron. | Solid bars of dark grey iron | ore + wood or ore + coal | **toggles:** Branding Irons (Pillory Hall); **made into:** buckles, iron tools, chains, armaments, steel |
| **Iron tools** | II | Hammers, tongs and saws of iron. | Hammers, tongs and saws made of iron | iron + planks | **toggles:** Iron Tools (Workshop) |
| **Chains** | II | Heavy chains of thick iron links. | Heavy chains with thick iron links | iron | **needs:** Chains (Discipline Yard); **toggles:** Shackles (Broker's Hall); **made into:** cages, armour |
| **Cages** | III | Square cages of thick iron bars. | Strong metal cages for beasts and prisoners | steel + chains | **needs:** Cages (Discipline Yard); **toggles:** Enclosures (Zoo), Punishment Cages (Broker's Hall); **made into:** beasts |
| **Armaments** | III | Iron swords, spears and shields. | Iron swords, spears and shields | iron + planks + leather | **toggles:** Weapon Racks (Armory), Weapons Drill (Training Pit); **made into:** fine armaments |
| **Steel** | III | Iron made hard and bright with coal and a very hot fire. | Bright metal, harder and stronger than iron | iron + coal | **toggles:** Steel-Tipped Arrows (Tournament Grounds); **made into:** cages, steel tools, armour, machinery, fine armaments |
| **Steel tools** | IV | Saws, chisels and traps of steel. | Sharp, lasting tools made of steel | steel + planks | **needs:** Steel irons (Discipline Yard); **toggles:** Steel Traps (Hunter's Lodge); **made into:** hardwood |
| **Armour** | IV | A polished steel breastplate, made to measure. | A strong suit of polished steel | steel + chains + linen | **needs:** Armour stands (Dormitory); **toggles:** Armour Fittings (Armory), Armoured Drill (Training Ground) |
| **Machinery** | IV | Gears, winches and wheels that do heavy work. | Gears, winches and wheels for heavy work | steel + rope + oil | **toggles:** Hoists (Mine); **made into:** lightning essence |
| **Fine armaments** | IV | Masterly blades with golden hilts. | Masterfully made weapons with golden hilts | armaments + steel + hardwood | **toggles:** Champions' Arms (Tournament Grounds), Masterwork Drill (Training Pit) |

### Alchemy Lab

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Oil** | I | Golden oil, pressed from fish or flax. | Golden oil for lamps, hinges and blades | fish or flax | **toggles:** Oiling (Armory); **made into:** cloak, machinery, soap, lotions, salve, ink, fine art |
| **Lye** | II | A sharp wash of wood ash and water that eats away dirt. | A harsh liquid used for cleaning and making soap | wood + water | **needs:** Lye wash (Bathhouse), Scrubbing the yard (Discipline Yard); **toggles:** Fulling (Tailor); **made into:** glassware, soap, dye |
| **Soap** | III | Pink bars that smell of flowers. | Pink bars of soap that smell of flowers | oil + lye + flowers | **needs:** Soap (Bathhouse), Soap (Captive Yard); **toggles:** Scouring (Tailor); **made into:** silk |
| **Bombs** | III | Round black pots packed with blasting powder. | Round black pots full of blasting powder | pottery + coal + fertilizer | **toggles:** Blasting (Mine), Signal Fires (Watchtower); **quest:** Shrapnel Bomb, Spirit Bomb, Dark Bomb, Blinding smoke; **made into:** gems, fire essence |
| **Dye** | III | Pots of red, blue and yellow colour. | Bright colors for cloth, paint and ink | flowers + lye or mushrooms + lye | **toggles:** Pigments (Atelier); **made into:** velvet, fine boots, figurines, fine art |
| **Acid** | III | A yellow-green liquid that eats through nearly everything. | A dangerous liquid that eats through metal | flowers + moonshine or mushrooms + moonshine | **needs:** Acid burns (Discipline Yard); **toggles:** Weed Killer (Farm), Acid Drip (Torture Chamber); **quest:** Coating: Venom, Coating: Corrosive, Coating: Soulbane, Coating: Melting |
| **Fragrance** | IV | Fine perfume in a cut-glass bottle. | A bottle of fine, flowery perfume | flowers + moonshine + glassware | **needs:** Perfume (Bathhouse); **toggles:** Perfumed Rooms (Salon) |
| **Growth serum** | IV | A green brew that makes plants shoot up overnight. | A green brew that makes plants grow overnight | fertilizer + bones + mana | **toggles:** Growth Serum (Farm); **made into:** mandrake |
| **Elixir** | IV | A shining golden drink, the best the alchemists can brew. | A golden drink of great magical power | mandrake + potion + honey | **needs:** Elixir (Infirmary); **toggles:** Arena Elixirs (Colosseum); **quest:** Chilling elixir |

### Apothecary

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Bandages** | I | Rolls of clean linen strips. | Clean rolls of linen for dressing wounds | linen | **needs:** Bandages (Infirmary); **made into:** medicines |
| **Salve** | II | Green ointment for cuts and bruises. | A green ointment for cuts and bruises | herbs + oil | **needs:** Salve (Infirmary), Salve (Captive Yard); **quest:** Healing draught; **made into:** lotions |
| **Pipeweed** | II | Cut smokeleaf and a long wooden pipe to smoke it in. | Fine cut smokeleaf for the pipe | smokeleaf + woodenware | **needs:** Pipeweed (Common Room) |
| **Potion** | III | A small bottle of red healing potion. | A red potion that heals wounds | herbs + mana + glassware | **needs:** Potion (Infirmary), Potion (Captive Yard); **toggles:** Brewed Reagents (Mage Tower); **made into:** elixir, medicines |
| **Sweet resin** | III | A dark, sticky lump of smokeleaf and honey, smoked for fun. | A sticky lump of smokeleaf and honey for smoking | smokeleaf + honey | **needs:** Sweet resin (Common Room); **toggles:** Altar Fire (Shrine); **made into:** opium, incense |
| **Lotions** | IV | Thick, soft cream for dry skin and tired hands. | Smooth, scented creams for the skin | milk + honey + oil + salve | **needs:** Lotions (Bathhouse); **toggles:** Holy Unguents (Shrine) |
| **Medicines** | IV | A healer's box of pills, drops and dressings. | Pills, drops and dressings for the sick | bandages + bones + potion | **needs:** Medicines (Infirmary), Medicines (Captive Yard) |
| **Tea** | IV | Dried flowers, brewed hot, with milk, honey and sugar. | A hot, calming drink of dried flowers | flowers + sugar + honey + milk | **toggles:** Tea Clippers (Port) |
| **Opium** | IV | The dried milk of poppies, which takes away pain and sense alike. | A strong drug that dulls all pain | sweet resin + glassware + flowers | **needs:** Opium den (Common Room); **toggles:** Opium Haze (Broker's Hall); **made into:** dark essence |

### Kitchen

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Gruel** | I | A bowl of grey, watery porridge. | A plain bowl of thin, grey porridge | grain + water or vegetables + water | **needs:** Gruel (Thrall Mess); **toggles:** Mash (Pasture) |
| **Soup** | II | A steaming bowl of whatever came in that day. | A steaming bowl of hearty soup | fish + water or mushrooms + water | **made into:** feast |
| **Sugar** | II | White sugar, boiled out of beets. | Sweet white sugar made from beets | vegetables | **toggles:** Priming Sugar (Brewery); **made into:** tea, sweets, grog, liqueur |
| **Meal** | II | A hot plate with an egg, a fish and something green. | A simple, hot plate of food | vegetables + eggs + fish or vegetables + mushrooms + fish or vegetables + eggs + mushrooms or eggs + fish + mushrooms | **needs:** Meal (Mess Hall), Meal (Thrall Mess); **made into:** feast |
| **Bread** | III | Round loaves with a thick crust. | Round, crusty loaves, fresh from the oven | grain + eggs | **needs:** Bread (Mess Hall), Bread (Thrall Mess); **toggles:** Bread Starter (Brewery); **made into:** sweets |
| **Cheese** | III | Yellow wheels of cheese, ripened on a shelf. | Large yellow wheels of ripe cheese | milk + salt | **needs:** Cheese (Thrall Mess); **made into:** sweets |
| **Jerky** | III | Strips of salted meat, dried hard. | Strips of dried and salted meat | meat + salt | **needs:** Jerky (Mess Hall); **toggles:** Trail Rations (Hunter's Lodge); **made into:** feast |
| **Preserved food** | III | Vegetables and fish, salted down in sealed jars. | Salted food that keeps for months | fish + salt + pottery or vegetables + salt + pottery | **needs:** Preserved food (Mess Hall), Preserved food (Thrall Mess); **toggles:** Salted Cargo (Port); **made into:** feast |
| **Feast** | IV | A roast bird, full dishes and enough for everybody. | A grand table with food for everybody | meal + soup + jerky or meal + soup + preserved food | **needs:** Feast (Mess Hall) |
| **Roast** | IV | A leg of meat, browned slowly over the fire. | A juicy joint of meat, roasted over the fire | meat + salt + herbs + mushrooms | **needs:** Roast (Mess Hall), Roast reward (Thrall Mess) |
| **Sweets** | IV | Fruit tarts with cream on top. | Small fruit tarts with cream on top | bread + cheese + sugar + fruit | **needs:** Sweets (Mess Hall) |

### Brewery

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Juice** | I | Freshly pressed fruit juice. | Sweet juice from freshly pressed fruit | fruit | **needs:** Juice (Tavern); **made into:** liqueur |
| **Grog** | II | Cheap sugar spirit, thinned with water. | Cheap, strong spirit mixed with water | sugar + water | **needs:** Grog (Tavern), Grog (Thrall Mess); **toggles:** Grog Rations (Mine); **made into:** moonshine |
| **Mead** | II | Golden honey wine, served in a horn. | A sweet golden wine made from honey | honey + woodenware | **needs:** Mead (Tavern); **toggles:** Mead Tents (Tournament Grounds); **made into:** moonshine |
| **Beer** | III | Beer brewed from grain and herbs, with a head of white foam. | A foaming mug of fresh beer | grain + herbs + woodenware | **needs:** Beer (Tavern), Beer (Thrall Mess); **toggles:** Beer Stands (Colosseum) |
| **Wine** | III | Dark red wine, kept in the cellar. | Dark red wine from the cellar | fruit + woodenware | **needs:** Wine (Tavern), Wine (Thrall Mess); **toggles:** Wine Tastings (Salon), Diplomatic Wine (Embassy); **made into:** mulled wine |
| **Moonshine** | III | Clear spirit, strong enough to burn. | A clear and very strong home-made spirit | grog + coal or mead + coal | **needs:** Wound wash (Infirmary); **toggles:** Tinctures (Apothecary); **made into:** fragrance, acid, liqueur, fire essence |
| **Mulled wine** | IV | Red wine, warmed with honey and herbs. | Hot red wine with honey and herbs | wine + honey + herbs | **needs:** Mulled wine (Tavern) |
| **Liqueur** | IV | Sweet, strong amber liquor for small glasses. | A sweet, strong drink for small glasses | moonshine + juice + sugar | **needs:** Liqueur (Tavern) |

### Shrine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Honey** | I | Golden honey from the Shrine's own hives. | Thick golden honey from the Shrine's hives | flowers | **toggles:** Wax Seals (Alchemy Lab); **made into:** elixir, lotions, sweet resin, tea, mead, mulled wine, candles |
| **Charms** | II | Small wooden charms on knotted red cords. | Small wooden charms that bring good luck | wood + herbs | **toggles:** Sailor Charms (Port); **quest:** Withering rite, Null ward, Vigil charm; **made into:** holy water |
| **Candles** | II | Cream-coloured candles of beeswax. | Long-burning candles made of beeswax | honey | **needs:** Candles (Infirmary), Candles (Captive Yard); **toggles:** Candlelight (Scriptorium) |
| **Incense** | III | Sticks of resin and herbs that burn with sweet smoke. | Fragrant sticks that burn with sweet smoke | sweet resin + herbs | **needs:** Incense (Bathhouse); **made into:** spirit essence |
| **Holy water** | III | Clear water, blessed by the priests. | Clear water, blessed by the priests | water + charms | **needs:** Holy water (Infirmary); **made into:** spirit essence, tomes |
| **Spirit essence** | IV | The light of a good spirit in a jar, shaped like a small white dove. | The white light of a good spirit | holy water + incense + mana | **needs:** Spirit essence (Infirmary); **toggles:** Blessed Herd (Pasture); **quest:** Turn undead scroll |

### Mage Tower

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Mana** | I | Raw magic in the shape of a cool blue flame. | Pure magic in the form of a blue flame | gathered | **made into:** growth serum, potion, spirit essence, runestones, magic scrolls, lightning essence, frost essence, fire essence, dark essence |
| **Runestones** | II | Round stones, each carved with one glowing rune. | Smooth stones with glowing magic runes | stone + mana | **toggles:** Runestone Hall (Museum); **made into:** frost essence, jewelry |
| **Magic scrolls** | III | A spell written out, ready to be read aloud once. | Written spells that work only once | parchment + ink + mana | **quest:** Fire ward scroll, Frost ward scroll, Storm ward scroll, Turn undead scroll; **made into:** tomes |
| **Lightning essence** | IV | A bolt of lightning, caught in a jar. | A bolt of lightning, trapped in a jar | machinery + glassware + mana | **toggles:** Lightning Lathes (Workshop), Shock (Torture Chamber) |
| **Frost essence** | IV | A crystal of endless cold, kept in a jar. | Endless cold, trapped in a jar | gems + runestones + mana | **needs:** Iced drinks (Tavern), Cooling compresses (Captive Yard); **toggles:** Ice Cellar (Kitchen); **quest:** Chilling elixir |
| **Fire essence** | IV | A flame that needs no wood, kept in a jar. | A flame that never goes out | bombs + moonshine + mana | **needs:** Steam room (Bathhouse), Brands (Discipline Yard); **toggles:** Fire Forge (Smithy); **quest:** Coating: Melting |
| **Dark essence** | IV | A swirl of darkness, kept in a jar. | Living darkness, trapped in a jar | mandrake + opium + mana | **needs:** Dark rites (Discipline Yard); **toggles:** Catalysts (Alchemy Lab); **quest:** Blinding smoke |

### Scriptorium

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Parchment** | I | Thin sheets of scraped skin or pressed flax to write on. | Thin, strong sheets for writing on | hides or flax | **needs:** Privy paper (Bathhouse); **toggles:** Copying (Library), Blueprints (Workshop); **quest:** Map; **made into:** magic scrolls, books, games, art |
| **Ink** | II | Black ink of soot and oil. | Deep black ink for pen and brush | coal + oil | **needs:** Ink marks (Discipline Yard); **toggles:** Scribed Sigils (Mage Tower), Sealed Letters (Embassy); **made into:** magic scrolls, books, art |
| **Books** | III | Written pages, bound in red leather. | Handwritten books, bound in red leather | parchment + ink + leather | **needs:** Reading nights (Common Room); **toggles:** Reading Room (Library), Manuals (Training Ground); **made into:** tomes |
| **Tomes** | IV | Huge spell books with an eye on the cover. | Huge, heavy books full of powerful spells | books + magic scrolls + holy water | **needs:** Magicians (Common Room); **toggles:** Arcane Archive (Library), Spellbooks (Mage Tower) |

### Atelier

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Games** | I | Dice, cards and boards for the evening. | Dice, cards and board games | parchment + wood | **needs:** Games (Common Room); **toggles:** Gaming Tables (Salon) |
| **Rugs** | II | Thick woollen rugs with bright stripes. | Thick woollen rugs with bright stripes | wool | **needs:** Sleeping rugs (Captive Yard); **toggles:** Carpets (Guild Hall) |
| **Art** | II | Ink drawings of hills, ships and faces. | Ink drawings of ships, hills and faces | parchment + ink | **needs:** Art (Common Room); **toggles:** Sketches (Museum) |
| **Pottery** | II | Clay jugs, bowls and pots, fired red. | Red clay jugs, bowls and pots | clay | **needs:** Chamber pots (Captive Yard); **toggles:** Crockery (Kitchen); **made into:** bombs, preserved food |
| **Figurines** | III | Small painted knights and animals. | Small painted figures of knights and animals | stone + dye or bones + dye | **needs:** Figurines (Common Room); **toggles:** Statuary (Garden) |
| **Jewelry** | IV | Golden rings and chains set with gems. | Golden rings and necklaces set with gems | gems + runestones | **needs:** Jewelry (Laundry); **toggles:** Jeweled Covers (Scriptorium), Gifts of State (Embassy) |
| **Fine art** | IV | Oil paintings in golden frames. | Beautiful oil paintings in golden frames | silk + dye + oil | **needs:** Fine art (Common Room); **toggles:** Portrait Gallery (Museum) |
