# Starting a new company: the scenario, the settings, your own merc (the core document)

**The one place for how a game begins** (D-1103 point 2898): the scenario, the difficulty, character creation (the avatar), the companions, the home on the map, the name and the flag. It replaces the Scenarios and Avatar page (in git before 2026-12-27: `docs/design/scenarios-avatar.artifact.html`) and the notes that were spread over future-todo, the blueprint and other pages; they point here. The numbered points are D-1103's, with the designer's exact words; the older decisions stay as records.

**Status: the system is ACCEPTED (2026-12-27, point 2925), every part of it.** Only one scenario for now. **Its screens and the opening story are accepted too** (2954): "The concept art" below. **The prices were reworked and accepted on 2026-12-29 (3750, 3751).** **The points, with every price, and the clickable interface: https://claude.ai/artifact/KFYd1jCCZnsdijm5xHRWz2** (E-0693 `points/`; it takes the prices from `page/roll.js`). The older page of the whole start (E-0693 `page/`) can no longer be opened.

## The start, in order

Everything is filled in when it opens; one click begins (2925).

| | What the player does | Whose |
|---|---|---|
| Scenario | Picks one: the world and who they are in it. One to pick at Early Access | ruled 905, 910 |
| You | Makes their own merc: **either** rolls it, **or** creates it from scratch with points | ruled 904, 907, 2902 |
| Companions | Rolls the other starters; nothing to edit | ruled 906, 2902 |
| Home | Clicks the base's spot on the map | ruled 451 |
| Name and flag | A name filled in, with dice; a flag of a background motif and an emblem | ruled 1617, 2902 |
| Difficulty | Easy, Normal or Hard, on the last page, "Ready to go": only what is picked there leads on | ruled 906, 4579 |

**The first page is the dice** (4579): no story and no difficulty before it. Both pages of the person, the flag and the last page are as accepted in 4589 to 4591 and 4619; the opening story is the box over the fort.

## Ruled

### No AI before the game begins (2902)

- **Nothing on these screens calls the AI,** neither rolling, nor creating, nor the companions: "neither should use ai at all, since this part can be long".
- **Once the game begins the AI may add flavour,** where it is needed (a move's name, the life story). It never changes the stats of these people: "do NOT change their stats, only flavors, unlike the usual ai decided things". So what a recruit's AI call normally picks (the fighting style, the move, the traits, the background) is dealt by the engine here, and is what the player saw.

### The avatar

- **One starter is the player's own merc** (D-0167, D-0969), first in the roster. A merc under the same rules as any other, no stats of its own.
- **Two ways to make it, one or the other** (904, 2902). **Roll:** free re-rolls of the whole merc, as in RimWorld. **Create from scratch:** a budget to spend. "you cannot roll then edit". Either way the name and the looks are free (904; Claude's reading: also after a roll, since they change no stats).
- **The budget** (907, 2920): exactly **40** points at the start; **100 is the target,** reached with the goals; **235** with every goal ([goals.md](goals.md); it was to be about 160, 2923, 2992), **342** with every achievement too (3723, 3741); one pool.
  - **Even at the start a 5★ skill must be possible, with the rest bad** (2914): it costs 36 of the 40. Prices must follow a pattern, and a body or mood trait costs in proportion to what it does (2914). The prices are the designer's (907 to 909 as reworked in 2914, 2917, 2918, 2919, 3750, 3751); the character traits' 8 in 4645:

  | | Price |
  |---|---|
  | A skill at 1½★ to 5★ | **4, 5, 7, 10, 14, 19, 26, 36** in all: each half star 1, 2, 3, 4, 5, 7, 10 more (the designer's steps, 2917). 1★ in the two common skills, Nature and Athletics, is free |
  | An attribute at 11 to 15 | **3, 9, 21, 45, 93** in all: each step 3, 6, 12, 24, 48 more, twice the one before, as rare as they are in rolls (3750). 10 is free |
  | An attribute at 9 to 5 | gives 2, 4, 6, 8, 10 (ruled 909) |
  | Body: Strong, Tough, Nimble, Clever, Good-looking / their opposites | **8** / gives **3** (one attribute point; 3751, 2918) |
  | Body: Very good-looking / Very ugly | **20** / gives **5** (two points; 3751) |
  | Mood: Sanguine, Optimist, Pessimist, Depressive | **20, 8**, gives **3**, gives **5** (Morale +2, +1, −1, −2; 3751) |
  | Character: all 24 (Brave, Lazy and so on) | **8**, every one the same: one attribute up, another down, and +10% of their own work in one building (the designer, 4645) |

  - Points given back are **not capped**: "uncapped, lets KISS" (910).
  - The skills' lowest stars still hold (Magic, Spirit and seven others 2★, Alchemy 3★).
- **The AVATAR trait** (904, 906, 910, 911): +2 Morale for good, no wages, never dismissed, never leaves, even when short of Food or Drink. Built in v5.
- **The company's default name** (4561): "The [first] [second]", dealt out of two lists, over 19,000 in all: [company-names.json](company-names.json).
- **The title** (904, 914): the scenario gives one (Captain), the player may write another; said once in every AI call that names the avatar, and in place of "boss" in greetings. "just KISS, ie just say its the avatar and has a title ... thats it." Built in v5. Nothing more: the larger proposal (912) was dropped; its survey is [avatar-treatment-games.md](../reference/avatar-treatment-games.md).
- **It is seen** (344): it runs into the building the player opens, from its left side.
- **Finished goals raise the budget for good, in every later game; single steps also stay done** (904, 2566, 2987): the top-right goals of the first weeks (FT-132). **The 107 epithets are the achievements, a page of their own, 1 point each** (3723; it takes the place of 2992's "no second list"): [epithets.md](epithets.md). With them the most is 299. **Every path pays the same number of points** (2998; *Claude's:* 3).
- **Decorations won in earlier games are kept too** (3797): every new company has them from its first day ([decorations.md](decorations.md)).
- **The Love Interest too** (4711): opened once at Prestige tier 10, it stands open in every later game from the first day ([family.md](family.md)).
- No death: injuries stack (D-1112). Units are grown, not replaced (D-0468).

### Rolling, for you and the companions (2909, 2912)

- **A roll is a ticket, opened on the spot:** "just reuse ticket rolling in the game" (quests.md "Tickets"; `newMerc`). Free and as often as the player likes (904, 906), one person at a time, no AI (2902).
- **The player can filter for two things: gender and race.**
- The filter is set for each person and always holds. Your ticket promises **one skill of 4★ or more, any skill**: no forced combat skill (v5's founder has one). A unit without a combat skill fights with its improvised attack (D-0631). The companions' tickets are plain, but one promises Cooking and the other Leadership, at any star (v5's `starterSkills`). What a recruit's AI call picks (background, style, move, archetype) the engine picks, as with the AI off. Everything shows at once, no covers as in the foyer, since a player may roll fifty times. Whoever is rolled away is gone.

### Creating yourself from scratch (2925)

- **Every flavor text of the avatar can be changed freely** (3996): background, name, sexual orientation, body type "etc". *Claude's reading:* title, voice and life story too; no points, no stats, and also after a roll ("you cannot roll then edit" is about the stats). Built: the box "Who you are" on both pages.
- **Who you are is free:** gender, race (with its small plus and minus), voice (one of 165, E-0684), background, name and title. The fighting style is picked on a tab of its own beside "Skills" (4647): free, and only styles that suit the best combat skill; the move is dealt, and the attack's name can be written. **The face is only a picture and no part of this system** (2914).
- **What you can do costs points:** skills, attributes and traits, one pool, at the prices above.
- Points not spent are lost; below zero the game can't begin.
- **At most three traits of character, three of body, one mood.** Three of body is new and holds for every unit in v6 (2914; until now two); in rolls as rare as now, 0 to 3 at 70, 25, 4, 1% (Claude's numbers). The most one can get back is 66 points (56 with one attribute kept at 10).
- **Goals raise only these points, never the rolls.** For comparison: a roll of yours is worth about 57 (middle), the best of 20 rolls about 105 (E-0693).
- **Your last self is offered again** in the next game: voice, name and title, the points to spend anew.

### The companions

- Not made, only rolled, as in RimWorld, as many as the scenario gives (906, 2902). **The mercenary company gives none: the main character starts alone (4403), and two recruits come with Prestige tier 1 (4417).** So this page is skipped there.
- Where a scenario gives some, it says which skills they surely have. A Lore starter and the Library first belong only to the tutorial; in the general scenario any Prestige building may be first (1378).

### Difficulty

- **Hard** (the default) 100% (4579; it was 95%, 975), **Normal** 75%, **Easy** 50% of the goods Morale and Terror use up. Manpower: +1 on Normal, +2 on Easy (1212). Nothing else changes. Chosen only on the last page, "Ready to go" (4579), written "Goods Consumption: 100%", each with whom it is recommended for: newcomers to management games, most players, veterans of management games (*the three lines are Claude's*).
- Lowered in the settings at any time, never raised (906). The balance and the paper stay on Hard. Built in v5 (971).
- Difficulty is one of the **settings**, which stand beside the scenario, not in it (910).

### Home

- The player clicks the base's spot on the scenario's one map (451, 453). Its land gives one gatherer +10% and another −10%; plains nothing. v5's thirteen lands (`worldmap.ts` `BIOMES`) and a fourteenth, **Wasteland: Mine +10%, Farm −10%** (3181): the dead land round the closed city and the endless battlefield, which were Plains. The spot under the cursor shows both; water can't be picked. v5 picks it by chance only because it has no such screen. 
- **A spot is already picked** when the map opens; any land may be picked except inside a city; it is final, the fort never moves (2908). **No fort inside any "city" zone of the world map** (3180): the whole ground of each great city, not only its headquarters. There are twelve: the royal city, the vampires' night city, the closed dead city, the jarl's town, the gilded city, the red city of hell, the imperial city, the bazaar city, the slavers' city, the slime city, the elves' tree city, the island city (E-0704).
- **The spot also decides which events can come** (2908): by its land (140 events of the final v6 list read it, 10 for each of the 14 lands, pt 3187) and by whose country it lies in. The picker shows the country beside the land. Events that read it: two a faction, slice of life, one 1★ and one 2★ (point 3191); the trigger is that the fort stands in that faction's region. The map already knows each spot's country (`FACTION_LAND`).
- The map itself: [world-map.artifact.html](world-map.artifact.html).

### Name and flag

- The name is filled in from 24 ideas, dice deal another, 28 letters, told to the AI (1617). **Changed later only from the Gate's page, after its tier-2 upgrade "Sign and Flagpole", then as often as you like for free (4702; before that at any time).** Built in v5.
- Each company has its own flag and the fort flies it (2812, 2817). **It is a background motif and an emblem, 100 of each to pick from** (2902, 3623). Code makes the waving cloth from the drawn pieces: [flag-art.md](flag-art.md).
- **Six picks** (2908, 3624): the motif, the emblem, two colours for the cloth, one for the emblem, and the emblem's size, a slider with limits (50% to 125%). 16 fixed colours that suit the game; the emblem always has a dark outline. One die for the whole flag. All of it is open from the start, does nothing but show who you are, and can be changed later as the name can (4702).

### The scenario

- **One pack** (910): a place and a company together (D-0969), for replayability. The mercenary company is the first, built with the same tools as the rest.
- **Balanced once** (904): a scenario swaps between options of equal worth and never sets a number. The Prestige ladder keeps its numbers; a scenario changes which reward a rung pays.
- **Only one for now; the rest is future work** (2902). Planned to change: the world map, the factions, the needs (the thralls' too), the building toggles, the buildings' skills, the Prestige ladder, and small things such as the story.
- **What it may change, in full:**
  - every building's name, purpose and skills, Prestige buildings too (358, 1175; the Kitchen becomes a field kitchen);
  - what a rung of Prestige pays (an abandoned prison: mostly captives; D-0969), and the names of the tiers (1604, 1608);
  - the toggles, the goods' and items' tiers, which skills jobs and checks ask for, goods that exist only there (331); a tier's toggle still uses that tier's goods;
  - the needs (vampires: no Hygiene, but blood; 332), from one common pool (550, 590, 592);
  - rules for the whole game (80% of recruits are wolfkin; 332);
  - the starting mercs, and what the start must hold (D-0969, 557);
  - the six room tiers' looks (D-1196), the map (451, 453), the factions (395);
  - the events, the calendar, a deadline such as a yearly rent (334), a Market open only some weeks, for the harder ones only; the default game's Market shuts only in winter (1497, which replaced 1265's never; FT-088), and later its own ending (336, FT-039).
- **Early Access** ships the picker with one scenario (905), the mercenary company (844).
- **Later:** players make scenarios with the AI (904): it picks swaps and writes the words, never a number; the game refuses a broken one. The player may re-theme the company's words mid-game (D-0969).
- Theming is company-wide. v5's theme menu on each building goes when scenarios are built (D-0969).
- How a pack is built in code: the [Final Game Blueprint](final-game.artifact.html), section 4. Scenario goods: [production-chains.html](../production-chains.html).

The designer's first words (2026-11-17): "scenario can be that your setting is an abandoned prison and the mercenary theme is military company. so your rooms are themed after the keyword (eg kitchen becomes field kitchen), and since its abadndoned perison, the prestige rewards become mostly captive tickets (prisoners found inside the prison still alive). this is for adding replayability. should allow ai to generate the settings too"

### The opening story (2946)

- **One popup over the fort when the first week opens: a picture and a short text that makes the player want to begin,** as RimWorld's first text does. No sequence, no pages.
- **It stays vague:** "one way or another you..." ended up here; never how exactly, so it fits every company. **The aim: the most famous company in the region, to prove them wrong** (2952).
- **The picture:** SA, a vivid woodcut of three travellers with a handcart looking down at their crooked little fort (E-0694 `intro-misfits-3`). *Claude's:* they are seen from behind, so it fits whoever was rolled.
- **As built (4403, you begin alone; *Claude's* words):** "One way or another, **you** ended up here, with an old fort, a leaking roof and an almost empty purse. Everyone said you would never amount to anything. / Prove them wrong. Make The Iron Larks the most famous company in the region." **The picture has one traveller** with the handcart (E-0799 `opening`).
- *Claude's text for three, accepted (2954):* "**A fort of your own.** One way or another, the three of you ended up here, with an old fort, a leaking roof and an almost empty purse. Everyone said you would never amount to anything. / Prove them wrong. Make The Iron Larks the most famous company in the region." The company's name is set in by the game; one text a scenario, by hand, no AI.

## The concept art

- **The accepted pages (4579, 4589 to 4591, 4619):** pictures, pieces and the order in `airaider-data/v6-new-company-pieces/ORDER.md`, the clickable model in E-0807 `mock/new-company`. Each page is one painted scene of 1672 by 941; the frames, buttons, the die and the chest are pieces of their own (`v6/apps/game/Kit/printed/company`, assets `v6/new-company`). They take the place of E-0694's pages (2941, 2954) but for Home.
- **The dice never make anyone wait** (4579): the next person stands there at the press, the die tumbles beside them.
- **"Create from scratch" opens with the first goal done**, and begins with the person the dice brought. The first time a box tells what the points are for; after that nothing opens by itself (4551).
- **A splash has its own background:** a person always stands in a frame or on a card, never cut out on paper or in the scene (2941).
- **From scratch, the interface** (4590, 4619): − and + at every attribute and skill, "+ Choose a skill" and "+ Choose a trait" open all there are on the board in the middle, a can takes away, and the points are coins in the chest.
- **Where a roll shows** (2909): one person at a time, everything at once, no covers, a filter for gender and race, its own die; the player may roll fifty times. Accepted cards to start from: the reveal's and Who stays (`opening/`), the unit's page (`merc/`).
- **People to show:** `/mnt/work/airaider/airaider-splash-v6/keyed/<race>-<gender>/<id>.webp`; the splash is the left part of the sheet (to about 940 of 1,254 pixels), the four faces the right (E-0693 `gather.py` cuts it). Names, skills and archetypes in E-0564 `tables/`; lines in E-0684 `final/`.
- **The world map is in the sprite style (point 3138, E-0704); it was to be a colour woodcut** (2941: "our world map style should be this colored woodchip i think"), as in 6A. **It is painted and accepted** (3208): [world-map.md](world-map.md), with the data of every land and place; **the accepted Home page stays; v6 only puts this map in it** (3216).
- **The flag's** 100 motifs and 100 emblems: done and accepted (3623), in `v6/flag`: [flag-art.md](flag-art.md).

## Open

- How many handmade scenarios to ship after the first. For them: the best first ten weeks are not the same in any two, and a card shows what it changes in signs, not a text (Claude's).
- A sheet for a look that does not suit the best skill: about 1,208 looks have a sprite sheet so far.
- What "self-insert" adds beyond name, title, look and voice: perhaps a line about yourself that the AI reads.
- Small, for later: rule twists as settings ("no captives"); a scenario where the avatar's 5★ injury ends the game (Battle Brothers); an avatar who starts as a captive; a new race for a scenario costs a full art set, so perhaps only new words for an old one; the save shows its lowest difficulty; old avatars turning up as recruits.
- Every step works in the text game too (text-UI parity).

## Scenario sketches (Claude's, from 2026-12-02; not designs)

| Scenario | In one sentence |
|---|---|
| A free company on the frontier | The default. |
| A military company in an abandoned prison | The designer's example: field kitchen and cells, captives from Prestige, the warden's yearly rent. |
| A vampire court in a ruined abbey | Blood in place of Hygiene, from a root cellar to an obsidian hall. |
| A wolfkin warband on the tundra | Most recruits are wolfkin, furs are local, winter is long. |

## Games looked at

RimWorld and its Prepare Carefully mod, Project Zomboid, Crusader Kings 3, State of Decay 2, Wildermyth, XCOM 2, Battle Brothers, Wartales, Against the Storm, with links, on the page's last tab. From memory only, earlier: Frostpunk (each scenario its own goal and ending), Song of Syx (the race changes the needs), Kenshi (starts from rich to rock bottom), Mount & Blade (backstory questions), Baldur's Gate 3 (deep, slow, traps), Darkest Dungeon (no avatar at all).

## In the code (v5)

`newGame` in `v5/src/engine/index.ts`; `starters` and `isAvatar` in `v5/src/engine/roster/index.ts`; `P.start` (`founderLean`, `founderClasses`, `starterSkills`, `avatarTitle`) in `v5/src/engine/params.ts`; `v5/src/engine/difficulty.ts`; `v5/src/engine/names/company.ts`; the pop-up in `v5/src/web/shell.tsx`.
