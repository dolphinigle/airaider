# The content of v6

**Every table of the game: what it is called, who owns it, where its data lie today, what form it gets in `content/`, and what is still missing.** Item 3 of [v6-build.md](v6-build.md) section 14; it fills in its section 6 and [v6-foundations.md](v6-foundations.md) sections 4 and 5. A table's fields and rules stand in part 9 of its module's page ([v6-modules](v6-modules/README.md)); how files of pictures and sounds are named and packed: [v6-media.md](v6-media.md). *Everything here about form is Claude's; every count was made on 31 December 2026, those of events, buildings, goals and voices again on 1 January 2027.*

**Short names of places**

| Written | Means |
|---|---|
| `E-0553:` | `experiments/E-0553-…/` in this repo |
| `v5:` | `v5/src/engine/` in this repo |
| `P.` | a table in `v5:params.ts` |
| `assets:` | the assets repo, `/mnt/work/airaider/assets/v6/` |
| `raw:E-0737` | `/mnt/work/airaider/airaider-data/experiments/E-0737-…/raw/`, on this machine only |

## 1. The rules of the folder

```text
content/
  <module>/<kind>.json | .jsonl       the rows: fort/buildings.json, events/events.jsonl
  text/en/<module>/<kind>.json        the words of those rows
  text/en/<module or screen>.json     the lines the code itself asks for
  big/en/<module>/<kind>/<file>.json  the words of a big kind, a file for each voice or group
  big/about/<module>/<kind>/<file>.json   an `about` too big for the row: only the AI reads it, nobody translates it
  balance.json                        the numbers tools/balance writes
  scenarios/mercenary-company/        the first scenario: its own row, and rows that replace the base's
tools/content/                        the converters, their lists of old and new names, the check
```

**Files**
- Folder = the module that owns the kind; file = the kind, in the plural, small letters and dashes. Part 2 names every one.
- **`.json`, an array of rows,** where people read and edit whole rows with lists in them (up to a few hundred rows). **`.jsonl`, a row a line,** above that. The check can then name the file and the line of either.
- **One file a kind, also for the thousands of events and places:** all their rows together are small (events 1.5 MB, places 1.8 MB without words for the artist) and the rules need every row at any time, so they are read at the start.
- **Words of big kinds are many files,** since only a few are ever wanted at once and all of them are about 73 MB. The split follows who writes them again: a file for each voice (lines), each background (stories), each group of events. They are **never held open:** they lie in a folder of their own, `big/`, a line a key, and the game opens the one file and takes the one text when it needs it (`BigWords` in `packages/content`; a file has about 200 KB, read in a few thousandths of a second). *So the build need not pack them.*

**Keys**
- Made once from the English name: small letters, everything else becomes one dash, no dash at the ends (`salt scrub` → `salt-scrub`). Where the data have an id already, that is the key (`e0001`, `catkin-man/alchemy-1`).
- **A key never changes again,** also when the name does: saves and picture files hold it. Two rows of one kind never share one; two kinds may. A key taken away is never used for something else.
- **A building's key is the name its room pictures have** (`hunter-s-lodge`, `broker-s-hall`, `kitchen`), since 404 rooms carry it. It is v5's name; the names a player sees change with the tier (*Cookhouse*, then *Kitchen*) and are words.
- In a row a reference is only the key: the field's type says of which kind (`Key<Good>`).

**Words**
- **A row holds no word the player reads.** Its text key is worked out: kind, key, field (`stock/goods/bread/name`: the way to it, as everywhere). So nobody writes a text key into a row, and a missing text is found by itself.
- What only the makers or the AI read stays in the row (or, where that would be megabytes, in `big/about/`), in the field **`about`** (a good's concept, an epithet's "what is also true"). It is never shown and never translated.
- **What goes into a text** is written `{A}`, `{B}`, `{f}`, `{g}`, `{nickname}`, `{land}`, `{building:kitchen}` (its name at its tier). A text for a man and one for a woman are two texts, never a pronoun put in.
- The made-up long language is made by the check from `text/en`, never by hand.

**Numbers**
- Whole numbers: amounts times 100, shares in hundred-thousandths ([foundations](v6-foundations.md)). STR +1 is `100`; +6% is `6000`; 0.1486 work is `15`. **Where hundredths are too coarse, the field is a share:** recipes use 0.10 to 0.15 of a good, so a recipe's inputs and work are shares (`14860`).
- **A number that `tools/balance` makes is not in the row.** It stands in `balance.json` under the row's key: `"fort/buildings/kitchen": {"cost": …}`. The type marks such a field; the check refuses it in a row and misses it in `balance.json`. Which numbers these are: `tools/balance/writes.mjs`, and the costs of buildings and upgrades. **They are never read from v5 as it stands: v5's numbers are older than the paper in 31 keys (4109).** Converter 12 reads a copy of v5 with the paper written in; how: [balancer-todo.md](../balancer-todo.md), "v6 must take the derived numbers". Every number below that names `P.` or `v5:data/balance.json` means that copy. This is what [Fort.md](v6-modules/Fort.md) part 9 means with "the balance tool writes the rows".

**How the layers are laid,** once, when the game is loaded:

| | Layer | Rule |
|---|---|---|
| 1 | the base | all of `content/` |
| 2 | the scenario | its rows take the place of the base's rows with the same key; whole rows, no patches. A new row says `"worth": "<key of a base row>"` and gets that row's numbers. **It may state no number of balance** (904) |
| 3 | `balance.json` | laid over by key |
| 4 | the difficulty | two numbers, `P.difficulty`: the share of what needs take, and the manpower. They go in as bonuses (`ByDifficulty`, `Manpower`), so no row changes |

The check runs over the result of 1 to 3. *Mercenary company* replaces nothing today; its own row holds the start (`P.start`). A save keeps the scenario's key and a fingerprint of the content.

## 2. Every kind of content

**State:** *ready* = the final data are there and a converter is all it needs. *partly* = some rows or fields are missing. *missing* = no data file. "Text" = its words go into `text/en`.

### Things and rules

| Kind → file | Owner | Rows | Where now | Form | The converter changes | State |
|---|---|---|---|---|---|---|
| Goods → `stock/goods.json` | Stock | 121 | `v5:data/balance.json` (`goods`: value, size), `v5:data/ledger.json` (`goods`: tier, raw, perishable), words `docs/design/goods.txt` | json, md | joins the three by name; drops the ledger's three old ones (fine wands, wands, winterwear); wear-out list from `P.base.durableGoods` | ready |
| Recipes → `work/recipes.json` | Work | 142 | `v5:data/balance.json` (`goods.*.sources`) | json | one row a good and building; the upgrade that unlocks it; "not in winter"; the numbers, as shares, to `balance.json`. The rows of the Embassy, one a faction, are made from the factions | ready |
| Buildings → `fort/buildings.json` | Fort | 55 | 53 in `v5:data/ledger.json` (`buildings`); **the Holiday Room and the Mail Room only in [holiday-room.md](holiday-room.md) and [mail-room.md](mail-room.md)**, "Price and words" (4234); `v5:data/research.json` (`sections`), names and what it is: E-0648 `tiers.txt`; costs only as code, `v5:base/tree.ts` `nodeCost` | json, txt, ts | abilities and own bonuses from the words of `note` and `prestigeBonus`; seats ([Fort.md](v6-modules/Fort.md) rule "Seats"); costs → `balance.json`; "must stand first" from Fort.md part 9, which is newer | partly: tiers 5 and 6 (C1) |
| Upgrades → `fort/upgrades.json` | Fort | 344 listed, *Thralls Welcome* (its price stands with the Holiday Room), and seats, tiles, gold levels | `v5:data/ledger.json`: 195 toggles, 108 goods, 41 special; names E-0648 `upgrades.txt`: 283 (232, and 51 gold levels) | json, txt | **every toggle gets its v6 name** (part 5, converter 1); specials written as abilities, by hand | partly: the 41 specials' abilities |
| Needs, their items → `needs/needs.json`, `needs/items.json` | Needs | 10; 60 + 42 + the Dormitory's 7 | `v5:data/ledger.json` (`needs`, `dreads`), `P.morale` | json, ts | *Food* of the thralls gets its own key | ready |
| Comforts → `needs/comforts.json` | Needs | 62 in three tiers (21, 20, 21) | `v5:data/ledger.json` (`quarters.pools`) | json | | ready |
| Moods → `needs/moods.json` | Needs | 42: 31 of v5, 3, and 8 of the family | `P.moodlets.kinds`; Taken prisoner, Recently converted (4099), Came back from retirement (4159); Pregnant, My wife is pregnant, Trying for a baby (4284), Born, One, Home, A birth in the company, A child came home (4029): [Needs.md](v6-modules/Needs.md), [Relations.md](v6-modules/Relations.md) | ts, md | those of v5's old events go (Letter from Home …, unless a v6 event gives one) | ready |
| Seasons, weathers, kinds of place → `calendar/seasons.json`, `quests/weathers.json`, `quests/place-kinds.json` | Calendar, Quests | 4; 13; 10 | `P.calendar`; `v5:data/locations.json` (`weather`, `types`) | ts, json | ten place kinds lose the second half of their name | ready |
| Skills, peoples, traits, injuries → `units/*.json` | Units | 21; 9; part 3; 5 × 9 stars × 4 names | `v5:data/content.ts`, `docs/design/mercs.md` "Traits" | ts, md | shifts to bonuses; what a trait does to feelings (`P.relations`) stands in a table of Relations, by trait; "Nordic or Slavic human" for the AI into `about` | ready |
| Backgrounds → `units/backgrounds.json` | Units | 38 | `docs/design/backgrounds.md`; its source E-0710 `backgrounds/defs.txt` | md | | ready |
| Archetypes, dispositions → `units/archetypes.json`, `units/dispositions.json` | Units | 165; 31 | `docs/design/archetypes-data.json` | json | keys; "ancient one" only for elves and dragonkin stays a field | ready |
| Styles, moves, their mods, passives, damage kinds → `units/attack/*.json`; the foes' own mods → `fight/foe-mods.json` | Units, which deals each person's attack; the foes' mods Fight *(Claude's)* | 29 styles; 29 moves; 14 mods + the element, 5 passives; 6. Fight: 5 + 12 + 4 | `v5:data/foes.json` (`abilities`), `v5:fight/abilities.ts` (`FOE_RULES`), `v5:data/content.ts`, `P.foes`, `P.fight.counter`, `P.items.elite` | json, ts | rule and sizes joined into parts ([Fight.md](v6-modules/Fight.md) part 9); Chaos → Dark | ready |
| Foe classes → `fight/classes.json` *(Claude's name: "archetype" is a merc's character in v6)* | Fight | 20 | `docs/design/enemy-classes.json` (`classes`) | json | | ready |
| Enemy kinds → `fight/enemy-kinds.json` | Fight | 36 | resist and weak `docs/design/enemy-types.md`; leans `docs/design/enemy-classes.json` (`kinds`) | md, json | Unknown → Fae; the page wins over v5 where they differ | ready |
| Battle items, items → `items/*.json` | Items | 22; 16 | `v5:data/battleItems.ts`; `v5:inventory/index.ts` (`FAMILIES`), `P.loot.itemLevel` | ts | what each does as effects | ready |
| Relic effects, relics → `relics/effects.json`, `relics/relics.jsonl` | Relics | 66; 2,112 | E-0660 `table.json` | json | 24 of the 32 building effects have the tier 1 name (`mages-study`) → the building's key; `picture` keeps the old one | ready |
| Rarities, loot rows, difficulties of loot → `finds/*.json` | Finds | 13; 19; 4 | *`finds.py`; the rarities `items.py`.* `P.loot`, `P.tickets` | ts | `item:raise:best:3` → the item, which says itself how rare it is | done |
| Quest difficulties → `fight/difficulties.json` *(Claude's: the fight's numbers go by them, too)*, by `fight.py`; what a quest of each is like → `quests/difficulties.json`, `quests/numbers.json`; mixes → `quests/mixes.json`; hazards are code | Fight; Quests | 4; 7; 6 | *`quests.py`.* `P.quest`, `P.foes`; [Quests.md](v6-modules/Quests.md) rule 1 | ts, md | | done |
| Places with rooms and curios → `quests/places.jsonl` | Quests | 360; 4,320; 4,680 | E-0676 `final/<place>.json`; map `docs/design/world-map.json` | json | part 3; "material" → relic; the artist's words left out | ready |
| The map → `quests/countries.json`, `quests/lands.json`, `quests/land-kinds.json` | Quests: it must know in which land and country a place lies (its rule 7), and Factions, Events and NewGame, which read it too, stand above it *(Claude's)* | 9 kingdoms, 44 lands, 360 places | `docs/design/world-map.json` | json | "Pasture +10%, Farm −10%" → two bonuses; a place's number → its key | ready |
| Land kinds → `factions/land-kinds.json` | Factions | 14 | bonuses: the lands' field `fort` in `docs/design/world-map.json`; weathers by season: E-0700 `lands.txt`, 14 rows | json, txt | | ready |
| What can lie on the quests → `quests/conditions.json` | Quests | 7 | [Quests.md](v6-modules/Quests.md) rule 7 | md | | ready |
| Factions → `factions/factions.json` | Factions | 9 | `v5:data/factions.ts` with the changes in [Factions.md](v6-modules/Factions.md) part 9 | ts | Bandit, Thug → Outlaw; steps, decay, relations from `P.factions`, `v5:factions/relations.ts` | ready |
| Trade, contracts, prestige, epithet counts, training | their owners | small | the `P.` tables named on their pages | ts | the ladder as 105 finished rows ([Prestige.md](v6-modules/Prestige.md)) | ready |
| Events → `events/events.jsonl` | Events | **7,337** and 1,118 | E-0553 `table/final/four.jsonl` (random 6,890, queued 356, must 61); `one.jsonl` (`slot` queued: 749 of the family, 369 others) | jsonl | part 3 and 5; `weight` from `weights.py` and `table/final/weights.json` | partly: conditions of the 1,118 |
| Fame events → `events/fame.jsonl` | Events | 342 | E-0553 `table/final/fame.jsonl` | jsonl | `NW` … → the kingdom there (E-0553 `tiers.py` `LAND`); tier → `TierAtLeast`; star 4 for all (4075) | ready |
| Sizes of events → `balance.json` | Events | by star | the table "Sizes by star" in [Events.md](v6-modules/Events.md) part 9 | md | | ready |
| Small news → `records/news.jsonl` | Records | **758** | E-0553 `table/final/one.jsonl` (`slot` minor) | jsonl | `row` + `thing` → the fact that brings it | partly: which fact |
| Epithets → `epithets/epithets.json` | Epithets | 87, with the 21 Masters 107 | only the tables of [epithets.md](epithets.md) | md | deed and "also true" to words and `about`; **conditions written by hand** | **missing** as data |
| Goals → `records/goals.json` | Records | 56 with 184 steps, 15 families | E-0696 `paths.py` (`PATHS`, `FAM`); buttons E-0701 `mock/play/go.js` (`GO`) | py, js | "q2 b2" → keys; **conditions written by hand** | partly |
| Decorations → `fort/decorations.json` | Fort | 161, and 2 to be drawn (B61) | `assets:decorations/decorations.json` | json | gift by key; marks in the new form: `assets:v6/decorations/effects.json` | ready |
| Memories, awards, comments' ranks → `records/*.json` | Records | 70 lines, 52 tie phrases; 8; one list | [memories.json](memories.json), `events.md`, `v5:week/notes.ts` | json, ts, md | | ready |
| What a captive loses on becoming one of us → `captives/recovery.json` | Captives | 21 levels × 9 people; and what a trait adds | the tables of [Captives.md](v6-modules/Captives.md) part 10 (4088 to 4099) | md | | ready |
| The retired: homes, jobs, lives → `retirement/homes.json`, `retirement/jobs.json`, `retirement/lives.jsonl` | Retirement | 43 homes with their zones; 262 jobs; 39,690 lives (315 pairs of archetype and gender × 21 skills × 2 levels × 3: job, home, pose) | E-0778 `homes.txt`, `jobs.txt`, `lives/`, and the pose in `concepts/` | txt, json | a life's job, home and pose must be in the lists; every zone has a home for every job it can bring | partly: the lives and letters are being written (B60) |
| Paper's fillers → `records/fillers.json` | Records | **709**: 404 adverts, 200 news, 105 large | `assets:newspaper/newspaper.json` | json | | ready |
| Flags → `newgame/flags.json` | NewGame | 16 colours, 9 kinds of emblem (100), 7 of pattern (300 files) | `assets:flag/flags.json` | json | | ready |
| Scenario, company names, prices → `newgame/*.json` | NewGame | 1; 24; | `P.start`; `v5:names/company.ts`; [new-company.md](new-company.md) | ts, md | | ready |
| Kinds of question to the AI → `asks/kinds.json` | Asks | 10 + 7 | [Asks.md](v6-modules/Asks.md) part 9 | md | the instructions are on the server, not here | ready |

### People and enemies

| Kind → file | Owner | Rows | Where now | Form | The converter changes | State |
|---|---|---|---|---|---|---|
| Looks → `units/looks.jsonl` | Units | 6,511 (the 325 of E-0763 have no sprite sheet yet) | *`looks.py`.* The list and pose lines: `raw:E-0737/people.json`; the rest of the row: E-0564 `tables/<race-gender>/rows/` (5,768) and E-0707 `tables/<race-gender>/rows/` (743); background E-0710 `backgrounds/map.json`; who gets it `docs/design/look-likes/likes.jsonl` (1,620 groups); sounds E-0758 `sounds/people.json` | json | joined by key; absolute paths and the artist's fields go; `map.json` has nine people who no longer exist. Beside it `units/look-grades.jsonl` (a row a group) and `units/heights.json` (Tall and Short) | partly: the 325 new (B50) |
| Enemies → `fight/enemies.jsonl` | Fight | 4,608 (36 × 128) | E-0654 `table/<kind>.json`; sounds E-0758 `sounds/enemies.json` | json | key `<kind>-<class>-<rank>-<letter>`; keep sex, who, member | done |
| Envoys → `factions/envoys.json` | Factions | 72 | `assets:envoys/envoys.json`, `sprites.json`; sounds E-0758 `sounds/envoys.json`; which of the 18 voices, and which clip each line takes: E-0770 | json | | done (`factions.py`); `factions/envoy-voices.json` is empty until they are recorded (B39) |
| **An enemy type's icon and line** → in `fight/enemy-kinds.json` | Fight | 36 | E-0774 `types/table.txt`; pictures `docs/img/concept-art/enemy-type-icons/` | txt | | ready |
| Voices → `units/voices.json` | Units | 242 of 377 sets, 50 clips each; the last on 3 January | `assets:voices/index.json` | json | *`voices.py`.* "thrall: X" → the disposition's key; how many clips of each kind; the 12 sets of people at curios are left for Quests | partly (B18) |
| Sounds and ambiences → `sound/*.json` | the game | 174; 148; 463 recordings | E-0758 `list.json`, `pose-sounds.json`; `assets:sound/sounds.json` | json | a player's own look picks from them by name, so they are content. What a figure can have (*silence* too), with the names an AI gives it, the groups of the picker and the stand-ins: `units/figure-sounds.json`, `units/figure-sound-groups.json`, `units/stand-in-sounds.json` | ready |
| Particle kinds → `effects/kinds.json` | the game | 59 | `docs/design/particles.json` | json | the list `old` stays with the converters | ready |

### Words

All go to `text/en/`. "Files" = how many the kind is split into.

| Kind | Owner | Texts | Where now | Files | State |
|---|---|---|---|---|---|
| Lines of mercs and thralls | Units | 551,971 (36 MB) | E-0684 `final/` 196 files | 196 | ready |
| The expression of each line | Units | 346,878; the other moments have a clip of their own | E-0754 `final/` 196 files | with the lines | ready |
| Background stories | Units | 47,880 (9.4 MB) | E-0761 `final/<Background>.json` | 38 | ready |
| Names of two archetypes | Units | 26,952 | E-0743 `names.json` | 165 | ready |
| Captives' words at the reveal | Units | 2,668 | E-0756 `lines.json` | 29 | ready |
| What the AI knows of a look: name, kit, face, body, clothes, mark, pose lines | Units | 6,511 (14 MB) | with the looks | 18, in `big/about` | ready |
| People's names | Units | 11 lists of real names; five made ones, made once from the accepted generator, each source with its share | E-0418 `lists/`: the 33 files `northern-`, `western-`, `eastern-`, `southern-…-men`, `-women`, `-family`; `made/`, and the five `-family` (4200; not v5's) | a row a list, `units/names.json`: a name is dealt by the rules, kept in the save, and the same in every language | ready |
| Names of attacks | Units | 6,450 first, 83,988 second words | `v5:data/pools/move-modifiers.json`, `move-actions.json` | 1 | ready |
| Names of foes and bosses | Fight | 35,572; 3,938; 3,600 | `v5:data/pools/foe-names.json`, `boss-names.json`, `boss-descriptors.json`; Fae E-0654 `names/fae.json` | 1 | ready: Unknown's lists give way to the Fae's |
| Epithets' names | Epithets | 572,664 (9.2 MB) | E-0714 `final/` 4 files | 4 | partly: part 7 |
| Quest texts | Quests | 7,740 | E-0683 `quest-texts.jsonl` | 360, a place each: `big/en/quests/notices/` | done |
| Envoys: opening words; greetings | Quests; Factions | 6,300; 9,900 | E-0725 `openings.jsonl`; E-0753 `lines.json` | 360: `big/en/quests/openings/`; 1 | done, each with its expression; greetings with 6.1b |
| Who asks for a quest | Quests | 2,043 and 9 × 196 to 199 | `v5:data/quest-givers.json` | 1: `big/en/quests/askers.json` | done |
| Events' stories | Events | about 33,500 | in the events' rows, `cards` | a file for each 500 events | partly |
| **Letters of the retired** | Retirement | 158,719: greetings (each life's own, and common ones), *what I do now*, memories, each life's own farewell (4246) | E-0778 `texts/` and `ends/`; written archetype by archetype | 165 | accepted (B60) |
| Titles of retiring and of coming back; comments on both | Retirement; the comments are lines, Units | five for each of the 262 jobs, each way; 6,414 | E-0778 `titles.txt`, `titles-back.txt`; E-0684 group `retire` | 1; with the lines | titles accepted, comments written |
| Memories' lines | Records | 70, 52 tie phrases | [memories.json](memories.json) | 1 | ready |
| **What a popup says** ([popups.md](popups.md)) | each its owner | a sentence each: 29 moves, 14 mods of an attack, 6 kinds of damage, 16 mods of an enemy, 40 moods, 5 injuries, 16 items, 22 battle items, 10 needs, 9 factions, 7 conditions, 345 toggles; an epithet's deed is there | E-0774 `mock/data.py` has the samples and the tone; what each does stands in the row | with the rows | **missing:** written with the task that builds the popup, from the row, as few words as possible (4121) |
| Every short word of the screens | the game | | not written: they come with each screen | one a screen | missing |

**Not content:** `docs/design/places.json` (960 groups of drawing work), `docs/design/look-likes/grades.jsonl` and `weak.json`, everything named `raw`, `v5:data/pools/` but for the files above.

## 3. The form of the kinds that are not obvious

Rows as the converter writes them, from today's data. `…` = left out here.

### A building, its upgrades, tiers and toggles

```json
{"key": "kitchen", "order": 11, "group": "workshops", "needs": [["farm"]], "can": [{"MakesGoods": {}}],
 "jobs": [{"name": "cook", "skill": "cooking"}], "eachTier": [{"stat": "Effectiveness", "share": 10000}], "hasGoldLevels": true}
```

| File | Row |
|---|---|
| `fort/upgrades.json` | `{"key": "kitchen/bread", "building": "kitchen", "tier": 3, "group": "makes", "good": "bread"}` |
| | `{"key": "kitchen/firewood-stack", "building": "kitchen", "tier": 2, "group": "work-toggle", "good": "wood"}` |
| | `{"key": "farm/seat-farmer", "building": "farm", "tier": 1, "group": "seat", "job": "farmer", "copies": 4, "laterTiers": [1, 1, 2]}` |
| `work/recipes.json` | `{"key": "kitchen/bread", "building": "kitchen", "makes": "bread", "from": ["grain", "eggs"], "unlockedBy": "kitchen/bread"}` |
| `balance.json` | `"work/recipes/kitchen/bread": {"from": {"grain": 10000, "eggs": 12000}, "work": 14860}` |
| `text/en/fort/buildings.json` | `"kitchen": {"about": "Cooks make gruel, soup, bread, cheese, meals and feasts.", "tier-1": "Cookhouse", …, "tier-6": "Magic Kitchen", "job": {"cook": "Cook"}, "gold-level": "Bigger Pots"}` |

- An upgrade's key is `<building>/<name>`; a toggle's is made from its **v6** name. What is bought again and again (seats, rooms) is one row with `copies` or `isEndless`; tiles and gold levels are no rows.
- A Prestige building's own bonus is an ability with what it counts (`{"EarnsPrestige": {"counts": "goods-made"}}`, the Garden); the ten things counted are words of Prestige.
- **What must stand first** needs "one of these": `"needs": [["torture-chamber", "pillory-hall", "watchtower"]]`, a list in the list = any one (the Captive Yard).

### A trait

```json
{"key": "brave", "group": "personality", "opposite": "craven",
 "bonuses": [{"stat": "BornAttribute", "of": "strength", "plus": 100},
             {"stat": "BornAttribute", "of": "dexterity", "plus": -100},
             {"stat": "UnitWork", "of": "colosseum", "share": 10000}]}
{"key": "temperate", "group": "personality", "opposite": "greedy",
 "bonuses": [{"stat": "Wage", "share": -20000}, {"stat": "QuestGold", "share": -5000}]}
```

One file for the groups `body`, `looks`, `height`, `mark`, `personality`, `mood`, `orientation`. **A people and a background are files of their own,** and fields of their own on a unit, not among its traits; it has the same `bonuses`. Each background and personality trait has one `UnitWork` row, +10% in its building (4102; [Units.md](v6-modules/Units.md) part 9). **Body type is no trait** (3938): it is a field of the look, and `HasTrait` may ask for it ([Units.md](v6-modules/Units.md)). Handsome and Beautiful are one key with a word for a man and a woman.

### A relic effect, and a relic

```json
{"key": "melee", "opensAt": 1}
{"key": "kitchen", "opensAt": 2, "weight": 50000}
{"key": "melee-2-1", "effect": "melee", "star": 2, "tag": "armour"}
"relics/effects/melee": {"bonuses": [{"stat": "SkillLevel", "of": "melee", "plus": 50}]}       (balance.json)
"relics/effects/kitchen": {"bonuses": [{"stat": "UnitWork", "of": "kitchen", "share": 6000}]}
```

A relic's `plus` and `share` are for one star *(Claude's)*, and stand among the numbers of balance, since the paper makes some of them (Morale's, Terror's). **No field says whom an effect serves:** it serves whoever has the number it raises. An effect on one skill, building or attribute is called what that is called; only the other eight have words of their own. **A relic's key is the name of its picture,** so a building's relics keep the name of its first tier: `arena-2-1`, effect `colosseum`. The relic's words: name "Barn Door Shield", story "A miller's daughter cut this shield from the barn door when bandits came. …". Source row: `["melee", 2, 1, "Wooden Shield", "Barn Door Shield", …, "Armour"]`; the fourth field ("Wooden Shield") is the type shown, the seventh the artist's text, left out. A picture for each: `assets:relics/`, 2,112, none missing.

### An event

```json
{"key": "e0001", "comes": "random", "star": 2, "side": "bad",
 "cast": {"A": "merc", "B": "thrall"},
 "when": [{"HasTrait": {"who": "A", "trait": "deceitful"}}],
 "does": [{"BonusForAWhile": {"stat": "UnitWork", "whom": "B", "way": "down"}}],
 "tellings": [{"key": "e0001-1", "A": "man", "B": "man", "poses": {"A": "talk", "B": "angry"}}, …]}
```

Words: `"e0001-1": {"title": "A Fever He Never Had", "text": "{B}, a thrall, saw {A} stealing bread. …"}`.

| Field | Rule |
|---|---|
| `cast` | nobody, `A`, or `A` and `B`; each `merc`, `thrall`, `captive` or `any`. From the words `kind` of today, no longer a condition |
| `comes` | `random`, `must`, `after` (queued: with the fact in `told`) |
| `way` | up or down only. How much is worked out by [Events.md](v6-modules/Events.md) rule 11; no row names an amount |
| `tellings` | 1 to 32 a row, most have 4. Who is meant stands in fields. The 37 ways today's data say it (`who`: "men", "{A} a woman merc", "our squad, nobody named" …) all fall into: a man or a woman for each of the cast, or `men`, `women`, `both`, `nobody` for the whole company |
| `weight` | 1 or less, in hundredths: Events.md rule 8; `weights.py` works it out over the whole list, so it runs again when the list grows |
| `romantic` | which of `A`, `B` is in a romantic role, so that the avatar and their spouse are never cast in it (4001; E-0767) |
| `off` | on a telling: the reason why it never comes again (4011). It keeps its key and picture |
| `poses` | one of the look's poses for each, or `all`. Eleven words are used: talk, work, surprised, idle, celebrate, walk, rest, angry, sad, attack, leisure |

**Does the shared language say what the 7,337 + 1,118 rows need?** *(Checked by hand over the first 6,519; the newer ones use the words added to [Events.md](v6-modules/Events.md) part 9 and no others.)* Every word used today has its word in [all-words.md](v6-modules/all-words.md) section 4, but for these:

| Row | What it says | The smallest mend |
|---|---|---|
| e4481, and 14 more rows (53 texts) | `{their allies}`, `{their enemies}`: the faction that `f` stands with or against | none in the language: `InRelation(f, g, kind)` finds `g`, and the text says `{g}` |
| e0447 and seven more | favour of "any" faction, or of the one "of our land" | `f` found by `LikesUs` or `CountryIs` before the effect runs |
| 84 rows `extra_quest` | the reward in 25 free wordings ("gold" 31, "a relic" 8, "{A} back" …) | `AddCard` takes a reward: gold, a relic, a chest, a captive, a good, `A` back, a faction's first quest, or none |
| 23 rows `blueprint` | 23 free wordings ("the greatest Kitchen upgrade", "hiring southerners") | two forms: `{"t5": "kitchen"}`, `{"search": "southerner"}` |
| 109 effects on `leisure`, 44 on `care` | names no need has | leisure = Entertainment; care = Wellbeing (the thralls') |
| 8 effects on a need of the other side: thralls' medicine 6, thralls' quarters 1, mercs' care 1 | thralls have Food, Discipline and Wellbeing only | the import leaves the row out (4063) |
| e6572, e6573, e7096, e7097 | `quest_harder` for all quests, without a pay | `BeginQuestCondition` Blood Moon; the eight with `quest_pay` in the row are one quest's |
| e5450 | "dim" under personality | `HasTrait dim`: the converter takes the kind from the trait itself |
| e2917 | XP for "westerner" | who = `mercs` that are `IsOfPeople westerner`; a condition inside `whom` |

### A place with its rooms and curios

```json
{"key": "the-robbers-woods", "enemy": "bandits", "land": "wilderness", "picture": "q001",
 "rooms": [{"key": "r1", "sky": "outdoors", "holds": ["fight", "curio"]}, …],
 "curios": [{"key": "c1-4-1", "is": "thing", "holds": ["gold"], "in": ["r…", "r…"],
             "skills": [{"skill": "roguery", "pose": "reach"}, {"skill": "smithing", "pose": "work"}]}, …]}
```

- **`land` here is the kind of place,** one of ten (Wilderness, Ruins, Waterside …), and has nothing to do with the 14 land kinds of the map, though two names are the same: two kinds, `quests/place-kinds.json` and `factions/land-kinds.json`.
- **Where a place is** (kingdom, land, point, outline) stands in the map under the same key, not here. All 360 names meet.
- Words: the place's name, short name and text (from the map), each room's name and concept, each curio's name, what somebody does ("picks the heavy lock with two bent wires"), how it looks after. The concepts are for the AI too, which writes about the room.
- Rooms and curios are tied by their names today (none dead, none twice in a place): they get the keys of their pictures (`q001-r1`, `q001-c1-4-1`; E-0676 `points.json` has curio → sheet).
- `holds` is a list of the 13 of [Quests.md](v6-modules/Quests.md), with one in it but for **three chests that hold gold or an item** (the longship graves, the spider caves, the island abbey). Their places have a second curio for one kind (the spider caves two recruits): where two fit, chance picks.
- 721 curios have a second person of the other sex (`other`): same place, own words and picture (`q001-o3-4-1`).
- Poses: `work`, `attack`, `talk`, `reach`, `angry`, `walk`, and *work* or *reach* followed by "then all rest" (`"after": "rest"`).

### An enemy

```json
{"key": "gargoyles-guardian-normal-d", "kind": "gargoyles", "class": "guardian", "rank": "normal",
 "sex": "woman", "sounds": {"attack": {"start": …, "blow": …, "touches": …, "along": […], "loud": …}, "struck": …, "under": …, "cry": …}}
```

`about`: "A temple-porch caryatid who blocks the front with a thick carved slab of roof frieze." Its `sex` decides whether it is shown when men or women are switched off (3963); 1,226 are neither (*monster*). A normal foe has four pictures, an elite and a boss two. It carries no strength: that comes from kind, class, rank and level.

### A look

```json
{"key": "catkin-man/alchemy-1", "people": "catfolk", "gender": "man", "for": "merc", "skill": "alchemy",
 "background": "cook", "body": "chubby", "height": 182, "archetypes": ["affably-evil", "airhead", "bard", …],
 "colours": ["#4b4fa8", "#e39a1f", "#cdeccb"],
 "sounds": {"attack": {"start": "start/heavy-swing", "blow": "blow/smash", "touches": "touches/hollow-metal", "along": ["along/liquid"], "loud": "loud"},
            "work": "work/stirring-liquid", "workLoud": "soft", "workBeside": "beside/thick-bubbling"}}
```

- **`archetypes`** in a merc's look, **`dispositions`** in a thrall's: who gets it in its group. Its sounds are rows of `units/figure-sounds.json`, which name the game's sound; what is silent is left out.
- Its own line ("A jolly, greedy catkin syrup brewer who …") opens a life story, so it is a word: `text/en/units/looks.json`.
- `big/about/units/looks/catkin-man.json` holds what the AI needs to write or draw this person again: name ("Catkin syrup brewer"), kit, face, body, clothes, mark, the pose lines (the 325 new have none yet).
- A human look also has `heritage`: Nordic, Slavic, European, Roman, Japanese, Chinese, Korean, Desert, Island, Tribal, Beach, Indian or Mediterranean, read from its name or face (every one has it); the person's name follows it (Units, step 16; which lists: `units/heritages.json`).
- "catkin" stays in the key; the people is *Catfolk*. Group names shorten the styles (`thrall-blood`, `two-handed-heavy`): `for` and `skill` or `style` (`melee/dual-wield`) are those of the group it stands in in `likes.jsonl`, never read from the key: there the looks of the five old groups `thrall-melee`, `-ranged`, `-magic`, `-spirit`, `-natural-weapons` are dealt out to the styles.
- **Points and marks** of its 14 poses (hands, feet, held things, what glows) are written by machine: not in this row but in the picture's own data file ([v6-media.md](v6-media.md)). The form: [particles.md](particles.md) section 8.

### An archetype and its lines

```json
{"key": "aesthete", "traits": ["proud", "zealous"], "clashes": ["humble"], "genders": ["man", "woman"], "disposition": "dramatic"}
```

`about`: "Believes the only real crime is ugliness. …". Its lines, `big/en/units/lines/bard.json`: about 300 moments and 50 skills and styles with six moments each, up to three lines for a man and three for a woman:

```json
{"orders/hired": {"man": [["Really? I had a whole sad ballad ready for a no!", "surprised"], …], "woman": […]},
 "skill/greeting/nature": {"man": [["Is your soil clay? Please say clay. It rhymes with everything!", "asking"]], …},
 "skill/put-to-work/melee/dual-wield": {"man": [["…"], …], …}}
```

- The expression stands beside its line, since E-0754 keeps them in the same order in other files; a wrong count stops the converter. It is the clip that is heard: `units/noises.json` has the 25 kinds, 19 of which a line can express. **A moment that always sounds the same has its clip in its own row** (put to work: *given a job*), and bare lines; so have the everyday remark and the six of retiring, which nobody read for expressions *(Claude's: telling, pleased, sad)*.
- `{B}` is the other person of the moment.
- "orders/Hired | Kept in Who stays" → the moment's key `orders/hired`; the words after the stroke are for the writer. The keys were decided by hand: `tools/content/names/moments.json`. **The moments are a kind of their own** (`units/moments.json`: key, whether mercs, thralls or both say it, whether each skill has its own lines), so no screen asks for a moment that has no lines.
- **An archetype and a disposition can have the same name** (brainwashed, obsessive): two kinds, two keys; a disposition's file is `lines/thrall-obsessive.json`.
- **Three dispositions are gone (point 4044): Broken will, Gagged defiant, Gagged obedient.** They are out of the lines (E-0684, E-0754), the captives' lines (E-0756), the epithets' names (E-0714) and the voices too, since 31 December.

### An epithet

```json
{"key": "raised-their-voice", "for": "all", "once": true, "group": "against-their-nature", "at": "check",
 "when": [{"HasTrait": {"who": "A", "trait": "calm"}},
          {"Told": {"fact": "CheckDone", "unit": "A", "skill": "intimidation", "difficulty": "nightmare", "passed": true}}],
 "names": "by-voice"}
```

Words: "Raised Their Voice"; "A calm person passed an Intimidation check on a Nightmare quest". The deed's sentences are the source of all 86 conditions of the others; the facts' fields are [Quests.md](v6-modules/Quests.md) part 5. Two things need a mend:

| Row | Needs | Mend |
|---|---|---|
| Same Leg Again (healed, and wounded there again on the *very next* quest); Never Sat Down (16 weeks in a row) | something that happened before | a count or note in `Deeds` ([Epithets.md](v6-modules/Epithets.md)); no new word |
| Twenty years of service | 33 kinds, by the merc's personality (24) or people (9): 66 events ask `epithet is brave` | one epithet `twenty-years`; the event asks `HasEpithet twenty-years` **and** `HasTrait brave` |

### A goal

```json
{"key": "healing-wounds", "order": 6, "family": "quests", "after": ["introduction-to-fame"], "appears": [{"Told": {"fact": "Wounded"}}], "hiddenUntilThen": true,
 "hasAbout": true, "wins": "pot-of-lavender",
 "steps": [{"name": "build-the-infirmary", "when": [{"BuildingStands": {"building": "infirmary"}}], "leadsTo": "build/infirmary", "isExplained": true},
           {"name": "heal-an-injury-in-the-infirmary", "when": [{"Told": {"fact": "Treated"}}], "leadsTo": "building/infirmary"},
           {"name": "heal-an-injury-with-a-healing-potion", "when": [{"Told": {"fact": "ItemUsed", "item.kind": "healing-potion"}}], "leadsTo": "items"}]}
```

- Words: name, one plain line, each step and its explanation ("Build the Mess Hall, Taproom and Wash House first.").
- **q4 step 2, "Buy Bombs, Scrolls, Coatings or Blessings", needs "one of these": Core's words `AnyOf` and `Not`** (`{"AnyOf": {"these": […]}}`, `{"Not": {"that": {…}}}`)**,** beside `Told`; a plain list means all of them.
- **What made it done:** [Records.md](v6-modules/Records.md) part 9 (names of steps, when a step is asked, what is hidden).
- When a goal is unlocked and appears: `after`, `appears`, `hiddenUntilThen`; of a family `opensWhen`. Written by hand from [goals.md](goals.md).
- **p4, "A great name", asks for "Legends Tier 2" to "Tier 5",** which do not exist before C2: part 7.

### A decoration

```json
{"key": "standing-torch", "tab": "fire-and-warmth", "isUnlimited": true, "fitsWall": true, "heard": "ambience/torch"}
```

The row says what the rules and the chest need *(Claude's, 3.7)*. **How it is drawn stands apart, under the same key, and comes with its screen (7.5):**

```json
{"key": "standing-torch", "size": {"room": [130, 505], "wall": [130, 505]}, "foot": 50000,
 "marks": [{"kind": "flame", "x": 24240, "y": 14000, "w": 41400, "h": 22400, "color": "#ff8a26", "strength": 2}, …]}
```

Its marks stay in that row, since people wrote them. The old field `type` becomes `kind` with a name of `particles.json`. Which goal or achievement gives it stands **in the row of that goal or epithet**, as `wins` *(Claude's, 6.1b: each gives one, and the fort knows neither)*.

## 4. How a row finds its files

**No row holds a path.** It has a key; the picture's key is worked out from kind and key (`relics/melee-2-1`, `events/e0001-1`, `icons/goods/cheese`), as [v6-media.md](v6-media.md) part 3 says. **A field `picture` stands in a row only where that can't be done.** These are all:

| Row | `picture` | Why |
|---|---|---|
| a place | `q001` | rooms, curios and sounds are named by number |
| a relic effect of a building | `mages-study` | 24 of the 32 have the tier 1 name in their pictures, which is not the building's key |
| a building | `trainingpit`, for its two woodcuts | short names |

**The files of each kind:**

| Files | Row that owns them | Today's name |
|---|---|---|
| Rooms of the fort (404; 420 with the two new buildings), with `-front`, seasons, cloth, "increase tier" | building, tier, above or below | the key itself; in `fort/increase-tier` the same |
| Building woodcuts (110: two each) | building | short names: `alchemy`, `broker`, `trainingpit` … |
| Homes of the retired (43) | home | E-0779, `v6/homes/` when drawn |
| Icons of enemy types (36), popups' carvings (11) | enemy kind; kind of popup | `docs/img/concept-art/enemy-type-icons`, `popup-strips` |
| Icons (1,066 names) | good, building, skill, trait, item, … | E-0670 `where.json`: "Goods / Cheese" → sheet and cell |
| Relics (2,112) | relic | `EFFECT-STAR-N`, effects with tier 1 names |
| Splash, figures of 14 poses, idle, paper drawing | look; the paper drawing (810) belongs to people, gender and group | `catkin-man--alchemy-1` |
| Enemies, envoys | enemy, envoy | the same id |
| Rooms and curios of quests | room, curio, before and after | `q001-r1`, `q001-c1-2-1a`, `-1b`; which `q` is which place: E-0676 `first.json`, `rest.json` |
| Events | a telling | `e0001-1` (1 men, 2 women, 3 a man and a woman, 4 a woman and a man) |
| Covers of unopened people (629 cut, 994 open) | people, or skill | `catfolk-5-tied`, `leadership-4-sitting` |
| Land round the fort (14) | land kind | the key |
| Chests, foyers, faction woodcuts, paper's fillers | rarity or tier; faction; filler | |
| Voices | archetype or disposition, and gender | `bard-her/hello-1.ogg` |
| Sounds | the *name* of a sound in the row → `sound/sounds.json` → one to several recordings | `effect/…`, `ambience/…`, `struck/…` |
| Sound of a place, a room, a curio | place, room, curio | E-0758: places by **name**, rooms `q001-r1`, curios by sheet, lands "Desert/autumn" |
| Music | the music lists: moment, land, enemy | `v6/apps/game/music/library.json` |

- **Which pictures a row must have is part of its type** (a look: splash and 14 poses; a curio: before and after). So the check finds a missing one without a list.
- What a row says about itself on every screen is the same (name, picture, short text), so a new good or building appears everywhere at once.

## 5. The converters

`tools/content/`, one small program for each source. Rules: it reads only final data; it writes the whole file anew, sorted by key, the same bytes each time; it stops at anything it does not know. **What a person must decide lies in a list beside it** (`names/*.json`, `conditions/*.json`) and is never typed into its output, so it can run again while the data still grow. When a source is finished and nothing makes it anew, its converter is deleted and the file in `content/` is the truth.

**In this order;** each needs the keys of those before it:

| | Converter | Proves when it has run |
|---|---|---|
| 1 | `names`: old → new names: 53 buildings (the two new ones have only new names) (v5, tier 1, woodcut, relic effect), 99 toggles, 31 dispositions, 9 peoples, factions, enemy kinds, land kinds (the map's *Coast, Snow and ice, Snowy pine forest* are *Waterside, Tundra, Taiga* in the pictures and weathers) | each list one to one. **Toggles:** v5's label and the name the events use meet by building and tier in E-0648 `upgrades.txt`, all 99; 7 there are spelled otherwise than in `ledger.json` (Copying, Feeding, Carpets, Fertilizing, Blasting, Iron Tools, Glassware) and are matched by building and tier |
| 2 | `goods`, `recipes` | 121 and 142; no good without a recipe; each input exists |
| 3 | `buildings`, `upgrades`, `needs`, `comforts` | 55; 489 upgrades: 195 toggles, 105 goods, 31 seats, 2 rooms, 66 supplies, 50 of tier 5, 40 specials; every upgrade that makes a good has its recipe, and every battle item its upgrade; the tree reaches every building from the four of the start |
| 4 | `units`: skills, peoples, traits, backgrounds, archetypes, dispositions, injuries | 21, 9, 38, 165, 31; both ends of the 12 pairs; each archetype's disposition exists and is none of those that are only picked |
| 5 | `fight`, `items`, `relics`, `finds` | 36 kinds, 20 classes, 29 moves; a kind's weight is 0 exactly where it has no picture; 22 battle items; 66 and 2,112; every loot row's thing exists |
| 6 | `map`, `factions`, `places` | 44, 360, 9; 4,320 and 4,680; ten rooms with a fight or curio and two with a boss a place; each of the 13 things in every place |
| 7 | `looks` | 6,186 in all six sources (31 December; since then 6,511, and the 325 new ones wait for their sheets and backgrounds); left over: nine of `map.json`, and the 36 of E-0763 `broken-out.json` (point 4044); every archetype has a look of each group; every archetype and disposition in it exists |
| 8 | `enemies`, `envoys`, `voices`, `sounds` | 4,608 (128 a kind), 72; 50 clips a set; every sound named in a row is in `sounds.json` |
| 9 | `texts`: the letters, titles and comments of the retired (their homes, lives and jobs with them); lines with faces, stories, names, quest texts, envoys' words | the counts of part 2; as many faces as lines; a story for every archetype, background, gender, merc and captive |
| 10 | `events`, `fame`, `news` | 7,337 + 1,118, 342, 758; **how often each word is used, before and after, is the same;** every good, building, place, disposition exists; no free wording left |
| 11 | `epithets`, `goals`, `decorations` | 86 and the 21 Masters (107), 56 with 184 steps, 163; every condition is a known word; every decoration is given by something, every achievement and goal gives one |
| 12 | `balance` (written by `tools/balance`) | each field so marked has its number, and no other |

**To run again, because the source still grows**

| Source | What is coming | Converter |
|---|---|---|
| Events | no more are planned; whatever a session still adds comes in the same form. **The family's 749** are in `one.jsonl` with `fits` (which couple the picture shows); they come by Relations' facts, not by conditions; `{C}` is the child's name | 10 |
| Events' pictures | 1,790 new stories without one (C55); men only and women only (B25): a telling "both" gets two more pictures, not two more tellings | the check |
| Looks | the sheets of the 325 new (B50, from 6 January); rows, backgrounds and who gets them are there; then sounds and marks | 7 |
| The retired | letters and lives, archetype by archetype (B60); the 42 homes' pictures (B61) | 9 |
| Decorations, goals' drawings | one of each for the two new goals (B61) | 11 |
| Marks | done: `/mnt/work/airaider/airaider-sprites-v6` (people, enemies, envoys, what sways); `effects.json` in `assets:v6/` `fort/rooms`, `land`, `quests`, `decorations` | the media tool |
| Voices | 135 sets (B18) and the last envoys' clips (B39), both by themselves until 3 January | 8 |

## 6. The check before every build

It runs on the result of all layers, in seconds, and names file, line and row. **Red stops the build.** It is part of `v6/check.sh` (the program `v6/tools/content/Check`).

**What stands since 2.5** *(1 January 2027)*: Form, Keys, References and Words, for every kind there is or will be. **What only a module can know it asks for itself,** with `Check<T>` in its `Module.cs` (nobody can make that good; two conditions that exclude each other): so *Can it happen?*, *Is it whole?* (the people's part stands: looks, voices, lines, stories, names), *Effects*, "he" and "she", and who of a cast isn't mentioned come with their modules. *Files* comes with the first rows that have pictures (2.12), the long language with 2.8, `keys.lock` is written by the first released build.

| | Looks for |
|---|---|
| **Form** | a field that is missing, unknown or of the wrong kind; a decimal; a number of balance in a row, or missing in `balance.json` |
| **Keys** | one twice; one wrongly spelled; one that stood in the last released build and is gone (`content/keys.lock` holds them) |
| **References** | every `Key<T>`, in rows, conditions, effects, texts (`{building:…}`) |
| **Words** | a text that is missing, or stands there for no row; a `{…}` that nobody fills, or somebody of the cast who is never mentioned; "he" or "she" where the cast is not fixed; straight and round apostrophes; the long language too wide *(yellow)* |
| **Files** | each picture, sound and clip a row must have; one that belongs to no row *(yellow)*; a mark outside its picture or of an unknown kind |
| **Can it happen?** | each event: its conditions do not exclude each other (two personalities that are opposites, a merc with a disposition, "winter" with something that only grows in summer), and each of its words can be true in this scenario; each curio has a room; each place has its boss rooms; each upgrade can be reached; each goal's step can be done; each epithet can be earned; each decoration can be won |
| **Is it whole?** | every combination a player can meet has its text: a line for each moment, voice and gender; a story for archetype × background × gender × (merc, captive); a name for each pair of archetypes; a quest text for each place and asker who sends there; a letter in all four parts, a life for each skill and level, for each voice; a comment on a retirement and a return; a look for each people, gender and skill or style |
| **Effects** | an event's star and side fit its effects; no effect names an amount |
| **Code** | no key of content written in code |

## 7. Missing or contradictory today

Known and listed in [v6-todo.md](../v6-todo.md): B17, B18, B25, B39, C1, C2, C28. **Below only what no list has.**

| | What | Who | How big |
|---|---|---|---|
| 1 | *Done 31 December 2026:* the epithet names of Protector, Snitch and Still in charge (E-0714) | | |
| 2 | *Done 1 January 2027 (6.4, 6.1b):* the conditions of the epithets and of the 184 goal steps, and when each goal unlocks and appears | | |
| 3 | **369 queued events and 758 small news have no conditions** (the family's 749 need none). What brings them is only in `row` and `thing` ("Orc Horde / recruit20", "Wolfkin Tribes + Orc Horde + trade war", "5★") | the implementor: a list `row` → fact, 47 kinds of row (43 of them small news, 469 things in them) | converter 10 |
| 4 | *Not mended, minor (point 4063): the import leaves such an event out (Claude's).* **29 events name goods that are gone:** wands, fine wands, winterwear (e0345, e1047, e1151, e1471, e1993, e2082 …) | the writer of the events | 29 rows: another good, the text with it |
| 5 | *The same (point 4063).* **Needs of the wrong side,** and other odd words: the last three rows of the table in part 3 | the writer of the events | 10 rows |
| 6 | **Five "must" events have a captive in the cast** (e0059, e1045, e2496, e3853, e5104: a captive runs away), though Events.md says "No captive" | Events.md | the cast allows `captive`, for escapes only |
| 7 | **Goal p4** can't be finished before prestige tiers 22 to 25 exist | nobody: "A great name" stays as it is; its last steps can't be reached at Early Access (3845) | the check lets this one pass by name |
| 8 | *Settled (6.1b):* goal n2, "Store enough food before winter": it lasts the winter at last week's rate ([Records.md](v6-modules/Records.md) part 12) | | |
| 9 | **The 41 special upgrades** (Medium quests, Strong lean, Do not drop, …) are names without data; what they do is in v5's code and on the modules' pages | the implementor | 41 rows by hand |
| 11 | **937 older and 1,790 new stories have no picture of their own yet** (beside the men-only and women-only ones). Every story is meant to have one (4065, [events.md](events.md)); 339 events have none at all until then | folder 2, with B25 and C55 | a story that only shares its picture shows the shared one; one without any picture is left out until it has one *(Claude's)*, and the check counts them |
| 13 | **A look's row is spread over six places,** two of them only on this machine (`raw:E-0737/people.json`, `data2`) | converter 7, soon | lost disk = lost list. The finished file belongs in the repo now |
| 15 | **No list of the screens' own words.** The moments at which somebody speaks are the groups and names in E-0684's files; which one is said when: [Quests.md](v6-modules/Quests.md) rule 34a, [Records.md](v6-modules/Records.md) | the implementor, with the screens | grows with them |
