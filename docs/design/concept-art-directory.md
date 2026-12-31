# Concept art directory

**What needs concept art, what is done and what is not** (D-1103 point 2556), read out of v5's code. All the pictures on one page, and the game to click through: https://claude.ai/artifact/JWW6FVG2rYAKdxsoATWwLZ (its own page, https://claude.ai/artifact/Q6F1uwm9ukWyymKzUN6GJ1, is old: point 3644). **Made by `build.py` from `directory.txt` in [E-0671](../../experiments/E-0671-the-concept-art-directory-everything-in-v5-that-needs-concep/README.md): change that file, never this one.** The accepted pictures and the notes for building them: [concept-art.md](concept-art.md).

| To do | Part done | Done | In other work | Later | Needs none | All |
|---|---|---|---|---|---|---|
| 0 | 0 | 127 | 6 | 8 | 43 | 184 |

## Starting the game

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Title screen | The game's name; Continue with the company's name, three faces, week and gold; New company, Load, Options | `screens/title.jpg` | Accepted (pt 2954, E-0694) | shell.tsx:551 |
| Done | New company | Character creation (the avatar), the scenario selection, the difficulty, the company's name with a die, Begin | `screens/start-1-story.jpg` and 7 more | Accepted (pt 2954, E-0694); from scratch: the clickable mock decides | shell.tsx:579 |
| Done | A general dialog | One look for every box that opens over a screen: a list, a few settings, a question with two answers | `screens/dialog-1-question-red.jpg` and 4 more | Accepted (pt 3104, E-0703); its strips change with what it is for and the mood | shell.tsx:538, parts.tsx:103, Inventory.tsx:95 |
| Done | Save, load and settings | Slots and autosaves; company name, AI, sound, credits, difficulty | `screens/dialog-3-load.jpg`, `screens/dialog-4-options.jpg` | They use the general dialog (pt 2567) | SaveSlots.tsx:16, shell.tsx:304 |
| Done | Goals at the top right | Up to five active goals as seals, the step to do now under them; a card the game brings up when it is needed (pt 3014) | `screens/goals-1-fort.jpg`, `screens/goals-2-card.jpg` | Accepted (pt 3090, E-0701, FT-132); in place of v5's hint strip | common.tsx:70 |
| Done | The Goals menu, and a goal finished | Your list at the side, the open goals beside it, scrolling; the celebration with the points for character creation | `screens/goals-3-menu.jpg`, `screens/goals-4-finished.jpg` | Accepted (pt 3090, E-0701) |  |
| Done | The Achievement page | The 106 epithets, a point for each, in five groups; the second tab of the Goals menu, hidden until the first is earned | `screens/goals-6-achievements.jpg` | Accepted (pt 3730, E-0736); the clickable mock shows the other groups |  |
| Done | The goals' drawings | A woodcut for each of the 54 goals, and the points star | `screens/goals-5-drawings.jpg` | Accepted (pt 3090, E-0701); each alone in goals/ |  |

## The frame round every screen

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Top bar | Date and next event, gold, Prestige, Morale, manpower, Terror, Control, captives, warnings, End Week | `screens/top-bar.jpg` | Accepted (pt 2715) | shell.tsx:270 |
| Done | Menus | Icons down the left, the word slides out; locked ones with a padlock and why | `screens/fort-3-starter.jpg` |  | Hold.tsx:340 |
| Done | Goods bar | A row a building with the week's change; what is out or short always shows | `screens/fort-7-goods-bar.jpg`, `screens/fort-8-goods-bar-late.jpg`, `screens/fort-9-goods-bar-all-open.jpg` |  | shell.tsx:403 |
| Done | The Goods page | One list of all goods by building, tier, name, stock or weekly change; filters; the chain in a good's popup | `screens/goods-1-by-workplace.jpg` and 4 more | Accepted (pt 3809, E-0742); playable: https://claude.ai/artifact/CpbumEhtNkUQdZ7mR8VxAD |  |
| Done | Full goods list | All 122 goods by the building that makes them, on paper | `screens/fort-2-goods-expanded.jpg` | v5's Stock screen and goods table are in it | shell.tsx:499, Stock.tsx:68 |
| Done | A good's popup | Its flavor text, the week as a sum, everything it does, what is not bought yet in grey | `good-guide/01-not-bought-yet.jpg` and 4 more | Accepted (pt 3663, E-0731) | goodcard.tsx:71 |
| Done | Unit tray | Cards along the bottom, filters, one sort, one or two rows | `screens/fort-1-busy.jpg`, `screens/fort-4-one-row.jpg` |  | tray/Tray.tsx:161 |
| Done | Dragging a unit | The person in the hand, swinging; the places that fit lit, the best one gold, a refusal with its reason; the landing | `drag-guide/01-fort.jpg` and 6 more | Accepted (pt 3286, E-0713); playable: https://claude.ai/artifact/EQ1r8Bji5pzbbfsJBkVULj | tray/drag.tsx:191 |
| Needs none | Toasts | Small notes in the corner: gold, a good, an injury, a level, a rare find, an error |  | No concept art (pt 3284) | kit/toast.tsx:75 |
| Done | A unit answers an order | A short speech bubble by its card after it is moved or sent | `drag-guide/06-dropped.jpg` | Shown with dragging a unit (pt 3286, E-0713); one sent on a quest answers the same way (Claude's reading) | App.tsx:318 |
| Done | Tooltip | The small dark note at the pointer | `screens/quest-3-early-board.jpg` |  | icons.tsx:167 |
| Needs none | Waiting | "Writing the squad's lines", up to 20 seconds; "Writing next week"; the AI is off or cannot be reached |  | No more concept art needed (pt 3308) | Tray.tsx:48, Report.tsx:639, Run.tsx:396 |
| Needs none | Icon key | A popup that lists every icon |  | v6's icons say their name when pointed at (Claude's reading) | icons.tsx:217 |
| Needs none | AI log | A table of prompts and answers |  | A developer's tool | ai-log.tsx:23 |

## The fort

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | The fort, busy | The whole home screen in the middle of the game | `screens/fort-1-busy.jpg` |  | Hold.tsx:165 |
| Done | The fort in week 2 | Timber fort, four mercs, most menus locked | `screens/fort-3-starter.jpg` |  |  |
| Done | Six tiers | How the fort looks from tier 1 to 6 | `hold/tiers/fort-T1.jpg` and 5 more |  |  |
| Done | Data view | Rooms coloured by how well they run, one number each | `screens/fort-5-data-view.jpg` | Only Work is drawn. Missing: happiness, gold, Prestige, injuries. No more concept art needed (pt 3308) | Hold.tsx:116 |
| Done | Jobs layer | A plate and the workers' small cards on each room; green, gold or dim while somebody is held | `screens/jobs-layer-1.jpg` | pt 2864; playable: https://claude.ai/artifact/KG5KvPoC6u8szojuhDZZyZ | Hold.tsx:333, jobs/JobCard.tsx:32 |
| Done | Jobs screen | Every building with its week's net; the list of workplaces and their workers; the fort's row of cards; a building opened | `screens/jobs-1-main.jpg` and 6 more | pts 2854, 2864; playable: https://claude.ai/artifact/KG5KvPoC6u8szojuhDZZyZ | Jobs.tsx:30, jobs/JobsSide.tsx:32 |
| Done | Toggles layer | Each room's Effectiveness and its toggles as small plates: on, off, run out, not bought, locked; the goods they take | `screens/toggles-layer-1.jpg` | pt 2870; playable: https://claude.ai/artifact/KG5KvPoC6u8szojuhDZZyZ | hold/ToggleCard.tsx:16 |
| Done | Build layer | The fort bare, a shelf of building signs by family, green places, a room lifted and moved | `screens/build-3-layer.jpg` | pt 2835; playable: https://claude.ai/artifact/CZKV9Bf9bPEXoXrQBTaqo7 | hold/BuildLayer.tsx:112 |
| Done | The building tree | All 53 buildings in seven families: colour = built, sepia = can be built, greyscale = locked; vivid woodcuts between the families | `screens/build-2-building-tree.jpg` | pt 2820. The flag in the middle is a stand-in (FT-143) | BuildMenu.tsx:139 |
| Done | The fort's animations | A new place and its roofs, a building moved, a new building, digging underground: four painted storyboards | `screens/build-anim-1-new-place.jpg`, `screens/build-anim-2-move.jpg`, `screens/build-anim-3-new-building.jpg`, `screens/build-anim-4-dig.jpg` | pt 2828; playable in E-0685. To draw for the game: the drape, a pickaxe, the raw hole | hold/raise.tsx:43 |
| Done | A new building stands | "Smithy built!": what it makes, who can work there, the company celebrating in woodcuts on both sides | `screens/build-1-it-stands.jpg` | pt 2814; the picture still shows the older title | Research.tsx:259 |
| Done | Decorating | The fort without people, a room icon at each room's top left, a chest for many decorations | `screens/build-4-decorate.jpg` | pt 2835. Not drawn: the 48 decorations in the fort's style (FT-145); trophies later (FT-062) | Hold.tsx:138, 160 |
| Done | Seasons and weather at the fort | Spring to winter outside, rain, snow, fog, a storm, day and night | `screens/fort-1-busy.jpg`, `screens/fort-3-starter.jpg` | Made by the game's code, no picture (pt 3067); designed in land-and-sky.md; working scene in the forest: https://claude.ai/artifact/TfyEr3ia6qsRdmaTD6KtTV | hold/Backdrop.tsx:13 |
| Done | The land round the fort | Fourteen kinds of country behind it and under it, each in four seasons: forest, desert, coast, tundra... | `hold/land/desert.jpg` and 12 more | All finished (pts 3576, 3585, E-0700); left: building it in Godot | hold/art.ts:29 |
| Needs none | Life in the fort | Work, walk, rest, chat | `hold/detail-6-work-sprites-in-rooms-mixed-T3.jpg`, `hold/detail-1-zoom-2x3-mixed-T3.jpg` | Missing: patients in bed, sparring, a lesson, the squad waiting in the War Room, arrivals on the road. No more concept art needed (pt 3308) | hold/Life.tsx:62 |
| Needs none | A room with an event in it | The room lit up, its people in the scene |  | No more concept art needed (pt 3308) | Hold.tsx:116 |
| Needs none | Pops at the week's end | "+2 Morale", "Level 9!" over the heads in the fort |  | No more concept art needed (pt 3308) | hold/Life.tsx:178 |
| Done | The rooms | 53 buildings, six tiers | `rooms/increase-tier-brewery.jpg` and 21 more | All tiers 1 to 4 drawn and accepted (E-0691, pt 3228); V and VI wait for their upgrades (FT-072) | hold/art.ts:21 |
| Done | How a room is built from layers | Facade, walkway, rail, foreground | `hold/detail-9-smithy-foreground-in-room-mixed-T3.jpg`, `hold/detail-11-broker-foreground-in-room-mixed.jpg` | Tiers 3 and 4 have their piece sheets |  |
| In other work | Piece sheets for tiers 1, 2, 5 and 6 | Facade, stair, walkway, rail and decorations, cut out |  | The fort's own work (E-0674) | hold/scene.ts:111 |
| Needs none | Simple view | Tiny houses with face tokens in place of the rooms |  | The data view took its place (Claude's reading) | Hold.tsx:134 |

## Inside a building

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Gathering and crafting | The room, its crew, the tiles, the goods | `screens/building-1-farm.jpg`, `screens/building-3-smithy.jpg` | On paper, the new interface of the production buildings (pt 2649) | Building.tsx:474, Tiles.tsx:191 |
| Needs none | Painting the tiles | Pick a good as the brush and paint it on the tiles |  | Still a feature (pt 2484), no concept art (pt 2872): notes for v6 in concept-art.md | Tiles.tsx:97 |
| Needs none | Tiles in winter, and land for sale | Fields under snow, a tile to buy, an empty one |  | No concept art (pt 2872) | Tiles.tsx:191 |
| Needs none | Auto and goods targets | "Keep 30 bread", what is made first |  | No concept art (pt 2872) | Tiles.tsx:68, 82, 131 |
| Needs none | How the numbers add up | The work of a building, line by line |  | No more concept art needed (pt 3308) | Building.tsx:59 |
| Needs none | Who works here | The list to fill a seat: skill, work before and after, where they come from |  | No more concept art needed (pt 3308) | JobSlots.tsx:155 |
| Done | Upgrades | A row a tier, the next one big; V and VI at the end of the game | `screens/building-2-farm-upgrades.jpg`, `screens/building-2-farm-upgrades-tier-v.jpg`, `screens/building-3-smithy-upgrades.jpg` | On paper (pts 2645, 2649) | Research.tsx:193 |
| Done | The "increase tier" picture | The whole building as a small island of land, one a tier | `screens/building-2-farm-upgrades-tier-v.jpg` | Tiers 1 to 4 done for all 53 (pt 3252, E-0709) | Research.tsx:193 |
| Needs none | A building not built yet | Its page greyed, with Build |  | Dropped: the shelf and the tree show it (pt 2795) | Research.tsx:166 |
| Done | Morale buildings | What it serves, on, off, run out | `screens/building-4-tavern.jpg`, `screens/building-7-dormitory.jpg` |  |  |
| Done | Dormitory's rooms | Each merc in their people's room | `screens/building-8-dormitory-rooms.jpg`, `screens/rooms-1.jpg`, `screens/rooms-2.jpg`, `screens/rooms-3.jpg` |  | Housing.tsx:52 |
| Done | Prison and pens | Thralls in their cells, captives in the pens | `screens/building-9-prison.jpg`, `screens/cells-1.jpg`, `screens/cells-2.jpg`, `screens/cells-3.jpg` |  | Pens.tsx:157 |
| Needs none | A captive runs | The pens on the week of an escape; the captive marked "on the run" |  | No more concept art needed (pt 3308) | Pens.tsx:126 |
| Done | Prestige buildings | The sum, the unique bonus | `screens/building-10-museum.jpg`, `screens/building-15-gate.jpg` |  |  |
| Needs none | Prestige in use | What holds Prestige, and undoing it |  | Undo is new in v6 (FT-130). No more concept art needed (pt 3308) | Building.tsx:311 |
| Done | Control buildings | Control against Defiance | `screens/building-11-torture-chamber.jpg` |  | Building.tsx:505 |
| Done | Handlers' Hall (Broker's Hall) | Captives in training, for sale or kept | `screens/building-6-obedience-classroom.jpg` | Requests move to the Contracts Office (FT-125) | Broker.tsx:52 |
| Done | Training Pit | Who is learning now; a button to the teaching screen | `screens/building-12-training-pit.jpg` |  | Training.tsx:353 |
| Done | Training Hall | The same for mercs | `screens/building-16-training-hall.jpg` |  | Training.tsx:369 |
| Done | Teaching | Who learns what from whom: everybody with how far a lesson could take each skill, up to four lessons at once in two buildings | `teaching-guide/01-painted.jpg` and 8 more | Accepted (pt 3424, E-0721); the painting for the look, the playable mock for the rest: https://claude.ai/artifact/LA5hUK5ah2y5QAn9aBCT77 | Training.tsx:205 |
| Done | The end of a lesson | A row in the week's report: every lesson, finished or still going | `screens/week-2-thrall-company.jpg` | Accepted (pt 3443, E-0721) | Training.tsx:341 |
| Done | War Room | The mix of quests, Hunt for, Do not drop | `screens/building-14-war-room.jpg` |  | Building.tsx:196, 216 |
| Done | Embassy | Wagons of gifts, nine factions' favour, one's steps; one screen with the factions | `screens/building-13-embassy.jpg`, `screens/building-13-embassy-faction.jpg`, `screens/building-13-embassy-upgrades.jpg` | On paper, one screen with the factions (pt 2715) | Embassy.tsx:123 |
| Done | Warehouse | What spoils, the relic combinator | `screens/building-5-warehouse.jpg` |  | Building.tsx:428 |
| Done | Woodcuts behind the buildings' sheets | Two drawings a building, faint behind the facts |  | All 53 done (pt 3688, E-0692), in the assets repo v6/building-woodcuts |  |
| Done | Arsenal | The 22 battle items, unlocked or locked, who can carry each, what it takes and does | `screens/building-19-arsenal.jpg` | Read only; unlocking is on the Upgrades tab. Accepted (pt 2993, E-0697) | Building.tsx:450 |
| Needs none | Inn and Captive Market | Whom the notices look for: a skill, a race, a gender |  | One picture for both (pt 2567). No more concept art needed (pt 3308) | Building.tsx:240, 266 |
| Needs none | Contracts Office | Its notices and their state | `screens/quest-1-selection.jpg` | The notes stand on the quest board; the office's own room is not drawn. No more concept art needed (pt 3308) | Contracts.tsx:169 |
| Needs none | Reliquary | The relics | `relics/relic-page-1-relic-picked.jpg` | The relic page is done; the building's own room and upgrades are not. No more concept art needed (pt 3308) | Building.tsx:301 |
| Done | Infirmary's patients | Who lies in a bed, who treats them, the fee | `screens/building-17-infirmary.jpg`, `screens/building-17-infirmary-bed.jpg` | Its goods follow the Tavern | JobSlots.tsx:165 |
| Done | Market | The building's own room and its upgrades | `screens/building-18-market.jpg` | The goods: see Market below | Market.tsx:204 |

## Before a quest

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Quest board | The week's quests as notices, side quests, the map | `screens/quest-1-selection.jpg` | Its cards still show the old Woods and Wolfkin marks; use `factions/marks.png` (pt 3678) | Board.tsx:593 |
| Done | Early board | Three quests | `screens/quest-3-early-board.jpg` |  |  |
| Done | A week of complications | Conditions, a faction's wish, conflicts, threats | `screens/quest-4-complications.jpg` |  | Board.tsx:140 |
| Needs none | A week with no quest | The empty board |  | No more concept art needed (pt 3308) | Map.tsx:154 |
| Done | Who to send | The squad, the win and injury chance, the unit list on paper | `screens/quest-2-assignment.jpg` | Redone with less on it (pt 2993, E-0697) | Board.tsx:489 |
| Done | Battle items for the squad | A panel over the unit list: the three mercs and their items, to try and swap; what only they can carry, what anyone can | `screens/quest-5-battle-items.jpg` | Accepted (pt 2993, E-0697) | Board.tsx:362 |
| Done | Filling a side quest | The unit selector slides in over the board: who can go and what each earns | `screens/quest-6-side-quest.jpg` | Accepted (pt 3024, E-0698); captives and goods in its working mock | Fetch.tsx:63, 224 |
| Done | Leaving on a quest | The squad shouts, marches off, the SENT stamp | `screens/quest-7-shout.jpg`, `screens/quest-8-march.jpg` | Accepted (pt 3324, E-0717) | present/Briefing.tsx:92 |
| Done | World map, whole screen | The painted land with nine factions' countries, the fort, the quests | `world/world-map.jpg`, `journal-guide/08-map.jpg` | The map: pt 3208, E-0704, world-map.md. Its screen is a chapter of the journal, the mock is the guide (pt 3251, E-0708). Only to look around, no quests; the Zoo opens it | Map.tsx:154 |
| Done | The squad on the map | Small figures walking out and home again | `screens/quest-9-on-the-map.jpg` | Accepted (pt 3324, E-0717); the way home is the same walk turned round | Map.tsx:208 |

## During a quest

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | The quest screen | Route, odds, three merc cards, loot, controls | `screens/midquest-1-fight.jpg` |  | Run.tsx:149 |
| Done | A skill check | The roll, the stake | `screens/midquest-2-curio-check.jpg` |  | Run.tsx:113 |
| Done | A boss appears | Splash, name, ability | `screens/midquest-3-boss-appears.jpg` |  | Run.tsx:135 |
| Done | A boss falls | Two held pictures | `screens/midquest-4-boss-impact-freeze.jpg`, `screens/midquest-5-boss-held-frame.jpg` |  | stage.ts:480 |
| Done | Move cut-in | The merc and the move's name | `screens/midquest-6-move-cut-in.jpg` |  | Run.tsx:528 |
| Done | A merc speaks | Bubble over the head | `screens/midquest-7-merc-speaks.jpg` |  |  |
| Done | A find | The prize rises and flies to the strip | `loot/found-on-a-quest.jpg` |  | stage/beats.ts:50 |
| Needs none | An enemy's card | Press an enemy: level, HP, attack, weaknesses, mods |  | Not named for the fights (pt 3308); presentation.md has the rules | RunFoe.tsx:62 |
| Done | A merc goes down | The fall, the card in the strip, the injury | `screens/midquest-8-merc-goes-down.jpg` | Accepted (pt 3045, E-0699) | Run.tsx:504 |
| Done | A check fails | The prize is lost; somebody is hurt | `screens/midquest-9-check-fails-prize-lost.jpg`, `screens/midquest-10-check-fails-injury.jpg` | Accepted (pt 3045, E-0699) | Run.tsx:113, 520 |
| Done | How it ends | "Quest Complete" over the last scene | `screens/midquest-11-quest-complete.jpg` | Accepted (pt 3045, E-0699). A lost quest's end needs no picture (pt 2389) | Run.tsx:366 |
| Needs none | Quest log | Everything that happened, line by line |  | No more concept art needed (pt 3308) | Run.tsx:540 |
| Needs none | Walking between places | The squad on the way, talking | `quest/robbers-woods/robbers-woods-8-after-the-fight.jpg` | Drawn standing, not walking with the interface. No more concept art needed (pt 3308) | stage.ts:263 |
| Done | A raid on the fort | The fight in one of its rooms | `quest/fort/fort-raid-smithy.jpg` |  | hold/art.ts:38 |
| Needs none | Places: ten kinds | Wilderness, mountains, caves, waterside, wastes, ruins, settlement, stronghold, sanctum, otherworld | `quest/crypt/crypt-4-fight-melee.jpg`, `quest/robbers-woods/robbers-woods-4-fight-melee.jpg`, `quest/snow-wastes/snow-wastes-6-fight-melee.jpg` | Done: ruins, wilderness, snow wastes. Missing in this look: caves, waterside, settlement, stronghold, sanctum, otherworld, mountains. No more concept art needed (pt 3308) | stage/assets.ts:16 |
| Needs none | Weather on a quest: ten kinds | Rain, storm, snow, fog, sandstorm, ash, gloom, dust, smoke, cold | `quest/robbers-woods/robbers-woods-4-fight-melee.jpg`, `quest/snow-wastes/snow-wastes-6-fight-melee.jpg` | Done: fog, snow. Missing: the other eight. No more concept art needed (pt 3308) | stage/particles.js:333 |
| Needs none | Time of day on a quest | Morning, noon, dusk, night, outdoors |  | No more concept art needed (pt 3308) | stage/room.ts:24 |
| Done | Curios | What is worked, fought, prayed at or rested at; about 40 kinds | `quest/crypt/crypt-2-curio-work-smithing.jpg`, `quest/snow-wastes/snow-wastes-2-curio-spirit-blessing.jpg`, `quest/snow-wastes/snow-wastes-3-curio-doctor-recruit.jpg` | Missing: a trap, a locked chest, a person in need who turns hostile. No more concept art needed (pt 3308) | stage/assets.ts:17 |
| Needs none | Elements: six | Physical, fire, frost, lightning, dark, spirit | `quest/robbers-woods/robbers-woods-7-fight-magic-fireball.jpg`, `quest/crypt/crypt-6-fight-magic-frost.jpg`, `quest/snow-wastes/snow-wastes-8-fight-magic-lightning.jpg`, `quest/crypt/crypt-7-fight-spirit.jpg` | Missing: dark. Not named for the fights (pt 3308); presentation.md has the rules | stage/fx.ts |
| Needs none | Statuses on a figure | Six kinds of lasting damage, weakened, stunned, marked, a ward | `quest/robbers-woods/robbers-woods-6-fight-magic-blink-two-statuses.jpg` | Two are drawn; a sheet of all ten is missing. Not named for the fights (pt 3308); presentation.md has the rules | stage/actor.ts:27, 321 |
| Done | A hit: critical, weak, resisted | The number, its word, the blow and the foe thrown back | `fight-guide/04-crit.jpg`, `fight-guide/02-weak.jpg`, `fight-guide/06-crit-resist.jpg` | Accepted, live (pts 3352, 3398; E-0716) | stage/beat.ts:18 |
| Done | The envoy at a faction quest's start | The faction's envoy gives the job on the stage and talks with the squad | `screens/midquest-13-envoy-speaks.jpg` | Accepted (pt 3403, E-0716) |  |
| Done | A quest under a condition | Blood Moon, Dread Fog, a region's danger or boon: what it does to the squad and the foes, shown as the quest starts | `screens/midquest-14-blood-moon.jpg`, `screens/midquest-15-dread-fog.jpg` | Accepted (pt 3403, E-0716) | events/read.ts:170 |
| Needs none | Elites and enraged bosses | The aura, the glowing weapon |  | Not named for the fights (pt 3308); presentation.md has the rules | stage/actor.ts:290 |
| Done | Battle items at work | An item breaks an enemy's own mod; a potion heals, a bomb bursts, a ward holds | `screens/midquest-12-item-breaks-a-mod.jpg` | Accepted (pt 3403, E-0716) | stage/fx.ts |

## After a quest

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Homecoming | Each merc's XP, a new level or held back by Morale; everything won; the squad at the Gate | `loot/quest-end.jpg` |  | Reward.tsx:120, present/Homecoming.tsx:62 |
| Needs none | Home without a win | Pulled back, wiped out, failed |  | Rare: no picture (pt 2389) | Reward.tsx:28 |
| Needs none | The quest in numbers | Damage, healing, kills, the best of the squad, the checks | `screens/week-1-merc-company.jpg` | The week shows the best one only; whether v6 keeps the rest is open. No more concept art needed (pt 3308) | Reward.tsx:132 |

## The week

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Week plan | What needs you before the week ends, a fix button each | `screens/end-week-1-busy.jpg` | One screen with "End the week?" (pts 2879, 2899) | WeekPlan.tsx:91 |
| Done | End the week? | What goes wrong this week, the quest that goes out, next week; or "All is well" | `screens/end-week-1-busy.jpg`, `screens/end-week-2-calm.jpg` | Accepted (pt 2899); playable: https://claude.ai/artifact/7RaaeK46gkiBgN6kbHAYGH | EndWeekConfirm.tsx:61 |
| Done | End of the week | On one big paper, a company of mercs | `screens/week-1-merc-company.jpg` | Accepted (pts 2932, 2934) | Report.tsx:629 |
| Done | End of the week with thralls | Terror, Control, side quests, lessons | `screens/week-2-thrall-company.jpg` | Accepted, on one big paper (pts 2944, 3443) | Report.tsx:718 |
| Needs none | Level-ups, training, goods ledger | v5's popup and tabs in the report |  | On the end-of-week screen | Report.tsx:559, 742, 761 |
| In other work | A new blueprint | What a faction's blueprint opens |  | Comes as an event with its picture (18 in E-0553) | Report.tsx:605 |
| Done | The paper: quiet week, company week, no events, a story opened |  | `screens/paper-1-quiet-week.jpg` and 6 more |  | Paper.tsx:38 |
| Done | The paper: an event of 1 to 5 stars | How much of the paper the week's event takes, by its stars | `screens/paper-stars-1-half.jpg` and 4 more | pt 4019, E-0764 | Paper.tsx:38 |
| Done | The paper: the special edition | The year's first week: the year before in stories; its year's page is also the company's chronicle | `screens/paper-5-special-edition.jpg` | pt 3494, E-0722; its guide: special-edition-guide/ | Paper.tsx:74 |
| Done | The paper: reading old news | The cellar where a year's papers are stored: a year that is over, a year still running | `screens/old-papers-1-year-over.jpg`, `screens/old-papers-2-running-year.jpg` | pt 3540, E-0726 | Paper.tsx:74 |
| Done | The paper: MUST events | Two at once side by side, and one alone; the BREAKING stamp | `screens/paper-6-two-must-events.jpg` | pt 3519, E-0726 |  |
| Needs none | The paper in summer | The season's mural behind the masthead | `screens/paper-3-no-events-week.jpg` | Autumn, winter and spring are drawn. No more concept art needed (pt 3308) |  |
| Done | Conditions | What helps or harms the company now, and for how long | `screens/paper-1-quiet-week.jpg` | "This Week" on the paper has them; v5 also has a list of its own. No more concept art needed (pt 3308) | Paper.tsx:236 |
| Done | Calendar | The year in seasons and weeks, what was and what is known to come | `screens/calendar-1-year.jpg`, `screens/calendar-2-past-week.jpg` | Accepted (pt 3415, E-0720) | Paper.tsx:267 |
| Done | Morale | Every good of every need, who is held back | `screens/mood-1-morale.jpg`, `screens/mood-3-morale-tier-vi.jpg` |  | Needs.tsx:420 |
| Done | Terror | The same for thralls, Control against Defiance | `screens/mood-2-terror.jpg`, `screens/mood-4-terror-tier-vi.jpg` |  | Needs.tsx:422 |

## Prestige

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Prestige menu | Tiers with the fort's paintings, past and to come | `prestige/menu-1.jpg` and 4 more |  | Prestige.tsx:138 |
| Done | A small step | A sheet for each of the twenty tiers | `prestige/step-1-manpower.jpg`, `prestige/step-2-prize.jpg`, `prestige/step-3-two-steps.jpg`, `prestige/step-4-twenty-papers.jpg` |  | BoxReveal.tsx:157 |
| Done | A new tier | The company in the gallery, the cloth falls | `prestige/tier-1.jpg`, `prestige/tier-2-late.jpg` |  | StandingUp.tsx:18 |
| Done | The AI paints the fort | A romantic oil | `prestige/ai-painting-romantic-oil.jpg` |  |  |
| Later | Papers past tier 20 | The ten Legends tiers of the late game |  | Waits for the late game (FT-104) | params.ts:605 |

## Mercs, thralls and captives

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | A merc's page | Everything about one | `merc/unit-page-1-merc.jpg` |  | Merc.tsx:552 |
| Done | A thrall's page |  | `merc/unit-page-3-thrall.jpg` |  |  |
| Done | A captive's page |  | `merc/unit-page-5-captive.jpg` |  | Merc.tsx:455 |
| Done | Roster | Everybody in one list, by any skill, attribute or workplace; mercs and thralls; the highlighted one large at the right | `roster-guide/01-painted.jpg` and 9 more | Accepted (pt 3314, E-0715); the painting for the look, the playable mock for the rest: https://claude.ai/artifact/6qdnmeSyxj86tiAszExeYQ | Roster.tsx:133 |
| Done | Captive list | Every captive in one list: attributes, skills, traits, training and price; sold, trained first, made a thrall, won over or let go; requests at the foot | `captives-guide/01-list.jpg` and 8 more | Accepted (pt 3459, E-0723); the playable mock is the look and the guide: https://claude.ai/artifact/CEso4sh45ypq6CHB6VDpFw | Roster.tsx:24, Pens.tsx |
| Needs none | Relations | Family, friends, rivals, lovers, what they think of each other |  | Was part of the company history, which the year's papers replace (pt 3462); no screen of its own (pt 3484, Claude's reading) | Relations.tsx:41 |
| Needs none | Memories | One unit's own story, entry by entry |  | The year's papers replace it (pt 3462) | Chronicle.tsx:27 |
| Later | Talk | The AI conversation: the face changes, bubbles, Say or Do; the AI off |  | After v6 is released (pt 3050, FT-154) | chat.tsx:43 |
| Done | The unit card | The small card with its rarity band, everywhere a unit is shown | `rarity/rarity-card-six-words.jpg`, `rarity/rarity-card-thirteen-tiers.jpg` |  | kit/portrait.tsx:101 |
| Needs none | The unit's card over another screen | Right-click a face anywhere |  | It opens the unit's page (Claude's reading) | unitcard.tsx:57 |
| Needs none | A picture seen whole | A click on a big picture or an event |  | The page and the paper do it | zoom.tsx:14 |
| Needs none | Raising a skill's star | The choice and the moment it happens |  | Needs none: the Inventory plays it (pt 3272) | Merc.tsx:290 |
| Done | Character: a unit's look, voice and story | Story, voice, portrait and figures, to browse or to edit | `character-guide/01-story.jpg` and 11 more | Accepted (pt 3412, E-0720); the clickable mock is the guide | MercArt.tsx:62, 281 |
| Done | New art is ready | Old beside new, every picture; keep one | `character-guide/09-old-beside-new.jpg` | Accepted (pt 3412, E-0720) | MercArt.tsx:247 |
| Needs none | Chronicle | The company's bigger moments, season by season |  | The year's papers replace it, in the same interface (pt 3462, E-0722) | Chronicle.tsx:40 |
| Needs none | Memorial | Everyone who is gone: who they were, how they went, how long they stayed |  | The year's papers replace it (pt 3462) | Chronicle.tsx:40, Roster.tsx:175 |

## Opening the unknown

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Fortune (tickets waiting) | The unopened recruits, captives, relics and treasure chests; Open 5 | `opening/fortune.jpg` | Says where each comes from, no level (points 2955 to 2957). Where on the fort it opens from is still open | Unknowns.tsx:26 |
| Done | The reveal | Up to five together, treasure chests too; the big card for 4 and 5 stars | `opening/reveal-1-before.jpg` and 8 more | To add: where each comes from (point 2685) | pull.tsx:155, 276 |
| Done | Who stays | Hire, dismiss, capture, let go, on paper | `opening/stays-1-recruit.jpg`, `opening/stays-2-captive.jpg`, `opening/stays-3-marked.jpg`, `opening/stays-4-no-bed-free.jpg` | To add: where each comes from (point 2685) | Unknowns.tsx:71 |
| Done | The covers and the foyer | Cloaks, cages, wrapped relics; six foyers | `opening/covers-1.jpg` and 14 more |  |  |
| Done | Lootbox | From landing to the best find | `lootbox/open-1-lands.jpg` and 8 more |  | BoxReveal.tsx:80 |

## Items and relics

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Inventory | The potions, books and orbs in stock; who or what each can be used on; Sell | `inventory-guide/01-page.jpg` and 8 more | Accepted (pt 3272, E-0711): the mock is the guide, nothing painted | Inventory.tsx:44 |
| Done | Using an item | The moment it works, and what changed | `inventory-guide/03-star-used.jpg` | In the middle of the Inventory's page, every item to try in the mock (pt 3272, E-0711) | Inventory.tsx:105 |
| Done | Relic page | A relic picked, a person picked, on paper | `relics/relic-page-1-relic-picked.jpg`, `relics/relic-page-2-person-picked.jpg` |  | Relics.tsx:292 |
| Done | An orb on a relic | The slots spin, a bonus changes | `inventory-guide/07-relic-rerolled.jpg` | In the Inventory's mock (pt 3272, E-0711) | Relics.tsx:65, 487 |
| Done | A prize from anywhere | One card over the screen | `loot/any-other-prize.jpg` |  | RewardPopup.tsx:47 |

## Market

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Market | A menu of its own: what is running short, all goods, both by tier, the basket | `screens/market-1-short.jpg`, `screens/market-2-basket.jpg`, `screens/market-3-all-goods.jpg`, `screens/market-4-tier-iii.jpg` | Accepted (pt 3711) | Market.tsx:204 |
| Done | Market, winter and closing | Closed, closing soon (stock up), winter prices | `screens/market-5-closing.jpg`, `screens/market-6-closed.jpg`, `screens/market-7-winter-stall.jpg` |  | Market.tsx:204 |
| Needs none | Market not built | Its shop sign |  | No more concept art needed (pt 3308) | Market.tsx:188 |

## Factions

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Factions | One screen with the Embassy (point 2619): the nine with favour and its change; one people's facts | `screens/building-13-embassy-faction.jpg` | One screen with the Embassy (pt 2715) |  |
| Done | A faction's marks | Banner, seal and paper for each of the nine | `screens/quest-1-selection.jpg`, `screens/building-13-embassy.jpg` | The nine marks in full colour are accepted (pt 2714) | Embassy.tsx:20, boardBits.tsx:24 |
| In other work | In debt or out of favour | What a faction does then |  | Events with pictures (E-0553); a small mark on the Factions screen | events/data.ts:269 |
| In other work | Between the factions | War, alliance, trade war, cold war: what is on and what is coming |  | 330 events with pictures (E-0553); a small mark on the Factions screen | factions/relations.ts:22 |
| Done | Envoys and homes | For each faction its home, for the Embassy's screen, and four men and four women who bring its quests | `quest/snow-wastes/snow-wastes-1-faction-envoy.jpg` | Nine homes and nine marks (pt 3567), all 72 envoys (pt 3668), their sprites and flags (pt 3700; E-0725) | factions.ts |
| Later | Faction leaders | Nine named rulers |  | Not now (pt 3493); a kind of unit of their own is FT-042 | factions.ts |

## Pictures inside the game, drawn in other work

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| In other work | Merc and thrall pictures | The big picture, four faces, the poses |  | 5,482 big pictures drawn; the rest in unit-art.md | look.ts:62 |
| Done | Enemies, elites and bosses | 36 kinds, 16 fighting styles |  | All 4,608 big pictures and 4,608 sheets drawn (E-0654) | stage/assets.ts:55 |
| Done | Icons on paper | 124 goods, 21 skills, 5 attributes, 121 traits, needs, 6 elements, statuses, 12 enemy mods, 22 battle items, 9 kinds of items | `paper/icons-on-paper.jpg` | Colour woodcuts (pt 2559); all 902 drawn (pt 2613, E-0670 where.json), accepted (pt 2624). In v5 most are emoji | engine/data/icons.ts |
| Done | Building icons and tiles | One object each, never a house |  | The tool on a hanging sign, a sign for each family, pale with a coloured border (pts 2596, 2611, 2624); with and without the sign (pt 2617); tiles drawn (E-0670) | look.ts:33, 322 |
| Done | Relic pictures | One for each kind of thing |  | All 2,112 drawn (pt 2646, E-0660) | look.ts:217 |
| In other work | Event pictures | Weekly events, raids, winters, openings, the levels of buildings, each faction's first quest, recruit, gift and blueprint |  | 6,157 in v5; new ones in E-0666, FT-128. The factions' 90 first times and their wars have stories and pictures in v6's set (E-0553), not in v5 | common.tsx:104, events/firsts.ts:46 |
| Done | Woodcuts behind the unit pages | One for each people and weapon | `paper/art-on-paper-wolf.jpg` | All 810 drawn (pt 2630, E-0668) |  |
| Needs none | Two mercs talking | A scene on the paper or in the fort |  | The company's week on the paper shows it (pt 1978) | MomentScene.tsx:40 |
| Later | Feelings behind a face | Fire for anger, clouds for a dream |  | FT-116, with talking |  |

## Not in v5, but v6 needs them

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | The journal (Bestiary) | One book with a bookmark a collection: enemies, locations, curios, relics, events, goods, buildings, characters, traits, items; what is met and what is unknown | `screens/journal-1-portraits.jpg` and 13 more | Accepted (pt 3251, E-0708): Portraits painted as the sample, the mock is the UI guide for every other page. Kept from game to game; each option opened by a Prestige building (FT-149; pt 2996) |  |
| Done | Opening story | Why the company wants a name | `screens/start-8-opening-story.jpg` | A popup with a picture and a few lines. Accepted (pt 2954, E-0694) |  |
| Done | AI credit | How much is left, the prices, every use, buying and returning a pack, running out | `ai-credit-guide/01-on-the-bar.jpg` and 10 more | Accepted (pt 3476, E-0724), a clickable mock, no painting: https://claude.ai/artifact/NxosByDH3MqXz8xj6c2gmG |  |
| Needs none | Loading | What stands on the screen while the game loads |  | Claude's. No more concept art needed (pt 3308) |  |
| Later | The ending | The Prestige that ends the game |  | FT-039 |  |

## For Steam: last of all

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Later | Key art | The one big picture of the game; also behind the title screen |  | Once the game is playable |  |
| Later | The game's name as a logo | Fort Misfits |  | Once the game is playable |  |
| Later | Steam page pictures | The shop's banners and icons in their fixed sizes |  | Once the game is playable, from the key art |  |
