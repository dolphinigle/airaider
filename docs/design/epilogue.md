# The epilogue: what became of a merc who retired

**The core document for the epilogue (D-1103 points 4164, 4165, 4170, 4171, 4174 to 4181); v6-todo B60. To look at: https://claude.ai/artifact/GVKWLFLFSLYjczu3BtQpkU (E-0778).** *(Claude's)* marks what Claude proposed. The building and its letters page: [mail-room.md](mail-room.md).

## What the player sees (the designer, 4171)

1. **Retiring is a special event in the newspaper,** with a title, the picture of the new home without the person, and a big button "Read epilogue".
2. **The epilogue begins with a letter from the merc:** what they do now, and thanks, if they have any.
3. **Under it their memory page,** filtered at Uncommon and rarer; the player can change the filter there ([memories.md](memories.md)).

## What an epilogue is made of (the designer, 4171)

| Part | What |
|---|---|
| **The story** | the letter. AI on: written by the AI from their traits, bio and memories (the rarer ones only when there are too many). AI off: made from what we write ahead. How: "The letter" below |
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
- **All versions are written together** (the designer, 4179): a writer who sees them side by side makes them differ. *Claude's:* one writer writes a whole archetype, his and hers: all greetings and farewells, all jobs, all memories. The three versions of *What I do now* are three different jobs.
- **"Joined the company" gets 10 versions,** like the greeting: it is Legendary, so it stands in every letter.
- **{name}, {place}, {skill} are filled in;** no "he" or "she" for the other person, so one text fits both.
- **First a table, then the texts,** as with the background stories: one writer plans which job, home and zone each archetype gets for a skill, so that nothing piles up; then the texts are written from it. The jobs and homes below are its menu. 15 and more is the grander life.

## The new jobs: DRAFT, waits for the designer

*(Claude's.)* **262 jobs,** from the lists the merc and thrall table was made with (4174): the 269 jobs of about 60 games (E-0646 `repeats/rpg-jobs.json`), the 3,066 job names of the background stories (E-0761 `table/jobs/`) and what the 38 backgrounds cover ([backgrounds.md](backgrounds.md)). Source: `jobs.txt` in E-0778, written here by its `build.py`; never edit below by hand.

- **One job for one life:** boar hunter, deer hunter and wolf hunter are all a hunter.
- **Left out:** fighting for pay (they have just stopped), jobs one is born to (king, goddess), work with captives but for the prison, anything with children.
- **Suits** names the skills that can lead to the job; "any" is for everybody. **Level:** the top skill when they leave: under 15 the humble life, 15 and more the grand one.
- Every skill has at least 6 jobs at each level.

**Doing nothing much**

| New job | Homes | Suits | Level |
|---|---|---|---|
| retiree | Village, Town house, Garden cottage, Beach hut, Hot spring, High pasture | any | any level |
| rich idler | Manor | any | any level |
| hermit | Cave home, Mountain hut, Cabin in the woods | Spirit, Survival | any level |
| wanderer | Open road | Survival, Lore, Athletics | any level |
| pilgrim | Open road | Spirit | any level |
| landlord | Town house, Manor | Negotiation | under 15 |

**Land and garden**

| New job | Homes | Suits | Level |
|---|---|---|---|
| farmer | Farm | Nature | under 15 |
| rice farmer | Farm | Nature | under 15 |
| fruit grower | Farm, Vineyard | Nature | under 15 |
| winemaker | Vineyard, Monastery | Nature, Alchemy | 15+ |
| tea grower | Tea hill | Nature | under 15 |
| beekeeper | Farm, Garden cottage | Nature, Animal Handling | under 15 |
| gardener | Garden cottage, Manor, Castle | Nature | any level |
| flower seller | Market, Garden cottage | Nature, Negotiation | under 15 |
| herbalist | Garden cottage, Swamp hut | Nature, Doctor, Alchemy | any level |
| mushroom grower | Cave home | Nature | under 15 |
| truffle hunter | Cabin in the woods, Village | Nature, Survival | under 15 |
| coconut picker | Beach hut | Nature, Athletics | under 15 |
| date grower | Oasis | Nature | under 15 |
| miller | Watermill | Nature, Athletics | under 15 |
| rare flower breeder | Garden cottage, Tea hill | Nature | 15+ |
| farm overseer | Farm, Vineyard | Leadership, Nature | under 15 |

**Animals**

| New job | Homes | Suits | Level |
|---|---|---|---|
| shepherd | High pasture | Animal Handling | under 15 |
| cattle breeder | Farm, Nomad camp | Animal Handling | under 15 |
| pig breeder | Farm | Animal Handling | under 15 |
| goose keeper | Farm, Village | Animal Handling | under 15 |
| reindeer herder | Nomad camp | Animal Handling, Survival | under 15 |
| camel driver | Caravan, Oasis | Animal Handling | under 15 |
| horse breeder | Horse ranch | Animal Handling | any level |
| riding teacher | Horse ranch | Animal Handling | under 15 |
| stable master | Horse ranch, Castle, Post station | Animal Handling | under 15 |
| dog trainer | Beast yard, Village | Animal Handling | under 15 |
| falconer | Beast yard, Castle | Animal Handling, Ranged | 15+ |
| pigeon keeper | Town house, Post station | Animal Handling | under 15 |
| beast tamer | Beast yard, Circus | Animal Handling | 15+ |
| griffin keeper | Beast yard | Animal Handling | 15+ |
| dragon keeper | Beast yard, Cave home | Animal Handling, Survival | 15+ |
| animal doctor | Farm, Horse ranch, Village | Doctor, Animal Handling | any level |
| rat catcher | Town house, Harbour | Survival, Roguery | under 15 |
| racehorse trainer | Horse ranch | Animal Handling | 15+ |
| bird keeper | Treehouse, Castle | Animal Handling, Nature | under 15 |

**Forest, mountain, mine**

| New job | Homes | Suits | Level |
|---|---|---|---|
| hunter | Cabin in the woods | Ranged, Survival | under 15 |
| trapper | Cabin in the woods | Survival | under 15 |
| forest warden | Cabin in the woods, Treehouse | Ranged, Nature | under 15 |
| woodcutter | Cabin in the woods | Athletics | under 15 |
| charcoal burner | Cabin in the woods | Athletics | under 15 |
| mountain guide | Mountain hut | Survival, Athletics | any level |
| mountain rescuer | Mountain hut | Athletics, Doctor | 15+ |
| swamp guide | Swamp hut | Survival | under 15 |
| frog catcher | Swamp hut | Survival, Cooking | under 15 |
| miner | Mining town | Mining | under 15 |
| mine foreman | Mining town | Mining, Leadership | any level |
| gold digger | Mining town, Open road | Mining | under 15 |
| gem hunter | Mining town, Cave home | Mining, Roguery | 15+ |
| treasure hunter | Old ruins, Open road | Lore, Roguery, Mining | 15+ |
| archaeologist | Old ruins, Library | Lore, Mining | any level |
| monster hunter | Open road, Village | Ranged, Melee, Survival | 15+ |
| mine owner | Mining town, Manor | Mining, Negotiation | 15+ |
| tunnel builder | Mining town, Town house | Mining, Crafting | 15+ |
| quarry worker | Mining town | Mining | under 15 |
| royal huntsman | Castle, Cabin in the woods | Ranged, Survival | 15+ |

**Water**

| New job | Homes | Suits | Level |
|---|---|---|---|
| fisher | Fishing village, Watermill | Survival | under 15 |
| boat builder | Fishing village, Harbour | Crafting | under 15 |
| net mender | Fishing village | Tailoring | under 15 |
| pearl diver | Fishing village, Beach hut | Athletics | any level |
| sailor | Ship | Athletics | under 15 |
| ship’s captain | Ship | Leadership, Survival | 15+ |
| ship’s cook | Ship | Cooking | under 15 |
| ship’s doctor | Ship | Doctor | under 15 |
| pirate | Ship | Roguery, Melee, Intimidation | any level |
| harbour master | Harbour | Leadership, Negotiation | 15+ |
| dock worker | Harbour | Athletics | under 15 |
| shipowner | Harbour | Negotiation | 15+ |
| lighthouse keeper | Lighthouse | Survival, Crafting | under 15 |
| ferryman | Fishing village, Village | Athletics, Survival | under 15 |
| surfer | Beach hut | Athletics | any level |
| bath keeper | Hot spring | Doctor, Cooking | under 15 |
| masseur | Hot spring | Doctor, Athletics | under 15 |
| dock foreman | Harbour | Leadership, Athletics | under 15 |

**Food and drink**

| New job | Homes | Suits | Level |
|---|---|---|---|
| baker | Bakery | Cooking | under 15 |
| cake maker | Bakery | Cooking, Artistry | 15+ |
| butcher | Shop, Market | Cooking | under 15 |
| cheese maker | High pasture, Farm | Cooking | under 15 |
| sweet maker | Shop, Bakery | Cooking | under 15 |
| noodle cook | Market | Cooking | under 15 |
| palace cook | Castle | Cooking | 15+ |
| innkeeper | Tavern | Cooking, Negotiation | any level |
| barkeep | Tavern | Negotiation, Cooking | under 15 |
| brewer | Tavern, Monastery | Cooking, Alchemy | any level |
| bouncer | Tavern, Gaming house | Intimidation, Melee | under 15 |
| tea master | Tea hill | Cooking, Spirit | 15+ |
| moonshiner | Cabin in the woods, Bandit hideout | Alchemy | under 15 |
| feast master | Manor, Castle | Cooking, Leadership | 15+ |

**Making things**

| New job | Homes | Suits | Level |
|---|---|---|---|
| blacksmith | Workshop, Village | Smithing | any level |
| weaponsmith | Workshop, Castle | Smithing, Melee | 15+ |
| goldsmith | Workshop | Smithing, Artistry | 15+ |
| locksmith | Workshop, Shop | Smithing, Roguery | under 15 |
| farrier | Horse ranch, Post station | Smithing, Animal Handling | under 15 |
| bell founder | Workshop | Smithing | 15+ |
| clockmaker | Workshop | Crafting | 15+ |
| carpenter | Workshop, Village | Crafting | any level |
| toymaker | Workshop, Shop | Crafting | any level |
| shoemaker | Workshop, Village | Crafting, Tailoring | under 15 |
| potter | Workshop, Village | Crafting | under 15 |
| glassblower | Workshop | Crafting | under 15 |
| instrument maker | Workshop | Crafting, Artistry | 15+ |
| bowyer | Workshop, Cabin in the woods | Crafting, Ranged | any level |
| candle maker | Workshop, Monastery | Crafting, Alchemy | under 15 |
| coffin maker | Workshop, Graveyard | Crafting | under 15 |
| tailor | Workshop, Shop | Tailoring | under 15 |
| hat maker | Shop | Tailoring | any level |
| weaver | Village, Workshop | Tailoring | under 15 |
| costume maker | Theatre | Tailoring | 15+ |
| perfume maker | Laboratory, Shop | Alchemy | 15+ |
| builder | Village | Athletics, Crafting | under 15 |
| architect | Town house | Crafting, Leadership | 15+ |
| stonemason | Workshop, Graveyard | Mining, Crafting | any level |
| inventor | Laboratory | Crafting, Smithing | 15+ |
| firework maker | Laboratory | Alchemy | 15+ |
| royal swordsmith | Castle | Smithing | 15+ |
| gem cutter | Workshop, Shop | Smithing, Mining | 15+ |
| court tailor | Castle, Shop | Tailoring | 15+ |
| tapestry weaver | Castle, Workshop | Tailoring, Artistry | 15+ |
| dressmaker to the rich | Shop, Town house | Tailoring, Negotiation | 15+ |
| flag and sail maker | Harbour, Fishing village | Tailoring | under 15 |
| clothes mender | Village, Market | Tailoring | under 15 |
| tinker | Open road, Market | Smithing | under 15 |
| kettle maker | Workshop | Smithing, Crafting | under 15 |
| nail and horseshoe maker | Village | Smithing | under 15 |
| gunsmith | Workshop | Ranged, Smithing | 15+ |
| flying carpet weaver | Shop, Caravan | Tailoring, Magic | 15+ |

**Trade**

| New job | Homes | Suits | Level |
|---|---|---|---|
| shopkeeper | Shop | Negotiation | under 15 |
| market trader | Market | Negotiation | under 15 |
| caravan trader | Caravan | Negotiation | 15+ |
| bookseller | Shop | Lore | under 15 |
| pawnbroker | Shop | Negotiation, Roguery | under 15 |
| antique dealer | Shop | Lore, Negotiation | 15+ |
| matchmaker | Town house | Negotiation | any level |
| banker | Town hall | Negotiation | 15+ |
| auctioneer | Market | Negotiation | any level |
| relic dealer | Shop, Old ruins | Lore, Roguery | under 15 |

**Books and learning**

| New job | Homes | Suits | Level |
|---|---|---|---|
| librarian | Library | Lore | any level |
| historian | Library | Lore | 15+ |
| map maker | Library, Harbour | Lore | any level |
| language teacher | Town house | Lore | under 15 |
| letter writer | Market, Town house | Lore | under 15 |
| novelist | Town house, Garden cottage | Lore, Artistry | any level |
| monster scholar | Library, Beast yard | Lore | 15+ |
| star watcher | Wizard’s tower | Lore, Magic | 15+ |

**Healing**

| New job | Homes | Suits | Level |
|---|---|---|---|
| village healer | Village | Doctor | under 15 |
| doctor | House of healing | Doctor | any level |
| surgeon | House of healing | Doctor | 15+ |
| nurse | House of healing | Doctor | under 15 |
| apothecary | House of healing, Shop | Alchemy, Doctor | any level |
| royal physician | Castle | Doctor | 15+ |
| hospital head | House of healing | Doctor, Leadership | 15+ |

**Magic**

| New job | Homes | Suits | Level |
|---|---|---|---|
| wizard | Wizard’s tower | Magic | any level |
| court wizard | Castle | Magic | 15+ |
| village wizard | Village | Magic | under 15 |
| magic teacher | Wizard’s tower | Magic | 15+ |
| enchanter | Workshop, Wizard’s tower | Magic, Smithing | 15+ |
| alchemist | Laboratory | Alchemy | 15+ |
| potion maker | Laboratory, Swamp hut | Alchemy | any level |
| witch | Swamp hut | Magic, Alchemy | any level |
| necromancer | Graveyard | Magic, Spirit | 15+ |
| curse breaker | Haunted house, Town house | Magic, Spirit | any level |
| archmage | Wizard’s tower | Magic | 15+ |
| furnace mage | Workshop | Magic, Smithing | any level |
| forest sage | Treehouse, Sacred grove | Nature | 15+ |
| golem maker | Laboratory, Wizard’s tower | Magic, Crafting | 15+ |

**Faith and spirits**

| New job | Homes | Suits | Level |
|---|---|---|---|
| priest | Temple | Spirit | under 15 |
| shrine keeper | Temple, Sacred grove | Spirit | under 15 |
| monk | Monastery | Spirit | under 15 |
| abbot | Monastery | Spirit, Leadership | 15+ |
| bell ringer | Temple | Athletics, Spirit | under 15 |
| druid | Sacred grove | Nature, Spirit | any level |
| shaman | Sacred grove, Nomad camp | Spirit | any level |
| fortune teller | Market, Circus, Cave home | Spirit, Roguery | under 15 |
| exorcist | Haunted house | Spirit | any level |
| ghost keeper | Haunted house | Spirit | any level |
| gravekeeper | Graveyard | Athletics, Spirit | under 15 |
| cult leader | Old ruins | Spirit, Intimidation | 15+ |
| high priest | Temple | Spirit | 15+ |

**Stage and art**

| New job | Homes | Suits | Level |
|---|---|---|---|
| actor | Theatre | Artistry | any level |
| singer | Theatre, Tavern | Artistry | any level |
| musician | Theatre, Tavern, Nomad camp | Artistry | any level |
| dancer | Theatre | Artistry, Athletics | any level |
| theatre owner | Theatre | Leadership, Artistry | 15+ |
| storyteller | Tavern, Nomad camp | Artistry, Lore | under 15 |
| juggler | Circus | Artistry, Athletics | any level |
| strongman | Circus | Athletics | any level |
| clown | Circus | Artistry | under 15 |
| ringmaster | Circus | Leadership, Intimidation | 15+ |
| stage magician | Circus, Theatre | Roguery, Magic | any level |
| painter | Art studio | Artistry | any level |
| sculptor | Art studio | Artistry, Mining | 15+ |
| tattooist | Art studio | Artistry | any level |
| poet | Art studio, Garden cottage | Artistry | any level |
| artist’s model | Art studio | Artistry, Athletics | under 15 |
| trick archer | Circus | Ranged | 15+ |
| court painter | Castle, Art studio | Artistry | 15+ |
| opera singer | Theatre | Artistry | 15+ |
| puppeteer | Theatre, Market | Artistry, Crafting | under 15 |
| court jester | Castle | Artistry, Roguery | any level |
| acrobat | Circus | Athletics | any level |
| snake charmer | Market, Circus | Animal Handling | under 15 |
| hypnotist | Circus, Theatre | Magic, Roguery | any level |

**Rule and law**

| New job | Homes | Suits | Level |
|---|---|---|---|
| village elder | Village | Leadership | any level |
| mayor | Town hall | Leadership | 15+ |
| judge | Town hall | Leadership, Lore | 15+ |
| sheriff | Town hall | Leadership, Intimidation | under 15 |
| lawyer | Town hall | Negotiation, Lore | any level |
| town clerk | Town hall | Lore | under 15 |
| tax collector | Town hall | Intimidation, Negotiation | any level |
| detective | Town house | Roguery, Lore | any level |
| royal adviser | Castle | Leadership, Negotiation | 15+ |
| envoy | Castle | Negotiation | 15+ |
| lord | Manor, Castle | Leadership | 15+ |
| butler | Manor | Negotiation, Cooking | under 15 |
| housekeeper | Manor | Cooking, Tailoring | under 15 |
| food taster | Castle | Alchemy, Cooking | under 15 |
| guild master | Town hall | Leadership, Negotiation | 15+ |
| governor | Town hall, Castle | Leadership | 15+ |
| night watch sergeant | Town hall | Leadership, Intimidation | under 15 |
| guild receptionist | Town hall | Negotiation | under 15 |
| maid | Manor, Castle | Cooking, Tailoring | under 15 |

**Still near a sword**

| New job | Homes | Suits | Level |
|---|---|---|---|
| captain of the guard | Castle | Leadership, Melee | 15+ |
| gatekeeper | Castle | Intimidation, Melee | under 15 |
| night watchman | Town house, Town hall | Ranged, Melee | under 15 |
| beacon keeper | Mountain hut, Lighthouse | Ranged, Survival | under 15 |
| drill sergeant | Fighting school, Castle | Intimidation, Leadership | any level |
| sword teacher | Fighting school | Melee | 15+ |
| archery teacher | Fighting school | Ranged | 15+ |
| wrestling coach | Fighting school | Athletics, Melee | any level |
| arena champion | Arena | Melee | 15+ |
| arena trainer | Arena | Melee, Leadership | 15+ |
| arena announcer | Arena | Intimidation, Artistry | under 15 |
| caravan guard | Caravan | Melee, Ranged | under 15 |
| prison warden | Prison | Intimidation, Leadership | 15+ |
| prison cook | Prison | Cooking | under 15 |
| executioner | Prison | Intimidation, Melee | any level |
| debt collector | Town house, Gaming house | Intimidation | any level |
| royal champion | Castle, Arena | Melee | 15+ |
| wrestling champion | Arena | Athletics | 15+ |
| shooting champion | Arena | Ranged | 15+ |

**On the road**

| New job | Homes | Suits | Level |
|---|---|---|---|
| coach driver | Post station | Animal Handling | under 15 |
| messenger | Post station | Athletics | under 15 |
| postmaster | Post station | Lore, Negotiation | under 15 |
| toll collector | Post station | Intimidation, Negotiation | under 15 |
| guide | Caravan, Nomad camp | Survival | under 15 |
| explorer | Ship, Open road | Survival, Lore | 15+ |
| caravan leader | Caravan, Oasis | Leadership, Survival | under 15 |

**Up to no good**

| New job | Homes | Suits | Level |
|---|---|---|---|
| bandit chief | Bandit hideout | Leadership, Intimidation | 15+ |
| smuggler | Bandit hideout, Harbour | Roguery | any level |
| thief | Town house, Bandit hideout | Roguery | any level |
| fence | Shop, Market | Roguery, Negotiation | under 15 |
| forger | Art studio, Town house | Roguery, Artistry | 15+ |
| card dealer | Gaming house | Roguery | under 15 |
| gambler | Gaming house | Roguery | any level |
| spy | Castle, Tavern | Roguery | 15+ |
| masked avenger | Town house | Roguery, Melee | 15+ |
| crime lord | Gaming house, Manor | Roguery, Intimidation | 15+ |

## The home types: DRAFT, waits for the designer

*(Claude's.)* 53 homes. A home is on the list when it looks like no other one, jobs lead there, and a man, a woman and any people could live there. "Where" keeps a home out of zones that have no such land; every zone has at least 27. Source: `homes.txt`.

**In the country**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 1 | Farm | A wooden farmhouse with a barn, a vegetable patch and a field of grain. | farmer, rice farmer, fruit grower, beekeeper, farm overseer, cattle breeder, pig breeder, goose keeper, animal doctor, cheese maker | not in Dragon Throne, Southern Isles, Catfolk Bazaar |
| 2 | Village | A few thatched houses around a well, with a big old tree. | retiree, truffle hunter, goose keeper, dog trainer, animal doctor, monster hunter, ferryman, blacksmith, carpenter, shoemaker, potter, weaver, builder, clothes mender, nail and horseshoe maker, village healer, village wizard, village elder | anywhere |
| 3 | Garden cottage | A tiny house almost hidden behind its flowers. | retiree, beekeeper, gardener, flower seller, herbalist, rare flower breeder, novelist, poet | Western Kingdom, Elven Woods, Eastern Empire, Southern Isles |
| 4 | Vineyard | Rows of vines on a sunny slope below a stone house. | fruit grower, winemaker, farm overseer | Western Kingdom, Eastern Empire, Southern Isles |
| 5 | High pasture | A small hut on a green mountain meadow with grazing sheep. | retiree, shepherd, cheese maker | not in Wolfkin Tribes, Elven Woods, Orc Horde, Catfolk Bazaar |
| 6 | Horse ranch | A long stable and a fenced meadow with horses on open grassland. | horse breeder, riding teacher, stable master, animal doctor, racehorse trainer, farrier | not in Wolfkin Tribes, Elven Woods, Dragon Throne, Southern Isles |
| 7 | Watermill | A mill with a big wooden wheel beside a quiet stream. | miller, fisher | Wolfkin Tribes, Western Kingdom, Elven Woods, Eastern Empire |
| 8 | Tea hill | A small teahouse among green rows of tea bushes. | tea grower, rare flower breeder, tea master | Eastern Empire, Southern Isles |

**In the wild**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 9 | Cabin in the woods | A log cabin among tall trees, with firewood stacked by the door. | hermit, truffle hunter, hunter, trapper, forest warden, woodcutter, charcoal burner, royal huntsman, moonshiner, bowyer | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Elven Woods |
| 10 | Treehouse | A wooden house high in a giant tree, with a rope bridge to the next one. | bird keeper, forest warden, forest sage | Elven Woods, Southern Isles |
| 11 | Swamp hut | A crooked hut on stilts over a misty swamp, with herbs drying under its roof. | herbalist, swamp guide, frog catcher, potion maker, witch | Eastern Empire, Orc Horde, Southern Isles |
| 12 | Cave home | A cave made cosy, with a front door, a rug and a chimney through the rock. | hermit, mushroom grower, dragon keeper, gem hunter, fortune teller | anywhere |
| 13 | Nomad camp | Round tents on a wide plain, with a herd grazing around them. | cattle breeder, reindeer herder, shaman, musician, storyteller, guide | Wolfkin Tribes, Orc Horde, Catfolk Bazaar |
| 14 | Oasis | Palm trees and a mud-brick house beside a blue pool in the desert. | date grower, camel driver, caravan leader | Catfolk Bazaar |
| 15 | Mining town | Wooden houses and ore carts at the mouth of a mine. | miner, mine foreman, gold digger, gem hunter, mine owner, tunnel builder, quarry worker | not in Wolfkin Tribes, Elven Woods, Eastern Empire, Southern Isles |
| 16 | Mountain hut | A stone hut just below the snow, with a lantern by its door. | hermit, mountain guide, mountain rescuer, beacon keeper | not in Wolfkin Tribes, Elven Woods, Orc Horde, Southern Isles |
| 17 | Sacred grove | Old standing stones in a ring of great trees. | forest sage, shrine keeper, druid, shaman | not in Dragon Throne, Southern Isles, Catfolk Bazaar |
| 18 | Old ruins | Broken pillars half dug out of the ground, with ropes and tents. | treasure hunter, archaeologist, relic dealer, cult leader | anywhere |

**By the water**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 19 | Fishing village | Small houses on a shore, with boats pulled up and nets hung to dry. | fisher, boat builder, net mender, pearl diver, ferryman, flag and sail maker | not in Elven Woods, Dragon Throne, Orc Horde |
| 20 | Harbour | A busy stone quay with tall ships, cranes and piles of crates. | rat catcher, boat builder, harbour master, dock worker, shipowner, dock foreman, flag and sail maker, map maker, smuggler | not in Elven Woods, Dragon Throne, Orc Horde |
| 21 | Ship | The deck of a sailing ship far out at sea. | sailor, ship’s captain, ship’s cook, ship’s doctor, pirate, explorer | not in Elven Woods, Dragon Throne, Orc Horde |
| 22 | Lighthouse | A white lighthouse on a rock, with waves all around it. | lighthouse keeper, beacon keeper | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Southern Isles |
| 23 | Beach hut | A palm-leaf hut on warm sand, with a hammock in front. | retiree, coconut picker, pearl diver, surfer | Southern Isles, Catfolk Bazaar |
| 24 | Hot spring | A wooden bathhouse beside a steaming pool. | retiree, bath keeper, masseur | not in Wolfkin Tribes, Western Kingdom, Orc Horde, Southern Isles |

**In town**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 25 | Town house | A narrow house on a cobbled street, with flowers at the windows. | retiree, landlord, pigeon keeper, rat catcher, tunnel builder, architect, dressmaker to the rich, matchmaker, language teacher, letter writer, novelist, curse breaker, detective, night watchman, debt collector, thief, forger, masked avenger | anywhere |
| 26 | Workshop | A workshop open to the street, its walls full of tools. | blacksmith, weaponsmith, goldsmith, locksmith, bell founder, clockmaker, carpenter, toymaker, shoemaker, potter, glassblower, instrument maker, bowyer, candle maker, coffin maker, tailor, weaver, stonemason, gem cutter, tapestry weaver, kettle maker, gunsmith, enchanter, furnace mage | anywhere |
| 27 | Shop | A small shop with a full window and a bell over the door. | butcher, sweet maker, locksmith, toymaker, tailor, hat maker, perfume maker, gem cutter, court tailor, dressmaker to the rich, flying carpet weaver, shopkeeper, bookseller, pawnbroker, antique dealer, relic dealer, apothecary, fence | anywhere |
| 28 | Bakery | A warm bakery with a stone oven and fresh bread in the window. | baker, cake maker, sweet maker | not in Dragon Throne, Orc Horde, Catfolk Bazaar |
| 29 | Tavern | A low, busy room with barrels, long tables and a big fire. | innkeeper, barkeep, brewer, bouncer, singer, musician, storyteller, spy | anywhere |
| 30 | Theatre | A stage with red curtains in a small round theatre. | costume maker, actor, singer, musician, dancer, theatre owner, stage magician, opera singer, puppeteer, hypnotist | not in Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 31 | Library | Tall shelves of books with ladders, and people reading at long tables. | archaeologist, librarian, historian, map maker, monster scholar | not in Northern Jarldom, Orc Horde, Southern Isles |
| 32 | House of healing | A bright hall with clean white beds and shelves of medicine. | doctor, surgeon, nurse, apothecary, hospital head | anywhere |
| 33 | Market | A square full of stalls under coloured awnings. | flower seller, butcher, noodle cook, clothes mender, tinker, market trader, auctioneer, letter writer, fortune teller, puppeteer, snake charmer, fence | anywhere |
| 34 | Town hall | A tall stone house with a clock and wide steps. | banker, mayor, judge, sheriff, lawyer, town clerk, tax collector, guild master, governor, night watch sergeant, guild receptionist, night watchman | anywhere |
| 35 | Art studio | A bright attic with easels, half-done statues and pots of paint. | painter, sculptor, tattooist, poet, artist’s model, court painter, forger | not in Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 36 | Laboratory | A room full of bubbling glasses, gears and scorch marks. | perfume maker, inventor, firework maker, alchemist, potion maker, golem maker | not in Wolfkin Tribes, Orc Horde, Southern Isles |
| 37 | Gaming house | A dim hall with card tables, dice and red lanterns. | bouncer, debt collector, card dealer, gambler, crime lord | not in Northern Jarldom, Wolfkin Tribes, Elven Woods |

**Great houses**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 38 | Manor | A big country house with a long drive and trimmed hedges. | rich idler, landlord, gardener, mine owner, feast master, lord, butler, housekeeper, maid, crime lord | not in Orc Horde |
| 39 | Castle | A grey castle on a hill, with banners on its towers. | gardener, stable master, falconer, bird keeper, royal huntsman, palace cook, feast master, weaponsmith, royal swordsmith, court tailor, tapestry weaver, royal physician, court wizard, court painter, court jester, royal adviser, envoy, lord, food taster, governor, maid, captain of the guard, gatekeeper, drill sergeant, royal champion, spy | not in Orc Horde, Southern Isles, Catfolk Bazaar |
| 40 | Wizard’s tower | A crooked tower full of strange lights. | star watcher, wizard, magic teacher, enchanter, archmage, golem maker | not in Orc Horde, Southern Isles |
| 41 | Temple | A quiet stone temple with candles and offerings. | priest, shrine keeper, bell ringer, high priest | anywhere |
| 42 | Monastery | White walls and a small bell tower high on a cliff. | winemaker, brewer, candle maker, monk, abbot | not in Wolfkin Tribes, Elven Woods, Orc Horde, Catfolk Bazaar |

**For those who can’t sit still**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 43 | Fighting school | A sandy yard with wooden dummies and racks of practice swords. | drill sergeant, sword teacher, archery teacher, wrestling coach | anywhere |
| 44 | Arena | A round stone arena with flags and full stands. | arena champion, arena trainer, arena announcer, royal champion, wrestling champion, shooting champion | Western Kingdom, Dragon Throne, Orc Horde, Catfolk Bazaar |
| 45 | Beast yard | Big pens with a griffin and a giant boar in them. | dog trainer, falconer, beast tamer, griffin keeper, dragon keeper, monster scholar | not in Western Kingdom, Eastern Empire, Southern Isles |
| 46 | Caravan | A line of painted wagons on a long road. | camel driver, flying carpet weaver, caravan trader, caravan guard, guide, caravan leader | Western Kingdom, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 47 | Graveyard | A small house beside old graves and bare trees. | coffin maker, stonemason, necromancer, gravekeeper | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Orc Horde |
| 48 | Prison | A stone prison with one lit window over its gate. | prison warden, prison cook, executioner | not in Elven Woods, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 49 | Bandit hideout | Tents and stolen chests behind a waterfall. | moonshiner, bandit chief, smuggler, thief | not in Northern Jarldom, Dragon Throne, Eastern Empire, Catfolk Bazaar |
| 50 | Circus | A big striped tent with wagons around it. | beast tamer, fortune teller, juggler, strongman, clown, ringmaster, stage magician, trick archer, acrobat, snake charmer, hypnotist | not in Northern Jarldom, Elven Woods, Dragon Throne |
| 51 | Post station | A roadside station with a mail coach and fresh horses. | stable master, pigeon keeper, farrier, coach driver, messenger, postmaster, toll collector | anywhere |
| 52 | Open road | A campfire beside a long road, a pack leaning on a milestone. | wanderer, pilgrim, gold digger, treasure hunter, monster hunter, tinker, explorer | anywhere |
| 53 | Haunted house | A crooked old house with candles moving behind the windows. | curse breaker, exorcist, ghost keeper | not in Dragon Throne, Orc Horde, Southern Isles, Catfolk Bazaar |

## The plan: saved, NOT started (the designer, 4181: "ok save the PLAN first, but dont do it yet")

| | Table | One row is | Rows | When |
|---|---|---|---|---|
| 1 | New jobs | a job, its homes, skills, level | 262 | **being settled** |
| 2 | Home types | a home, what it looks like, its zones | 53 | **being settled** |
| 3 | Who gets which life | archetype, gender, top skill, under 15 or 15+, version: job, home, zone | 39,690 | after 1 and 2; planned a skill at a time |
| 4 | A trial | a few whole letters of very different mercs, by the real writer | about 5 | the designer reads them before any big run |
| 5 | Greetings, farewells | archetype, gender, version | 6,300 | on the designer's go |
| 6 | What I do now | a row of table 3 | 39,690 | the same run |
| 7 | Memories of your fort | archetype, gender, kind of memory, version | 28,350 | the same run |
| 8 | Newspaper titles *(Claude's proposal)* | a job: "Rusk Opens a Bakery" | 262 | with 5 to 7 |
| 9 | Home pictures: what each shows | a home, for the event and for the woodcut | 106 | after 2; the art concept table first ([tables.md](tables.md)), then drawn by folder 2's way of events and in the letters' look (4173) |
| 10 | The AI's prompt | the call that writes job, home and letter | 1 | with the build |

5 to 7 are about three and a half hours at the pace of E-0761 (47,880 stories in two hours), on the Claude subscription. How that run was done: E-0761 README, `stories.py`, `go_stories.sh`.

## Still to design

- What a second retirement does: a new life or the old one.
- The epilogue's own screen: no concept picture yet.
- The picture when they come back (4164: the same place or an alternate one); letters and visits afterwards (postponed, 4164).
