---
id: E-0678
title: "The inside-building screens in the paper frame: the Tavern first (concept art for v6)"
date: 2026-12-26
status: running
type: lab
question: "How does each kind of building without tiles look in the accepted paper frame, starting with the Tavern?"
verdict: "One great sheet serves every building: need buildings are the Tavern's screen, the others get their own sheet, one toggle everywhere, no names on worker cards; all accepted, with a carved strip for all 53 buildings."
decisions: [D-1103]
commit:
---

## Question

FT-138 (point 2682): every inside-building screen redone in the frame of E-0675, each with its own wood carving. The designer: "yes go ahead start with the tavern." The other Morale buildings follow its layout, so it comes first; the designer's word settles it.

## Setup

`python3 mock/assets.py [frame] [tavern] [dormitory] [halls] [warehouse ...]` builds the pictures (only the named parts) and takes the frame's look out of E-0675 `farm.html`; `mock/play/inside.html` is the screen for every building, `mock/play/buildings.js` what each serves and buys (`#<building>/<tier>`, `/ups-<tier>`, `/rooms-<tier>`, `/card`, `/own`); `node mock/look.cjs [hash ...]` checks for overlaps and saves `raw/look/`; `python3 page.py` builds the page.

What it shows is settled: the accepted Tavern (E-0642, point 2202: ten drinks, on, off, run out, for sale, locked; a barkeep and a free place), a good's states and its card with the faces from the Morale screen (E-0667), the frame, the crew and the upgrades from the farm (points 2649 to 2723).

**Drawn new: nothing.** Rooms: I to IV the accepted ones of E-0648 (point 2603), V and VI the older ones. Woodcut: the week's Morale one (E-0669 `dr-w-mood.png`). **Standing in until drawn:** the upgrades show the room at each tier instead of the grand islands (FT-136).

*Claude's, to be judged:* a row a tier with a plate a drink, its switch on the plate, a press on it opens who drinks it; from tier IV on, when V and VI show, the plates lie flat. *In the pictures only:* the drinks of V and VI are stand-ins, stocks are one example.

**Proposed before any drawing (point 2671):** the strips six buildings a sheet of 1536 x 1024, about 110 px each (they show at 56, at 4K 112), about nine sheets for 50 buildings, on Codex, no money, 2 to 3 minutes each; first one sheet with the Tavern on it.

## Result

Page: https://claude.ai/artifact/QhN3CKJTHWHBNWGqUVxEfh (slug `bfe4e7ae-f370-48a9-84e3-c018a86c2850`). Overlap check clean on all tiers; Haiku read every plate right, the states clear, "none left" the least so.

**The Tavern is accepted (point 2728):** "looks good … go ahead and make everything"; then "dont make the others. fix the top bar first". Agreed with it: the strips' sheets and the Tavern's islands, both 1536 x 1024.

**The carved strips of all buildings (point 2732), accepted with the Tavern (point 2736: "the wood carvings look good, tavern looks good"):** 50 new ones on nine sheets of 1536 x 1024, Codex, no money, 67 to 87 seconds each; what each shows is in `strips.py` (Claude's choice). `python3 strips.py` writes the prompts; `./draw.sh sheet-N 1536x1024 ../../docs/img/concept-art/merc/strips/strip-merc.webp`; `python3 cut.py N` cuts each to one repeat, 112 px wide, in the six tier colours (`raw/strips/<building>-t<1..6>.webp`); `looks.py N` makes the pictures to check (size on screen; the join); `carvings.py` the page. Haiku, at the size on screen and without the names, knew what every strip shows and saw no joins; two redrawn on sheet 10: the torture chamber's spiked wheel looked like a ship's, the captive yard was thin. Farm, smithy and Embassy keep theirs. The Tavern's screen has its own now.

**The Dormitory, first round (2026-12-26), fine by the designer (point 2743).** A new building is an entry in `buildings.js` and a block in `assets.py`. Settled already: it mimics the Tavern, Rooms the third tab (point 2202); seven comforts (E-0642), under v6's names (Plank Bunks, Bedside Chairs, Velvet Bedcovers, Soft Armchairs, Armor Stands); a room for each race and gender (point 2204), the same whatever the tier; four beds a Dormitory, 12 more a tier (D-1200). Rooms: tiers I to IV are E-0648's; V and VI are not drawn, so the page leaves them out. The mercs are v5's leisure pictures, their relics v6's (E-0660).

*Claude's, to be judged:* the mercs' own wishes, one good a tier from II to IV (points 538, 959, 982; missing from the accepted picture of E-0642), as a plate a tier, "Own / Fine / Lavish Comforts", with how many have theirs; a press shows each face with its wish, dashed red with the out of stock mark when there is none; the rooms a little paler so that people stand out; the sum at the top with one decimal, in the Tavern too (15 + 2.3 read as 18). *In the pictures only:* the stocks, the wishes, the company (the Tavern's 26 in 28 beds), tier V's comforts (tier IV's again, as on the Morale screen).

Haiku: every plate and number right, nothing cut off, no face covered, haves and have-nots told apart at once; the rooms 7 of 10, Garrow and Ilen blend into their leafy walls; Dagny and Yuna have the youngest faces (v5's pictures).

**The Tavern's six islands** (allowed, point 2728): `prompts/tu-tavern.txt`, reference E-0675 `tu-smithy-1.png`, 1536 x 1024, Codex, no money, 107 seconds.

**The Dormitory and the islands: "looks fine. i thnk you can just write the rest then ill look all" (point 2743).**

**All the other screens, one round (2026-12-26), waiting for the designer's word.** Two pages: `hall.html` with `halls.js` for the nine that are not need buildings (`#<building>/<tab>-<tier>`, `/card`), `inside.html` with `buildings.js` for the eight other need buildings. Contents: E-0642's accepted screens, names from E-0648 `tiers.txt` and E-0667, brought up to the rulings since: the Obedience Classroom only teaches (requests are the Contracts Office's, FT-125) and a sale is marked and happens at End week (FT-114); Control comes from three buildings (point 1784); each lootbox says where it came from (point 2685); the squad waits in the Map Room (point 2221). Buildings nobody works in (Warehouse, Prison, Exercise Yard, Training Hall, Gate, the three thrall buildings) have no crew sheet: the room runs down to the bottom.

*Claude's, to be judged:* the Training Hall (never drawn before; the Exercise Yard's layout for mercs); the toggles of these buildings as three plates with the good, its stock and its +50 to +90%; every sum as a line at the top, with its parts under it; the Prison's captives with names and how far trained; captives being trained shown in tiers with the least work left first; the eight need buildings in the Tavern's layout, the three thrall ones four plates a tier without staff. *In the pictures only:* stocks, people, relics, weeks of a lesson, tier V and VI goods (tier IV's again), prices of V and VI (blueprints).

*Standing in:* most rooms are painted at tier I only, so that painting shows at III and IV (Prison and Torture Room have theirs, Bathhouse and Captive Yard their III); the upgrades show a building's carved strip where no tier pictures exist (FT-136). **Drawn new: nothing.**

Checks: `look2.cjs` (hall.html) and `look.cjs` clean but for the known 5 x 9 px icon touch on partly on plates; `page-check.cjs a|b|c` opens every view of the page: no picture missing, no error. The page crashed the tab when a screen reloaded itself on a changed hash: each building gets a fresh frame now, and two full passes and 27 changes in a row ran clean. Haiku: the nine 6 to 8 of 10 on the second look, the need buildings 4 to 7 (lowest the Discipline Yard, for its icons); the Museum's total did not match its rows (156, was 154: every row is rounded, then added); faint locked rows, prices of V and VI and the small numbers made stronger. It finds goods' icons that do not match the comfort's name (a chair for Cots, a wooden sword for Wooden Clubs): the icon is the good's, as in the accepted Tavern and Morale screens.

**Round 2 (points 2745, 2746): one toggle, and the Infirmary's two jobs.** The seven need buildings that only repeat the Tavern are off the page (their data stays in `buildings.js`; `assets.py <name>` builds them). The toggle: the Tavern's plate in all nine other screens (`togs()` in `hall.html`), noted for the farm and smithy in concept-art.md. The stock and flow I had put on it are gone, against point 2664. The Infirmary: `ward` in `buildings.js`; v5's injuries and fees (the worst heals first, one a week a bed); two beds, a third for sale, a second doctor from tier II; `#infirmary/bed-3` opens the list. Clicked through: a patient in, one out, plates flipped, stepped and bought, all sums right.

**No names on the worker cards (point 2749)**, here and in the Farm, Smithy (E-0675) and Embassy (E-0673); the accepted pictures saved again, compared by code: only the cards differ. Hashes: farm none, `ups-c-3`, `ups-c-4` (tier-v), `smithy`, `smithy-ups-c-3`; embassy none, `kingdom`, `ups-c-4`.

**Accepted (point 2750):** "looks fine now. pls add todo to draw the woodchips too". All pictures saved, `screens/building-5` to `-17`.

**Upgrades with their materials (points 2751, 2754): accepted, in every building.** First a demo on the Tavern, then "looks good. but i think no need to show the upgrade costs for the ones you havent unlocked yet". One piece for all: `mock/play/ups.js` (look and rules), `costs.js` (v5's own prices, nodeCost and materialUnits rounded up: `mock/costs.mts`, run it again when v5's prices change), `art-mats.js` (`assets.py mats`, which also copies all three to E-0675 and E-0673). Prices typed by hand in the data are overwritten by v5's. A press takes the goods too. *In the pictures only:* the stocks. The smithy has up to seven upgrades in a tier: narrower tiles and a smaller tier picture there. "1" on V and VI is a blueprint.

Checks: `node mock/ups-check.cjs 0|1|2|3` (13 menus, tiers I to IV, as shown and with everything still to buy: 104 views): nothing out of its row or tile, no cost on what is locked. Bought one in five kinds of page: gold and goods went down right. Haiku on six menus: the rule holds in all; the rugs' and velvet's bolts look alike when small.

**The Market, first round (point 2756, 2026-12-26), waiting for the designer's word.** `mock/play/market.html`, the first button of the page; pictures `assets.py market`. Hashes `#<a|b>-<tier>[-basket|-closing|-shut|-winter|-ups][-<building>]`. Settled in v5: the stall by production building, all of them in view, running short first (points 1338, 1340); a good sells once made, tiers open goods (1294); x2, 3, 4, 5, shut in winter, a tier IV Winter Stall at double (1497); 4 weeks' stock before it closes (1520); one press for all shortages, only what this week lacks (1065, 1301); not a word on goods not made yet (1299).

*Claude's, to be judged:* two layouts of the sheet: `a` a building at a time (two rows of building pictures, larger plates, a list of what runs short), `b` every good laid out at once behind its building's picture, what is missing in red on it (after the fort's goods list, point 2504); the basket on the sheet at the bottom where other buildings have their workers, there only when something is in it; a press puts in what the week lacks, again a week's use, 5 of what is not used; the Closed board on chains after End Week's; the Upgrades page says how many kinds of goods a tier opens. *In the pictures only:* the stocks, what a week uses, what the company has made. *Standing in:* the tier I room at every tier, the storehouse engraving, the strips for the tier islands; the top bar says autumn in winter too. **Drawn new: nothing.** Not built Market (v5's shop sign): goes with the build menu.

Checks: `node mock/look3.cjs <hash ...>` clean on 19 views, all 121 goods fit at tier IV in both; bought in both by clicking, gold and stock right. Haiku, first look: A 7, B 6 of 10; A better for one good and for shortages, B dense. Mended after it: the board covered the name, goods that last a week or two were counted as short, `b` did not say how much was missing.

## Next

The designer's word on the Market. Drawing left: the buildings' woodcuts (FT-141), the tier islands (FT-136), rooms above tier I.
