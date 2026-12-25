# Concept art directory

**What needs concept art, what is done and what is not** (D-1103 point 2556), read out of v5's code. Page with the pictures: https://claude.ai/artifact/Q6F1uwm9ukWyymKzUN6GJ1. **Made by `build.py` from `directory.txt` in [E-0671](../../experiments/E-0671-the-concept-art-directory-everything-in-v5-that-needs-concep/README.md): change that file, never this one.** The accepted pictures and the notes for building them: [concept-art.md](concept-art.md).

| To do | Part done | Done | In other work | Needs none | All |
|---|---|---|---|---|---|
| 94 | 20 | 55 | 7 | 7 | 183 |

## Starting the game

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Title screen | The game's name; Continue with the company's name, three faces, week and gold; New company, Load, Options |  | v5 has no art here, only words | shell.tsx:551 |
| **To do** | New company | Its name with a die for a random one, the three difficulties, Begin |  |  | shell.tsx:579 |
| **To do** | Load and save | Named slots with Save, Load, Delete; three autosaves; a slot that is empty |  |  | SaveSlots.tsx:16 |
| **To do** | Settings | Company name, AI on or off, AI pictures, sound sliders, music credits, difficulty, save to a file |  | The same panel is Options on the title screen | shell.tsx:304 |
| **To do** | A small question box | "Lower the difficulty?", "Hire over the limit?", dismiss, delete a save, use an item |  | One look for all of them | shell.tsx:538, parts.tsx:103, Inventory.tsx:95 |
| **To do** | First weeks' hint | A strip over the fort and the board: which Prestige building comes next and what is missing |  |  | common.tsx:70 |

## The frame round every screen

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Top bar | Date and next event, gold, Prestige, Morale, manpower, Terror, Control, captives, warnings, End Week | `screens/fort-1-busy.jpg` | Early in the game: the starter fort | shell.tsx:270 |
| Done | Menus | Icons down the left, the word slides out; locked ones with a padlock and why | `screens/fort-3-starter.jpg` |  | Hold.tsx:340 |
| Done | Goods column | Every good in stock with the week's change and what runs short | `screens/fort-1-busy.jpg` |  | shell.tsx:403 |
| Done | Full goods list | All 122 goods by the building that makes them, on paper | `screens/fort-2-goods-expanded.jpg` | v5's Stock screen and goods table are in it | shell.tsx:499, Stock.tsx:68 |
| Done | A good's card | Stock, weeks left, who makes it and who uses it | `screens/fort-6-goods-card.jpg` |  | goodcard.tsx:71 |
| Done | Unit tray | Cards along the bottom, filters, one sort, one or two rows | `screens/fort-1-busy.jpg`, `screens/fort-4-one-row.jpg` |  | tray/Tray.tsx:161 |
| **To do** | Dragging a unit | The held face, the places that fit lit, the best one marked, a refused one with its reason |  |  | tray/drag.tsx:191 |
| **To do** | Toasts | Small notes in the corner: gold, a good, an injury, a level, a rare find, an error |  |  | kit/toast.tsx:75 |
| **To do** | A unit answers an order | A short speech bubble by its card after it is moved or sent |  | The bubble's look is settled mid-quest | App.tsx:318 |
| Done | Tooltip | The small dark note at the pointer | `screens/quest-3-early-board.jpg` |  | icons.tsx:167 |
| **To do** | Waiting | "Writing the squad's lines", up to 20 seconds; "Writing next week"; the AI is off or cannot be reached |  |  | Tray.tsx:48, Report.tsx:639, Run.tsx:396 |
| Needs none | Icon key | A popup that lists every icon |  | v6's icons say their name when pointed at (Claude's reading) | icons.tsx:217 |
| Needs none | AI log | A table of prompts and answers |  | A developer's tool | ai-log.tsx:23 |

## The fort

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | The fort, busy | The whole home screen in the middle of the game | `screens/fort-1-busy.jpg` |  | Hold.tsx:165 |
| Done | The fort in week 2 | Timber fort, four mercs, most menus locked | `screens/fort-3-starter.jpg` |  |  |
| Done | Six tiers | How the fort looks from tier 1 to 6 | `hold/tiers/fort-T1.jpg` and 5 more |  |  |
| **Part done** | Data view | Rooms coloured by how well they run, one number each | `screens/fort-5-data-view.jpg` | Only Work is drawn. Missing: happiness, gold, Prestige, injuries | Hold.tsx:116 |
| **To do** | Jobs layer | Job cards in the rooms: seats, faces, goods; green, gold or dim while a unit is held |  | Open since pt 2217: where it goes beside the data view | Hold.tsx:333, jobs/JobCard.tsx:32 |
| **To do** | Jobs screen | Every workplace as a card, in groups; "Works here", "Who fits", "Where this one fits" |  | Maybe one with the Jobs layer | Jobs.tsx:30, jobs/JobsSide.tsx:32 |
| **To do** | Toggles layer | Each room's switches shown over the fort |  | Open, as above | hold/ToggleCard.tsx:16 |
| **To do** | Build layer | Dig a slot, frame it, build here, drag a room to move or swap it |  |  | hold/BuildLayer.tsx:112 |
| **To do** | Build menu | All 53 buildings as a tree in six coloured parts: built, ready, short of something, locked; the picked one's cost and Build |  |  | BuildMenu.tsx:139 |
| **To do** | A building goes up | Digging, scaffold, hammers, "Built!", a new tier |  |  | hold/raise.tsx:43 |
| **To do** | A new building stands | Full screen for a moment: "Your Smithy stands!" |  |  | Research.tsx:259 |
| **To do** | Decorating | The corridors with free places and the chest of decorations |  | 48 decorations in v5; trophies later (FT-062) | Hold.tsx:138, 160 |
| **Part done** | Seasons and weather at the fort | Spring to winter outside, rain, snow, fog, a storm | `screens/fort-1-busy.jpg`, `screens/fort-3-starter.jpg` | Autumn and spring only. Missing: summer, winter, every weather (FT-106), night | hold/Backdrop.tsx:13 |
| **To do** | The land round the fort | Thirteen kinds of country behind it: forest, desert, coast, tundra... |  | v5 has 52 paintings, in v5's look | hold/art.ts:29 |
| **Part done** | Life in the fort | Work, walk, rest, chat | `hold/detail-6-work-sprites-in-rooms-mixed-T3.jpg`, `hold/detail-1-zoom-2x3-mixed-T3.jpg` | Missing: patients in bed, sparring, a lesson, the squad waiting in the War Room, arrivals on the road | hold/Life.tsx:62 |
| **To do** | A room with an event in it | The room lit up, its people in the scene |  |  | Hold.tsx:116 |
| **To do** | Pops at the week's end | "+2 Morale", "Level 9!" over the heads in the fort |  |  | hold/Life.tsx:178 |
| **Part done** | The rooms | 53 buildings, six tiers | `rooms/room-handlers-hall.jpg` and 17 more | Seven rooms and four earlier ones are drawn as concepts; the rest is the rooms' own job | hold/art.ts:21 |
| Done | How a room is built from layers | Facade, walkway, rail, foreground | `hold/detail-9-smithy-foreground-in-room-mixed-T3.jpg`, `hold/detail-11-broker-foreground-in-room-mixed.jpg` | Tiers 3 and 4 have their piece sheets |  |
| **To do** | Piece sheets for tiers 1, 2, 5 and 6 | Facade, stair, walkway, rail and decorations, cut out |  | v5: 70 pieces | hold/scene.ts:111 |
| **To do** | The entrance from outside | Gatehouse and road, six tiers; also behind the homecoming |  | The inside is done: the foyer | present/scene.ts:56 |
| Needs none | Simple view | Tiny houses with face tokens in place of the rooms |  | The data view took its place (Claude's reading) | Hold.tsx:134 |

## Inside a building

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Gathering and crafting | The room, its crew, the tiles, the goods | `screens/building-1-farm.jpg`, `screens/building-3-smithy.jpg` | Holds for 16 buildings | Building.tsx:474, Tiles.tsx:191 |
| **To do** | Painting the tiles | Pick a good as the brush and paint it on the tiles |  | Asked for in pt 2484 | Tiles.tsx:97 |
| **To do** | Tiles in winter, and land for sale | Fields under snow, a tile to buy, an empty one |  |  | Tiles.tsx:191 |
| **To do** | Auto and goods targets | "Keep 30 bread", buy when short, what is made first |  |  | Tiles.tsx:68, 82, 131 |
| **To do** | How the numbers add up | The work of a building, line by line |  |  | Building.tsx:59 |
| **To do** | Who works here | The list to fill a seat: skill, work before and after, where they come from |  |  | JobSlots.tsx:155 |
| Done | Upgrades | Four columns, bought, ready, locked | `screens/building-2-farm-upgrades.jpg` |  | Research.tsx:193 |
| **To do** | A building not built yet | Its page greyed, with Build |  |  | Research.tsx:166 |
| Done | Morale buildings | What it serves, on, off, run out | `screens/building-4-tavern.jpg`, `screens/building-7-dormitory.jpg` |  |  |
| Done | Dormitory's rooms | Each merc in their people's room | `screens/building-8-dormitory-rooms.jpg`, `screens/rooms-1.jpg`, `screens/rooms-2.jpg`, `screens/rooms-3.jpg` |  | Housing.tsx:52 |
| Done | Prison and pens | Thralls in their cells, captives in the pens | `screens/building-9-prison.jpg`, `screens/cells-1.jpg`, `screens/cells-2.jpg`, `screens/cells-3.jpg` |  | Pens.tsx:157 |
| **To do** | A captive runs | The pens on the week of an escape; the captive marked "on the run" |  |  | Pens.tsx:126 |
| Done | Prestige buildings | The sum, the unique bonus | `screens/building-10-museum.jpg`, `screens/building-15-gate.jpg` |  |  |
| **To do** | Prestige in use | What holds Prestige, and undoing it |  | Undo is new in v6 (FT-130) | Building.tsx:311 |
| Done | Control buildings | Control against Defiance | `screens/building-11-torture-chamber.jpg` |  | Building.tsx:505 |
| Done | Handlers' Hall (Broker's Hall) | Captives in training, requests | `screens/building-6-brokers-hall.jpg` | Requests move to the Contracts Office (FT-125) | Broker.tsx:52 |
| Done | Training Pit | Lessons, Thrall or Merc | `screens/building-12-training-pit.jpg` |  | Training.tsx:353 |
| **Part done** | Training Hall | Mercs' lessons: trainee, trainer, skill, weeks | `screens/building-12-training-pit.jpg` | Only the Pit is drawn | Training.tsx:369 |
| **To do** | A lesson's window | Pick the skill, the trainer and the goal, opened from a unit's page |  |  | Training.tsx:205, 341 |
| Done | War Room | The mix of quests, Hunt for, Do not drop | `screens/building-14-war-room.jpg` |  | Building.tsx:196, 216 |
| Done | Embassy | Wagons of gifts, nine factions' favour, one's steps | `screens/building-13-embassy.jpg` |  | Embassy.tsx:123 |
| Done | Warehouse | What spoils, the relic combinator | `screens/building-5-warehouse.jpg` |  | Building.tsx:428 |
| Done | Warehouse: lootboxes | The boxes waiting | `lootbox/warehouse-list.jpg` |  |  |
| **To do** | Arsenal | The battle items unlocked, who can carry each, what it takes and does |  |  | Building.tsx:450 |
| **To do** | Inn | Whom the notices look for: a skill, a race, a gender |  |  | Building.tsx:240 |
| **To do** | Captive Market | The same notices, for captives |  |  | Building.tsx:266 |
| **Part done** | Contracts Office | Its notices and their state | `screens/quest-1-selection.jpg` | The notes stand on the quest board; the office's own room is not drawn | Contracts.tsx:169 |
| **Part done** | Reliquary | The relics | `relics/relic-page-1-relic-picked.jpg` | The relic page is done; the building's own room and upgrades are not | Building.tsx:301 |
| **To do** | Infirmary's patients | Who lies in a bed, who treats them, the fee |  | Its goods follow the Tavern | JobSlots.tsx:165 |
| **To do** | Market | The building's own room and its stall |  | See Market below | Market.tsx:204 |

## Before a quest

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Quest board | The week's quests as notices, side quests, the map | `screens/quest-1-selection.jpg` |  | Board.tsx:593 |
| Done | Early board | Three quests | `screens/quest-3-early-board.jpg` |  |  |
| Done | A week of complications | Conditions, a faction's wish, conflicts, threats | `screens/quest-4-complications.jpg` |  | Board.tsx:140 |
| **To do** | A week with no quest | The empty board |  |  | Map.tsx:154 |
| Done | Who to send | The squad, the odds, the summary, the unit list on paper | `screens/quest-2-assignment.jpg` |  | Board.tsx:489 |
| **To do** | Battle item for a merc | The items with count, price, what they counter, the new odds |  | 22 items | Board.tsx:362 |
| **To do** | Filling a side quest | The window over the board: who or what fits, Send, Sell, Deliver |  | A working mock exists (E-0641) | Fetch.tsx:63, 224 |
| **To do** | The send-off | The squad shouts, marches off, the SENT stamp |  |  | present/Briefing.tsx:92 |
| **To do** | World map, whole screen | The painted land with nine factions' countries, the fort, the quests |  |  | Map.tsx:154 |
| **To do** | The squad on the map | Small figures walking out and home again |  |  | Map.tsx:208 |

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
| **To do** | An enemy's card | Press an enemy: level, HP, attack, weaknesses, mods |  |  | RunFoe.tsx:62 |
| **To do** | A merc goes down | The fall, the card in the strip, the injury |  |  | Run.tsx:504 |
| **To do** | A check fails | A trap goes off, a prize is lost, somebody is hurt |  |  | Run.tsx:113, 520 |
| **To do** | How it ends | Quest complete, the squad pulls back, wiped out, quest failed |  |  | Run.tsx:366 |
| **To do** | Quest log | Everything that happened, line by line |  |  | Run.tsx:540 |
| **Part done** | Walking between places | The squad on the way, talking | `quest/robbers-woods/robbers-woods-8-after-the-fight.jpg` | Drawn standing, not walking with the interface | stage.ts:263 |
| Done | A raid on the fort | The fight in one of its rooms | `quest/fort/fort-raid-smithy.jpg` |  | hold/art.ts:38 |
| **Part done** | Places: ten kinds | Wilderness, mountains, caves, waterside, wastes, ruins, settlement, stronghold, sanctum, otherworld | `quest/crypt/crypt-4-fight-melee.jpg`, `quest/robbers-woods/robbers-woods-4-fight-melee.jpg`, `quest/snow-wastes/snow-wastes-6-fight-melee.jpg` | Done: ruins, wilderness, snow wastes. Missing in this look: caves, waterside, settlement, stronghold, sanctum, otherworld, mountains | stage/assets.ts:16 |
| **Part done** | Weather on a quest: ten kinds | Rain, storm, snow, fog, sandstorm, ash, gloom, dust, smoke, cold | `quest/robbers-woods/robbers-woods-4-fight-melee.jpg`, `quest/snow-wastes/snow-wastes-6-fight-melee.jpg` | Done: fog, snow. Missing: the other eight | stage/particles.js:333 |
| **To do** | Time of day on a quest | Morning, noon, dusk, night, outdoors |  |  | stage/room.ts:24 |
| **Part done** | Curios | What is worked, fought, prayed at or rested at; about 40 kinds | `quest/crypt/crypt-2-curio-work-smithing.jpg`, `quest/snow-wastes/snow-wastes-2-curio-spirit-blessing.jpg`, `quest/snow-wastes/snow-wastes-3-curio-doctor-recruit.jpg` | Missing: a trap, a locked chest, a person in need who turns hostile | stage/assets.ts:17 |
| **Part done** | Elements: six | Physical, fire, frost, lightning, chaos, spirit | `quest/robbers-woods/robbers-woods-7-fight-magic-fireball.jpg`, `quest/crypt/crypt-6-fight-magic-frost.jpg`, `quest/snow-wastes/snow-wastes-8-fight-magic-lightning.jpg`, `quest/crypt/crypt-7-fight-spirit.jpg` | Missing: chaos | stage/fx.ts |
| **Part done** | Statuses on a figure | Six kinds of lasting damage, weakened, stunned, marked, a ward | `quest/robbers-woods/robbers-woods-6-fight-magic-blink-two-statuses.jpg` | Two are drawn; a sheet of all ten is missing | stage/actor.ts:27, 321 |
| **To do** | Words over a hit | CRIT, WEAK, RESISTS, IMMUNE, BLOCKED, MISS, the numbers |  | CRIT is on the boss's fall | stage/beat.ts:18 |
| **To do** | Elites and enraged bosses | The aura, the glowing weapon |  |  | stage/actor.ts:290 |
| **To do** | Battle items at work | A potion heals, a bomb bursts, a ward holds, somebody rises again |  |  | stage/fx.ts |

## After a quest

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Everything won | The squad home at the Gate, the prizes on large cards | `loot/quest-end.jpg` |  | Reward.tsx:120 |
| **To do** | Home without a win | Pulled back, wiped out, failed: what is lost, who is hurt |  |  | Reward.tsx:28 |
| **Part done** | Homecoming | Each merc walks in: XP bar, level up, held back by Morale | `loot/quest-end.jpg` | The prizes are drawn, the mercs' XP is not | present/Homecoming.tsx:62 |
| **Part done** | The quest in numbers | Damage, healing, kills, the best of the squad, the checks | `screens/week-1-merc-company.jpg` | The week shows the best one only; whether v6 keeps the rest is open | Reward.tsx:132 |

## The week

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Week plan | What needs you before the week ends, a fix button each; who does what |  |  | WeekPlan.tsx:91 |
| **To do** | End the week? | The last look: quest, idle hands, shortages, gold, Prestige |  |  | EndWeekConfirm.tsx:61 |
| Done | End of the week | On paper, a company of mercs | `screens/week-1-merc-company.jpg` |  | Report.tsx:629 |
| **Part done** | End of the week with thralls | Terror, Control, side quests | `screens/week-2-thrall-company.jpg` | Accepted, but in the old dark look; to be drawn on paper | Report.tsx:718 |
| Needs none | Level-ups, training, goods ledger | v5's popup and tabs in the report |  | On the end-of-week screen | Report.tsx:559, 742, 761 |
| **To do** | A new blueprint | A building can now be built: the prize popup |  | Could be a loot card | Report.tsx:605 |
| Done | The paper: quiet week, company week, no events, a story opened |  | `screens/paper-1-quiet-week.jpg`, `screens/paper-2-company-week.jpg`, `screens/paper-3-no-events-week.jpg`, `screens/paper-4-news-popup.jpg` |  | Paper.tsx:38 |
| **To do** | The paper: the year in review | Once a year: what happened in it, line by line |  |  | Paper.tsx:74 |
| **Part done** | The paper in summer | The season's mural behind the masthead | `screens/paper-3-no-events-week.jpg` | Autumn, winter and spring are drawn |  |
| **Part done** | Conditions | What helps or harms the company now, and for how long | `screens/paper-1-quiet-week.jpg` | "This Week" on the paper has them; v5 also has a list of its own | Paper.tsx:236 |
| **To do** | Calendar | The year in seasons and weeks, what is known to come |  | The paper has twelve weeks as a strip | Paper.tsx:267 |
| Done | Morale | Every good of every need, who is held back | `screens/mood-1-morale.jpg` |  | Needs.tsx:420 |
| Done | Terror | The same for thralls, Control against Defiance | `screens/mood-2-terror.jpg` |  | Needs.tsx:422 |

## Prestige

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | Prestige menu | Tiers with the fort's paintings, past and to come | `prestige/menu-1.jpg` and 4 more |  | Prestige.tsx:138 |
| Done | A small step | A sheet for each of the twenty tiers | `prestige/step-1-manpower.jpg`, `prestige/step-2-prize.jpg`, `prestige/step-3-two-steps.jpg`, `prestige/step-4-twenty-papers.jpg` |  | BoxReveal.tsx:157 |
| Done | A new tier | The company in the gallery, the cloth falls | `prestige/tier-1.jpg`, `prestige/tier-2-late.jpg` |  | StandingUp.tsx:18 |
| Done | The AI paints the fort | A romantic oil | `prestige/ai-painting-romantic-oil.jpg` |  |  |
| **To do** | Papers past tier 20 | The ten Legends tiers of the late game |  | Waits for the late game (FT-104) | params.ts:605 |

## Mercs, thralls and captives

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| Done | A merc's page | Everything about one | `merc/unit-page-1-merc.jpg`, `merc/unit-page-2-merc-with-everything.jpg` |  | Merc.tsx:552 |
| Done | A thrall's page |  | `merc/unit-page-3-thrall.jpg`, `merc/unit-page-4-thrall-with-everything.jpg` |  |  |
| Done | A captive's page |  | `merc/unit-page-5-captive.jpg`, `merc/unit-page-6-captive-wolfkin.jpg` |  | Merc.tsx:455 |
| **To do** | Roster | Everybody in one list, by any skill; mercs, thralls, captives |  | Maybe the tray and the unit page are enough: yours to say | Roster.tsx:133 |
| **To do** | Relations | Family, friends, rivals, lovers, what they think of each other |  | Left out of the unit page for now | Relations.tsx:41 |
| **To do** | Memories | One unit's own story, entry by entry |  |  | Chronicle.tsx:27 |
| **To do** | Talk | The AI conversation: the face changes, bubbles, Say or Do; the AI off |  | Feelings behind the face (FT-116) | chat.tsx:43 |
| Done | The unit card | The small card with its rarity band, everywhere a unit is shown | `rarity/rarity-card-six-words.jpg`, `rarity/rarity-card-thirteen-tiers.jpg` |  | kit/portrait.tsx:101 |
| Needs none | The unit's card over another screen | Right-click a face anywhere |  | It opens the unit's page (Claude's reading) | unitcard.tsx:57 |
| Needs none | A picture seen whole | A click on a big picture or an event |  | The page and the paper do it | zoom.tsx:14 |
| **To do** | Raising a skill's star | The choice and the moment it happens |  |  | Merc.tsx:290 |
| **To do** | Changing a unit's look | Its words for looks, poses and voice, the six redraw buttons, the wait |  |  | MercArt.tsx:62, 281 |
| **To do** | New art is ready | Old beside new, every picture; keep one |  |  | MercArt.tsx:247 |
| **To do** | Chronicle | The company's bigger moments, season by season |  |  | Chronicle.tsx:40 |
| **To do** | Memorial | Everyone who is gone: who they were, how they went, how long they stayed |  |  | Chronicle.tsx:40, Roster.tsx:175 |

## Opening the unknown

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Tickets waiting | The unopened recruits, captives and relics, Open, Open all |  | Where it opens from is still open | Unknowns.tsx:26 |
| Done | The reveal | Up to five together, the big card for 4 and 5 stars | `opening/reveal-1-before.jpg` and 5 more |  | pull.tsx:155, 276 |
| Done | Who stays | Hire, dismiss, capture, let go, on paper | `opening/stays-1-recruit.jpg`, `opening/stays-2-captive.jpg`, `opening/stays-3-marked.jpg`, `opening/stays-4-no-bed-free.jpg` |  | Unknowns.tsx:71 |
| Done | The covers and the foyer | Cloaks, cages, wrapped relics; six foyers | `opening/covers-1.jpg` and 14 more |  |  |
| Done | Lootbox | From landing to the best find | `lootbox/open-1-lands.jpg` and 8 more |  | BoxReveal.tsx:80 |

## Items and relics

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Items | The potions, books and orbs in stock; who or what each can be used on; Sell |  | 9 kinds; v5's Inventory | Inventory.tsx:44 |
| **To do** | Using an item | The moment it works, and what changed |  |  | Inventory.tsx:105 |
| Done | Relic page | A relic picked, a person picked, on paper | `relics/relic-page-1-relic-picked.jpg`, `relics/relic-page-2-person-picked.jpg` |  | Relics.tsx:292 |
| **To do** | An orb on a relic | The slots spin, a bonus changes |  |  | Relics.tsx:65, 487 |
| Done | A prize from anywhere | One card over the screen | `loot/any-other-prize.jpg` |  | RewardPopup.tsx:47 |

## Market

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Market | The stall by building, what runs short, the order and its price |  |  | Market.tsx:204 |
| **To do** | Market, winter and closing | Closed, closing soon (stock up), winter prices |  |  | Market.tsx:204 |
| **To do** | Market not built | Its shop sign |  |  | Market.tsx:188 |

## Factions

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Factions | The nine with favour, both reward lanes, their story, blueprints |  |  | Factions.tsx:25 |
| **Part done** | A faction's marks | Banner, seal and paper for each of the nine | `screens/quest-1-selection.jpg`, `screens/building-13-embassy.jpg` | Seen small on these; no sheet of all nine | Embassy.tsx:20, boardBits.tsx:24 |
| **To do** | A gift arrives | A wagon, a unit or a blueprint from a faction |  |  | Report.tsx:121 |
| **To do** | In debt or out of favour | What a faction does then |  |  | events/data.ts:269 |
| **To do** | Between the factions | War, alliance, trade war, cold war: what is on and what is coming |  |  | factions/relations.ts:22 |
| **Part done** | An envoy | A faction's person who gives a quest | `quest/snow-wastes/snow-wastes-1-faction-envoy.jpg` | One of nine | factions.ts |
| **To do** | Faction leaders | Nine named rulers |  | Later: needs a new kind of unit (FT-042) | factions.ts |

## Pictures inside the game, drawn in other work

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| In other work | Merc and thrall pictures | The big picture, four faces, the poses |  | 5,482 big pictures drawn; the rest in unit-art.md | look.ts:62 |
| In other work | Enemies, elites and bosses | 36 kinds, 16 fighting styles |  | Look agreed on 20; the rest in the last phase (FT-121) | stage/assets.ts:55 |
| In other work | Icons on paper | 124 goods, 21 skills, 5 attributes, 121 traits, needs, 6 elements, statuses, 12 enemy mods, 22 battle items, 9 kinds of items | `paper/icons-on-paper.jpg` | Colour woodcuts are the style (pt 2559); the list and the drawing wait (E-0670). In v5 most are emoji | engine/data/icons.ts |
| In other work | Building icons and tiles | One object each, never a house |  | Pt 2553; the tiles' look is being chosen (E-0670) | look.ts:33, 322 |
| In other work | Relic pictures | One for each kind of thing |  | The relics' effects are settled first (E-0660) | look.ts:217 |
| In other work | Event pictures | Weekly events, raids, winters, openings, the levels of buildings |  | 6,157 in v5; new ones in E-0666, FT-128 | common.tsx:104 |
| In other work | Woodcuts behind the unit pages | One for each people and weapon | `paper/art-on-paper-wolf.jpg` | 18 of 810 drawn (E-0668, FT-127) |  |
| Needs none | Two mercs talking | A scene on the paper or in the fort |  | The company's week on the paper shows it (pt 1978) | MomentScene.tsx:40 |
| **To do** | Feelings behind a face | Fire for anger, clouds for a dream |  | FT-116 |  |
| **To do** | First time with a faction | First quest, recruit, gift and blueprint of each |  | v5 has the texts' place but no picture | events/firsts.ts:46 |

## Not in v5, but v6 needs them

| State | What | Shows | Pictures | Note | v5 |
|---|---|---|---|---|---|
| **To do** | Key art | The picture for the Steam page and the title screen |  | Goes with the title screen |  |
| **To do** | The game's name as a logo | Fort Misfits |  |  |  |
| **To do** | Steam page pictures | The shop's banners and icons in their fixed sizes |  | From the key art |  |
| **To do** | Loading | What stands on the screen while the game loads |  | Claude's |  |
| **To do** | Tutorial | How the game points at things and explains them |  | FT-084; not designed |  |
| **To do** | Your own merc | Making the avatar at the start |  | FT-017; not designed. v5 deals one |  |
| **To do** | Scenarios | Picking a setting and a theme |  | After Early Access's default (FT-017) |  |
| **To do** | Opening story | Why the company wants a name |  | FT-004; not designed |  |
| **To do** | The ending | The Prestige that ends the game |  | FT-039; not designed. v5 has no win or game over |  |
| **To do** | Achievements | The list, and a trophy won |  | FT-002, FT-062; not designed |  |
| **To do** | AI credit | How much is left, buying more |  | FT-064; not designed |  |
| **To do** | Travelling traders | A trader who comes now and then |  | FT-071, FT-115; not designed |  |
