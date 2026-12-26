---
id: E-0648
title: Place art: one concept line for each of the 53 buildings, side by side
date: 2026-12-24
status: running
type: lab
question: Can one line a building (its space and its things), planned side by side, make 53 rooms that are different and still natural?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer wants a system, a table and a core document for building and location concepts (D-1103 point 2213). The accepted fourteen rooms share a beam ceiling and a light hung near the top centre, twelve of them the same lantern. If the lines read alike, or forced, the columns or principles change before any picture is drawn.

## Setup

- `buildings.tsv`: the source, written in one pass by the session (Opus) after reading the ledger's 53 buildings, places.md's fort rooms and the accepted pictures (which the designer let this session look at).
- `slots.tsv`: who stands in each room, how many, and in which sprite pose; the designer asked for it as its own table (2026-12-24: "create table pls with the slots as well as what occupies that slots" / "and what pose they are using").
- `build.py`: writes both tables into `docs/design/place-art.md` and the reading page `raw/page.html` (from `page.src.html`). Page: https://claude.ai/artifact/PKphysBF8zMGtkn2DPH1HQ
- Lessons used: no wall colours or palettes a room (E-0605, E-0606; pts 1861, 1877); the worker's props in the sprite (pt 1835), the same kind of thing still welcome in the room as decoration (pt 2223).

## Result

First draft, 53 lines. The designer dropped the "thing seen first" column and the empty floor (pt 2215); round 2 merges the columns, adds each building's worker places from the ledger, and lets the big pieces of nineteen rooms stand out on the floor. Round 3 (pts 2221, 2222): the worker count became everyone who stands in the room and in which pose, read for all 53 from v5's `web/hold/life.ts` and the rulings, after the designer named four rooms the ledger's Job slots alone had missed. Waiting for the designer. Of the fifteen with an accepted picture, seven keep their room as drawn; eight get a new space (Tavern, Dormitory, Prison, Torture Chamber, Training Ground, Training Pit, Warehouse, Embassy). Nothing is drawn yet.

**The names** (`names.tsv`, the page's Names tab). First only one name a building; the designer: "you should propose ALL of them" (pt 2344). Now four a building, one for each tier: `now` and `today2` to `today4` are v5's (`names.ts`), `t1` to `t4` the proposed ones. v5's own set used four names twice (Distillery, Brokerage, Grand Arsenal, Grand Exchange) and named one building's tier after another building (the Discipline Yard's Work Yard). The reader types over any name; the picks stay in the browser and copy as text. Waiting on the designer.

*Blind test:* Haiku saw the 159 names of tiers 2 to 4 shuffled, with the 53 buildings, and said which building each belongs to: 133 right; after 24 names were changed, 153 (a fresh reader). Left: Grand Wardrobe, Playhouse, Feast Hall, Champions' Pit, Expedition Room, Supply Room. Then Soup Line, a queue and not a room, went back to v5's Slop Hall. Answers in `raw/names-blind*`.

**Six names and concepts a building** (pt 2411, 2026-12-25; `tiers.txt`, the page's first tab, in place of `names.tsv`, which is in git history). Written in one pass by the session (Opus), all 53 side by side, from the ledger's goods and upgrades by tier and the accepted fort materials. Code: 318 names, none twice, 24 letters at most; concepts 13 to 22 words; no gold, marble or granite walls below tier 5, no emerald or mithril below 6.

*Blind reads by Haiku* (`blind_names.py`): which building a shuffled name of tiers 2 to 6 belongs to: 232 of 265, then 237 after 17 names were changed (left: near neighbors, such as Feast Hall for the Kitchen). Putting a building's six names in order: 210 of 318 in place, then 197, 95 one step off, 26 more; the runs differ about as much as the edit, so this read says only that no ladder is upside down. Scriptorium became tier 4 (tier 1 Scribes' Room), Atelier tier 5 (tier 1 Art Studio).

**Descriptive names** (pt 2413): about half of the names rewritten ("Lion Gate": "idk what lion gate means"). The same two blind reads: 240, then 243 of 265 after eight more changes; in order 222 of 318 (197 before). The page marks every name against v5 (`today.tsv`, from `names.ts`): 146 changed, 105 new, 10 moved from another tier, 57 the same; 15 buildings renamed. The lesson: Haiku could place the poetic names too, so a blind read does not catch a name that means nothing to a player; ask whether the name alone tells what is in the room.

**One building all the way up** (pt 2417: "arena -> asnd arena???", the Salon "egregrious"). All 53 ladders redone (the pattern: a humble start, the plain name, castle or master, grand, royal, legendary); a building's own name now stands apart from its tier names (`today's name > building's name` in `tiers.txt`). A Haiku read of "which of two neighbors is the upgrade" was tried on a draft and dropped: it called most pairs unclear, even Grand Tavern to Royal Tavern.

**Tier 3 names of their own** (pt 2419): 31 "Castle ..." names replaced; three kept.

**Tiers 4 and 6, a try** (pt 2421): 66 more names of their own. If the designer finds them weird: `git show d1bf0b0cd:<this folder>/tiers.txt` has the version before, then `build.py`.

**One name a building** (pt 2423; the designer: "this makes events fit better"): the try of pt 2421 is over; 47 buildings keep their word at every tier, six change it at tier 4.

**Two names a building** (pt 2424): all 53 have a first name (tiers 1 to 3) and a second (4 to 6); no word is shared by two buildings, and tier 4, the plain second name, has no word in front.

**The designer's pairs** (pt 2426): "Large" is gone as a word in front, the designer's pairs are in, and the pairs they rejected have new suggestions; the Broker's Hall, Inn and Guild Hall rooms are rewritten to match.

**Agreed** (pt 2431, "the rest are good"): `build.py` now also writes the names into `docs/design/place-art.md` and the 318 rooms into `docs/design/place-rooms.md`.

**The upgrades** (pt 2438): `upgrades.txt` holds v6's name and sight for each of v5's 232 upgrades, and the 51 gold levels' names. `sheet.py` prints everything side by side for a reviewer and checks what code can (none missing against `upgrades-today.json`, no name twice, words a room, gold not before tier 5); `fix.py` applies a review round. Three fresh Opus reviewers in turn found 41 name faults and about 95 room texts, then 12, then 20 (most of them gold levels, reviewed there for the first time); the last 20 were applied with the reviewer's own wording and not reviewed again. Main lesson: a room text written before its upgrades rarely shows them; write the upgrades first.

**Final** (pt 2445): names, rooms, upgrades and gold levels. The Guild Hall went back to its name afterwards, as the company's big open hall (pt 2447), and becomes the Great Hall at tier 4 (pt 2448).

### Remaking the page

The page belongs to the Claude account that made it (the designer switches account on or after 2026-12-25). On another account:

1. `python3 build.py` here (or use the built `raw/page.html`, 31.5 MB; the limit is 33,554,432 bytes). Check: `node check-page.mjs "$(readlink -f raw/page.html)"`, 18 lines, all `over 0`.
2. `publish_files` with no slug and no base_version: title "Fort building concepts", icon "Bank", the 30 pictures of `raw/six/` as `six/<name>.jpg`, and: `/mnt/work/airaider/airaider-data/experiments/E-0648-place-art-one-concept-line-for-each-of-the-53-buildings-side/raw/page.html` as `index.html`.
3. Put the new link in place of `PKphysBF8zMGtkn2DPH1HQ` here, in `docs/now/3.md` and in `docs/design/concept-art.md`.

Remade 2026-12-25 on the new account: slug `b4c9d6ad-ee36-417f-af93-0316d764acd7`, version: ask `get_artifact`. (The first one, on the old account: `1ojtRVYEQ2LSqnvftK9zN4`, slug `0686a4aa-1d6f-4bc5-8bd3-c7a5055af009`.) The publish tool wants the real path, not a link. The designer's own picks on the Names tab stay in their browser under the old page: they reach us only by "Copy my changes".

## Verdict

Open.

## The three tables (2026-12-25, pts 2456, 2458), dropped by point 2462

- **Audit of the old rooms** (`raw/audit`): an Opus reader scored the 212 rooms of tiers 1 to 4 from their text; numbers in point 2456.
- **`identity.txt`, checked by `identity.py`:** Claude's draft of a building table, written before the plan was agreed and never approved; off the page. The rooms are made the way events are instead (point 2462).

## The rooms written again (2026-12-25, point 2465)

- **`concepts.txt`:** the new texts, one plain sentence a tier. The Prison is agreed; the Tavern, Contracts Office, Laundry, Captive Yard and Mage Tower are Claude's samples, not yet judged. `python3 concepts.py` checks the names against `tiers.txt` and builds the page from `concepts.src.html`.
- **`picture.txt` (point 2467), the picture table:** where each person stands, the place that needs something, mood, extra props; samples for the five buildings.
- **`prompt.py` (point 2471):** the entire prompt, the tables' words between the shared lines, into `raw/concepts/prompts/`; its rules are place-art.md "Writing a room's prompt". Two rounds of outside readers (Opus, low): round 1, a cold read and one against the guides, found people described as acting and then left out, modern or writing props, a colour chosen, rooms alike (a mirror and dark wood twice, three rings); round 2 had one must-fix, the guests' line, and it is fixed. Nothing drawn yet. The attached picture of the five (E-0664 `mercs.py`) still has to be made from the table's places.
- **Page:** Room concept samples, https://claude.ai/artifact/SawwujcZJRtiKL6V4tRMkD (slug `cf31df7e-74d2-4e10-8188-cad1598385ea`), from `raw/concepts/index.html`.

### The first picture (2026-12-25, point 2474)

Minstrels' Taproom, tier 3, one take, GPT Image 2.6 High, $0.109; `place_five.py` makes the attached picture from the table's places and puts the people back. By Haiku: rich and lively, about thirty adult guests, no ceiling, no writing, nothing broken. **Two of the five places fail:** the barkeep's spot is on a chest in front of the bar (the bar runs back along the left wall), the far right one is on a barrel; the nearest guests are nearly our people's size. Cause: the prompt no longer said that the floor there stays clear.

**Take 2 (point 2477, $0.109):** all five places on clear floor (each read twice), guests small and behind. The barkeep's spot was still on the customers' side: the attached picture showed their legs, so the painter kept the bar behind them. Mended without a drawing: they stand behind the bar as drawn (`EDGE` in `place_five.py`, the bar's back edge, three reads at each of six spots). For the next bar the attached picture carries a plain grey block in front of whoever stands behind it, and the prompt names it; *not tried in a drawing yet*. Take 1 is kept as `raw/pics/tall/old/minstrels-taproom-1.png` in E-0664.

**Well-Run Contracts Office, tier 3 (point 2481, two takes, $0.218):** take 1, "only the floor under their feet is clear": rich walls, a wide empty floor, nothing close to anybody (kept as `raw/pics/tall/old/`). Take 2, "with furniture and things close behind and between them, out on the floor too": a long table with chests stands out on the floor, crates and barrels at the right; three of the five first places fell on furniture, so the five were moved (`MOVED` in `place_five.py`, by `grid.py`'s map of 60 dots, three reads each; `points.py` then checks each foot twice): all on floor or steps, things close behind them. 

**Comfortable Captive Yard, tier 3 (point 2483, one take, $0.109), with "furniture and things may stand right behind and beside them":** by Haiku a rich ivy-grown court with a lion fountain, a tea table on a rug, cushions, a stone board-game table with stools, baskets; the open floor about half full. Odd: a punching bag and kettlebells (from "exercise"), and it is lavish for captives. The five moved onto floor and steps, each foot read twice. In the tavern and the office the dummies were changed to calm ones (`place_five.py`; the wolfkin sat on her hammer, the southerner swung his, the northerner crouched) and some turned left. Haiku cannot tell left from right on our sprites (it answers "A"): turn them by code, never by a check. The Mage Tower is not drawn.

**The cast (point 2488):** `cast.txt`, for each of the 53 buildings the units who really work or rest there, each in the animation of place-art.md "Who stands in a room"; chosen from every unit's own work line (E-0646 `table/`), cut from the 1,207 finished sheets at their true heights (`/mnt/work/airaider-splash/pages/fx`, E-0658). `cast.py` checks every row and fills a room up to five with calm visitors; `cast.py strips` draws the strips on the page (36 s). *Claude's; "in general this works" (pt 2492).* No fitting work animation for four jobs, because the Job's skill does other work in its sprites: Brewer (Roguery: courtly guests and wine), Artist (Artistry: music and juggling), Launderer (Survival: hides and hunting), Maid (Athletics: hauling).

**Master Mage's Study, tier 3 (one take, $0.097), the first with its real workers:** by Haiku a rich, bright tower study: alchemy corner, a star-chart desk in the middle, telescope on a railed platform; nobody in it, no ceiling, nothing broken. The table's place beside the telescope is far back behind the rail, so all five were moved onto the main floor round the desk (`CAST_MOVED`; each foot read twice). `grid.py` takes other rows now (`grid.py <room> 78,83,88`). Page version `1798208179-a573`. Accepted (pt 2492).

**The tables' design (point 2492), proposed, waiting for the designer:** `places.txt` holds the third table's columns with two worked rooms (the mage's study, the captive yard), plan and final rows equal to the numbers the pictures were made with. The page has four tabs now, "The tables" first; `concepts.py` draws the numbered pictures. Once agreed: `picture.txt`'s "where each person stands" moves into `places.txt`, `cast.txt` and the background and front columns become the building table, and `place_five.py` reads places from `places.txt` instead of its constants. Page version `1798208503-b755`.

**Magenta outdoors (point 2498):** `prompt.py` has E-0651's line back, one wording for rooms with windows and one for open places; the moods in `picture.txt` lost their hour and weather. The four trial rooms were drawn before it, with painted windows. *The line is not yet tried with this newer prompt.*

**Four tables (point 2499), proposed, waiting for the designer:** buildings, rooms, art prompts (new), places. `places.txt` lost its plan rows: it is measured after a drawing. The four yards in `concepts.txt` are open at the back now. Still to build once agreed: a file for the art prompts (`prompt.py` still glues the concept, mood and props together), an underground concept for each room, facing in `picture.txt`'s places. Page version `1798209778-8a77`.

**The Port may open onto the sea** (the designer, 2026-12-25, in the event session, E-0666; that session records the point): the Port's lines in `tiers.txt` and `buildings.tsv` say so now. Settled by point 2502: only underground, a cave dock open onto the sea; the sea is painted, since magenta would show the fort's land there.

**Space first (point 2502):** the rooms table starts with the space, in place of "back"; shown on the page with the Prison's four tiers. `buildings.tsv` has an older space for every building (one a building, not one a tier): a start for writing them. Page: the version labelled "Space first in the rooms table".

**The space was missing from the sample art prompt** (the designer: "its not included in the art prompt?  i see the sample art prompt doesnt have it?"): it opens the prompt now, on the page and in place-art.md. To do when `prompt.py` reads the art prompt table: a check that each prompt holds its row's space, and no shared "back wall" line for a space that has no back wall (yards, the Farm, the Port). Sample spaces and concepts for the Farm, the Port and the Captive Yard were shown in chat, waiting for the designer.

**Upper floors (point 2507):** the yards in `concepts.txt` are balconies now, the page's first table lists where every building can stand, and the mage's "tower top" is a turret room.

**Sample rows in full (point 2511):** `rooms.txt` is tables 2 and 3 as they will be, one block a picture (space, concept, mood, props, rough places, art prompt, special place); 16 rooms: Farm, Port, Captive Yard above and underground. `python3 rooms.py` checks them (names, lengths, every prop and the space in the art prompt, five places, both facings, no hour or weather, no space twice) and builds the whole prompts into `raw/concepts/prompts2/`: 251 to 272 words. The shared last line depends on what is at the back: windows, balcony, field, road, sea or rock. A fresh Opus reader read all 16 cold; its fixes are in (floor kept wide in front, balconies "high on" the fort, glass named only where there is glass, lanterns underground). *Nothing drawn with this form yet; waiting for the designer.* It replaces `concepts.txt`, `picture.txt` and `prompt.py`, kept for the four rooms drawn with them. **Next:** the designer's word, then one picture (the tier 3 yard), then all buildings.

### Four demo rooms (2026-12-25, point 2528)

From `rooms.txt`, one take each, GPT Image 2.6 High: Comfortable Captive Yard and Iron Prison (upper floors, tier 3), Stone Dock (underground, tier 2), Captive Grounds (underground, tier 4). $0.65 in all: four rooms at $0.109 and two more calls for the Prison (its bars, its cell without them). `demo.py ask <id>` makes the measure picture and the prompt; `put <id>` cuts the magenta, lays the game's land behind (E-0651 `open.py`), sets the people in (`MOVED`, by `grid.py`, each foot read) and the bars over them.

- **By Haiku:** nobody painted in; the balcony reads as high up, its magenta flat and cut without a fringe (14% see-through); the dock opens onto the sea; the cave garden has its pool, bridge and crystals. Small faults: scribbles like writing on a map in the dock and on a notice board in the prison; the prison's corridor shows its own vault.
- **The bars:** lifted from the finished room they did not line up with the room's own (match 0.23), so the room was drawn again without them. *Not tried:* the cheaper way, the open cell first and the bars alone after, two calls. `rooms.py` still writes the bars into the room's prompt.
- **A mistake of Claude's:** the Master Mage's Study was drawn **without its measure picture** ($0.097, no reference named to `api.py`), so the five's sizes and the place by the telescope never reached the painter. `api.py` now refuses such a prompt without a reference.
- The first picture of the yard (back wall, point 2499) is kept in E-0664 `raw/pics/tall/old/`.

**Accepted (point 2532):** "all looks good. rooms are very rich now, very good."

**Four in the Prison and the Dormitory (points 2224, 2532):** `cast.py` had filled the Prison up to five; it holds four now, the drawn cell has four bunks and lost its visitor, not redrawn. `rooms.txt` says four beds in both, and `rooms.py` checks it. The Dormitory's four upper-floor rows are new.

### Five more rooms from the finished tables (2026-12-25, the designer: "ok demo 4-5")

Castle Cookhouse and Dormitory T1 (above), Stone Guard Post T2 (above, its battlement in front), Shrine T1 and Menagerie T4 (underground). One take each, High, $0.65 with the Guard Post's second call. **Four are "excellent"; the Guard Post was "horrible" (point 2563):** its battlement closed off the corridor in front. Drawn again ($0.109), battlement at the back, floor open from side to side; the first is in E-0664 `raw/pics/tall/old/`.

- **By Haiku:** nobody of ours painted in; magenta flat, under 0.03% left; four sleeping places in the Dormitory; the Menagerie's visitors small and adult; feet on open floor or behind the wall.
- **A solid front piece lifts in one more call:** the room attached, everything but the battlement magenta (`<id>-front`). It came back in its exact place (scale 1.00, shift 0,1), so `demo.py front()` takes only its shape and the room's own pixels. Good for the counter, bar, table and tub too (*not tried*); thin bars still need their own way.
- **Left as they are, the designer calls them excellent:** the tier 1 Shrine is richer than its row (a big golden carved woman, a tiled floor, weapons), and gilding shows in the Menagerie, though gold belongs to tier 5.

**The new Guard Post accepted (point 2565):** "new guard post is good. everything is excellent."

**Two more, of the rows changed for the corridor ($0.22):** Tiled Wash House T3 (above) and Colosseum T4 (underground), one take each. By Haiku: water at the back, nothing across the front, floor open from side to side, the crowd small and adult. **Accepted (point 2571):** "yes all very good."

**The Dormitory through its four tiers (point 2571):** T2, T3 and T4 above drawn beside T1, $0.44 with one redraw: T3's "wide raised floor at each side, two beds on each" became lofts with stairs, against one storey (point 2317), so its row now says "side by side, one low step up". Four beds in each, light 40 to 43%, floor open. **Accepted (point 2581):** "yup looks good."

**The Tavern, two actors, four tiers above (point 2581; six rooms and eight bar cut-outs, $1.53). Waiting for the designer.**

- **Cast:** the old Barkeep drank from a tankard himself, and two of the five only stood about. Now one Barkeep pours rum from high up (southerner-woman roguery-2, `work-b`: the pose still reads with the legs behind a bar) and four mercs drink. *Open:* the Barkeep's job is Negotiation, and none of the 19 Negotiation work poses looked at serves a drink one can see over a bar; it joins the jobs whose sprites show other work.
- `cast.txt` may name one unit (`unarmed-4`). southerner-man--unarmed-4's leisure frame is cut off at its right edge in the finished sheet's cut: not used.
- **T4 redrawn:** "a long carved bar in the middle" went from wall to wall and shut the room off (point 2563); now along the back. **T3 redrawn:** one painted guest stood as large as our people; the guests' line now says "far back … all of them less than half their size".
- **The bar's own layer works:** `demo.py lift <id>`, one more call. "Edit the picture: keep the bar, paint all the rest magenta" came back in its place; "draw one layer of it alone" moved it 35 px once, took the shelves along once and drew it anew once. `demo.py` now lines the piece up by itself and refuses one that does not fit (over 45 of 255), and who stands lower than its foot stands in front of it.
- **The Barkeep's place:** size from the bar (its front is about 115 cm), in the gap where the things on it hide the least.

**The painted guests were all human (point 2586).** The guest lines of `rooms.txt` name no people, so the painter drew humans, in every room with guests drawn so far. Trial `minstrels-taproom-peoples` ($0.11): "a mixed crowd of orc men and women, horned dragonkin men and women, and human men and women, all in their thirties and forties, broad and slim": Haiku finds green orcs and horned dragonkin among about 25 to 30 guests, humans still the most, all adults, none near the front. *On the designer's yes:* each of the ten guest lines (Colosseum, Salon, Tournament Grounds, Museum, Garden, Zoo, Tavern, Captive Market, Market, Inn) names two or three peoples, a different mix each, as scene-art.md does; then the rooms with guests already drawn are drawn again.

**That trial was rejected (point 2590):** the dragonkin looked like orcs and the women were "terrible"; Haiku had passed both. "horned dragonkin" does not say what ours look like; "in their thirties and forties, broad and slim" asks for nobody attractive; the rooms' prompt had also lost the events' "Characters: Expressive anime eyes…" style line. Trial 2, `minstrels-taproom-peoples-2` ($0.11), takes the events' own words (E-0553 `art_lean.py`): Haiku on four enlarged pieces finds dragon men with snouts and scales in red, black, teal and gold, women with human faces, horns and tails, green orcs; the women's faces near us well drawn, those in the back row soft. The nearest guests came out larger than before. **Waiting for the designer.** On a yes `rooms.py` builds the guest line this way from the peoples each building names, with the Characters line in rooms with guests.

**Approved (point 2593), and in the table:** the header of each of the ten buildings with guests names three peoples for each tier (every people 22 to 32 times over the 80 rows); `rooms.py` writes them out (`people`, `APPEAL`, `CHARS`; other animals and colours underground than above). It gives trial 2's prompt letter for letter. **The four Taverns drawn again** ($0.33, four bars $0.43): Haiku finds animal men with full heads, dragon men, elves, green orcs and women with human faces; one man at T2 with cat ears on a human face. All bars lifted in place. Superseded pictures: E-0664 `raw/pics/tall/old/*-humans.png`. *Still the old way, all human:* `colosseum-below` and `menagerie-below`; draw them again in the bulk.

**Too many and too big (point 2599): the four Taverns a third time** ($0.55, five bars $0.54). The events' line "drawn as appealingly as the heroes…" had made the guests the subject, 25 to 40 of them, some near our people's size. Now the ten buildings' lines give a number (three to seven, a small group at the Colosseum), "far back … small in the picture, about a quarter as tall as our people", and `APPEAL` says "They are only part of the background: good-looking grown adults … quiet and at ease, in plain clothes". What each people looks like and the Characters line stay. Haiku: 7 or 8 guests a room, 7 to 10% of the picture's height, read as quiet background, peoples right. **T1 drawn once more:** its bar went 80% across the front; the row now says "the short bar at the left side … on two barrels" (underground too). Superseded: E-0664 `old/*-too-many.png`, `old/taproom-wide-bar.png`. **Accepted (point 2603):** "yes good." All 80 prompts of the ten buildings carry the new line; 22 words that call a crowd ("a rope to hold back the crowd", "the busy market", "booths full of guests") are out of their rows too.

**The Prison in two calls works** (tier 1 above, `prison`; two takes, $0.44). `rooms.py` now draws the cell open (", seen through its bars" is left out of the prompt) and `demo.py lift <id>` writes the second call, the bars alone on magenta (`<id>-bars`), drawn anew over the cell's picture. Take 1: a camp, not a cell (spear, shield, fruit, the cage's gaps open to the outdoors) and bars over 47% of the picture. Take 2: the row says "close against the solid plank walls"; the Prison's shared line says "the few poor things that prisoners are allowed to keep"; the bars "only nine or ten, slim, each gap four times as wide as a bar" (24%). It drew no window, though the row asks for one. The four are placed with each face in a gap 9 to 11% wide; the gaps inside the door (4%) are too narrow for a face. **Accepted (point 2609).**

**All eight Prisons (point 2607).** Tier 1 above and the accepted tier 3 above were there; six more cells, nine redraws, six sets of bars (21 pictures, $2.29). What the redraws taught, now in `rooms.py`'s shared line for the Prison: "make it richly detailed" fills a cell with a mercenary's things (spear and shield, a barrel of swords); "the few poor things that prisoners are allowed to keep" gave toys, flowers and a leather collar; **"hardly anything else: only what is named here, and a bowl, a spoon or a folded shirt beside a bed … each in a bed of their own: four beds in all"** gives a bare cell with four beds every time (six of six). The underground Iron Prison's stream ran down the middle to the front edge; its row now keeps it behind the grate. Bars do not depend on the cell's take: one set served the redrawn cell. Faces are placed by the bars' measured gaps (`demo.py bars`). The tier 1 cell above was drawn with the older line. **Accepted (point 2609):** "looks fine. ok i think good enough."

**Tier 1 of every building is drawn (2026-12-26, point 2610), as placeholders:** 96 rooms beside the five that were there, both versions of every building: **$12.69** (96 rooms $10.51, 14 redraws $1.53, six front pieces $0.65). **For a game to use:** `raw/final/<id>.webp`, 2560x1440, the outdoors see-through and windows as glass; `raw/final/<id>-front.webp`, the piece that lies over people (nine rooms). `finish.py <id> …` makes both and the page's pictures. Page: tab "Tier 1, all buildings". **Accepted (point 2616):** "all good."

- **Checked by Haiku:** `check1.py` (two reads a room against the rules), `ceil.py` (roof and upper floor, three reads), `ppl.py` (everybody painted in, enlarged).
- **Fourteen redraws, and what caused them:** our own five painted in (Taproom below, chance); captives painted into the pens (rows now say "empty pens", all four tiers); a noose from "a post with a rope" (Discipline Yard above: "a big pulley"); guests too big in a shallow room (Museum, Garden: "a deep room"); guests on a gallery (Zoo: "stand on the floor"); very young-looking shoppers (both Markets, chance); roofs over four rooms above ground; the Guild Hall twice, its second take had a table in the middle of the clear floor.
- **The roof line:** "the picture ends below the roof, and only wall reaches its top edge" in `rooms.py` `TALL`, above the ground only: four rooms of four came back without one. Underground a rock or beam roof shows in the accepted pictures too, so it stays.
- **Left as they are:** the Beast Pens underground still have their visitors on a gallery after two takes; the Alchemy Lab's window frames came out magenta and were turned to wood by `finish.py` (`TINT`); the Sewing Room underground has a dress form; Haiku finds one shopper at each Market and one visitor at the Exhibit Room young-looking, unsure.
- The older pictures are in E-0664 `raw/pics/tall/old/*-t1.png`.

### NEXT, START HERE: draw tiers 2 to 4 once the tokens reset (points 2610, 2616)

**The task:** 283 rooms: tier 2 has 95, tier 3 has 92, tier 4 has 96 (two of them, the Colosseum and Menagerie underground, are drawn again: their crowds were all human). Everything they need is written and agreed in `rooms.txt`; nothing is to be designed. The designer's word: "we'll do tiers 2-4 when token rest".

**Size: propose it to the designer and wait for their word before anything is drawn (D-1103 point 2671).** Tier 1's 3072x2048 was Claude's mistake: chosen in the first room trial (E-0664), carried into the bulk, never proposed, $0.109 each; the finished files are only 2560x1440. The designer wants about 2048 x 1024 for 6:3 rooms (point 2674); Codex (`sub`) gives 1774 x 887 at that shape and takes no size, so which way is still theirs to say. The closest view of the fort shows about three rooms across (point 1822), so a room is some 640 pixels wide on a 1920 screen and 1280 on a 3840 one. The paid way (`api`) has no agreed size and no agreed price; `bulk.py` refuses it without `SIZE=`. Tier 1 is not redrawn for its size. The rooms' new shape and style (6:3, big and bold; E-0674, points 2657 and 2660) come before this list of steps: no room is drawn until the fort's look is accepted (point 2655).

**One tier at a time, tier 2 first; every command skips what is already there, so stopping and starting again is safe.** Run them in this folder:

1. `git pull`, then `python3 rooms.py` ("404 rooms pass") and `python3 bulk.py todo 2`: what is missing.
2. `python3 bulk.py draw 2 sub stone-gate soldiers-archery-range stone-arena-below flower-garden`: four first (a gate, a balcony, an underground room with a crowd, windows with guests). Check them (step 4), finish them (step 7) and show them to the designer. Go on when they say yes.
3. `python3 bulk.py draw 2 sub`, in the background (four at once; a picture takes one to three minutes). "STOPPED: three failures in a row" with a usage limit above it: wait for the reset, run the same command again. A single "NO IMAGE": run it again; a prompt refused twice is held and told to the designer, never reworded to slip past the filter.
4. `python3 bulk.py check 2`, some rooms at a time if it runs long (`check 2 <id> <id>`). Haiku reads every room; never look at the pictures yourself (point 807). **These are real faults:**
   - our own four or five people painted in (large ones, about half the picture's height), or anybody at all in a room without guests;
   - guests taller than about a quarter of the picture, one who looks like a child, bare chests, anybody in a cage or chained;
   - above the ground, `ceil.py` over 50 in two of its three reads (a roof; a yard's awning is fine); a whole second storey, unless the row itself has a stair or loft;
   - something along the front that shuts the room off (over 60% in both reads, and not only crates in the corners);
   - a noose, real writing, a modern thing, other than four beds in a Prison or Dormitory, weapons in a cell, a table in the middle of the Great Hall's floor.

   **These are not:** `check1.py`'s "ceiling" flag (it says yes to nearly every room; `ceil.py` decides), roofs and roots underground, magenta windows called unfinished, red or purple cloth called magenta, a farm's own field called landscape.
5. For a fault: read the room's row first (`grep -n "<name>" rooms.txt`). If its words caused it, change only those words, then `python3 rooms.py`. If not, it was chance. Then `python3 bulk.py again <id> …`, `draw 2 sub`, `check 2 <id> …`. Tier 1 needed 14 redraws of 96. After two takes leave it and tell the designer.
6. `python3 bulk.py front 2 sub`: the bars, bars of taverns, counters and tables, once their rooms are right. `finish.py` lines each piece up with its room and stops with "does not fit" if it came back moved: `mv` that `<id>-front.png` to `old/` and run `front` again.
7. `python3 bulk.py finish 2`: `raw/final/<id>.webp` and `<id>-front.webp` for the game, and the page's pictures. "magenta left" over 0.3%: ask Haiku about the windows; painted frames go into `finish.py`'s `TINT`.
8. `python3 concepts.py`: the tier gets its own tab by itself once all its 101 rooms are finished. `node check-rooms.mjs "$(realpath raw/concepts/index.html)" <scratch folder>`: "errors []", every image loaded. `python3 build.py` if a row changed.
9. The page (slug above): `get_artifact` for the live version, then `publish_files` with the pictures first, `t/<id>.webp` and `t/<id>-s.webp` from `raw/concepts/t/`, at most 64 MiB and 256 files a call (three calls a tier; real paths, not links), and `index.html` in the last. Tell the designer at once, with what was redrawn and what was left.
10. Record: a D-1103 point with their words, this README, `docs/now/3.md`, place-art.md's status; `rec.mjs index` and `check`; commit and push. **Then stop until the designer has looked;** the next tier the same way.

Our own people are not set into these pictures; `MOVED` and `demo.py put <id>` only for a room the designer wants to judge with people. `bulk.py` was tried on 2026-12-26 with a stand-in for the drawing tool (used up, resumed, 16:9 size, finished); **the subscription itself has not drawn a room from these prompts yet.**

**After the pictures, still open for the rooms:** where each person really stands (table 4, `places`, measured on every finished picture); seasons (place-art.md, "Seasons"); the facade by kind (place-art.md, *Claude's draft*, not discussed yet); a work pose for five jobs (Brewer, Artist, Launderer, Maid, Barkeep); tiers 5 and 6 (FT-072). Then the quest locations (place-art.md, Steps, 7).

*Worth knowing:* the master mage's study and the well-run contracts office were drawn from earlier words than their rows have now; both were accepted (points 2488, 2492).

**Written in full (2026-12-25, on the designer's "go ahead and write table 2"):** `rooms.txt`, 404 rows, all 53 buildings, tiers 1 to 4, both versions; tables 2 and 3 together, since each art prompt comes from its row. No pictures drawn. Page: tab "Rooms and art prompts", one building at a time.

- **Checks in `rooms.py`:** names, lengths, props and mood in the prompt, the space opening it, no space or arrangement twice, spaces too alike, no windows underground, no earth, pond or lawn on upper floors, no gold before tier 5, no clock, mirror, portrait, curtain or ceiling, nothing named along or across the front, no two people on one spot, four beds in Prison and Dormitory.
- **Guests:** ten public buildings have in their `=` line who is at the back, few and small, and three peoples for each tier (point 2599).
- **Front pieces:** the six buildings of point 2299 name theirs in `front:`, and `special:` says who stands behind it. Since point 2563 the Guard Post has none, and the Bathhouse only at T1 and T2 above, where the bath stands free.
- **Cold Opus readers** (all 404 rows, twice for lookalikes, once for the prompts; the last 14 rewrites had no reader after them): about 55 rows written again, mostly brown caves with a fire and tables, rooms of the same shape in one tier, people standing where the middle thing or the water is, and guards in front of their own battlement.
- **Open to the corridor (points 2294, 2563):** one more cold reader, on that question alone, found 4 rooms closed off and 25 that might be; all changed, 75 rows in all with those Claude found. The shared last line now ends "and is clear there: people walk in from the front". The last 29 had no reader after them.
- *Claude's:* where a room has a big thing in its middle, the places leave the middle free or put somebody in front of it.

1. Change only the rows the designer names, in `rooms.txt`, then `rooms.py`, `concepts.py`, the page test, and `build.py`, which writes the agreed table into docs/design/place-rooms.md.
