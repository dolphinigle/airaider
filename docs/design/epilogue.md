# The epilogue: what became of a merc who retired

**The core document for the epilogue (D-1103 points 4164, 4165, 4170, 4171, 4174 to 4181); v6-todo B60. To look at: https://claude.ai/artifact/GVKWLFLFSLYjczu3BtQpkU (E-0778).** *(Claude's)* marks what Claude proposed. The building and its letters page: [mail-room.md](mail-room.md).

## What the player sees (the designer, 4171)

1. **Retiring is a special event in the newspaper,** with a title, the picture of the new home with the merc's own sprite in it (4219), and a letter to click, "Read epilogue" (4214).
2. **The epilogue begins with a letter from the merc:** what they do now, and thanks, if they have any.
3. **Under it their full merc card:** the whole splash, the stats, the bio (4227, 4228).
4. **Under that their memory page,** filtered at Uncommon and rarer; the player can change the filter there ([memories.md](memories.md)).

## The paper on that day, and on the day they come back (the designer, 4214)

**Accepted (4228): https://claude.ai/artifact/LtXLrvtXwKvJeWt34wX5Kk** (E-0780); the pictures and the builder's notes: [concept-art.md](concept-art.md) "A merc retires, and comes back". *(Claude's)* marks what Claude added.

- **It is the week's event, 3★, for every purpose:** paper, old papers, calendar, the year's edition, memories. It takes the event's place, and the queue waits; only a MUST event stands beside it, half each. No BREAKING stamp *(Claude's)*. One merc retires and one comes back a week at most (4215, 4228).
- **Retires:** headline (the job's title, 4212), three stars, the home with the merc's own sprite at its middle, in the pose of their life (4219), one line of facts, **the letter, which is the button**, and a comment by somebody who stays. The letter is an open envelope: the first lines of the greeting on its sheet, "Read epilogue" and a stamp with their face on it. **Painted and accepted** (4216, 4228).
- **Comes back:** "Dagg Is Back!", three stars, the same home with the merc's own sprite stepping out of the picture over its frame, one line, "Low Morale, 16 weeks", their own words and another merc's comment. No button.
- **Its picture anywhere else** (old papers, memories) is put together the same way: the home with the sprite in it *(Claude's)*.
- *Claude's, for rare weeks:* one retires and one comes back: half each. In the year's first week it stands where a MUST would, with the year as a band under it.

## What an epilogue is made of (the designer, 4171)

| Part | What |
|---|---|
| **The story** | the letter. AI on: written by the AI from their traits, bio and memories (the same 3 to 5 as with the AI off, 4251). AI off: made from what we write ahead. How: "The letter" below |
| **New job** | what they do now; "retiree" is a job too |
| **New home** | one of the nine faction zones |
| **Home type** | farm, village and so on: the list below |

**With AI on, the AI writes the new job and the home too** (the designer, 4174). *Claude's:* it also names one home type of the list, so that the picture fits; the job and the home's own words are free. The lists below are what the game uses with AI off.

**Each home type has one picture** (the designer, 4197, 4203), in the fort rooms' style, seen from very close, with nobody in it: the newspaper and the Mail Room show it with the merc's own sprite in the centre (4219). All 43 rows and prompts and one pilot are in [E-0779](../../experiments/E-0779-the-homes-of-the-retired-a-picture-behind-each-in-the-fort-r/README.md), folder 3's; drawn from 6 January 2027.

## The letter: four parts (the designer, 4175, 4177)

| Part | What it says | Written for each (the designer, 4177) | Texts, with AI off |
|---|---|---|---|
| **Greetings** | hello, in their own way; half the time the life's own, half the time a common one (4246) | each life: 1; and common ones: archetype, gender | 39,690 + 315 × 30 = 49,140 |
| **What I do now** | the new job, the home, the zone, how it goes | archetype, top skill when they leave, that skill under 15 or 15 and more, gender | 315 × 21 × 2 × 3 versions = 39,690 |
| **Memories of your fort** | 3 to 5 memories, Epic and rarer and a few others (4251, 4261) | archetype, kind of memory, gender | 315 × 44 *(Claude's count)* × 2 versions, 10 for joining = 30,240 |
| **Farewell** | goodbye, in their own way, going with the new life (4246; no common ones) | each life: 1 | 39,690 |

315 = 150 archetypes for both genders, 15 for one. **158,719 texts, all written** (the versions: the designer, 4178), against 47,880 background stories.

*Claude's proposals, wait for the designer:*

- **44 kinds of memory, not 68** (E-0778 `letters.py`, `MEM`): only Uncommon and rarer, as on the page under the letter; not one's own leaving; not one's own coming back, since the second letter is the first one (4209); events and free text stand on that page only (the designer, 4252), since nothing true can be written ahead about a title. With the AI on they may be told.
- **3 to 5 memories, Epic and rarer** (the designer, 4251). More than five: the five rarest, by chance among equals. Fewer than three: up to three, first another Rare one, then **one of raid, Nightmare quest won and Nightmare quest lost, at most one of the three and only when nothing better is there** (the designer, 4262), then another Uncommon one *(Claude's reading)*; that should seldom be needed, since more kinds are Epic (4260).
- **A few that are not Epic count as if they were, in the letter only** (the designer, 4261, 4263): `best-friends`, `sold-close`, `retired-close` (somebody close to them was sold, or retired); *Claude's choice:* `love`, `enemies`, `level-high`, `years`, `award`. Their rarity stays, so they stand after the Epic ones and go first when there are more than five. *Test:* a merc who joined (Legendary), gained a star (Epic), has a best friend (Uncommon) and made a first good (Rare) tells the first three.
- **`years-20` takes the texts of `years`, `level-first-20` those of `level-first`** (4255, 4256): the same fact, only rarer.
- **At most one memory of a kind in a letter;** the rarest stands first, the oldest first among equals (4251); each is a whole short paragraph that can stand beside any other.
- **All versions are written together** (the designer, 4179): a writer who sees them side by side makes them differ. *Claude's:* one writer writes a whole archetype, his and hers: all jobs, all memories, then every greeting and farewell from the finished lives. The three versions of *What I do now* are three different jobs.
- **"Joined the company" gets 10 versions,** like the greeting: it is Legendary, so it stands in every letter.
- **The writer is told first of all: this is written by a retired MERCENARY** (the designer, 4188). *Claude's reading:* they fought for pay for a living, and that shows in how they live and what they compare things with: the baker still sits facing the door, the shepherd keeps watch over the sheep as on a camp night. The fighting is behind them, they look back on it, and they do not write as if they still worked here. Shown through what they do, never as a joke in every line. **Never "I was a thrall and I retired"** (4189, 4190): thralls never retire; only a merc does, after 16 weeks as a merc. A merc who came as a captive may write about that, as Vildrid does in the sample: they became a mercenary, and it is the mercenary who retires.
- **Claude answers for it that every life makes sense, so that the letter reads well** (the designer, 4193); the designer does not read the table. *(Claude's)* The writer who plays the archetype is the second check: a job that does not suit the person is named and changed for another of the list, never written anyway.
- **Each life says which pose of the sprite goes in its picture** (the designer, 4204); with the AI on, the AI says it. *(Claude's)* One of nine: work, leisure, rest, talk, walk, celebrate, idle, angry, attack. *Work* shows the craft their sheet was drawn with (a cook at the pot), so it is only for a job of that craft: a cook who became a butler stands or talks. *Test:* their sheet is a smith's, but they leave with Cooking on top and become a baker, pose work: idle is shown.
- **The zone is drawn by the game** (the designer, 4187): any zone that has such a home, at random; the letter only names it, {zone}, and says nothing about it.
- **The writer reads the whole entry of the archetype in [archetypes.md](archetypes.md)** (the designer, 4187: "make absolutely sure"): it goes into the prompt word for word, and code checks that it is there.
- **A skill is called by plain words in a letter,** never by its name ("I could never do Spirit"): growing things for Nature, fighting up close for Melee; the 21 are `SAY` in E-0778 `letters.py`.
- **{name}, {place}, {skill} are filled in;** no "he" or "she" for the other person, so one text fits both.
- **A letter may mention young people** (the designer, 4232): a toymaker's customers, a farmer's family. The home pictures, quests and everything else leave them out; only the pregnancy events ([family.md](family.md)) have them.
- **First a table, then the texts,** as with the background stories: one writer plans which job, home and zone each archetype gets for a skill, so that nothing piles up; then the texts are written from it. The jobs and homes below are its menu. 15 and more is the grander life.

## The new jobs: FINAL (the designer, 4185: "yeah looks great")

*(Claude's.)* **262 jobs,** from the lists the merc and thrall table was made with (4174): the 269 jobs of about 60 games (E-0646 `repeats/rpg-jobs.json`), the 3,066 job names of the background stories (E-0761 `table/jobs/`) and what the 38 backgrounds cover ([backgrounds.md](backgrounds.md)). Source: `jobs.txt` in E-0778, written here by its `build.py`; never edit below by hand.

- **One job for one life:** boar hunter, deer hunter and wolf hunter are all a hunter.
- **Left out:** fighting for pay (they have just stopped), jobs one is born to (king, goddess), work with captives but for the prison, anything with children.
- **Suits** names the skills that can lead to the job; "any" is for everybody. **Level:** the top skill when they leave: under 15 the humble life, 15 and more the grand one.
- Every skill has at least 9 jobs at each level.

**Doing nothing much**

| New job | Homes | Suits | Level |
|---|---|---|---|
| retiree | Village, Town house, Garden cottage, Fishing village, Hot spring, Ranch | any | any level |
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
| fruit grower | Farm, Terraced hill | Nature | under 15 |
| winemaker | Terraced hill, Temple | Nature, Alchemy, Cooking | 15+ |
| tea grower | Terraced hill | Nature | under 15 |
| beekeeper | Farm, Garden cottage | Nature, Animal Handling | under 15 |
| gardener | Garden cottage, Manor, Castle | Nature | any level |
| flower seller | Market, Garden cottage | Nature, Negotiation | under 15 |
| herbalist | Garden cottage, Swamp hut | Nature, Doctor, Alchemy | any level |
| mushroom grower | Cave home | Nature | under 15 |
| truffle hunter | Cabin in the woods, Village | Nature, Survival | under 15 |
| coconut picker | Fishing village | Nature, Athletics | under 15 |
| date grower | Nomad camp | Nature | under 15 |
| miller | Farm | Nature, Athletics | under 15 |
| rare flower breeder | Garden cottage, Terraced hill | Nature | 15+ |
| farm overseer | Farm, Terraced hill | Leadership, Nature | under 15 |

**Animals**

| New job | Homes | Suits | Level |
|---|---|---|---|
| shepherd | Ranch | Animal Handling | under 15 |
| cattle breeder | Farm, Nomad camp | Animal Handling | under 15 |
| pig breeder | Farm | Animal Handling | under 15 |
| goose keeper | Farm, Village | Animal Handling | under 15 |
| reindeer herder | Nomad camp | Animal Handling, Survival | under 15 |
| camel driver | Caravan, Nomad camp | Animal Handling | under 15 |
| horse breeder | Ranch | Animal Handling | any level |
| riding teacher | Ranch | Animal Handling | any level |
| stable master | Ranch, Castle, Post station | Animal Handling | any level |
| dog trainer | Beast yard, Village | Animal Handling | any level |
| falconer | Beast yard, Castle | Animal Handling, Ranged, Nature | any level |
| pigeon keeper | Town house, Post station | Animal Handling | under 15 |
| beast tamer | Beast yard, Circus | Animal Handling, Intimidation | 15+ |
| griffin keeper | Beast yard | Animal Handling, Survival | 15+ |
| dragon keeper | Beast yard, Cave home | Animal Handling, Survival | 15+ |
| animal doctor | Farm, Ranch, Village | Doctor, Animal Handling | any level |
| rat catcher | Town house, Harbour | Survival, Roguery | under 15 |
| racehorse trainer | Ranch | Animal Handling | 15+ |
| bird keeper | Sacred grove, Castle | Animal Handling, Nature | under 15 |

**Forest, mountain, mine**

| New job | Homes | Suits | Level |
|---|---|---|---|
| hunter | Cabin in the woods | Ranged, Survival | under 15 |
| trapper | Cabin in the woods | Survival, Ranged | under 15 |
| forest warden | Cabin in the woods, Sacred grove | Ranged, Nature | under 15 |
| woodcutter | Cabin in the woods | Athletics | under 15 |
| charcoal burner | Cabin in the woods | Athletics | under 15 |
| mountain guide | Mountain hut | Survival, Athletics | any level |
| mountain rescuer | Mountain hut | Athletics, Doctor | 15+ |
| swamp guide | Swamp hut | Survival | under 15 |
| frog catcher | Swamp hut | Survival, Cooking | under 15 |
| miner | Mining town | Mining | under 15 |
| mine foreman | Mining town | Mining, Leadership, Intimidation | any level |
| gold digger | Mining town, Open road | Mining | under 15 |
| gem hunter | Mining town, Cave home | Mining, Roguery, Survival | any level |
| treasure hunter | Old ruins, Open road | Lore, Roguery, Mining, Survival | any level |
| archaeologist | Old ruins, Library | Lore, Mining | any level |
| monster hunter | Open road, Village | Ranged, Melee, Survival | any level |
| mine owner | Mining town, Manor | Mining, Negotiation | 15+ |
| tunnel builder | Mining town, Town house | Mining, Crafting | 15+ |
| quarry worker | Mining town | Mining | under 15 |
| royal huntsman | Castle, Cabin in the woods | Ranged, Survival, Nature | 15+ |

**Water**

| New job | Homes | Suits | Level |
|---|---|---|---|
| fisher | Fishing village, Farm | Survival | under 15 |
| boat builder | Fishing village, Harbour | Crafting | under 15 |
| net mender | Fishing village | Tailoring | under 15 |
| pearl diver | Fishing village | Athletics | any level |
| sailor | Ship | Athletics | under 15 |
| ship’s captain | Ship | Leadership, Survival, Intimidation | 15+ |
| ship’s cook | Ship | Cooking | any level |
| ship’s doctor | Ship | Doctor | under 15 |
| pirate | Ship | Roguery, Melee, Intimidation | any level |
| harbour master | Harbour | Leadership, Negotiation | any level |
| dock worker | Harbour | Athletics | under 15 |
| shipowner | Harbour | Negotiation | 15+ |
| lighthouse keeper | Harbour | Survival, Crafting | under 15 |
| ferryman | Fishing village, Village | Athletics, Survival | under 15 |
| surfer | Fishing village | Athletics | any level |
| bath keeper | Hot spring | Doctor, Cooking | under 15 |
| masseur | Hot spring | Doctor, Athletics | any level |
| dock foreman | Harbour | Leadership, Athletics | under 15 |

**Food and drink**

| New job | Homes | Suits | Level |
|---|---|---|---|
| baker | Bakery | Cooking | any level |
| cake maker | Bakery | Cooking, Artistry | 15+ |
| butcher | Shop, Market | Cooking | under 15 |
| cheese maker | Ranch, Farm | Cooking | any level |
| sweet maker | Shop, Bakery | Cooking | any level |
| noodle cook | Market | Cooking | under 15 |
| palace cook | Castle | Cooking | 15+ |
| innkeeper | Tavern | Cooking, Negotiation | any level |
| barkeep | Tavern | Negotiation, Cooking | under 15 |
| brewer | Tavern, Temple | Cooking, Alchemy | any level |
| bouncer | Tavern | Intimidation, Melee | under 15 |
| tea master | Terraced hill | Cooking, Spirit, Nature | 15+ |
| moonshiner | Cabin in the woods, Bandit hideout | Alchemy | under 15 |
| feast master | Manor, Castle | Cooking, Leadership | 15+ |

**Making things**

| New job | Homes | Suits | Level |
|---|---|---|---|
| blacksmith | Workshop, Village | Smithing | any level |
| weaponsmith | Workshop, Castle | Smithing, Melee | any level |
| goldsmith | Workshop | Smithing, Artistry | any level |
| locksmith | Workshop, Shop | Smithing, Roguery | under 15 |
| farrier | Ranch, Post station | Smithing, Animal Handling | under 15 |
| bell founder | Workshop | Smithing | 15+ |
| clockmaker | Workshop | Crafting | 15+ |
| carpenter | Workshop, Village | Crafting | any level |
| toymaker | Workshop, Shop | Crafting | any level |
| shoemaker | Workshop, Village | Crafting, Tailoring | under 15 |
| potter | Workshop, Village | Crafting | under 15 |
| glassblower | Workshop | Crafting | under 15 |
| instrument maker | Workshop | Crafting, Artistry | 15+ |
| bowyer | Workshop, Cabin in the woods | Crafting, Ranged | any level |
| candle maker | Workshop, Temple | Crafting, Alchemy | under 15 |
| coffin maker | Workshop, Graveyard | Crafting | under 15 |
| tailor | Workshop, Shop | Tailoring | any level |
| hat maker | Shop | Tailoring | any level |
| weaver | Village, Workshop | Tailoring | any level |
| costume maker | Theatre | Tailoring | 15+ |
| perfume maker | Laboratory, Shop | Alchemy | any level |
| builder | Village | Athletics, Crafting, Mining | under 15 |
| architect | Town house | Crafting, Leadership | 15+ |
| stonemason | Workshop, Graveyard | Mining, Crafting | any level |
| inventor | Laboratory | Crafting, Smithing | 15+ |
| firework maker | Laboratory | Alchemy | any level |
| royal swordsmith | Castle | Smithing | 15+ |
| gem cutter | Workshop, Shop | Smithing, Mining | 15+ |
| court tailor | Castle, Shop | Tailoring | 15+ |
| tapestry weaver | Castle, Workshop | Tailoring, Artistry | 15+ |
| dressmaker to the rich | Shop, Town house | Tailoring, Negotiation | 15+ |
| flag and sail maker | Harbour, Fishing village | Tailoring | any level |
| clothes mender | Village, Market | Tailoring | under 15 |
| tinker | Open road, Market | Smithing | under 15 |
| kettle maker | Workshop | Smithing, Crafting | under 15 |
| nail and horseshoe maker | Village | Smithing | under 15 |
| gunsmith | Workshop | Ranged, Smithing | any level |
| flying carpet weaver | Shop, Caravan | Tailoring, Magic | any level |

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
| auctioneer | Market | Negotiation, Intimidation | any level |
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
| village healer | Village | Doctor | any level |
| doctor | House of healing | Doctor | any level |
| surgeon | House of healing | Doctor | 15+ |
| nurse | House of healing | Doctor | any level |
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
| enchanter | Workshop, Wizard’s tower | Magic, Smithing | any level |
| alchemist | Laboratory | Alchemy | 15+ |
| potion maker | Laboratory, Swamp hut | Alchemy, Nature | any level |
| witch | Swamp hut | Magic, Alchemy | any level |
| necromancer | Graveyard | Magic, Spirit | 15+ |
| curse breaker | Graveyard, Town house | Magic, Spirit | any level |
| archmage | Wizard’s tower | Magic | 15+ |
| furnace mage | Workshop | Magic, Smithing | any level |
| forest sage | Sacred grove | Nature | 15+ |
| golem maker | Laboratory, Wizard’s tower | Magic, Crafting | 15+ |

**Faith and spirits**

| New job | Homes | Suits | Level |
|---|---|---|---|
| priest | Temple | Spirit | under 15 |
| shrine keeper | Temple, Sacred grove | Spirit | under 15 |
| monk | Temple | Spirit | under 15 |
| abbot | Temple | Spirit, Leadership | 15+ |
| bell ringer | Temple | Athletics, Spirit | under 15 |
| druid | Sacred grove | Nature, Spirit | any level |
| shaman | Sacred grove, Nomad camp | Spirit | any level |
| fortune teller | Market, Circus, Cave home | Spirit, Roguery, Magic | under 15 |
| exorcist | Graveyard | Spirit | any level |
| ghost keeper | Graveyard | Spirit | any level |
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
| theatre owner | Theatre | Leadership, Artistry | any level |
| storyteller | Tavern, Nomad camp | Artistry, Lore | under 15 |
| juggler | Circus | Artistry, Athletics | any level |
| strongman | Circus | Athletics | any level |
| clown | Circus | Artistry | under 15 |
| ringmaster | Circus | Leadership, Intimidation | any level |
| stage magician | Circus, Theatre | Roguery, Magic | any level |
| painter | Art studio | Artistry | any level |
| sculptor | Art studio | Artistry, Mining | any level |
| tattooist | Art studio | Artistry | any level |
| poet | Art studio, Garden cottage | Artistry | any level |
| artist’s model | Art studio | Artistry, Athletics | under 15 |
| trick archer | Circus | Ranged | any level |
| court painter | Castle, Art studio | Artistry | 15+ |
| opera singer | Theatre | Artistry | 15+ |
| puppeteer | Theatre, Market | Artistry, Crafting | under 15 |
| court jester | Castle | Artistry, Roguery | any level |
| acrobat | Circus | Athletics | any level |
| snake charmer | Market, Circus | Animal Handling | any level |
| hypnotist | Circus, Theatre | Magic, Roguery | any level |

**Rule and law**

| New job | Homes | Suits | Level |
|---|---|---|---|
| village elder | Village | Leadership | any level |
| mayor | Town hall | Leadership | 15+ |
| judge | Town hall | Leadership, Lore, Intimidation | 15+ |
| sheriff | Town hall | Leadership, Intimidation | under 15 |
| lawyer | Town hall | Negotiation, Lore | any level |
| town clerk | Town hall | Lore | under 15 |
| tax collector | Town hall | Intimidation, Negotiation | any level |
| detective | Town house | Roguery, Lore, Intimidation | any level |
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
| captain of the guard | Castle | Leadership, Melee, Intimidation, Ranged | 15+ |
| gatekeeper | Castle | Intimidation, Melee, Ranged | under 15 |
| night watchman | Town house, Town hall | Ranged, Melee | under 15 |
| beacon keeper | Mountain hut, Harbour | Ranged, Survival | under 15 |
| drill sergeant | Fighting school, Castle | Intimidation, Leadership, Melee | any level |
| sword teacher | Fighting school | Melee | any level |
| archery teacher | Fighting school | Ranged | 15+ |
| wrestling coach | Fighting school | Athletics, Melee | any level |
| arena champion | Arena | Melee, Ranged | 15+ |
| arena trainer | Arena | Melee, Leadership, Intimidation | 15+ |
| arena announcer | Arena | Intimidation, Artistry | under 15 |
| caravan guard | Caravan | Melee, Ranged | under 15 |
| prison warden | Prison | Intimidation, Leadership | 15+ |
| prison cook | Prison | Cooking | under 15 |
| executioner | Prison | Intimidation, Melee | any level |
| debt collector | Town house, Tavern | Intimidation | any level |
| royal champion | Castle, Arena | Melee, Ranged | 15+ |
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
| caravan leader | Caravan, Nomad camp | Leadership, Survival | under 15 |

**Up to no good**

| New job | Homes | Suits | Level |
|---|---|---|---|
| bandit chief | Bandit hideout | Leadership, Intimidation | 15+ |
| smuggler | Bandit hideout, Harbour | Roguery | any level |
| thief | Town house, Bandit hideout | Roguery | any level |
| fence | Shop, Market | Roguery, Negotiation | under 15 |
| forger | Art studio, Town house | Roguery, Artistry | 15+ |
| card dealer | Tavern | Roguery | under 15 |
| gambler | Tavern | Roguery | any level |
| spy | Castle, Tavern | Roguery | 15+ |
| masked avenger | Town house | Roguery, Melee, Intimidation | any level |
| crime lord | Tavern, Manor | Roguery, Intimidation | 15+ |

## The home types: FINAL (the designer, 4185)

*(Claude's.)* 43 homes. A home is on the list when it looks like no other one, jobs lead there, and a man, a woman and any people could live there. "Where" keeps a home out of zones that have no such land; every zone has at least 26. Source: `homes.txt`.

**In the country**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 1 | Farm | A wooden farmhouse with a barn, a field of grain and a mill wheel in the stream. | farmer, rice farmer, fruit grower, beekeeper, miller, farm overseer, cattle breeder, pig breeder, goose keeper, animal doctor, fisher, cheese maker | not in Dragon Throne, Southern Isles, Catfolk Bazaar |
| 2 | Village | A few thatched houses around a well, with a big old tree. | retiree, truffle hunter, goose keeper, dog trainer, animal doctor, monster hunter, ferryman, blacksmith, carpenter, shoemaker, potter, weaver, builder, clothes mender, nail and horseshoe maker, village healer, village wizard, village elder | anywhere |
| 3 | Garden cottage | A tiny house almost hidden behind its flowers. | retiree, beekeeper, gardener, flower seller, herbalist, rare flower breeder, novelist, poet | Western Kingdom, Elven Woods, Eastern Empire, Southern Isles |
| 4 | Terraced hill | Green rows of vines and tea bushes on a terraced hill, with a small stone house on top. | fruit grower, winemaker, tea grower, rare flower breeder, farm overseer, tea master | Western Kingdom, Eastern Empire, Southern Isles |
| 5 | Ranch | A wooden ranch on a wide green meadow, with horses and sheep behind a long fence. | retiree, shepherd, horse breeder, riding teacher, stable master, animal doctor, racehorse trainer, cheese maker, farrier | not in Wolfkin Tribes, Elven Woods |

**In the wild**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 6 | Cabin in the woods | A log cabin among tall trees, with firewood stacked by the door. | hermit, truffle hunter, hunter, trapper, forest warden, woodcutter, charcoal burner, royal huntsman, moonshiner, bowyer | Northern Jarldom, Wolfkin Tribes, Western Kingdom, Elven Woods |
| 7 | Swamp hut | A crooked hut on stilts over a misty swamp, with herbs drying under its roof. | herbalist, swamp guide, frog catcher, potion maker, witch | Eastern Empire, Orc Horde, Southern Isles |
| 8 | Cave home | A cave made cosy, with a front door, a rug and a chimney through the rock. | hermit, mushroom grower, dragon keeper, gem hunter, fortune teller | anywhere |
| 9 | Nomad camp | Round tents beside a clear pool on a wide plain, with a herd grazing around. | date grower, cattle breeder, reindeer herder, camel driver, shaman, musician, storyteller, guide, caravan leader | Wolfkin Tribes, Orc Horde, Catfolk Bazaar |
| 10 | Mining town | Wooden houses and ore carts at the mouth of a mine. | miner, mine foreman, gold digger, gem hunter, mine owner, tunnel builder, quarry worker | not in Wolfkin Tribes, Elven Woods, Eastern Empire, Southern Isles |
| 11 | Mountain hut | A stone hut just below the snow, with a lantern by its door. | hermit, mountain guide, mountain rescuer, beacon keeper | not in Wolfkin Tribes, Elven Woods, Orc Horde, Southern Isles |
| 12 | Sacred grove | A small wooden house high in a giant old tree, with standing stones around its roots. | bird keeper, forest warden, forest sage, shrine keeper, druid, shaman | not in Dragon Throne, Catfolk Bazaar |
| 13 | Old ruins | Broken pillars half dug out of the ground, with ropes and tents. | treasure hunter, archaeologist, relic dealer, cult leader | anywhere |

**By the water**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 14 | Fishing village | Small huts on a sandy shore, with boats pulled up, nets hung to dry and a hammock. | retiree, coconut picker, fisher, boat builder, net mender, pearl diver, ferryman, surfer, flag and sail maker | not in Elven Woods, Dragon Throne, Orc Horde |
| 15 | Harbour | A stone harbour with tall ships and piles of crates, and a white lighthouse at its end. | rat catcher, boat builder, harbour master, dock worker, shipowner, lighthouse keeper, dock foreman, flag and sail maker, map maker, beacon keeper, smuggler | not in Elven Woods, Dragon Throne, Orc Horde |
| 16 | Ship | The deck of a sailing ship far out at sea. | sailor, ship’s captain, ship’s cook, ship’s doctor, pirate, explorer | not in Elven Woods, Dragon Throne, Orc Horde |
| 17 | Hot spring | A wooden bathhouse beside a steaming pool. | retiree, bath keeper, masseur | not in Wolfkin Tribes, Western Kingdom, Orc Horde, Southern Isles |

**In town**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 18 | Town house | A narrow house on a cobbled street, with flowers at the windows. | retiree, landlord, pigeon keeper, rat catcher, tunnel builder, architect, dressmaker to the rich, matchmaker, language teacher, letter writer, novelist, curse breaker, detective, night watchman, debt collector, thief, forger, masked avenger | anywhere |
| 19 | Workshop | A workshop open to the street, its walls full of tools. | blacksmith, weaponsmith, goldsmith, locksmith, bell founder, clockmaker, carpenter, toymaker, shoemaker, potter, glassblower, instrument maker, bowyer, candle maker, coffin maker, tailor, weaver, stonemason, gem cutter, tapestry weaver, kettle maker, gunsmith, enchanter, furnace mage | anywhere |
| 20 | Shop | A small shop with a full window and a bell over the door. | butcher, sweet maker, locksmith, toymaker, tailor, hat maker, perfume maker, gem cutter, court tailor, dressmaker to the rich, flying carpet weaver, shopkeeper, bookseller, pawnbroker, antique dealer, relic dealer, apothecary, fence | anywhere |
| 21 | Bakery | A warm bakery with a stone oven and fresh bread in the window. | baker, cake maker, sweet maker | not in Dragon Throne, Orc Horde, Catfolk Bazaar |
| 22 | Tavern | A low, busy room with barrels, card tables and a big fire. | innkeeper, barkeep, brewer, bouncer, singer, musician, storyteller, debt collector, card dealer, gambler, spy, crime lord | anywhere |
| 23 | Theatre | A stage with red curtains in a small round theatre. | costume maker, actor, singer, musician, dancer, theatre owner, stage magician, opera singer, puppeteer, hypnotist | not in Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 24 | Library | Tall shelves of books with ladders, and people reading at long tables. | archaeologist, librarian, historian, map maker, monster scholar | not in Northern Jarldom, Orc Horde, Southern Isles |
| 25 | House of healing | A bright hall with clean white beds and shelves of medicine. | doctor, surgeon, nurse, apothecary, hospital head | anywhere |
| 26 | Market | A square full of stalls under coloured awnings. | flower seller, butcher, noodle cook, clothes mender, tinker, market trader, auctioneer, letter writer, fortune teller, puppeteer, snake charmer, fence | anywhere |
| 27 | Town hall | A tall stone house with a clock and wide steps. | banker, mayor, judge, sheriff, lawyer, town clerk, tax collector, guild master, governor, night watch sergeant, guild receptionist, night watchman | anywhere |
| 28 | Art studio | A bright attic with easels, half-done statues and pots of paint. | painter, sculptor, tattooist, poet, artist’s model, court painter, forger | not in Northern Jarldom, Wolfkin Tribes, Orc Horde |
| 29 | Laboratory | A room full of bubbling glasses, gears and scorch marks. | perfume maker, inventor, firework maker, alchemist, potion maker, golem maker | not in Wolfkin Tribes, Orc Horde, Southern Isles |

**Great houses**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 30 | Manor | A big country house with a long drive and trimmed hedges. | rich idler, landlord, gardener, mine owner, feast master, lord, butler, housekeeper, maid, crime lord | not in Orc Horde |
| 31 | Castle | A grey castle on a hill, with banners on its towers. | gardener, stable master, falconer, bird keeper, royal huntsman, palace cook, feast master, weaponsmith, royal swordsmith, court tailor, tapestry weaver, royal physician, court wizard, court painter, court jester, royal adviser, envoy, lord, food taster, governor, maid, captain of the guard, gatekeeper, drill sergeant, royal champion, spy | not in Orc Horde, Southern Isles, Catfolk Bazaar |
| 32 | Wizard’s tower | A crooked tower full of strange lights. | star watcher, wizard, magic teacher, enchanter, archmage, golem maker | not in Orc Horde, Southern Isles |
| 33 | Temple | A quiet white temple with a bell tower, high on a cliff. | winemaker, brewer, candle maker, priest, shrine keeper, monk, abbot, bell ringer, high priest | anywhere |

**For those who can’t sit still**

| | Home | What it looks like | New jobs there | Where |
|---|---|---|---|---|
| 34 | Fighting school | A sandy yard with wooden dummies and racks of practice swords. | drill sergeant, sword teacher, archery teacher, wrestling coach | anywhere |
| 35 | Arena | A round stone arena with flags and full stands. | arena champion, arena trainer, arena announcer, royal champion, wrestling champion, shooting champion | Western Kingdom, Dragon Throne, Orc Horde, Catfolk Bazaar |
| 36 | Beast yard | Big pens with a griffin and a giant boar in them. | dog trainer, falconer, beast tamer, griffin keeper, dragon keeper, monster scholar | not in Western Kingdom, Eastern Empire, Southern Isles |
| 37 | Caravan | A line of painted wagons on a long road. | camel driver, flying carpet weaver, caravan trader, caravan guard, guide, caravan leader | Western Kingdom, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 38 | Graveyard | A crooked old house beside old graves, with candles moving behind its windows. | coffin maker, stonemason, necromancer, curse breaker, exorcist, ghost keeper, gravekeeper | not in Dragon Throne, Southern Isles, Catfolk Bazaar |
| 39 | Prison | A stone prison with one lit window over its gate. | prison warden, prison cook, executioner | not in Elven Woods, Eastern Empire, Orc Horde, Catfolk Bazaar |
| 40 | Bandit hideout | Tents and stolen chests behind a waterfall. | moonshiner, bandit chief, smuggler, thief | not in Northern Jarldom, Dragon Throne, Eastern Empire, Catfolk Bazaar |
| 41 | Circus | A big striped tent with wagons around it. | beast tamer, fortune teller, juggler, strongman, clown, ringmaster, stage magician, trick archer, acrobat, snake charmer, hypnotist | not in Northern Jarldom, Elven Woods, Dragon Throne |
| 42 | Post station | A roadside station with a mail coach and fresh horses. | stable master, pigeon keeper, farrier, coach driver, messenger, postmaster, toll collector | anywhere |
| 43 | Open road | A campfire beside a long road, a pack leaning on a milestone. | wanderer, pilgrim, gold digger, treasure hunter, monster hunter, tinker, explorer | anywhere |

## The plan: saved, NOT started (the designer, 4181: "ok save the PLAN first, but dont do it yet")

| | Table | One row is | Rows | When |
|---|---|---|---|---|
| 1 | New jobs | a job, its homes, skills, level | 262 | **final** |
| 2 | Home types | a home, what it looks like, its zones | 43 | **final** |
| 3 | Who gets which life | archetype, gender, top skill, under 15 or 15+, version: job and home; **no zone** (4187) | 39,690 | **made** (E-0778 `lives.py`, `lives/`), a skill and level at a time |
| 4 | **The concept of each life** (the designer, 4194) | a row of table 3: one plain sentence, who this person is in this job and why it is right for them: "a haughty ojou-sama who learns that cooking is rewarding". **Only the simple idea, no clever details; those are the letter's** (4207) | 39,690 | **written** (E-0778 `concepts.py all`, `concepts/`; accepted, 4211) |
| 5 | A trial | a few whole letters of very different mercs, by the real writer | about 5 | three by hand set the tone, accepted (4187; E-0778 `letters.txt`); then the real writer (E-0778 `letters.py`): five made, **accepted** (4220) |
| 6 | Greetings, farewells (4246) | each life: its own greeting and farewell; 30 common greetings for archetype and gender | 88,789 | **written** (E-0778 `ends/`; ten of the common ones in `texts/`, 41 of them out because they answered a letter), **accepted** (4282) |
| 7 | What I do now | a row of table 4, written from its concept | 39,690 | **written** (E-0778 `texts/`, 4224), **accepted** (4282) |
| 8 | Memories of your fort | archetype, gender, kind of memory, version | 30,240 | **written** (E-0778 `texts/`, 4224), **accepted** (4282) |
| 9 | **Newspaper titles** (the designer, 4212) | a job, five general titles: "{name} Retires and Takes Up Farming" | 1,310 | **written** (E-0778 `titles.py`, `titles.txt`), **accepted** (4221) |
| 9b | Newspaper titles for coming back (4221) | a job they leave, five general titles: "{name} Leaves the Farm and Rejoins the Company" | 1,310 | **written** (`titles-back.txt`), **accepted** (4250) |
| 9c | Merc comments on retiring and coming back (4222, 4245): six moments | archetype, gender, moment: three lines | 6,414 | **written** (E-0684, group `retire`, in `final/`) |
| 10 | Home pictures: what each shows | a home, one picture for the event and the Mail Room (4203) | 43 | **written** ([E-0779](../../experiments/E-0779-the-homes-of-the-retired-a-picture-behind-each-in-the-fort-r/README.md)); **all 43 drawn and accepted** (4297, 4299, 4302), in the assets `v6/homes` with `homes.json` |
| 11 | The AI's prompt | the call that writes job, home and letter | 1 | with the build |

6 to 8 are about three and a half hours at the pace of E-0761 (47,880 stories in two hours), on the Claude subscription. How that run was done: E-0761 README, `stories.py`, `go_stories.sh`.

## For the builder *(Claude's)*

**What is left is content, not rules:** build it with the texts there are; the rest arrives as rows of the same tables.

- **When:** the merc leaves at End week ([mail-room.md](mail-room.md)); the epilogue is made as Retire is pressed, so that the AI has time, and unseen until the paper ([Retirement.md](v6-modules/Retirement.md)); once, and kept on them as it was written, with its job, home, zone and pose. The newspaper and their letter in the Mail Room show that same one.
- **Retiring a second time uses the same epilogue again** (the designer, 4209): the same letter, job, home, zone and pose; nothing is drawn or written anew, by the AI neither. So it stays on them while they are back at the fort. *Test:* a baker comes back, serves 16 weeks more, retires: a baker in the same bakery, the same letter; only the Memories page under it has grown.
- **AI off, in this order:** the life, one of three by archetype, gender, best skill and that skill under 15 or 15+; the zone, any that has such a home; the greeting, by a coin: the life's own or one of the 30 common ones, none twice before all were used; the farewell, the life's own (4246); three to five memories, picked and ordered by rarity (4251), one of a kind; one of two texts for each. Then {name}, {place}, {skill}, {zone} are filled in; a filled word that begins a sentence gets a capital ("The Sunken Temple was our first Nightmare quest"). The newspaper's title: one of the job's five (4212), with the name in; on coming back one of the five of the job they leave (4221).
- **AI on:** titles, letter and comments are the AI's (4223). One call gives job, home (one of the 43), zone, pose and the whole letter. No answer in time, or a home that is not on the list: the way above.
- **Who comments in the paper** on somebody retiring or coming back (the designer, 4245): somebody close to them (partner, family, best friend) with the lines for that, else a comrade who gets on with them; never somebody who cannot stand them. *Test:* Dagg retires, only a sworn enemy is left at the fort: no comment. The retiree's own words stand there too.
- **The tables:** jobs and homes (E-0778 `jobs.txt`, `homes.txt`), lives (`lives/`), then the concepts with the pose (`concepts/`, only for the writer; the game needs the pose), then the texts.
- **Not there yet:** the texts (plan, rows 4 to 8) and the homes' pictures. The screen is accepted: "The paper on that day" above.

## Still to design

- Letters and visits afterwards: written, one event a home (4199; E-0553 `table/homes/`).
