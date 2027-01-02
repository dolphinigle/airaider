---
id: E-0696
title: "The goals that teach the game: the system, like Conan Exiles' Journey"
date: 2026-12-27
status: done
type: research
question: How do the goals at the top right teach the game, what are the paths, and what do they pay?
verdict: "Accepted: 15 families, 51 paths, a tutorial first and the achievements at once; docs/design/goals.md"
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-132 (point 2566) wants goals at the top right in place of a tutorial, like Conan Exiles; point 2958: the design first, then the concept art. What are the rules and the paths?

## Setup

`page.html` is the design page with a try-out on the accepted fort picture (`fort-3-starter.jpg`); copied to `raw/page/index.html` with `fort.jpg` and `mw.woff2`. `node look.mjs` (from this folder, through the heavy lock) plays the try-out and takes the pictures. Live: https://claude.ai/artifact/RAiJ7qvXkuPSptBpxCmKyG

Games read: Conan Exiles before and after its 2023 rework (from players' forum posts; its wiki pages refused to load), Against the Storm, Terraformers, Fallout Shelter. Links on the page's last tab.

## Result

Round 1, waiting for the designer. **What Conan teaches:** its theme cards teach new players better than the old chapters; the complaints about them are that a step done before the card was picked does not count, that steps go in order, and that only the picked card moves. So here everything counts at any time.

**Claude's proposal:** twelve paths (Prestige, the first quest, food and drink, hiring, Morale, workshops, the first winter, side quests, harder quests, growing a merc, captives, the neighbours), three written out; 5 points a path; no gift in the running game; an unfinished path starts anew with a new company, a finished one stays.

**Round 2 (point 2962):** the goals are a menu of their own (an icon in the left column); each of the twelve cards explains its subject, all twelve written; the goal at the top right says how in a line or two; "Show me" lights the place on the fort picture.

**Round 3 (point 2964):** the flat twelve are out: families, each a tree of small paths; a finished path pays points and opens more. Families proposed in the chat first. The page still shows round 2; when it is redone, mend two small faults: the Prestige ring ends too early at the right, the used buttons under the fort are too pale.

**Round 4 (point 2967):** the whole game read by two agents: `features/features-code.md` (165 features in v5's code, what opens what) and `features/features-design.md` (239 in v6's design, names, changes, contradictions). From them `data.py`: eight families (Quests, Prestige, Needs, People, Goods, Gold and trade, Captives, Factions), 60 paths, one point each (40 to 100), and the place of every feature. `python3 build.py` checks that none of the 239 is missing or named twice and writes the page from `page.html`; `node look.mjs` plays all 60 through. The rounds before are in git.

**Found on the way, for other pages:** the first Prestige building must stand before anything else can be built; tier I names differ from v5's (Map Room, Hostel, Relic Room, Supply Room, Envoy's Office); older pages still say the Library comes first, that a fourth injury kills, that thralls cannot go on quests (the list with the later rulings is at the end of `features-design.md`).

**Round 5 (point 2972):** round 4 hid side quests in one path and never went building by building. `data.py` now has thirteen families and 125 paths. `build.py` stops unless every one of the 239 features, the 53 buildings (E-0685 `data.js`) and the 232 upgrades (`docs/design/place-rooms.md`) has its place, and no path opens before what its building is built after. New tab "Every building". One point a path makes 40 to 165; any 60 reach 100. `look.mjs`: all 125 play through. Paths open at once: 11 to 12 when the oldest are done first, about 26 (worst 39) in a random order, so the menu may still be too much: asked.

**Round 6 (point 2982):** round 5's check only proved that what was on my lists had a place. Two fresh readers went through the 53 buildings one by one and through every other system, then read the corrected list again (`features/gaps-buildings.md`, `gaps-systems.md` hold their first round). About a dozen things were missing (the Prestige buildings' unique bonus as a path of its own, the right skill for a job, who stays home, workers in need buildings, short goods, the materials of each tier, potions and books, odd faction quests, manpower, what is coming) and about 30 paths were wrong, most of them opening before what they cost can be made. Now 139 paths, and `TIP` in `data.py`: the rule each card must explain. `build.py` also stops when a path names a tier before that tier is taught. Taken out until the designer rules: a relic for a people (only in a trade event), the highest favor (its prize is a tier V blueprint). Still open: whether a chest needs the Warehouse (2949).

The bonuses of the Garden, Guild Hall, Archery Range, Exhibit Room and Arena, and the new path "The Bestiary", follow FT-149 (points 2973 to 2979, ruled in another session the same hour): 140 paths, 240 features. Read the newest points before showing a list like this one.

**Round 7 (point 2986):** the families are named by the designer: Morale (was Needs), Manpower (was People), Relics and Items apart; "The fort" is now Buildings (Claude's name). The paper ("What is coming") stands beside the first winter. Fourteen families, 141 paths.

**Steps count retroactively and persist between plays (point 2987, the designer):** this replaces round 1's proposal that an unfinished path starts anew in a new company. So a step must be a deed the game can look up later, never "the next" or "see how": two paths reworded.

**Round 8 (points 2991, 2992):** 140 paths were far too many, and most were single steps. Now `paths.py`: 42 paths of 3 to 5 steps, 176 steps, "The right person" and "The weak point" in one. `data.py`'s 141 are the pool of single steps, still checked against every feature, building and upgrade; two are left out (`GONE`). Goals are the achievements, so *Claude's:* 30 ordinary paths at 2 points (40 to 100), 12 hard ones at 5 (100 to 160). At most 9 open in the play-through, 12 for somebody who does everything at once. **Conan Exiles:** about 48 cards (counted by a search from its wiki's category page, the page itself refused to load), most of those seen with 4 to 13 steps, the first 25; before 2023 ten chapters of about ten steps. Numbers in the hard steps (ten buildings of tier IV, ten people with a relic, level 20) are Claude's.

The bonuses on the page follow points 2988 and 2994 (Guild Hall: kinds of epithet; Parlor: blueprints; Weapon Room: traits met).

**Every path pays the same (point 2998, the designer).** *Claude's:* 3 points, so any 20 paths reach 100 and all 42 reach 166. This replaces round 8's 2 and 5.

**"Send two together" is out (point 2999, the designer: obvious).** 42 paths, 175 steps.

**"Send a squad and still have every need served" is out (point 3000, the designer: useless).** *Claude's:* the battle item steps move into that path, now "Well prepared"; the Scout Reports move to "Three together". 42 paths, 174 steps.

**Some paths go in any order (point 3001, the designer, "eg well prepared").** `ORDER` in `paths.py` names the 18 whose steps build on one another (*Claude's* choice); the other 24 say "In any order" on their card.

**Fortune is a family of its own (point 3005, the designer: "opening chests etc should be its own lane").** Fifteen families, 43 paths; all bring 169 points.

**Side quests are three paths, and every family has a trigger (points 3006, 3007).** The first contract (two steps, the designer's), More contracts, Every kind of client; "two in one week" cut. `TRIG` in `paths.py`: the designer's are Quests from the start and Side quests after the first quest; the others are *Claude's*. 44 paths, 172 points.

**Prestige redone: every step must TEACH (point 3010, the designer).** Opening the Bestiary taught nothing, nor did "keep a worker in building X" ten times. Now four paths: how to get Prestige, how to get more from one building (skill, tier, own bonus), room for upgrades (second building, Gate, an upgrade that uses it), and "A name for yourself", rungs 5, 10, 15 and 20 (the designer). "A great name" is out ("similarly not teaching"); later it is rungs 21 to 25. A rung here is a named Prestige tier (*Claude's* reading, since 21 to 25 are future work): 2 "Obscure", 5 "Familiar", 10 "Popular", 15 "Celebrated", 20 "Legendary". Beating raiders has no step now. 42 paths, 166 points. The numbers "level 5" and "+5%" are *Claude's*.

**Round 9: rewritten as a tutorial (points 3011, 3013).** The designer: the paths that named the ten Prestige buildings were "terrible because they name the buildings", forcing an order; the goals are "a "tutorial" first and "achievement second", it cant be tedious". The same mistake ran through Farmland, Industry, Morale and the hard paths, because rounds 4 to 8 started from "every feature and building has a place". Now 34 paths, 107 steps: "any Prestige building", "any good of tier II"; nothing repeated or counted. New family **Efficiency** (toggles, the designer's); Farmland and Industry became one, **Production** (*Claude's*). Quests stays as accepted. `paths.py` now holds everything (families, triggers, order, explanations); `old-single-steps.py` is the dropped list, nothing reads it. 3 points a path: 20 paths reach 100, all 34 reach 142; the rest to 160 is open.

**Each path has its moment; up to five active goals (point 3014, the designer).** The game brings a path's card up the first time the player needs it (`MOMENT` in `paths.py`), never if it is completed; "The first quest" is active when a game starts; up to five goals stand on screen. The designer's moments: the first quest, Morale lacking for a level (and Side quests after the first quest, 3007); the other 31 are *Claude's*, like one card a week. A family appears with its first path's moment, so there is one system, not two.

**"A great name" is on the page after "A name for yourself": rungs 21 to 25 (point 3015, the designer).** 35 paths, 112 steps, 145 points. Those rungs come with the late game (FT-104).

**"Better goods" is tier II, III and IV; "End a week with no good running short" is out (point 3016, the designer).**

**Unlocked and Appears are two things (point 3017, the designer).** `UNLOCK`: when a family stands in the menu. `APPEAR`: when the game opens a card by itself, for a need or a first. Round 9 had merged them. Any lacking good opens the Market; Introduction to Production and Introduction to Building never appear. *Claude's:* the moments that only said "the path before is done" are gone too, so 17 of 35 cards appear.

**Building, upgrades, tiles (point 3020, the designer).** Introduction to Building is two steps, open a place and build something anywhere; "Move a room" goes to The first upgrades; "Buy more tiles" joins Introduction to Production. Reread against all 240 features: the Relic Room step was wrong (nobody works there in v6), fixed; not taught and put to the designer: raids, a bed for the hurt, runaway thralls.

**Efficiency redone (point 3021, the designer).** Buy a toggle, reach +70%; Full speed: a second toggle, a stronger one; then gold levels as a third path (*Claude's* reading of "third step"; its "+200%" too). A toggle is on as soon as it is bought. 36 paths, 148 points.

**Three quest paths added (point 3022, the designer):** Healing wounds, Defend the fort, Runaways; each unlocked and shown when it first happens (`EVENT`). The potion step moved there from Items. 39 paths, 157 points.

**A gold level costs a little Prestige too, in v6 (point 3023, FT-153):** its card says so.

**Morale teaches building (point 3026, the designer): needs are served by default, so "serve any need" was no step.** The same fault, a step that is done by itself, is out of the Market ("more gold earned than paid"), the thralls ("more Control than Defiance", "serve any need") and winter ("buy something") too.

**"Someone reaches level X" (point 3027, the designer)** in place of "give somebody the Morale their next level asks for". Level 4, about three needs' Morale (v5 `forLevel`: 9), is *Claude's*; so are level 10 for a thrall and in Growing better.

**A better life, and the levels after it (point 3028, the designer):** buy an upgrade for a new good, stop serving a good, someone reaches level 7; then a path of its own, levels 10, 15, 20 (*Claude's:* its name "Rising higher", marked hard). *Claude's:* "Growing better" went, as it ended at level 10 too; its lesson is now in "Looking for a skill".

**The first recruit (point 3029, the designer):** it has "build an inn" (tier I's name in v6 is the Hostel) and "have people worth 8 manpower" in place of "as many people at work as your manpower allows". 8 is *Claude's*: about level 5 in the core table, and two rooms of beds.

**"Let somebody with that skill stay" is out** of "Looking for a skill" (point 3030, the designer).

**Manpower's stretch goal (point 3031, the designer):** 10, 20, 30, 40 manpower. *Claude's:* its name "A bigger company", marked hard; The first recruit's number went from 8 to 6, as 8 stood too near 10. Now 40 paths, 160 points in all.

**Gold and the Market is unlocked when "The first quest" is done (point 3032, the designer),** no longer after Introduction to Production.

**Fortune's stretch goal (point 3035, the designer):** open a 5★ treasure chest, a 5★ recruit, a 5★ relic. *Claude's:* its name "Five stars", in any order, marked hard. Now 41 paths, 163 points.

**Relics has three paths (point 3036, the designer):** The first relic (the room, give one), Better relics (each kind of orb, make one out of two), The finest relics (a 5★ relic, a relic of 5★ Value; the designer's stretch goal). *Claude's:* all names, and Better relics appearing with the first orb. Now 43 paths, 169 points.

**Items is only "build the Warehouse" and "use an item" (point 3037, the designer).**

**Captives (point 3038, the designer):** The captive trade has the Obedience Classroom, built and then used to train (it stood in The first captive), and ends with "Sell a trained captive", a sale by side quest included; after it "A captive request": build the Contracts Office (also in The first contract; it counts at once), fulfill a captive request. Now 44 paths, 172 points.

**Thralls is unlocked when "The first captive" is done (point 3039, the designer).**

**The captive trade and The first thrall both appear when the first captive is taken in (point 3040, the designer).**

**The first thrall goes step by step (point 3041, the designer):** the Thrall Exercise Yard, make the captive a thrall, a job; Control is a path of its own after it, first the building, then the worker. *Claude's:* its name "Under control", and that it appears with the first thrall. Now 45 paths, 175 points.

**Control and Terror are two routes, and Terror copies Morale without the winter (point 3042, the designer):** Introduction to Terror, More Terror (level 7), Stronger thralls (levels 10, 15, 20, hard). *Claude's:* the names; "win a quest with a thrall in the squad" is now only explained on the card. Now 47 paths, 181 points.

**A step never needs a building no step told the player to build (point 3044, the designer):** added: the Envoy's Office (The first gift), the Captive Market (The captive trade), the Training Hall (Looking for a skill), the Warehouse at tier II (Better relics). *Claude's:* the Captive Order Book went from step to card text, to keep five steps. `needs.py` checks it.

**"More Control" follows Under control (point 3047, the designer):** a toggle, a second Control building, somebody at work there. Now 48 paths, 184 points.

**Factions has three paths (point 3048, the designer):** The first gift (the office, an envoy, which faction, 10 favor), then two side by side: a faction's quest and a conflict's quest; a blueprint, a recruit and a gift received. *Claude's:* the names "Quests for factions" and "Gifts from factions". Now 49 paths, 187 points.

**Factions' stretch goal (point 3049, the designer):** 20, 40, 80, 160, 320, 640, 1,000 favor, seven steps. *Claude's:* its name "Great friends", after Gifts from factions, hard. Now 50 paths, 190 points.

**Nor an upgrade no step told the player to buy (point 3051, the designer, on Patient Beds):** added in Healing wounds; *Claude's, by the same reason:* any battle item (Well prepared), the Contracts Office at tier II (More contracts), the Captive Buyers' Board (A captive request), the Relic Combining Bench (Better relics). `needs.py` checks these too.

**Efficiency's stretch goal (point 3052, the designer):** reach +250%; it is the last step of Gold levels, now marked hard. 50 paths, 190 points.

**A second stretch goal for Factions (point 3053, the designer):** after Great friends, 1,000 favor with each of the nine, in any order. *Claude's:* its name "Loved by all nine". Now 51 paths, 193 points.

**+70% is two steps, a production building and a Prestige building (point 3055, the designer).** Morale buildings have no toggles, so they cannot get there early.

**ACCEPTED (point 3058, the designer: "it looks fine now").** The design page is `docs/design/goals.md`, written by `doc.py` from `paths.py`. Open: the menu's name; whether the Envoy's Office still gives 10 favor for free. Next: the concept art.

**The word is "faction", never "people" (point 3002, the designer asked).**

**Accepted by the designer, family by family:** Quests ("quests good", 2026-12-27, point 3001).

**Lesson for findings:** a coverage check is only as good as its list; ticking a feature off behind a path is not teaching it. Have somebody who has not seen the conclusion read the source against the result. **And coverage was the wrong aim: a tutorial starts from what a player must understand, never from the list of everything in the game.**

## Next

The designer's word on the rewritten paths, family by family, and the menu's name; then the concept art.

**2 January 2027 (D-1103 point 4613):** Introduction to Production is split in two: the Work Yard, a worker, the first wood; and Production Tiles (`i4`).
