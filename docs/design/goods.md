# Goods: the core document

**Every good of the game: what it covers, for the AI and the designer, and the words the player reads about it.** Asked for by the designer (D-1103 point 3655: "pls create a core goods document with its concept and flavor text"). 121 goods, made at 16 buildings, tiers I to IV. **Accepted, all concepts and flavor texts (point 3663).**

- **Edit the words in [goods.txt](goods.txt), never here:** this page is written from it by `python3 mock/doc.py`, run in [E-0731](../../experiments/E-0731-the-good-s-popup-for-v6-what-a-good-does-and-its-numbers/README.md). Tier, recipes and uses come from v5's goods (`v5/src/engine/data/ledger.json`, `battleItems.ts`).
- **Pictures:** the icons are E-0670's, all accepted ([concept-art.md](concept-art.md)). Ideas for goods of tier V: [t5-goods.md](t5-goods.md).
- **Where the player sees it:** the good's popup (E-0731): name, flavor text, the week's sum, every use.

## The words

- **Concept and flavor text are two different things** (D-1103 point 3661). The concept is for whoever makes the game, the AI above all; the flavor text is for the player.
- **Concept:** what the good covers in general, so that an AI writer or artist knows its whole range and can invent new scenarios with it. The designer's own example: woodenware "covers most utensils, dishes, tools, etc made of wood". It names many kinds of the thing, what they are for, and where the border to a neighbouring good is. It is never shown in the game.
- **Flavor text:** one short line, 4 to 10 words, that says a basic fact: what the good is, looks like or is for. No story, no joke, no people of the fort. The designer's own example sets the tone (D-1103 point 3660): flowers, "A veritable mix of colorful flowers". No full stop. It is shown under the good's name in dark grey, quieter than the facts (point 3663).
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
| **Vegetables** | I | Covers all garden and field crops eaten as food: cabbages, carrots, beets, onions, beans, etc. Also feeds the animals. | Fresh cabbages, carrots and other greens | gathered | **needs:** Vegetables (Mess Hall), Raw vegetables (Thrall Mess); **made into:** milk, meat, wool, bones, gruel, sugar, meal, preserved food |
| **Grain** | I | Covers all cereal crops and what is left of them: wheat, barley, oats, flour, straw, etc. For baking, brewing and feeding animals. | Ripe golden wheat, ready for the mill | gathered | **made into:** milk, meat, wool, bones, hats, gruel, bread, beer |
| **Flax** | I | Covers the plant and everything taken from it before weaving: stems, fibres, seeds. For thread, rope, paper and oil. | A tall plant with strong fibres for thread | gathered | **needs:** Scutching flax (Discipline Yard); **made into:** rope, linen, oil, parchment |
| **Fruit** | I | Covers everything sweet that grows on trees and bushes: apples, oranges, grapes, berries, etc. Eaten fresh, pressed or baked. | A basket of ripe apples and oranges | gathered | **needs:** Fruit (Mess Hall); **made into:** silk, sweets, juice, wine |
| **Flowers** | I | Covers all flowers and blossoms, wild or grown. For scent, colour, tea and the bees; also bouquets and decoration. | A veritable mix of colorful flowers | gathered | **made into:** soap, fragrance, dye, acid, tea, opium, honey |
| **Smokeleaf** | I | Covers tobacco and any other leaf people smoke, as plain dried leaves. Smoked as it is, or made into pipeweed and sweet resin. | Broad brown leaves, dried for smoking | gathered | **needs:** Smokeleaf (Common Room); **made into:** pipeweed, sweet resin |
| **Mandrake** | IV | Covers rare magical plants, above all the screaming root shaped like a little man. For strong potions and dark magic. | A magical root that screams when it is pulled up | growth serum | **toggles:** Mandrake Root (Apothecary); **made into:** elixir, dark essence |

### Pasture

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Eggs** | I | Covers eggs of all birds kept by the fort. For cooking and baking, and for mixing paint. | A basket of fresh hen's eggs | gathered | **toggles:** Egg Tempera (Atelier); **made into:** meal, bread |
| **Milk** | I | Covers milk, cream and butter from cows, goats and sheep. Drunk fresh, or made into cheese and creams. | A pail of fresh, creamy milk | vegetables or grain | **needs:** Milk (Tavern), Milk (Thrall Mess); **made into:** lotions, tea, cheese |
| **Meat** | II | Covers all raw meat, from fine cuts to scraps: beef, pork, mutton, poultry, game. For cooking, and for feeding wild animals. | Raw meat, fresh from the butcher | vegetables or grain | **needs:** Meat (Mess Hall), Meat scraps (Thrall Mess); **toggles:** Feeding (Zoo); **made into:** beasts, jerky, roast |
| **Wool** | II | Covers everything from a sheep's coat: raw fleece, yarn, felt and plain woollen cloth. For towels, rugs, stuffing and warm clothes; blankets are hides. | Soft, warm wool from the fort's sheep | vegetables or grain | **needs:** Towels (Bathhouse); **made into:** cushions, basic clothes, hats, cloak, gloves, rugs |
| **Fertilizer** | II | Covers whatever makes soil rich: dung, compost, ashes, etc. For farm and garden, and for blasting powder. | Rich, dark compost that makes plants grow | gathered | **toggles:** Compost (Garden), Fertilizing (Farm); **made into:** bombs, growth serum |
| **Bones** | II | Covers all animal bones, horns, teeth and antlers. For medicine, carving, clubs and plant food. | A pile of clean animal bones | vegetables or grain | **toggles:** Bone Clubs (Pillory Hall); **made into:** growth serum, medicines, figurines |
| **Silk** | IV | Covers silk as thread and as cloth. The finest fabric there is: for rich clothes, painting canvas and bowstrings. | Smooth, shining cloth spun by silkworms | fruit + soap | **toggles:** Silk Weaving (Tailor), Silk Bowstrings (Watchtower); **made into:** fine clothes, fine art |

### Hunter's Lodge

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Hides** | I | Covers all untanned skins and furs, from cows to bears. Used as they are for blankets and padding, or tanned into leather. | Raw animal skins, ready for tanning | gathered | **needs:** Blankets (Dormitory); **quest:** Padded jack; **made into:** rags, leather, fine clothes, parchment |
| **Herbs** | I | Covers all useful small plants for cooking and healing: thyme, sage, mint, garlic, etc. Fresh or dried. | A bundle of fragrant and healing plants | gathered | **needs:** Herbs (Infirmary), Herbs (Captive Yard); **made into:** salve, potion, roast, beer, mulled wine, charms, incense |
| **Fish** | I | Covers all food from rivers and the sea: fish, eels, crabs, shellfish, etc. For eating, and pressed for oil. | Fresh fish, caught in the river | gathered | **needs:** Fish (Thrall Mess); **made into:** oil, soup, meal, preserved food |
| **Mushrooms** | I | Covers all mushrooms and other fungi. The good ones go into food, the poisonous ones into dye and acid. | Wild mushrooms, both tasty and poisonous | gathered | **made into:** dye, acid, soup, meal, roast |
| **Beasts** | IV | Covers living wild animals and monsters kept in captivity: bears, wolves, big cats, etc. For the Zoo and to frighten thralls; never farm animals or pets. | Wild animals, caught alive | cages + meat | **needs:** Beasts (Discipline Yard); **toggles:** New Stock (Zoo) |

### Work Yard

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Wood** | I | Covers all raw timber: logs, firewood, branches, bark. Burnt, built with or carved; sawn smooth, it is planks. | Sturdy logs, freshly cut from the forest | gathered | **needs:** Hot bath (Bathhouse), Hauling wood (Discipline Yard); **toggles:** Firewood (Kitchen); **made into:** woodenware, planks, iron, lye, charms, games |
| **Water** | I | Covers clean water for everything: drinking, cooking, washing, brewing. Carried from the well in buckets and barrels. | Clean, cool water from the well | gathered | **needs:** Water (Tavern), Water (Thrall Mess); **made into:** lye, gruel, soup, grog, holy water |
| **Sand** | I | Covers loose sand of every kind, from riverbank to desert. Melted into glass, or spread on floors and fighting grounds. Gravel is stone. | Fine yellow sand from the riverbank | gathered | **toggles:** Arena Sand (Colosseum); **made into:** glassware |
| **Clay** | I | Covers all wet earth that can be shaped: clay, loam, mud. Not baked yet; baked, it is bricks or pottery. | Soft red clay, easy to shape | gathered | **made into:** bricks, pottery |
| **Bricks** | II | Covers everything baked from clay for building: bricks, roof tiles, floor tiles, pipes. For walls, ovens, chimneys and battlements. | Hard red bricks, baked in a kiln | clay + coal | **toggles:** Brick Battlements (Watchtower) |
| **Hardwood** | IV | Covers the best and strongest timber, such as oak, ebony and mahogany. For luxury furniture, weapon hilts and wine casks. | Dark, heavy timber from very old trees | steel tools | **toggles:** Aged Casks (Brewery), Hardwood Pillories (Pillory Hall); **made into:** luxury furniture, fine armaments |

### Mine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Stone** | I | Covers all plain rock taken from the mine: blocks, slabs, gravel, whetstones, marble. For building, carving and grinding. | Solid grey blocks, cut for building | gathered | **needs:** Breaking stone (Discipline Yard); **quest:** Whetstone; **made into:** gems, runestones, figurines |
| **Ore** | I | Covers raw rock with metal in it, straight from the mine. Good for nothing until it is melted down into iron. | Rough rock with iron inside | gathered | **made into:** iron |
| **Salt** | I | Covers salt for every purpose: seasoning, keeping food, bathing, healing, and salt licks for the animals. | Fine white salt, dug out of the rock | gathered | **needs:** Salt scrub (Bathhouse); **toggles:** Salt Lick (Pasture); **quest:** Smelling salts; **made into:** cheese, jerky, preserved food, roast |
| **Coal** | II | Covers coal and charcoal, for every fire that must be very hot: forges, kilns, stills. Also the black in ink and blasting powder. | Black coal that burns long and hot | gathered | **toggles:** Coal Hearth (Smithy); **made into:** bricks, glassware, iron, steel, bombs, moonshine, ink |
| **Gems** | IV | Covers all precious stones and crystals, rough or cut: rubies, sapphires, diamonds, amber, etc. For jewelry, magic and rare colours. | A sparkling handful of cut gemstones | stone + bombs | **toggles:** Crystal Grotto (Garden), Lapis Blue (Atelier); **made into:** frost essence, jewelry |

### Workshop

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Planks** | I | Covers all sawn wood: boards, beams, poles, and rough bunks nailed together from them. The usual material for building, furniture and tool handles. | Smooth, straight boards for building | wood | **needs:** Plank bunks (Dormitory); **made into:** furniture, practice weapons, iron tools, armaments, steel tools |
| **Rope** | I | Covers all ropes, cords, strings and nets. For tying, climbing, lifting, trapping and leading animals. | A thick coil of strong flax rope | flax | **needs:** Rope binds (Discipline Yard); **toggles:** Snares (Hunter's Lodge), Leashes (Training Pit); **quest:** Climbing rope; **made into:** machinery |
| **Woodenware** | II | Covers most utensils, dishes, tools, etc made of wood. Also mugs, barrels and pipes, but no furniture. | Simple bowls, cups and spoons made of wood | wood | **toggles:** Wooden Mortars (Apothecary); **made into:** pipeweed, mead, beer, wine |
| **Furniture** | II | Covers all plain household furniture: beds, tables, chairs, shelves, chests. Solid and simple, for everyday rooms. | Sturdy wooden chairs, tables and beds | planks | **needs:** Furniture (Dormitory), Cots (Captive Yard) |
| **Practice weapons** | II | Covers all blunt gear for training: wooden swords, padded sticks, cudgels, straw dummies. Made to hurt, not to kill. | Blunt wooden weapons for safe training | planks + leather | **needs:** Cudgels (Discipline Yard); **toggles:** Sparring (Training Ground) |
| **Cushions** | III | Covers everything soft and stuffed: cushions, pillows, mattresses, quilts. For beds, chairs and floors. | Soft linen cushions, stuffed with wool | linen + wool | **needs:** Cushions (Dormitory), Cushions (Captive Yard); **made into:** luxury furniture |
| **Glassware** | III | Covers everything made of glass: cups, bottles, flasks, lenses, window panes, mirrors. For the table and the laboratory. | Clear glass jugs, cups and flasks | sand + lye + coal | **toggles:** Glassware (Alchemy Lab); **made into:** fragrance, potion, opium, lightning essence |
| **Luxury furniture** | IV | Covers furniture for the rich: thrones, four-poster beds, carved tables, velvet sofas. Meant to impress as much as to be used. | Fine carved furniture with velvet seats | hardwood + cushions + velvet | **needs:** Luxury furniture (Dormitory); **toggles:** Grand Hall (Guild Hall) |

### Tailor

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Linen** | I | Covers all light plain cloth woven from flax: bed sheets, tablecloths, sacks, sails, tent cloth. The everyday fabric, for clothes, cushions and bandages. | Light, cool cloth woven from flax | flax | **needs:** Linen (Laundry); **made into:** cushions, basic clothes, velvet, fine clothes, armour, bandages |
| **Rags** | I | Covers the poorest clothing and scraps of cloth or hide. What thralls wear, and what floors are wiped with. | Scraps of torn cloth | hides | **needs:** Rags (Captive Yard) |
| **Leather** | I | Covers all tanned skin and the small plain things made of it: straps, belts, whips, bags, book covers. | Tough, smooth leather made from hides | hides | **toggles:** Whips (Torture Chamber); **made into:** practice weapons, boots, buckles, gloves, fine boots, armaments, books |
| **Hats** | I | Covers everything worn on the head: straw hats, caps, hoods, bonnets. Against sun and cold; helmets are armour. | A selection of straw and woollen hats | grain or wool | **needs:** Hats (Laundry) |
| **Basic clothes** | II | Covers all plain clothing: shirts, trousers, dresses, tunics, aprons, underwear. Also the simple robes and vestments of priests. | Simple tunics and trousers for every day | linen or wool | **needs:** Basic clothes (Laundry); **toggles:** Vestments (Shrine) |
| **Boots** | II | Covers all ordinary footwear: boots, shoes, sandals, slippers. Made to walk and work in. | Sturdy leather boots for long walks | leather | **needs:** Boots (Laundry); **toggles:** Work Boots (Work Yard) |
| **Buckles** | III | Covers all small metal fastenings: belt buckles, clasps, hooks, buttons, pins. For clothes, boots and books; plain belts and straps are leather. | Strong metal buckles for belts and straps | leather + iron | **needs:** Buckles (Laundry); **toggles:** Book Clasps (Scriptorium); **made into:** fine boots |
| **Cloak** | III | Covers all outer clothing against the weather: cloaks, capes, coats, rain capes. From oiled wool to velvet. | A long, warm cloak with a hood | wool + oil or velvet | **needs:** Cloak (Laundry), Cloak (Captive Yard); **toggles:** Work Cloaks (Work Yard) |
| **Gloves** | III | Covers everything worn on the hands: mittens, riding gloves, thick work gloves for the smiths. | Warm leather gloves with a wool lining | leather + wool | **needs:** Gloves (Laundry), Gloves (Captive Yard); **toggles:** Smith's Gloves (Smithy) |
| **Velvet** | III | Covers rich, heavy cloth in deep colours. For curtains, banners, fine seats and grand cloaks. | Soft, heavy cloth in deep purple | linen + dye | **needs:** Velvet drapes (Dormitory); **toggles:** Velvet Banners (Guild Hall); **made into:** luxury furniture, cloak |
| **Fine clothes** | IV | Covers all clothing for rich people and special occasions: gowns, doublets, suits, ball dresses, with fur, silk and gold. Priests' robes are basic clothes. | Elegant silk clothes with golden buttons | silk + linen + hides | **needs:** Fine clothes (Laundry) |
| **Fine boots** | IV | Covers the best and most expensive footwear: riding boots, polished shoes, dancing shoes, and hobnailed boots that outlast all others at hard work. | Tall, polished boots with golden buckles | leather + buckles + dye | **needs:** Fine boots (Laundry); **toggles:** Hobnailed Boots (Work Yard) |

### Smithy

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Iron** | I | Covers iron as raw metal, and small plain things made of it: bars, nails, hinges, horseshoes, branding irons. | Solid bars of dark grey iron | ore + wood or ore + coal | **toggles:** Branding Irons (Pillory Hall); **made into:** buckles, iron tools, chains, armaments, steel |
| **Iron tools** | II | Covers all everyday metal tools: hammers, axes, shovels, saws, knives, pots and pans. What most workers use. | Hammers, tongs and saws made of iron | iron + planks | **toggles:** Iron Tools (Workshop) |
| **Chains** | II | Covers iron chains and all restraints made with them: shackles, cuffs, collars. For prisoners, animals, cages and heavy loads; chain mail is armour. | Heavy chains with thick iron links | iron | **needs:** Chains (Discipline Yard); **toggles:** Shackles (Broker's Hall); **made into:** cages, armour |
| **Cages** | III | Covers everything with bars to lock someone or something in: animal cages, prison cells, hanging cages, carts with bars. | Strong metal cages for beasts and prisoners | steel + chains | **needs:** Cages (Discipline Yard); **toggles:** Enclosures (Zoo), Punishment Cages (Broker's Hall); **made into:** beasts |
| **Armaments** | III | Covers all ordinary weapons and shields: swords, spears, axes, bows, arrows. For fighting, drills and weapon racks. | Iron swords, spears and shields | iron + planks + leather | **toggles:** Weapon Racks (Armory), Weapons Drill (Training Pit); **made into:** fine armaments |
| **Steel** | III | Covers steel as raw metal: bars, plates, wire, blades without hilts. For anything that must be harder than iron. | Bright metal, harder and stronger than iron | iron + coal | **toggles:** Steel-Tipped Arrows (Tournament Grounds); **made into:** cages, steel tools, armour, machinery, fine armaments |
| **Steel tools** | IV | Covers the best tools, for fine or hard work: hardwood saws, chisels, surgeon's knives, lockpicks. Also steel traps, and irons for punishing thralls. | Sharp, lasting tools made of steel | steel + planks | **needs:** Steel irons (Discipline Yard); **toggles:** Steel Traps (Hunter's Lodge); **made into:** hardwood |
| **Armour** | IV | Covers all metal protection worn in a fight: helmets, breastplates, gauntlets, full suits. Also shown off on stands. | A strong suit of polished steel | steel + chains + linen | **needs:** Armour stands (Dormitory); **toggles:** Armour Fittings (Armory), Armoured Drill (Training Ground) |
| **Machinery** | IV | Covers everything with moving parts: winches, cranes, pumps, clockwork, mills, big locks. Does the work of many hands. | Gears, winches and wheels for heavy work | steel + rope + oil | **toggles:** Hoists (Mine); **made into:** lightning essence |
| **Fine armaments** | IV | Covers masterly weapons for champions and collectors: decorated swords, great bows, duelling blades. Superb in a fight and on a wall. | Masterfully made weapons with golden hilts | armaments + steel + hardwood | **toggles:** Champions' Arms (Tournament Grounds), Masterwork Drill (Training Pit) |

### Alchemy Lab

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Oil** | I | Covers all oils and fats that do not come from milk: lamp oil, cooking oil, grease. For light, hinges, leather, paint and soap. | Golden oil for lamps, hinges and blades | fish or flax | **toggles:** Oiling (Armory); **made into:** cloak, machinery, soap, lotions, salve, ink, fine art |
| **Lye** | II | Covers all sharp cleaning liquids and bleaches. For scrubbing, laundry and making soap and glass; it burns the skin. | A harsh liquid used for cleaning and making soap | wood + water | **needs:** Lye wash (Bathhouse), Scrubbing the yard (Discipline Yard); **toggles:** Fulling (Tailor); **made into:** glassware, soap, dye |
| **Soap** | III | Covers everything for washing people and their clothes: bars, soap flakes, shampoo, shaving foam. | Pink bars of soap that smell of flowers | oil + lye + flowers | **needs:** Soap (Bathhouse), Soap (Captive Yard); **toggles:** Scouring (Tailor); **made into:** silk |
| **Bombs** | III | Covers everything that explodes: bombs, blasting powder, smoke pots, fireworks, signal flares. For battle, mining and signals. | Round black pots full of blasting powder | pottery + coal + fertilizer | **toggles:** Blasting (Mine), Signal Fires (Watchtower); **quest:** Shrapnel Bomb, Spirit Bomb, Dark Bomb, Blinding smoke; **made into:** gems, fire essence |
| **Dye** | III | Covers all colouring stuff: cloth dye, paint, pigments, make-up. For fabric, figurines and pictures. | Bright colors for cloth, paint and ink | flowers + lye or mushrooms + lye | **toggles:** Pigments (Atelier); **made into:** velvet, fine boots, figurines, fine art |
| **Acid** | III | Covers acids, venoms and weed killer: anything liquid that eats, burns or poisons. For coating weapons, and for torture. | A dangerous liquid that eats through metal | flowers + moonshine or mushrooms + moonshine | **needs:** Acid burns (Discipline Yard); **toggles:** Weed Killer (Farm), Acid Drip (Torture Chamber); **quest:** Coating: Venom, Coating: Corrosive, Coating: Soulbane, Coating: Melting |
| **Fragrance** | IV | Covers everything that is worn or sprayed to smell good: perfume, scented water, scented oils. A luxury. | A bottle of fine, flowery perfume | flowers + moonshine + glassware | **needs:** Perfume (Bathhouse); **toggles:** Perfumed Rooms (Salon) |
| **Growth serum** | IV | Covers magic brews that make living things grow fast and large: plants, animals, and sometimes people. | A green brew that makes plants grow overnight | fertilizer + bones + mana | **toggles:** Growth Serum (Farm); **made into:** mandrake |
| **Elixir** | IV | Covers the strongest and rarest potions, which make people more than they were: strength, youth, courage. For champions, battles and patients nothing else can save. | A golden drink of great magical power | mandrake + potion + honey | **needs:** Elixir (Infirmary); **toggles:** Arena Elixirs (Colosseum); **quest:** Chilling elixir |

### Apothecary

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Bandages** | I | Covers everything to dress a wound with: bandages, slings, splints, plasters. | Clean rolls of linen for dressing wounds | linen | **needs:** Bandages (Infirmary); **made into:** medicines |
| **Salve** | II | Covers all healing ointments and balms rubbed on the skin: for cuts, burns, bruises and sore muscles. | A green ointment for cuts and bruises | herbs + oil | **needs:** Salve (Infirmary), Salve (Captive Yard); **quest:** Healing draught; **made into:** lotions |
| **Pipeweed** | II | Covers fine tobacco prepared for pleasure: cut pipe tobacco, cigars, snuff, often sold with a pipe. A quiet comfort for the evening. | Fine cut smokeleaf for the pipe | smokeleaf + woodenware | **needs:** Pipeweed (Common Room) |
| **Potion** | III | Covers ordinary magic potions, above all for healing. Drunk from a small bottle, and works at once. | A red potion that heals wounds | herbs + mana + glassware | **needs:** Potion (Infirmary), Potion (Captive Yard); **toggles:** Brewed Reagents (Mage Tower); **made into:** elixir, medicines |
| **Sweet resin** | III | Covers mild drugs that people smoke or chew to relax and laugh. The harmless kind, also burnt on altars. | A sticky lump of smokeleaf and honey for smoking | smokeleaf + honey | **needs:** Sweet resin (Common Room); **toggles:** Altar Fire (Shrine); **made into:** opium, incense |
| **Lotions** | IV | Covers all creams for care and beauty: hand cream, massage oil, face masks, holy ointments. For comfort, not for wounds. | Smooth, scented creams for the skin | milk + honey + oil + salve | **needs:** Lotions (Bathhouse); **toggles:** Holy Unguents (Shrine) |
| **Medicines** | IV | Covers everything a doctor gives the sick: pills, drops, syrups, powders. Against fever, disease and serious injuries. | Pills, drops and dressings for the sick | bandages + bones + potion | **needs:** Medicines (Infirmary), Medicines (Captive Yard) |
| **Tea** | IV | Covers all hot drinks without alcohol: flower tea, herb tea, milk tea, cocoa. A fine luxury, served to guests and shipped abroad for trade. | A hot, calming drink of dried flowers | flowers + sugar + honey + milk | **toggles:** Tea Clippers (Port) |
| **Opium** | IV | Covers strong drugs that numb pain and mind, smoked or swallowed. Highly addictive; also used to keep people quiet. | A strong drug that dulls all pain | sweet resin + glassware + flowers | **needs:** Opium den (Common Room); **toggles:** Opium Haze (Broker's Hall); **made into:** dark essence |

### Kitchen

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Gruel** | I | Covers the cheapest food there is: porridge, mash, slop, boiled leftovers. Fills the stomach and nothing more; for thralls, and as mash for farm animals. | A plain bowl of thin, grey porridge | grain + water or vegetables + water | **needs:** Gruel (Thrall Mess); **toggles:** Mash (Pasture) |
| **Soup** | II | Covers everything hot eaten with a spoon: soups, stews, broths. Simple and warming, often the start of a bigger meal. | A steaming bowl of hearty soup | fish + water or mushrooms + water | **made into:** feast |
| **Sugar** | II | Covers all sweeteners except honey: sugar, syrup, molasses. For baking, tea and strong drink. | Sweet white sugar made from beets | vegetables | **toggles:** Priming Sugar (Brewery); **made into:** tea, sweets, grog, liqueur |
| **Meal** | II | Covers any ordinary cooked dinner on a plate: eggs, fish, vegetables, mushrooms. What the company eats on a normal day. | A simple, hot plate of food | vegetables + eggs + fish or vegetables + mushrooms + fish or vegetables + eggs + mushrooms or eggs + fish + mushrooms | **needs:** Meal (Mess Hall), Meal (Thrall Mess); **made into:** feast |
| **Bread** | III | Covers everything plain from the baker: loaves, rolls, flatbread, crackers, dough. Cakes and pies are sweets. | Round, crusty loaves, fresh from the oven | grain + eggs | **needs:** Bread (Mess Hall), Bread (Thrall Mess); **toggles:** Bread Starter (Brewery); **made into:** sweets |
| **Cheese** | III | Covers cheese of every kind: fresh, hard, smoked, blue. Eaten alone, on bread or in baking. | Large yellow wheels of ripe cheese | milk + salt | **needs:** Cheese (Thrall Mess); **made into:** sweets |
| **Jerky** | III | Covers all meat made to last: jerky, ham, sausages, smoked meat. Food for the road and for quests. | Strips of dried and salted meat | meat + salt | **needs:** Jerky (Mess Hall); **toggles:** Trail Rations (Hunter's Lodge); **made into:** feast |
| **Preserved food** | III | Covers fish and vegetables kept in salt or brine: salted fish, pickles, sauerkraut. For winter, ships and long journeys; preserved meat is jerky. | Salted food that keeps for months | fish + salt + pottery or vegetables + salt + pottery | **needs:** Preserved food (Mess Hall), Preserved food (Thrall Mess); **toggles:** Salted Cargo (Port); **made into:** feast |
| **Feast** | IV | Covers a whole festive dinner of many dishes for many people: banquets, weddings, victories, holidays. | A grand table with food for everybody | meal + soup + jerky or meal + soup + preserved food | **needs:** Feast (Mess Hall) |
| **Roast** | IV | Covers the finest meat dishes: roasts, steaks, a whole pig on the spit. A reward or the centre of a table. | A juicy joint of meat, roasted over the fire | meat + salt + herbs + mushrooms | **needs:** Roast (Mess Hall), Roast reward (Thrall Mess) |
| **Sweets** | IV | Covers everything sweet to eat: cakes, pies, tarts, biscuits, candy. For treats, birthdays and bribes. | Small fruit tarts with cream on top | bread + cheese + sugar + fruit | **needs:** Sweets (Mess Hall) |

### Brewery

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Juice** | I | Covers all cold drinks without alcohol: fruit juice, lemonade, syrup in water. The kind anybody can have at any time. | Sweet juice from freshly pressed fruit | fruit | **needs:** Juice (Tavern); **made into:** liqueur |
| **Grog** | II | Covers the cheapest strong drinks: watered rum, spirits of unknown origin. For sailors, thirsty mercs and the end of a long day. | Cheap, strong spirit mixed with water | sugar + water | **needs:** Grog (Tavern), Grog (Thrall Mess); **toggles:** Grog Rations (Mine); **made into:** moonshine |
| **Mead** | II | Covers all alcoholic drinks made from honey. Old-fashioned and festive, drunk from horns at big tables. | A sweet golden wine made from honey | honey + woodenware | **needs:** Mead (Tavern); **toggles:** Mead Tents (Tournament Grounds); **made into:** moonshine |
| **Beer** | III | Covers every kind of beer: ale, stout, wheat beer, small beer. The everyday drink of taverns and friends. | A foaming mug of fresh beer | grain + herbs + woodenware | **needs:** Beer (Tavern), Beer (Thrall Mess); **toggles:** Beer Stands (Colosseum) |
| **Wine** | III | Covers all wine made from fruit: red, white, sparkling. For dinners, tastings, envoys and romance. | Dark red wine from the cellar | fruit + woodenware | **needs:** Wine (Tavern), Wine (Thrall Mess); **toggles:** Wine Tastings (Salon), Diplomatic Wine (Embassy); **made into:** mulled wine |
| **Moonshine** | III | Covers strong home-made spirit, nearly pure alcohol. Drunk by the brave; also cleans wounds and makes perfume and acid. | A clear and very strong home-made spirit | grog + coal or mead + coal | **needs:** Wound wash (Infirmary); **toggles:** Tinctures (Apothecary); **made into:** fragrance, acid, liqueur, fire essence |
| **Mulled wine** | IV | Covers all hot wine with honey and spices: red, white, or with fruit and herbs in it. For winter evenings by the fire. | Hot red wine with honey and herbs | wine + honey + herbs | **needs:** Mulled wine (Tavern) |
| **Liqueur** | IV | Covers fine, sweet strong drinks for small glasses: fruit liqueurs, cherry brandy, herb cordials. For guests, deals and quiet evenings. | A sweet, strong drink for small glasses | moonshine + juice + sugar | **needs:** Liqueur (Tavern) |

### Shrine

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Honey** | I | Covers everything from the beehive: honey, honeycomb, beeswax. For drinks, sweets, creams, candles and seals. | Thick golden honey from the Shrine's hives | flowers | **toggles:** Wax Seals (Alchemy Lab); **made into:** elixir, lotions, sweet resin, tea, mead, mulled wine, candles |
| **Charms** | II | Covers all small objects that bring luck or protection: amulets, talismans, lucky coins, prayer beads. Worn or carried. | Small wooden charms that bring good luck | wood + herbs | **toggles:** Sailor Charms (Port); **quest:** Withering rite, Null ward, Vigil charm; **made into:** holy water |
| **Candles** | II | Covers all candles and small lights: table candles, lanterns, altar candles. For reading, romance and rites. | Long-burning candles made of beeswax | honey | **needs:** Candles (Infirmary), Candles (Captive Yard); **toggles:** Candlelight (Scriptorium) |
| **Incense** | III | Covers everything made to burn for its smell, never to be smoked: sticks, cones, scented powders. For temples, rites and calm hours in the Bathhouse. | Fragrant sticks that burn with sweet smoke | sweet resin + herbs | **needs:** Incense (Bathhouse); **made into:** spirit essence |
| **Holy water** | III | Covers water blessed by priests, in fonts, flasks and sprinklers. For blessings, rites, healing the sick and against evil. Holy ointments are lotions. | Clear water, blessed by the priests | water + charms | **needs:** Holy water (Infirmary); **made into:** spirit essence, tomes |
| **Spirit essence** | IV | Covers the power of good spirits, caught in a jar: light, blessing, peace. For holy magic and against the undead. | The white light of a good spirit | holy water + incense + mana | **needs:** Spirit essence (Infirmary); **toggles:** Blessed Herd (Pasture); **quest:** Turn undead scroll |

### Mage Tower

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Mana** | I | Covers raw magic itself, before it is made into anything. Every potion, rune, scroll and essence starts with it. | Pure magic in the form of a blue flame | gathered | **made into:** growth serum, potion, spirit essence, runestones, magic scrolls, lightning essence, frost essence, fire essence, dark essence |
| **Runestones** | II | Covers all stones with lasting magic carved into them: rune stones, wardstones, glowing waystones. For great halls, jewelry and frost magic. | Smooth stones with glowing magic runes | stone + mana | **toggles:** Runestone Hall (Museum); **made into:** frost essence, jewelry |
| **Magic scrolls** | III | Covers all spells written on paper, for one use each. Anybody who can read can cast one: fire, frost, storm, warding. | Written spells that work only once | parchment + ink + mana | **quest:** Fire ward scroll, Frost ward scroll, Storm ward scroll, Turn undead scroll; **made into:** tomes |
| **Lightning essence** | IV | Covers the power of storms, caught in a jar: lightning, sparks, thunder. For magic machines, and for shocks. | A bolt of lightning, trapped in a jar | machinery + glassware + mana | **toggles:** Lightning Lathes (Workshop), Shock (Torture Chamber) |
| **Frost essence** | IV | Covers magical cold, caught in a jar: ice, snow, frost. For cold drinks, ice cellars and cool compresses. | Endless cold, trapped in a jar | gems + runestones + mana | **needs:** Iced drinks (Tavern), Cooling compresses (Captive Yard); **toggles:** Ice Cellar (Kitchen); **quest:** Chilling elixir |
| **Fire essence** | IV | Covers magical fire, caught in a jar: flames, heat, embers. For steam baths, forges, brands and burning blades. | A flame that never goes out | bombs + moonshine + mana | **needs:** Steam room (Bathhouse), Brands (Discipline Yard); **toggles:** Fire Forge (Smithy); **quest:** Coating: Melting |
| **Dark essence** | IV | Covers the power of darkness, caught in a jar: shadows, curses, nightmares. For forbidden rites and blinding smoke. | Living darkness, trapped in a jar | mandrake + opium + mana | **needs:** Dark rites (Discipline Yard); **toggles:** Catalysts (Alchemy Lab); **quest:** Blinding smoke |

### Scriptorium

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Parchment** | I | Covers all paper and parchment, blank or used for plain work: sheets, maps, blueprints, copied pages, even privy paper. Pictures are art. | Thin, strong sheets for writing on | hides or flax | **needs:** Privy paper (Bathhouse); **toggles:** Copying (Library), Blueprints (Workshop); **quest:** Map; **made into:** magic scrolls, books, games, art |
| **Ink** | II | Covers everything to write with: ink, pens, brushes, sealing stamps. For letters, books, drawings and tattoos. | Deep black ink for pen and brush | coal + oil | **needs:** Ink marks (Discipline Yard); **toggles:** Scribed Sigils (Mage Tower), Sealed Letters (Embassy); **made into:** magic scrolls, books, art |
| **Books** | III | Covers all ordinary books: novels, manuals, diaries, cookbooks, history. For learning and for pleasure. | Handwritten books, bound in red leather | parchment + ink + leather | **needs:** Reading nights (Common Room); **toggles:** Reading Room (Library), Manuals (Training Ground); **made into:** tomes |
| **Tomes** | IV | Covers all magical and very rare books: spell books, grimoires, forbidden works. For magicians and archives. | Huge, heavy books full of powerful spells | books + magic scrolls + holy water | **needs:** Magicians (Common Room); **toggles:** Arcane Archive (Library), Spellbooks (Mage Tower) |

### Atelier

| Good | Tier | Concept | Flavor text | Made from | What it does |
|---|---|---|---|---|---|
| **Games** | I | Covers everything for play: dice, cards, board games, toys, gambling tables. For evenings, bets and quarrels. | Dice, cards and board games | parchment + wood | **needs:** Games (Common Room); **toggles:** Gaming Tables (Salon) |
| **Rugs** | II | Covers all floor and wall coverings of wool: rugs, carpets, wall hangings, sleeping mats. | Thick woollen rugs with bright stripes | wool | **needs:** Sleeping rugs (Captive Yard); **toggles:** Carpets (Guild Hall) |
| **Art** | II | Covers all pictures on paper: drawings, sketches, prints, portraits in ink. Cheap enough for any wall. | Ink drawings of ships, hills and faces | parchment + ink | **needs:** Art (Common Room); **toggles:** Sketches (Museum) |
| **Pottery** | II | Covers most dishes, pots, jars, vases, etc made of baked clay. Also chamber pots and the shells of bombs. | Red clay jugs, bowls and pots | clay | **needs:** Chamber pots (Captive Yard); **toggles:** Crockery (Kitchen); **made into:** bombs, preserved food |
| **Figurines** | III | Covers all carved figures, small and large: painted knights and animals, idols, busts, garden statues. Of stone or bone, for display and never for play. | Small painted figures of knights and animals | stone + dye or bones + dye | **needs:** Figurines (Common Room); **toggles:** Statuary (Garden) |
| **Jewelry** | IV | Covers everything precious that is worn: rings, necklaces, crowns, brooches. For the rich, for gifts and for love. | Golden rings and necklaces set with gems | gems + runestones | **needs:** Jewelry (Laundry); **toggles:** Jeweled Covers (Scriptorium), Gifts of State (Embassy) |
| **Fine art** | IV | Covers all great paintings: oil portraits, landscapes, altar pictures. For galleries, collectors and the vain. | Beautiful oil paintings in golden frames | silk + dye + oil | **needs:** Fine art (Common Room); **toggles:** Portrait Gallery (Museum) |
