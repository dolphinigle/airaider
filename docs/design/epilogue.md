# The epilogue: what became of a merc who retired

**The core document for the epilogue (D-1103 points 4164, 4165, 4170, 4171, 4174); v6-todo B60.** *(Claude's)* marks what Claude proposed. The building and its letters page: [mail-room.md](mail-room.md).

## What the player sees (the designer, 4171)

1. **Retiring is a special event in the newspaper,** with a title, the picture of the new home without the person, and a big button "Read epilogue".
2. **The epilogue begins with a letter from the merc:** what they do now, and thanks, if they have any.
3. **Under it their memory page,** filtered at Uncommon and rarer; the player can change the filter there ([memories.md](memories.md)).

## What an epilogue is made of (the designer, 4171)

| Part | What |
|---|---|
| **The story** | the letter. AI on: written by the AI from their traits, bio and memories (the rarer ones only when there are too many). AI off: made from what we write ahead. **How: to design, after the parts** |
| **New job** | what they do now; "retiree" is a job too |
| **New home** | one of the nine faction zones |
| **Home type** | farm, village and so on: the list below |

**With AI on, the AI writes the new job and the home too** (the designer, 4174). *Claude's:* it also names one home type of the list, so that the picture fits; the job and the home's own words are free. The lists below are what the game uses with AI off.

**Each home type has two pictures:** one for the event of retiring there, and one cute woodcut for the Mail Room, in which the merc's own sprite moves. Neither is drawn before the list is accepted and the look of the letters page is.

## The letter: four parts (the designer, 4175, 4177)

| Part | What it says | Written for each (the designer, 4177) | Texts, with AI off |
|---|---|---|---|
| **Greetings** | hello, in their own way | archetype, gender | 315 × 10 versions = 3,150 |
| **What I do now** | the new job, the home, the zone, how it goes | archetype, top skill when they leave, that skill under 15 or 15 and more, gender | 315 × 21 × 2 × 3 versions = 39,690 |
| **Memories of your fort** | their top 3 or 4 memories | archetype, kind of memory, gender | 315 × 45 *(Claude's count)* × 2 versions = 28,350 |
| **Farewell** | goodbye, in their own way | archetype, gender | 315 × 10 versions = 3,150 |

315 = 150 archetypes for both genders, 15 for one. **74,340 texts** (the versions: the designer, 4178), against 47,880 background stories.

*Claude's proposals, wait for the designer:*

- **45 kinds of memory, not 68:** only Uncommon and rarer, as on the page under the letter; not one's own leaving; events and free text stand on that page only, since nothing true can be written ahead about a title.
- **At most one memory of a kind in a letter,** oldest first; each is a whole short paragraph that can stand beside any other.
- **Write in rounds:** first one of everything, so that every letter is whole; then the further versions. The three versions of *What I do now* are three different jobs.
- **"Joined the company" gets 10 versions,** like the greeting: it is Legendary, so it stands in every letter.
- **{name}, {place}, {skill} are filled in;** no "he" or "she" for the other person, so one text fits both.
- **First a table, then the texts,** as with the background stories: one writer plans which job, home and zone each archetype gets for a skill, so that nothing piles up; then the texts are written from it. The jobs and homes below are its menu. 15 and more is the grander life.

## The new jobs: DRAFT, waits for the designer

*(Claude's.)* **214 jobs,** from the lists the merc and thrall table was made with, as the designer asked (4174): the 269 jobs of about 60 games (E-0646 `repeats/rpg-jobs.json`), the 3,066 job names of the background stories (E-0761 `table/jobs/`) and what the 38 backgrounds cover ([backgrounds.md](backgrounds.md)).

- **One job for one life:** boar hunter, deer hunter and wolf hunter are all a hunter.
- **Left out:** fighting for pay (they have just stopped), jobs one is born to (king, goddess), work with captives but for the prison, anything with children.
- **Suits** names the skills a merc needs to be good at it; "any" is for everybody.

**Doing nothing much**

| New job | Homes | Suits |
|---|---|---|
| retiree | Village, Town house, Garden cottage, Beach hut, Hot spring, High pasture | any |
| rich idler | Manor | any |
| hermit | Cave home, Mountain hut, Cabin in the woods | Spirit, Survival |
| wanderer | Open road | Survival, Lore, Athletics |
| pilgrim | Open road | Spirit |
| landlord | Town house, Manor | Negotiation |

**Land and garden**

| New job | Homes | Suits |
|---|---|---|
| farmer | Farm | Nature |
| rice farmer | Farm | Nature |
| fruit grower | Farm, Vineyard | Nature |
| winemaker | Vineyard, Monastery | Nature, Alchemy |
| tea grower | Tea hill | Nature |
| beekeeper | Farm, Garden cottage | Nature, Animal Handling |
| gardener | Garden cottage, Manor, Castle | Nature |
| flower seller | Market, Garden cottage | Nature, Negotiation |
| herbalist | Garden cottage, Swamp hut | Nature, Doctor, Alchemy |
| mushroom grower | Cave home | Nature |
| truffle hunter | Cabin in the woods, Village | Nature, Survival |
| coconut picker | Beach hut | Nature, Athletics |
| date grower | Oasis | Nature |
| miller | Watermill | Nature, Athletics |

**Animals**

| New job | Homes | Suits |
|---|---|---|
| shepherd | High pasture | Animal Handling |
| cattle breeder | Farm, Nomad camp | Animal Handling |
| pig breeder | Farm | Animal Handling |
| goose keeper | Farm, Village | Animal Handling |
| reindeer herder | Nomad camp | Animal Handling, Survival |
| camel driver | Caravan, Oasis | Animal Handling |
| horse breeder | Horse ranch | Animal Handling |
| riding teacher | Horse ranch | Animal Handling |
| stable master | Horse ranch, Castle, Post station | Animal Handling |
| dog trainer | Beast yard, Village | Animal Handling |
| falconer | Beast yard, Castle | Animal Handling, Ranged |
| pigeon keeper | Town house, Post station | Animal Handling |
| beast tamer | Beast yard, Circus | Animal Handling |
| griffin keeper | Beast yard | Animal Handling |
| dragon keeper | Beast yard, Cave home | Animal Handling, Survival |
| animal doctor | Farm, Horse ranch, Village | Doctor, Animal Handling |
| rat catcher | Town house, Harbour | Survival, Roguery |

**Forest, mountain, mine**

| New job | Homes | Suits |
|---|---|---|
| hunter | Cabin in the woods | Ranged, Survival |
| trapper | Cabin in the woods | Survival |
| forest warden | Cabin in the woods, Treehouse | Ranged, Nature |
| woodcutter | Cabin in the woods | Athletics |
| charcoal burner | Cabin in the woods | Athletics |
| mountain guide | Mountain hut | Survival, Athletics |
| mountain rescuer | Mountain hut | Athletics, Doctor |
| swamp guide | Swamp hut | Survival |
| frog catcher | Swamp hut | Survival, Cooking |
| miner | Mining town | Mining |
| mine foreman | Mining town | Mining, Leadership |
| gold digger | Mining town, Open road | Mining |
| gem hunter | Mining town, Cave home | Mining, Roguery |
| treasure hunter | Old ruins, Open road | Lore, Roguery, Mining |
| archaeologist | Old ruins, Library | Lore, Mining |
| monster hunter | Open road, Village | Ranged, Melee, Survival |

**Water**

| New job | Homes | Suits |
|---|---|---|
| fisher | Fishing village, Watermill | Survival |
| boat builder | Fishing village, Harbour | Crafting |
| net mender | Fishing village | Tailoring |
| pearl diver | Fishing village, Beach hut | Athletics |
| sailor | Ship | Athletics |
| ship’s captain | Ship | Leadership, Survival |
| ship’s cook | Ship | Cooking |
| ship’s doctor | Ship | Doctor |
| pirate | Ship | Roguery, Melee, Intimidation |
| harbour master | Harbour | Leadership, Negotiation |
| dock worker | Harbour | Athletics |
| shipowner | Harbour | Negotiation |
| lighthouse keeper | Lighthouse | Survival, Crafting |
| ferryman | Fishing village, Village | Athletics, Survival |
| surfer | Beach hut | Athletics |
| bath keeper | Hot spring | Doctor, Cooking |
| masseur | Hot spring | Doctor, Athletics |

**Food and drink**

| New job | Homes | Suits |
|---|---|---|
| baker | Bakery | Cooking |
| cake maker | Bakery | Cooking, Artistry |
| butcher | Shop, Market | Cooking |
| cheese maker | High pasture, Farm | Cooking |
| sweet maker | Shop, Bakery | Cooking |
| noodle cook | Market | Cooking |
| palace cook | Castle | Cooking |
| innkeeper | Tavern | Cooking, Negotiation |
| barkeep | Tavern | Negotiation, Cooking |
| brewer | Tavern, Monastery | Cooking, Alchemy |
| bouncer | Tavern, Gaming house | Intimidation, Melee |
| tea master | Tea hill | Cooking, Spirit |
| moonshiner | Cabin in the woods, Bandit hideout | Alchemy |

**Making things**

| New job | Homes | Suits |
|---|---|---|
| blacksmith | Workshop, Village | Smithing |
| weaponsmith | Workshop, Castle | Smithing, Melee |
| goldsmith | Workshop | Smithing, Artistry |
| locksmith | Workshop, Shop | Smithing, Roguery |
| farrier | Horse ranch, Post station | Smithing, Animal Handling |
| bell founder | Workshop | Smithing |
| clockmaker | Workshop | Crafting |
| carpenter | Workshop, Village | Crafting |
| toymaker | Workshop, Shop | Crafting |
| shoemaker | Workshop, Village | Crafting, Tailoring |
| potter | Workshop, Village | Crafting |
| glassblower | Workshop | Crafting |
| instrument maker | Workshop | Crafting, Artistry |
| bowyer | Workshop, Cabin in the woods | Crafting, Ranged |
| candle maker | Workshop, Monastery | Crafting, Alchemy |
| coffin maker | Workshop, Graveyard | Crafting |
| tailor | Workshop, Shop | Tailoring |
| hat maker | Shop | Tailoring |
| weaver | Village, Workshop | Tailoring |
| costume maker | Theatre | Tailoring |
| perfume maker | Laboratory, Shop | Alchemy |
| builder | Village | Athletics, Crafting |
| architect | Town house | Crafting, Leadership |
| stonemason | Workshop, Graveyard | Mining, Crafting |
| inventor | Laboratory | Crafting, Smithing |
| firework maker | Laboratory | Alchemy |

**Trade**

| New job | Homes | Suits |
|---|---|---|
| shopkeeper | Shop | Negotiation |
| market trader | Market | Negotiation |
| caravan trader | Caravan | Negotiation |
| bookseller | Shop | Lore |
| pawnbroker | Shop | Negotiation, Roguery |
| antique dealer | Shop | Lore, Negotiation |
| matchmaker | Town house | Negotiation |
| banker | Town hall | Negotiation |
| auctioneer | Market | Negotiation |
| relic dealer | Shop, Old ruins | Lore, Roguery |

**Books and learning**

| New job | Homes | Suits |
|---|---|---|
| librarian | Library | Lore |
| historian | Library | Lore |
| map maker | Library, Harbour | Lore |
| language teacher | Town house | Lore |
| letter writer | Market, Town house | Lore |
| novelist | Town house, Garden cottage | Lore, Artistry |
| monster scholar | Library, Beast yard | Lore |
| star watcher | Wizard’s tower | Lore, Magic |

**Healing**

| New job | Homes | Suits |
|---|---|---|
| village healer | Village | Doctor |
| doctor | House of healing | Doctor |
| surgeon | House of healing | Doctor |
| nurse | House of healing | Doctor |
| apothecary | House of healing, Shop | Alchemy, Doctor |

**Magic**

| New job | Homes | Suits |
|---|---|---|
| wizard | Wizard’s tower | Magic |
| court wizard | Castle | Magic |
| village wizard | Village | Magic |
| magic teacher | Wizard’s tower | Magic |
| enchanter | Workshop, Wizard’s tower | Magic, Smithing |
| alchemist | Laboratory | Alchemy |
| potion maker | Laboratory, Swamp hut | Alchemy |
| witch | Swamp hut | Magic, Alchemy |
| necromancer | Graveyard | Magic, Spirit |
| curse breaker | Haunted house, Town house | Magic, Spirit |

**Faith and spirits**

| New job | Homes | Suits |
|---|---|---|
| priest | Temple | Spirit |
| shrine keeper | Temple, Sacred grove | Spirit |
| monk | Monastery | Spirit |
| abbot | Monastery | Spirit, Leadership |
| bell ringer | Temple | Athletics, Spirit |
| druid | Sacred grove | Nature, Spirit |
| shaman | Sacred grove, Nomad camp | Spirit |
| fortune teller | Market, Circus, Cave home | Spirit, Roguery |
| exorcist | Haunted house | Spirit |
| ghost keeper | Haunted house | Spirit |
| gravekeeper | Graveyard | Athletics, Spirit |
| cult leader | Old ruins | Spirit, Intimidation |

**Stage and art**

| New job | Homes | Suits |
|---|---|---|
| actor | Theatre | Artistry |
| singer | Theatre, Tavern | Artistry |
| musician | Theatre, Tavern, Nomad camp | Artistry |
| dancer | Theatre | Artistry, Athletics |
| theatre owner | Theatre | Leadership, Artistry |
| storyteller | Tavern, Nomad camp | Artistry, Lore |
| juggler | Circus | Artistry, Athletics |
| strongman | Circus | Athletics |
| clown | Circus | Artistry |
| ringmaster | Circus | Leadership, Intimidation |
| stage magician | Circus, Theatre | Roguery, Magic |
| painter | Art studio | Artistry |
| sculptor | Art studio | Artistry, Mining |
| tattooist | Art studio | Artistry |
| poet | Art studio, Garden cottage | Artistry |
| artist’s model | Art studio | Artistry, Athletics |

**Rule and law**

| New job | Homes | Suits |
|---|---|---|
| village elder | Village | Leadership |
| mayor | Town hall | Leadership |
| judge | Town hall | Leadership, Lore |
| sheriff | Town hall | Leadership, Intimidation |
| lawyer | Town hall | Negotiation, Lore |
| town clerk | Town hall | Lore |
| tax collector | Town hall | Intimidation, Negotiation |
| detective | Town house | Roguery, Lore |
| royal adviser | Castle | Leadership, Negotiation |
| envoy | Castle | Negotiation |
| lord | Manor, Castle | Leadership |
| butler | Manor | Negotiation, Cooking |
| housekeeper | Manor | Cooking, Tailoring |
| food taster | Castle | Alchemy, Cooking |

**Still near a sword**

| New job | Homes | Suits |
|---|---|---|
| captain of the guard | Castle | Leadership, Melee |
| gatekeeper | Castle | Intimidation, Melee |
| night watchman | Town house, Town hall | Ranged, Melee |
| beacon keeper | Mountain hut, Lighthouse | Ranged, Survival |
| drill sergeant | Fighting school, Castle | Intimidation, Leadership |
| sword teacher | Fighting school | Melee |
| archery teacher | Fighting school | Ranged |
| wrestling coach | Fighting school | Athletics, Melee |
| arena champion | Arena | Melee |
| arena trainer | Arena | Melee, Leadership |
| arena announcer | Arena | Intimidation, Artistry |
| caravan guard | Caravan | Melee, Ranged |
| prison warden | Prison | Intimidation, Leadership |
| prison cook | Prison | Cooking |
| executioner | Prison | Intimidation, Melee |
| debt collector | Town house, Gaming house | Intimidation |

**On the road**

| New job | Homes | Suits |
|---|---|---|
| coach driver | Post station | Animal Handling |
| messenger | Post station | Athletics |
| postmaster | Post station | Lore, Negotiation |
| toll collector | Post station | Intimidation, Negotiation |
| guide | Caravan, Nomad camp | Survival |

**Up to no good**

| New job | Homes | Suits |
|---|---|---|
| bandit chief | Bandit hideout | Leadership, Intimidation |
| smuggler | Bandit hideout, Harbour | Roguery |
| thief | Town house, Bandit hideout | Roguery |
| fence | Shop, Market | Roguery, Negotiation |
| forger | Art studio, Town house | Roguery, Artistry |
| card dealer | Gaming house | Roguery |
| gambler | Gaming house | Roguery |
| spy | Castle, Tavern | Roguery |
| masked avenger | Town house | Roguery, Melee |

## The home types: DRAFT, waits for the designer

*(Claude's.)* 53 homes: 40 from the first draft, 13 new because a job had nowhere to go. A home is on the list when it looks like no other one, and a man, a woman and any people could live there. "Where" keeps a home out of zones that have no such land; every zone has at least 27.

**In the country**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 1 | Farm | A wooden farmhouse with a barn, a vegetable patch and a field of grain. | farmer, rice farmer, fruit grower, beekeeper, cattle breeder, pig breeder, goose keeper, animal doctor, cheese maker | anywhere but Dragon Throne, Southern Isles, Catfolk Bazaar |
| 2 | Village | A few thatched houses around a well, with a big old tree. | retiree, truffle hunter, goose keeper, dog trainer, animal doctor, monster hunter, ferryman, blacksmith, carpenter, shoemaker, potter, weaver, builder, village healer, village wizard, village elder | anywhere |
| 3 | Garden cottage | A tiny house almost hidden behind its flowers. | retiree, beekeeper, gardener, flower seller, herbalist, novelist, poet | Western Kingdom, Elven Woods, Eastern Empire, Southern Isles |
| 4 | Vineyard | Rows of vines on a sunny slope below a stone house. | fruit grower, winemaker | Western Kingdom, Eastern Empire, Southern Isles |
| 5 | High pasture | A small hut on a green mountain meadow with grazing sheep. | retiree, shepherd, cheese maker | anywhere but Wolfkin Tribes, Elven Woods, Orc Horde, Catfolk Bazaar |
| 6 | Horse ranch | A long stable and a fenced meadow with horses on open grassland. | horse breeder, riding teacher, stable master, animal doctor, farrier | anywhere but Wolfkin Tribes, Elven Woods, Dragon Throne, Southern Isles |
| 7 | Watermill | A mill with a big wooden wheel beside a quiet stream. | miller, fisher | Wolfkin Tribes, Western Kingdom, Elven Woods, Eastern Empire |
| 8 | Tea hill **(new)** | A small teahouse among green rows of tea bushes. | tea grower, tea master | Eastern Empire, Southern Isles |

**In the wild**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 9 | Cabin in the woods | A log cabin among tall trees, with firewood stacked by the door. | hermit, truffle hunter, hunter, trapper, forest warden, woodcutter, charcoal burner, moonshiner, bowyer | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Elven Woods |
| 10 | Treehouse | A wooden house high in a giant tree, with a rope bridge to the next one. | forest warden | Elven Woods, Southern Isles |
| 11 | Swamp hut | A crooked hut on stilts over a misty swamp, with herbs drying under its roof. | herbalist, swamp guide, frog catcher, potion maker, witch | Eastern Empire, Orc Horde, Southern Isles |
| 12 | Cave home | A cave made cosy, with a front door, a rug and a chimney through the rock. | hermit, mushroom grower, dragon keeper, gem hunter, fortune teller | anywhere |
| 13 | Nomad camp | Round tents on a wide plain, with a herd grazing around them. | cattle breeder, reindeer herder, shaman, musician, storyteller, guide | Wolfkin Tribes, Orc Horde, Catfolk Bazaar |
| 14 | Oasis | Palm trees and a mud-brick house beside a blue pool in the desert. | date grower, camel driver | Catfolk Bazaar |
| 15 | Mining town | Wooden houses and ore carts at the mouth of a mine. | miner, mine foreman, gold digger, gem hunter | anywhere but Wolfkin Tribes, Elven Woods, Eastern Empire, Southern Isles |
| 16 | Mountain hut **(new)** | A stone hut just below the snow, with a lantern by its door. | hermit, mountain guide, mountain rescuer, beacon keeper | anywhere but Wolfkin Tribes, Elven Woods, Orc Horde, Southern Isles |
| 17 | Sacred grove **(new)** | Old standing stones in a ring of great trees. | shrine keeper, druid, shaman | anywhere but Dragon Throne, Southern Isles, Catfolk Bazaar |
| 18 | Old ruins **(new)** | Broken pillars half dug out of the ground, with ropes and tents. | treasure hunter, archaeologist, relic dealer, cult leader | anywhere |

**By the water**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 19 | Fishing village | Small houses on a shore, with boats pulled up and nets hung to dry. | fisher, boat builder, net mender, pearl diver, ferryman | anywhere but Elven Woods, Dragon Throne, Orc Horde |
| 20 | Harbour | A busy stone quay with tall ships, cranes and piles of crates. | rat catcher, boat builder, harbour master, dock worker, shipowner, map maker, smuggler | anywhere but Elven Woods, Dragon Throne, Orc Horde |
| 21 | Ship | The deck of a sailing ship far out at sea. | sailor, ship’s captain, ship’s cook, ship’s doctor, pirate | anywhere but Elven Woods, Dragon Throne, Orc Horde |
| 22 | Lighthouse | A white lighthouse on a rock, with waves all around it. | lighthouse keeper, beacon keeper | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Southern Isles |
| 23 | Beach hut | A palm-leaf hut on warm sand, with a hammock in front. | retiree, coconut picker, pearl diver, surfer | Southern Isles, Catfolk Bazaar |
| 24 | Hot spring | A wooden bathhouse beside a steaming pool. | retiree, bath keeper, masseur | anywhere but Wolfkin Tribes, Western Kingdom, Orc Horde, Southern Isles |

**In town**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 25 | Town house | A narrow house on a cobbled street, with flowers at the windows. | retiree, landlord, pigeon keeper, rat catcher, architect, matchmaker, language teacher, letter writer, novelist, curse breaker, detective, night watchman, debt collector, thief, forger, masked avenger | anywhere |
| 26 | Workshop | A workshop open to the street, its walls full of tools. | blacksmith, weaponsmith, goldsmith, locksmith, bell founder, clockmaker, carpenter, toymaker, shoemaker, potter, glassblower, instrument maker, bowyer, candle maker, coffin maker, tailor, weaver, stonemason, enchanter | anywhere |
| 27 | Shop | A small shop with a full window and a bell over the door. | butcher, sweet maker, locksmith, toymaker, tailor, hat maker, perfume maker, shopkeeper, bookseller, pawnbroker, antique dealer, relic dealer, apothecary, fence | anywhere |
| 28 | Bakery | A warm bakery with a stone oven and fresh bread in the window. | baker, cake maker, sweet maker | anywhere but Dragon Throne, Orc Horde, Catfolk Bazaar |
| 29 | Tavern | A low, busy room with barrels, long tables and a big fire. | innkeeper, barkeep, brewer, bouncer, singer, musician, storyteller, spy | anywhere |
| 30 | Theatre | A stage with red curtains in a small round theatre. | costume maker, actor, singer, musician, dancer, theatre owner, stage magician | anywhere but Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 31 | Library | Tall shelves of books with ladders, and people reading at long tables. | archaeologist, librarian, historian, map maker, monster scholar | anywhere but Northern Jarldom, Orc Horde, Southern Isles |
| 32 | House of healing | A bright hall with clean white beds and shelves of medicine. | doctor, surgeon, nurse, apothecary | anywhere |
| 33 | Market **(new)** | A square full of stalls under coloured awnings. | flower seller, butcher, noodle cook, market trader, auctioneer, letter writer, fortune teller, fence | anywhere |
| 34 | Town hall **(new)** | A tall stone house with a clock and wide steps. | banker, mayor, judge, sheriff, lawyer, town clerk, tax collector, night watchman | anywhere |
| 35 | Art studio **(new)** | A bright attic with easels, half-done statues and pots of paint. | painter, sculptor, tattooist, poet, artist’s model, forger | anywhere but Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 36 | Laboratory **(new)** | A room full of bubbling glasses, gears and scorch marks. | perfume maker, inventor, firework maker, alchemist, potion maker | anywhere but Wolfkin Tribes, Orc Horde, Southern Isles |
| 37 | Gaming house **(new)** | A dim hall with card tables, dice and red lanterns. | bouncer, debt collector, card dealer, gambler | anywhere but Northern Jarldom, Wolfkin Tribes, Elven Woods |

**Great houses**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 38 | Manor | A big country house with a long drive and trimmed hedges. | rich idler, landlord, gardener, lord, butler, housekeeper | anywhere but Orc Horde |
| 39 | Castle | A grey castle on a hill, with banners on its towers. | gardener, stable master, falconer, palace cook, weaponsmith, court wizard, royal adviser, envoy, lord, food taster, captain of the guard, gatekeeper, drill sergeant, spy | anywhere but Orc Horde, Southern Isles, Catfolk Bazaar |
| 40 | Wizard’s tower | A crooked tower full of strange lights. | star watcher, wizard, magic teacher, enchanter | anywhere but Orc Horde, Southern Isles |
| 41 | Temple | A quiet stone temple with candles and offerings. | priest, shrine keeper, bell ringer | anywhere |
| 42 | Monastery | White walls and a small bell tower high on a cliff. | winemaker, brewer, candle maker, monk, abbot | anywhere but Wolfkin Tribes, Elven Woods, Orc Horde, Catfolk Bazaar |

**For those who can’t sit still**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 43 | Fighting school | A sandy yard with wooden dummies and racks of practice swords. | drill sergeant, sword teacher, archery teacher, wrestling coach | anywhere |
| 44 | Arena | A round stone arena with flags and full stands. | arena champion, arena trainer, arena announcer | Western Kingdom, Dragon Throne, Orc Horde, Catfolk Bazaar |
| 45 | Beast yard | Big pens with a griffin and a giant boar in them. | dog trainer, falconer, beast tamer, griffin keeper, dragon keeper, monster scholar | anywhere but Western Kingdom, Eastern Empire, Southern Isles |
| 46 | Caravan | A line of painted wagons on a long road. | camel driver, caravan trader, caravan guard, guide | Western Kingdom, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 47 | Graveyard | A small house beside old graves and bare trees. | coffin maker, stonemason, necromancer, gravekeeper | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Orc Horde |
| 48 | Prison | A stone prison with one lit window over its gate. | prison warden, prison cook, executioner | anywhere but Elven Woods, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 49 | Bandit hideout | Tents and stolen chests behind a waterfall. | moonshiner, bandit chief, smuggler, thief | anywhere but Northern Jarldom, Dragon Throne, Eastern Empire, Catfolk Bazaar |
| 50 | Circus **(new)** | A big striped tent with wagons around it. | beast tamer, fortune teller, juggler, strongman, clown, ringmaster, stage magician | anywhere but Northern Jarldom, Elven Woods, Dragon Throne |
| 51 | Post station **(new)** | A roadside station with a mail coach and fresh horses. | stable master, pigeon keeper, farrier, coach driver, messenger, postmaster, toll collector | anywhere |
| 52 | Open road **(new)** | A campfire beside a long road, a pack leaning on a milestone. | wanderer, pilgrim, gold digger, treasure hunter, monster hunter | anywhere |
| 53 | Haunted house **(new)** | A crooked old house with candles moving behind the windows. | curse breaker, exorcist, ghost keeper | anywhere but Dragon Throne, Orc Horde, Southern Isles, Catfolk Bazaar |

## Still to design

- The story without AI: good, varied, and it makes sense.
- Who gets which job, zone and home; what a second retirement does.
- The titles; the picture when they come back (4164: the same place or an alternate one); letters and visits afterwards (postponed, 4164).
