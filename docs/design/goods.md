# Goods: the core document

**Every good of the game: what it is, and the words the player reads about it.** Asked for by the designer (D-1103 point 3655: "pls create a core goods document with its concept and flavor text"). 121 goods, made at 16 buildings, tiers I to IV. *All concepts and flavor texts here are Claude's, waiting for the designer.*

- **Edit the words in [goods.txt](goods.txt), never here:** this page is written from it by `python3 mock/doc.py`, run in [E-0731](../../experiments/E-0731-the-good-s-popup-for-v6-what-a-good-does-and-its-numbers/README.md). Tier, recipes and uses come from v5's goods (`v5/src/engine/data/ledger.json`, `battleItems.ts`).
- **Pictures:** the icons are E-0670's, all accepted ([concept-art.md](concept-art.md)). Ideas for goods of tier V: [t5-goods.md](t5-goods.md).
- **Where the player sees it:** the good's popup (E-0731): name, flavor text, the week's sum, every use.

## The words

- **Concept:** one plain sentence that says what the thing is. Whoever draws it, names it or writes about it starts there. It is not shown in the game.
- **Flavor text:** one or two short, plain sentences, 13 to 26 words, about how people in the fort live with the thing: who makes it, who steals it, what goes wrong. It is shown under the good's name.
- It makes sense at once, fits any company at any time, and names nobody. No numbers in figures, no rules and no advice: what a good does stands beside it as data.
- A new good gets a line in goods.txt when it gets its recipe. The rules of good writing: [prompts.md](prompts.md), Part 1.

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
| **Vegetables** | I | Cabbages, carrots and whatever else the farmers pull out of the ground. | Some of the company hide the cabbage under their bread. The cook has learned to look there. | gathered | **needs:** Vegetables (Mess Hall), Raw vegetables (Thrall Mess); **made into:** milk, meat, wool, bones, gruel, sugar, meal, preserved food |
| **Grain** | I | Ripe wheat, cut and tied in sheaves. | The bakers want it for bread and the brewers want it for beer. On harvest day both are waiting at the barn door. | gathered | **made into:** milk, meat, wool, bones, hats, gruel, bread, beer |
| **Flax** | I | Tall green stems whose fibres are spun into thread. | It has pretty blue flowers for a week. Then it is soaked, beaten and combed until it looks like an old man's beard. | gathered | **needs:** Scutching flax (Discipline Yard); **made into:** rope, linen, oil, parchment |
| **Fruit** | I | Apples and oranges from the fort's own trees. | The best apples always hang on the branch nobody can reach. Somebody climbs up anyway. | gathered | **needs:** Fruit (Mess Hall); **made into:** silk, sweets, juice, wine |
| **Flowers** | I | Bright flowers grown in rows for their colour and scent. | Nobody admits to picking them for their own room, yet there is a gap in every row. | gathered | **made into:** soap, fragrance, dye, acid, tea, opium, honey |
| **Smokeleaf** | I | Broad leaves, dried golden brown for smoking. | The leaves hang in the barn until they are dry. It smells so good in there that people find reasons to walk past. | gathered | **needs:** Smokeleaf (Common Room); **made into:** pipeweed, sweet resin |
| **Mandrake** | IV | A fat root shaped like a little man, which screams when it is pulled up. | The farmers stuff wool in their ears, count to three and pull. The rest of the fort gets no warning. | growth serum | **toggles:** Mandrake Root (Apothecary); **made into:** elixir, dark essence |

### Pasture

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Eggs** | I | Fresh hen's eggs. | The brown hen pecks everybody who reaches under her. New recruits are always sent to her first. | gathered | **toggles:** Egg Tempera (Atelier); **made into:** meal, bread |
| **Milk** | I | Fresh milk in a wooden pail. | A full pail has to cross the whole yard without spilling. The cats walk along, just in case. | vegetables or grain | **needs:** Milk (Tavern), Milk (Thrall Mess); **made into:** lotions, tea, cheese |
| **Meat** | II | Raw cuts from the butcher's table. | The butcher hangs it up high. The dogs sit underneath and look as hungry as they can. | vegetables or grain | **needs:** Meat (Mess Hall), Meat scraps (Thrall Mess); **toggles:** Feeding (Zoo); **made into:** beasts, jerky, roast |
| **Wool** | II | A sheep's coat, sheared, washed and rolled up. | The sheep sulk for a day after the shearing. Then they notice how cool it is and start eating again. | vegetables or grain | **needs:** Towels (Bathhouse); **made into:** cushions, basic clothes, hats, cloak, gloves, rugs |
| **Fertilizer** | II | Dung and straw, rotted down into rich black earth. | It is carted out at dawn, before anybody has had breakfast. The company voted for that. | gathered | **toggles:** Compost (Garden), Fertilizing (Farm); **made into:** bombs, growth serum |
| **Bones** | II | Clean bones left over by the butcher. | They are boiled, scrubbed and sorted by size. The dogs get one each and always come back to ask for a second. | vegetables or grain | **toggles:** Bone Clubs (Pillory Hall); **made into:** growth serum, medicines, figurines |
| **Silk** | IV | Shining thread, spun by silkworms and woven into cloth. | The silkworms spin it in the dark. Their keepers go on tiptoe and whisper, though the worms have never complained. | fruit + soap | **toggles:** Silk Weaving (Tailor), Silk Bowstrings (Watchtower); **made into:** fine clothes, fine art |

### Hunter's Lodge

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Hides** | I | Raw animal skins, scraped and stretched to dry. | Fresh hides smell, so the hunters dry them behind the Lodge. When the wind turns, everybody shuts their windows. | gathered | **needs:** Blankets (Dormitory); **quest:** Padded jack; **made into:** rags, leather, fine clothes, parchment |
| **Herbs** | I | Thyme, sage and healing plants, tied in bunches. | The hunters know which leaves close a wound and which ones only look like them. Nobody else is allowed to pick. | gathered | **needs:** Herbs (Infirmary), Herbs (Captive Yard); **made into:** salve, potion, roast, beer, mulled wine, charms, incense |
| **Fish** | I | River fish, caught with net and line. | The biggest one got away again. What is in the basket will do nicely for supper. | gathered | **needs:** Fish (Thrall Mess); **made into:** oil, soup, meal, preserved food |
| **Mushrooms** | I | Mushrooms from the forest floor, some for the pot and some for poison. | The brown ones go to the cook and the red ones to the alchemists. It is important not to mix up the baskets. | gathered | **made into:** dye, acid, soup, meal, roast |
| **Beasts** | IV | Bears and other wild animals, caught alive and kept in cages. | You push the meat through the bars and pull your hand back quickly. The bear is always faster than you think. | cages + meat | **needs:** Beasts (Discipline Yard); **toggles:** New Stock (Zoo) |

### Work Yard

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Wood** | I | Freshly cut logs. | Most people's first job in the fort is splitting logs. Their first blisters come the same day. | gathered | **needs:** Hot bath (Bathhouse), Hauling wood (Discipline Yard); **toggles:** Firewood (Kitchen); **made into:** woodenware, planks, iron, lye, charms, games |
| **Water** | I | Clean water from the fort's well. | The well is deep and the bucket is heavy. It tastes best on a hot day, when you have pulled it up yourself. | gathered | **needs:** Water (Tavern), Water (Thrall Mess); **made into:** lye, gruel, soup, grog, holy water |
| **Sand** | I | Yellow river sand, sieved clean. | It is shovelled out of the river and carted home. A good part of it arrives in the diggers' boots. | gathered | **toggles:** Arena Sand (Colosseum); **made into:** glassware |
| **Clay** | I | Wet red clay from the riverbank. | It sticks to the spade, to the cart and to the digger. Whoever brings in a load goes straight to the bath. | gathered | **made into:** bricks, pottery |
| **Bricks** | II | Clay blocks baked hard over coal. | Nearly all of them come out of the kiln straight. The crooked ones became the garden path. | clay + coal | **toggles:** Brick Battlements (Watchtower) |
| **Hardwood** | IV | Heavy, dark beams from very old trees. | An iron saw goes blunt on it. Even with steel, one trunk keeps two people busy all morning. | steel tools | **toggles:** Aged Casks (Brewery), Hardwood Pillories (Pillory Hall); **made into:** luxury furniture, fine armaments |

### Mine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Stone** | I | Square blocks of grey stone. | The miners cut the blocks square down in the mine. That way they do not have to carry the waste up the ladder. | gathered | **needs:** Breaking stone (Discipline Yard); **quest:** Whetstone; **made into:** gems, runestones, figurines |
| **Ore** | I | Rough rock with rusty veins of iron in it. | Dry, it looks like any other rock. The miners splash water on the wall and dig where it turns red. | gathered | **made into:** iron |
| **Salt** | I | White salt, broken out of the rock and ground fine. | It keeps the meat good all winter. The cows would lick up the whole sack if somebody left the door open. | gathered | **needs:** Salt scrub (Bathhouse); **toggles:** Salt Lick (Pasture); **quest:** Smelling salts; **made into:** cheese, jerky, preserved food, roast |
| **Coal** | II | Black, shiny coal that burns hotter than wood. | The miners come up black from head to foot. When they laugh, you see the teeth first. | gathered | **toggles:** Coal Hearth (Smithy); **made into:** bricks, glassware, iron, steel, bombs, moonshine, ink |
| **Gems** | IV | Red, blue and green stones, cut and polished. | Out of the rock they look like dirty gravel. Nobody believes the miner until the first one is polished. | stone + bombs | **toggles:** Crystal Grotto (Garden), Lapis Blue (Atelier); **made into:** frost essence, jewelry |

### Workshop

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Planks** | I | Logs sawn into straight, smooth boards. | The straight ones are always taken first. Whoever comes late builds a crooked shelf. | wood | **needs:** Plank bunks (Dormitory); **made into:** furniture, practice weapons, iron tools, armaments, steel tools |
| **Rope** | I | Flax twisted into a thick, strong coil. | The rope makers walk backwards down the whole yard, twisting as they go. Everybody else has to step over it. | flax | **needs:** Rope binds (Discipline Yard); **toggles:** Snares (Hunter's Lodge), Leashes (Training Pit); **quest:** Climbing rope; **made into:** machinery |
| **Woodenware** | II | Bowls, cups and spoons, carved from wood. | Nobody has ever broken one by throwing it. Several people in the company have tried. | wood | **toggles:** Wooden Mortars (Apothecary); **made into:** pipeweed, mead, beer, wine |
| **Furniture** | II | Plain, sturdy chairs, tables and beds. | The joiner now makes every chair strong enough for somebody in full armour. The older ones broke and ended up as firewood. | planks | **needs:** Furniture (Dormitory), Cots (Captive Yard) |
| **Practice weapons** | II | Blunt wooden swords with leather grips. | They cannot cut, but they leave good bruises. People compare them at supper. | planks + leather | **needs:** Cudgels (Discipline Yard); **toggles:** Sparring (Training Ground) |
| **Cushions** | III | Linen cases stuffed with wool. | There are never enough of them. Whoever has a good one takes it along when they get up. | linen + wool | **needs:** Cushions (Dormitory), Cushions (Captive Yard); **made into:** luxury furniture |
| **Glassware** | III | Clear jugs, tumblers and flasks, blown from hot sand. | The glass blower asks for a quiet workshop. Somebody always slams the door. | sand + lye + coal | **toggles:** Glassware (Alchemy Lab); **made into:** fragrance, potion, opium, lightning essence |
| **Luxury furniture** | IV | Carved hardwood chairs with velvet seats and golden trim. | People sit down in it for a moment and wake up the next morning. The carver begs them to take their boots off first. | hardwood + cushions + velvet | **needs:** Luxury furniture (Dormitory); **toggles:** Grand Hall (Guild Hall) |

### Tailor

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Linen** | I | Cool white cloth, woven from flax. | It is laid out on the grass to bleach in the sun. The weavers spend half the day chasing the geese off it. | flax | **needs:** Linen (Laundry); **made into:** cushions, basic clothes, velvet, fine clothes, armour, bandages |
| **Rags** | I | Torn scraps, good enough to patch, wipe or wear. | They are what is left when the tailor has taken the good pieces. They still patch a trouser knee. | hides | **needs:** Rags (Captive Yard) |
| **Leather** | I | Hides, tanned until they are smooth and tough. | Tanning takes weeks and stinks the whole time. The finished leather smells so good that people forgive the tanner. | hides | **toggles:** Whips (Torture Chamber); **made into:** practice weapons, boots, buckles, gloves, fine boots, armaments, books |
| **Hats** | I | Wide hats of straw or wool. | The brim keeps off the sun and the rain. It also catches the wind, so somebody is usually chasing one across the yard. | grain or wool | **needs:** Hats (Laundry) |
| **Basic clothes** | II | Plain tunics and trousers. | One size is supposed to fit everybody. The orcs and the elves have both complained. | linen or wool | **needs:** Basic clothes (Laundry); **toggles:** Vestments (Shrine) |
| **Boots** | II | Sturdy brown leather boots. | New ones pinch for a week. After that their owner would not sell them for gold. | leather | **needs:** Boots (Laundry); **toggles:** Work Boots (Work Yard) |
| **Buckles** | III | Strong metal buckles on leather belts. | A knotted belt comes undone when you run. The tailor saw somebody lose their trousers that way and has made buckles ever since. | leather + iron | **needs:** Buckles (Laundry); **toggles:** Book Clasps (Scriptorium); **made into:** fine boots |
| **Cloak** | III | A long, warm cloak with a hood. | It is a coat in the rain and a blanket at night. Nobody goes on the road without one. | wool + oil or velvet | **needs:** Cloak (Laundry), Cloak (Captive Yard); **toggles:** Work Cloaks (Work Yard) |
| **Gloves** | III | Leather gloves, lined with wool. | They are made in pairs and lost one at a time. The tailor keeps a whole box of left ones. | leather + wool | **needs:** Gloves (Laundry), Gloves (Captive Yard); **toggles:** Smith's Gloves (Smithy) |
| **Velvet** | III | Soft, heavy cloth, dyed a deep purple. | Everybody who passes has to stroke it. The tailor keeps the best bolts on the top shelf now. | linen + dye | **needs:** Velvet drapes (Dormitory); **toggles:** Velvet Banners (Guild Hall); **made into:** luxury furniture, cloak |
| **Fine clothes** | IV | A silk doublet with golden buttons and a fur collar. | The mercs grumble that the collar is too tight. They stop when somebody says how good they look. | silk + linen + hides | **needs:** Fine clothes (Laundry) |
| **Fine boots** | IV | Tall black boots with golden buckles. | They are polished until you can see your face in them. Their owner walks around every puddle. | leather + buckles + dye | **needs:** Fine boots (Laundry); **toggles:** Hobnailed Boots (Work Yard) |

### Smithy

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Iron** | I | Bars of dark grey iron. | The smith hits each bar and listens. A good one rings, and a bad one goes back into the fire. | ore + wood or ore + coal | **toggles:** Branding Irons (Pillory Hall); **made into:** buckles, iron tools, chains, armaments, steel |
| **Iron tools** | II | Hammers, tongs and saws of iron. | Each tool has its own hook on the wall. When a hook is empty, the smith goes from door to door. | iron + planks | **toggles:** Iron Tools (Workshop) |
| **Chains** | II | Heavy chains of thick iron links. | Every link is closed by hand and then pulled hard, to be sure. A long one takes four people to carry. | iron | **needs:** Chains (Discipline Yard); **toggles:** Shackles (Broker's Hall); **made into:** cages, armour |
| **Cages** | III | Square cages of thick iron bars. | The smith climbs into every new cage and shakes the bars. The door fell shut once, so now somebody waits outside with the key. | steel + chains | **needs:** Cages (Discipline Yard); **toggles:** Enclosures (Zoo), Punishment Cages (Broker's Hall); **made into:** beasts |
| **Armaments** | III | Iron swords, spears and shields. | They hang in rows, sharpened and oiled. People come by to choose a favourite long before there is a fight. | iron + planks + leather | **toggles:** Weapon Racks (Armory), Weapons Drill (Training Pit); **made into:** fine armaments |
| **Steel** | III | Iron made hard and bright with coal and a very hot fire. | The same bar goes back into the fire again and again. When it finally comes out bright, the smith sits down for a beer. | iron + coal | **toggles:** Steel-Tipped Arrows (Tournament Grounds); **made into:** cages, steel tools, armour, machinery, fine armaments |
| **Steel tools** | IV | Saws, chisels and traps of steel. | They cut what iron only scratches. The smith lends them out and writes down who has which. | steel + planks | **needs:** Steel irons (Discipline Yard); **toggles:** Steel Traps (Hunter's Lodge); **made into:** hardwood |
| **Armour** | IV | A polished steel breastplate, made to measure. | Each one is fitted to one person. After a winter of good meals, some have to be fitted again. | steel + chains + linen | **needs:** Armour stands (Dormitory); **toggles:** Armour Fittings (Armory), Armoured Drill (Training Ground) |
| **Machinery** | IV | Gears, winches and wheels that do heavy work. | The gears turn quietly as long as somebody oils them. When it is forgotten, the whole fort hears it. | steel + rope + oil | **toggles:** Hoists (Mine); **made into:** lightning essence |
| **Fine armaments** | IV | Masterly blades with golden hilts. | The smith signs each one under the grip, where only its owner will ever look. | armaments + steel + hardwood | **toggles:** Champions' Arms (Tournament Grounds), Masterwork Drill (Training Pit) |

### Alchemy Lab

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Oil** | I | Golden oil, pressed from fish or flax. | It goes on hinges, blades and lamp wicks. The kind made from fish smells, so it is kept for the lamps outdoors. | fish or flax | **toggles:** Oiling (Armory); **made into:** cloak, machinery, soap, lotions, salve, ink, fine art |
| **Lye** | II | A sharp wash of wood ash and water that eats away dirt. | It takes off any dirt, and some skin if you forget your gloves. Most people forget them only once. | wood + water | **needs:** Lye wash (Bathhouse), Scrubbing the yard (Discipline Yard); **toggles:** Fulling (Tailor); **made into:** glassware, soap, dye |
| **Soap** | III | Pink bars that smell of flowers. | When somebody comes home after two weeks on the road, a bar of it is already lying on their bed. | oil + lye + flowers | **needs:** Soap (Bathhouse), Soap (Captive Yard); **toggles:** Scouring (Tailor); **made into:** silk |
| **Bombs** | III | Round black pots packed with blasting powder. | The alchemists carry one at a time and walk very slowly. The miners carry two and whistle. | pottery + coal + fertilizer | **toggles:** Blasting (Mine), Signal Fires (Watchtower); **quest:** Shrapnel Bomb, Spirit Bomb, Dark Bomb, Blinding smoke; **made into:** gems, fire essence |
| **Dye** | III | Pots of red, blue and yellow colour. | You can tell which colour was made today by looking at the alchemist's hands. | flowers + lye or mushrooms + lye | **toggles:** Pigments (Atelier); **made into:** velvet, fine boots, figurines, fine art |
| **Acid** | III | A yellow-green liquid that eats through nearly everything. | It goes through wood, leather and iron, so it is kept in glass. The table in the lab has several holes. | flowers + moonshine or mushrooms + moonshine | **needs:** Acid burns (Discipline Yard); **toggles:** Weed Killer (Farm), Acid Drip (Torture Chamber); **quest:** Coating: Venom, Coating: Corrosive, Coating: Soulbane, Coating: Melting |
| **Fragrance** | IV | Fine perfume in a cut-glass bottle. | Two drops are enough. Some people use half the bottle, and you know they are coming before you see them. | flowers + moonshine + glassware | **needs:** Perfume (Bathhouse); **toggles:** Perfumed Rooms (Salon) |
| **Growth serum** | IV | A green brew that makes plants shoot up overnight. | Somebody spilled a drop on a bean once. In the morning it had grown out of the window. | fertilizer + bones + mana | **toggles:** Growth Serum (Farm); **made into:** mandrake |
| **Elixir** | IV | A shining golden drink, the best the alchemists can brew. | Whoever drinks it feels as if they had slept for a week. They also talk about it for a week. | mandrake + potion + honey | **needs:** Elixir (Infirmary); **toggles:** Arena Elixirs (Colosseum); **quest:** Chilling elixir |

### Apothecary

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Bandages** | I | Rolls of clean linen strips. | The healer rolls them in the evening while the others talk. It is good to see a full basket before a fight. | linen | **needs:** Bandages (Infirmary); **made into:** medicines |
| **Salve** | II | Green ointment for cuts and bruises. | It is green, it stings and it works. The bravest fighters make the most noise about it. | herbs + oil | **needs:** Salve (Infirmary), Salve (Captive Yard); **quest:** Healing draught; **made into:** lotions |
| **Pipeweed** | II | Cut smokeleaf and a long wooden pipe to smoke it in. | Somebody fills a pipe and somebody else starts a story. Nobody gets up before both are finished. | smokeleaf + woodenware | **needs:** Pipeweed (Common Room) |
| **Potion** | III | A small bottle of red healing potion. | It tastes of cherries and something burnt. The healer will not say what the burnt part is. | herbs + mana + glassware | **needs:** Potion (Infirmary), Potion (Captive Yard); **toggles:** Brewed Reagents (Mage Tower); **made into:** elixir, medicines |
| **Sweet resin** | III | A dark, sticky lump of smokeleaf and honey, smoked for fun. | A crumb of it goes into the pipe. A little later, two people cannot stop laughing at a spoon. | smokeleaf + honey | **needs:** Sweet resin (Common Room); **toggles:** Altar Fire (Shrine); **made into:** opium, incense |
| **Lotions** | IV | Thick, soft cream for dry skin and tired hands. | The toughest people in the company ask for it quietly, after dark, and say that it is for a friend. | milk + honey + oil + salve | **needs:** Lotions (Bathhouse); **toggles:** Holy Unguents (Shrine) |
| **Medicines** | IV | A healer's box of pills, drops and dressings. | The pills are very bitter. The healer stays by the bed until they are swallowed. | bandages + bones + potion | **needs:** Medicines (Infirmary), Medicines (Captive Yard) |
| **Tea** | IV | Dried flowers, brewed hot, with milk, honey and sugar. | The water has to boil, then the pot has to stand. Even the most impatient people sit and wait for it. | flowers + sugar + honey + milk | **toggles:** Tea Clippers (Port) |
| **Opium** | IV | The dried milk of poppies, which takes away pain and sense alike. | Whoever smokes it lies still until the evening. The healer keeps the rest locked up and sleeps with the key. | sweet resin + glassware + flowers | **needs:** Opium den (Common Room); **toggles:** Opium Haze (Broker's Hall); **made into:** dark essence |

### Kitchen

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Gruel** | I | A bowl of grey, watery porridge. | There is always plenty of it, and it fills the stomach. Nobody has ever asked the cook how it is made. | grain + water or vegetables + water | **needs:** Gruel (Thrall Mess); **toggles:** Mash (Pasture) |
| **Soup** | II | A steaming bowl of whatever came in that day. | The cook puts in what the hunters brought that morning. By noon there is a line at the door. | fish + water or mushrooms + water | **made into:** feast |
| **Sugar** | II | White sugar, boiled out of beets. | The cook counts the lumps every evening. There are always fewer than in the morning. | vegetables | **toggles:** Priming Sugar (Brewery); **made into:** tea, sweets, grog, liqueur |
| **Meal** | II | A hot plate with an egg, a fish and something green. | It takes an hour to cook. The plates are empty almost as soon as everybody has sat down. | vegetables + eggs + fish or vegetables + mushrooms + fish or vegetables + eggs + mushrooms or eggs + fish + mushrooms | **needs:** Meal (Mess Hall), Meal (Thrall Mess); **made into:** feast |
| **Bread** | III | Round loaves with a thick crust. | It is baked before sunrise. People wake up to the smell, and that is much nicer than being woken by a bell. | grain + eggs | **needs:** Bread (Mess Hall), Bread (Thrall Mess); **toggles:** Bread Starter (Brewery); **made into:** sweets |
| **Cheese** | III | Yellow wheels of cheese, ripened on a shelf. | The wheels lie on their shelf for months and are turned every day. The mice know the shelf too. | milk + salt | **needs:** Cheese (Thrall Mess); **made into:** sweets |
| **Jerky** | III | Strips of salted meat, dried hard. | A strip lasts for weeks in a pocket. Chewing it takes nearly as long. | meat + salt | **needs:** Jerky (Mess Hall); **toggles:** Trail Rations (Hunter's Lodge); **made into:** feast |
| **Preserved food** | III | Vegetables and fish, salted down in sealed jars. | In summer nobody looks at the jars. At the end of winter people stand in front of the shelf and count them. | fish + salt + pottery or vegetables + salt + pottery | **needs:** Preserved food (Mess Hall), Preserved food (Thrall Mess); **toggles:** Salted Cargo (Port); **made into:** feast |
| **Feast** | IV | A roast bird, full dishes and enough for everybody. | All the tables are pushed together for it. Nobody washes up until the next day. | meal + soup + jerky or meal + soup + preserved food | **needs:** Feast (Mess Hall) |
| **Roast** | IV | A leg of meat, browned slowly over the fire. | It turns over the fire all afternoon. Everybody who passes offers to turn it for a while. | meat + salt + herbs + mushrooms | **needs:** Roast (Mess Hall), Roast reward (Thrall Mess) |
| **Sweets** | IV | Fruit tarts with cream on top. | The cook always bakes one more than was ordered. One never reaches the table. | bread + cheese + sugar + fruit | **needs:** Sweets (Mess Hall) |

### Brewery

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Juice** | I | Freshly pressed fruit juice. | It is pressed in the morning and has to be drunk by the evening. The brewers know what to do with the rest. | fruit | **needs:** Juice (Tavern); **made into:** liqueur |
| **Grog** | II | Cheap sugar spirit, thinned with water. | The brewer says that it is mostly water. The company is singing after the third mug anyway. | sugar + water | **needs:** Grog (Tavern), Grog (Thrall Mess); **toggles:** Grog Rations (Mine); **made into:** moonshine |
| **Mead** | II | Golden honey wine, served in a horn. | A horn does not stand on a table, so you have to hold it until it is empty. Most people then hold it out for more. | honey + woodenware | **needs:** Mead (Tavern); **toggles:** Mead Tents (Tournament Grounds); **made into:** moonshine |
| **Beer** | III | Beer brewed from grain and herbs, with a head of white foam. | The company checks every new barrel very carefully. Then they check it again, to be sure. | grain + herbs + woodenware | **needs:** Beer (Tavern), Beer (Thrall Mess); **toggles:** Beer Stands (Colosseum) |
| **Wine** | III | Dark red wine, kept in the cellar. | The good bottles lie at the very back of the cellar. The brewer moves them now and then, because people remember. | fruit + woodenware | **needs:** Wine (Tavern), Wine (Thrall Mess); **toggles:** Wine Tastings (Salon), Diplomatic Wine (Embassy); **made into:** mulled wine |
| **Moonshine** | III | Clear spirit, strong enough to burn. | It burns with a blue flame, so nobody smokes near the jugs. The healer cleans wounds with it. | grog + coal or mead + coal | **needs:** Wound wash (Infirmary); **toggles:** Tinctures (Apothecary); **made into:** fragrance, acid, liqueur, fire essence |
| **Mulled wine** | IV | Red wine, warmed with honey and herbs. | People come in from the cold for one cup. They are still there when the fire goes out. | wine + honey + herbs | **needs:** Mulled wine (Tavern) |
| **Liqueur** | IV | Sweet, strong amber liquor for small glasses. | It is served in tiny glasses, because it is strong. People simply ask for more glasses. | moonshine + juice + sugar | **needs:** Liqueur (Tavern) |

### Shrine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Honey** | I | Golden honey from the Shrine's own hives. | The priests talk softly to the bees while they work. Whoever comes to steal a spoonful gets stung. | flowers | **toggles:** Wax Seals (Alchemy Lab); **made into:** elixir, lotions, sweet resin, tea, mead, mulled wine, candles |
| **Charms** | II | Small wooden charms on knotted red cords. | Many say that they do not believe in them. They wear one under their shirt, where nobody can see. | wood + herbs | **toggles:** Sailor Charms (Port); **quest:** Withering rite, Null ward, Vigil charm; **made into:** holy water |
| **Candles** | II | Cream-coloured candles of beeswax. | They burn clean and smell a little of honey. There is always one still lit long after bedtime. | honey | **needs:** Candles (Infirmary), Candles (Captive Yard); **toggles:** Candlelight (Scriptorium) |
| **Incense** | III | Sticks of resin and herbs that burn with sweet smoke. | People come into the Shrine shouting. When they smell the smoke, they lower their voices. | sweet resin + herbs | **needs:** Incense (Bathhouse); **made into:** spirit essence |
| **Holy water** | III | Clear water, blessed by the priests. | The priests bless it at sunrise. Zombies hate it, and it does a wound good. | water + charms | **needs:** Holy water (Infirmary); **made into:** spirit essence, tomes |
| **Spirit essence** | IV | The light of a good spirit in a jar, shaped like a small white dove. | The jar is always a little warm. People who hold it think of somebody they are fond of. | holy water + incense + mana | **needs:** Spirit essence (Infirmary); **toggles:** Blessed Herd (Pasture); **quest:** Turn undead scroll |

### Mage Tower

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Mana** | I | Raw magic in the shape of a cool blue flame. | It flickers like fire but does not burn. Hold your hand over it, and all your hair stands up. | gathered | **made into:** growth serum, potion, spirit essence, runestones, magic scrolls, lightning essence, frost essence, fire essence, dark essence |
| **Runestones** | II | Round stones, each carved with one glowing rune. | The mage carves the last line very slowly. If the rune is right it glows, and if it is wrong the stone jumps off the table. | stone + mana | **toggles:** Runestone Hall (Museum); **made into:** frost essence, jewelry |
| **Magic scrolls** | III | A spell written out, ready to be read aloud once. | You read it aloud and the writing is gone. Trying one out indoors is forbidden, because one set the curtains on fire. | parchment + ink + mana | **quest:** Fire ward scroll, Frost ward scroll, Storm ward scroll, Turn undead scroll; **made into:** tomes |
| **Lightning essence** | IV | A bolt of lightning, caught in a jar. | The mages catch it on the roof during a storm. The jar still rattles whenever the weather turns. | machinery + glassware + mana | **toggles:** Lightning Lathes (Workshop), Shock (Torture Chamber) |
| **Frost essence** | IV | A crystal of endless cold, kept in a jar. | Put a mug beside it and there is ice in your drink. In summer the jar is never where the mages left it. | gems + runestones + mana | **needs:** Iced drinks (Tavern), Cooling compresses (Captive Yard); **toggles:** Ice Cellar (Kitchen); **quest:** Chilling elixir |
| **Fire essence** | IV | A flame that needs no wood, kept in a jar. | It burns without wood and never goes out. The mages still blow on it now and then, just to see. | bombs + moonshine + mana | **needs:** Steam room (Bathhouse), Brands (Discipline Yard); **toggles:** Fire Forge (Smithy); **quest:** Coating: Melting |
| **Dark essence** | IV | A swirl of darkness, kept in a jar. | A lamp burns lower when the jar stands next to it. The mages keep it in a box inside another box. | mandrake + opium + mana | **needs:** Dark rites (Discipline Yard); **toggles:** Catalysts (Alchemy Lab); **quest:** Blinding smoke |

### Scriptorium

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Parchment** | I | Thin sheets of scraped skin or pressed flax to write on. | It is slow to make, so the scribes waste none of it. They write on both sides and then along the edges. | hides or flax | **needs:** Privy paper (Bathhouse); **toggles:** Copying (Library), Blueprints (Workshop); **quest:** Map; **made into:** magic scrolls, books, games, art |
| **Ink** | II | Black ink of soot and oil. | It does not wash out of anything. The scribes roll up their sleeves before they open the pot. | coal + oil | **needs:** Ink marks (Discipline Yard); **toggles:** Scribed Sigils (Mage Tower), Sealed Letters (Embassy); **made into:** magic scrolls, books, art |
| **Books** | III | Written pages, bound in red leather. | A new one goes through the whole company. It comes back with wine stains on the exciting pages. | parchment + ink + leather | **needs:** Reading nights (Common Room); **toggles:** Reading Room (Library), Manuals (Training Ground); **made into:** tomes |
| **Tomes** | IV | Huge spell books with an eye on the cover. | The eye on the cover follows you through the room. The scribes put a cloth over it when they want to eat. | books + magic scrolls + holy water | **needs:** Magicians (Common Room); **toggles:** Arcane Archive (Library), Spellbooks (Mage Tower) |

### Atelier

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Games** | I | Dice, cards and boards for the evening. | Whoever loses always wants one more round. That is why the games end so late. | parchment + wood | **needs:** Games (Common Room); **toggles:** Gaming Tables (Salon) |
| **Rugs** | II | Thick woollen rugs with bright stripes. | The weaver needs weeks to finish one. The dogs find the middle of it within a minute. | wool | **needs:** Sleeping rugs (Captive Yard); **toggles:** Carpets (Guild Hall) |
| **Art** | II | Ink drawings of hills, ships and faces. | The artists like to draw the people of the company. Nearly all of them ask for a smaller nose. | parchment + ink | **needs:** Art (Common Room); **toggles:** Sketches (Museum) |
| **Pottery** | II | Clay jugs, bowls and pots, fired red. | Every jug has the potter's thumbprint under the handle. When one breaks, the potter wants to know who it was. | clay | **needs:** Chamber pots (Captive Yard); **toggles:** Crockery (Kitchen); **made into:** bombs, preserved food |
| **Figurines** | III | Small painted knights and animals. | They are painted with a brush of three hairs. People set them up on the table and fight old battles again. | stone + dye or bones + dye | **needs:** Figurines (Common Room); **toggles:** Statuary (Garden) |
| **Jewelry** | IV | Golden rings and chains set with gems. | Some people wear it every day. Others keep it in a sock under the mattress and look at it in the evening. | gems + runestones | **needs:** Jewelry (Laundry); **toggles:** Jeweled Covers (Scriptorium), Gifts of State (Embassy) |
| **Fine art** | IV | Oil paintings in golden frames. | Everybody stops in front of them. Some look at the picture, and some try to guess what the frame is worth. | silk + dye + oil | **needs:** Fine art (Common Room); **toggles:** Portrait Gallery (Museum) |
