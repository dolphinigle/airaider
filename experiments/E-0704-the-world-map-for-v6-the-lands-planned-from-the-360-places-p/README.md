---
id: E-0704
title: "The world map for v6: the lands planned from the 360 places, painted as a colour woodcut"
date: 2026-12-27
status: running
type: lab
question: "Does a map planned from v6's own places, painted as a colour woodcut, look right as the game's world map?"
verdict:
decisions: [D-1103]
commit:
---

## Question

D-1103 point 3105: v5's way (the lands are planned from the locations first, then the map is painted over the plan), in the colour woodcut of point 2941. Concept art first.

## Setup

- `areas.py`: the plan in words, Claude's draft. All 360 places of E-0676 in 32 lands, each with one of the 13 biomes and, for most, a country; the nine cities; 9 places out at sea; the 36 Otherworld places in the map's four corners; `MARKS`, what the painter draws where.
- `plan.py`: the plan as a map, 16:9 (v5's was 3:2). The coast from noise, the lands as a warped power diagram whose sizes follow the number of places, every land cut into one plot a place; waterside places get coast plots. Writes `raw/plan/world.json`, `ids.png`, `world.npz`. `python3 plan.py 4 23 shape` prints only the coast.
- `sheet.py`: the painter's plan, `raw/plan/plan.png`, 1672 x 941.
- `prompts/`, `draw.sh`: Codex, $0; first picture the plan, second the accepted `start-5-home.jpg` for the hand.
- `fit.py`: how well a painting keeps the plan's coast.
- `mock/`: the page: the painting with live names, the fort and quests on it; pointing at a spot lights its plot. `python3 mock/pack.py`.

## Result

**Round 1** (`map-1`, Codex, $0; page https://claude.ai/artifact/MTDD6yczSxXmrzQC2Q7on5, slug a59fa294-ba04-466c-83b9-021f6b14deee): woodcut hand held, no words or marks, all nine cities, the old city and the four corners in their places, about half of the 120 marked places plainly recognisable (Haiku). The coast grew a little to the east and south. Missing, among others: mammoths, burning forest, sleeping giants, thorn castle, walking town, star fort, whirlpool, bronze giant. The designer: serviceable, but the landmarks are not recognizable, no corners, no big free city, kingdom borders wanted (point 3110). Its scripts: `round1/`.

**Round 2** (`map-2`, Codex, $0; `prompt.py`): 48 landmarks on cream discs three times the size of a plain plot, all 360 places on land or sea, 31 lands in nine kingdoms, borders laid over by the page (`sheet.py` -> `borders.png`). A Haiku reader who did not know the plan named 43 of the 48 rightly from crops at their real places (`blind.py`; a first pass at the planned places had missed about 20 through the drift). Not known at a glance: icebergs (snowy mountains), sandworm (a tunnel mouth), tomb city (a palace), upside-down castle (a castle on a floating rock), the witch's hut (stilts, not chicken legs). The painter drifts: landmarks stand on average some 4 units (of 160) left and 3 up of the plan, a few by 10 or more; their real places are read off a grid (`grid.py`, `found-2.json`) and the page follows them.

**Round 3, the design, nothing painted** (point 3112; round 2's plan is kept in `round2/`): `areas.py` has 32 lands with working names (`NAME`), nine kingdoms from the middles in `KING`, and what runs along each border (`EDGE`: river or ridge). `plan.py` grows the kingdoms first, then the lands inside each, then the plots. `design.py` draws the design map by code (`design.jpg`, 3840 x 2160) and `design.json`; `lookd.mjs` checks the page's tab "The design" (press a kingdom to go close). No kingdom is larger than 66 x 38 units, so at about 25 pixels a unit each fits one 1672 x 941 picture and the whole map comes to about 4,000 x 2,280 (an estimate for the next step, not yet tried).

**Round 4, all 360 as landmarks** (point 3115). `looks.txt`: for every place where it must stand and what the map shows (8 to 19 words, seen from outside). Two fresh Opus readers read all 360 (one for sense and fit, one for look-alikes), a third read them again beside their real neighbours: about 20 places changed land, about 95 lines were rewritten (`edit.py`). `plan.py` now moves every place in turn to the best spot of its land: clear of the others, the cities, borders and coast; harbours on the coast, bridges on a river of their own, passes at a mountain border; the same kind apart (`KINDS`), gentle places apart from grim ones (`GENTLE`, `GRIM`). Result: clear ground between two drawings at least 1.05 units and mostly 1.6, where a drawing is 2.5 to 4.1 wide; about 28 square units of land a place in every kingdom; no gentle place beside a grim one. The first try, with drawings 3.5 wide, left only 1.1 between them, too tight. `python3 plan.py 4 23 keep` remakes rivers and files without placing anew. For the painting: a drawing 3 units wide is about 84 pixels when a whole kingdom is one 1672 x 941 picture, about 120 when it is two; to be settled by the first test.

**Round 5, landmark or land** (point 3121; round 4's scripts in `round4/`). `flags.py`: the common look of each region (`LAND`), the landmarks with 2 to 4 words for what one sees (`MARK`), and the few plain places with another look (`OTHER`: old town roofs). Only landmarks are drawn on the design; a plain place still has its plot, so pointing at a land names it. `plan.py` cuts the coast lands first, as strips of about 5 units (the fjords 8) along the shore (`SHORE`), and gives any two of the 222 landmarks at least 1.25 units of clear ground, mostly 1.7 or more, though they are now drawn wider (3.2 to 4.7).

**Round 6, the great cities** (point 3127; round 5's scripts in `round5/`). 14 cities are regions of their own (`CITY`), one round piece each, placed first; their parts stand close together inside (`GAPC`), the ones that can be recognised as landmarks, the others flagged as part of the city. The nine headquarters are places (`SEAT`), the old separate dots are gone. 223 landmarks, two that do not share a city at least 1.4 units apart.

**Round 7, the whole map painted from the design** (`map-3`, ONE Codex call, 165 s, $0; first tab of the page). `whole.py` chooses what one 1672-px picture carries: the 14 cities (`TOWN`) and 51 of the 223 landmarks (`PICK`, 6 units apart, the headquarters among them), and the ground's 21 colours (`GROUND`); `sheet.py` draws `plan-3.png` (named discs again, cities as patches of small roofs, ridges as triangles; round 2's kept in `round2/`), `prompt.py` the text (labelled parts, 1,343 words); `lookp.mjs` checks the tab. Two Haiku looks, one blind on nine crops, one beside the plan: no words, discs, frame or people; the coast holds; nearly all landmarks known at once. Weak: the Golden, Red, Imperial and Canal cities came out as one big building with few houses; the upside-down castle is a castle on a floating rock (again), the tombs and the sandworm are not clear, of the sleeping giant only a face is seen. About eight landmarks stand 60 to 110 px (6 to 10 units) off the plan. Desert, plains and sea are rather empty. Waits for the designer.

**Round 8, three styles** (point 3134; `styles.py`, prompts `map-sprite`, `map-event`, two Codex calls at once, $0). The same plan and words as `map-3`; only the opening words and the style part change (art.md's sprite and illustration lines, the plan the only picture; the sprite one adds "short, broad and chunky with its telling parts oversized", Claude's). A Haiku look: landmarks are told from the ground most easily in the sprite style, then the event style, hardest in the woodcut, whose hatching covers small things; sandworm, tombs, sleeping giant and witch's hut are clear in both new ones, and the golden, red and canal cities are whole cities there. Still weak: the upside-down castle hangs from or floats on a rock, the timber town is one hall, the sprite's glass palace. The designer chooses.

**Round 9, the first region: the Elven Woods** (`woods-1`, sprite style, point 3138; ONE Codex call, 1672 x 941, $0; first tab). `region.py woods woods-1` makes the plan and the text for any kingdom (its words for `WORD`, `NEAR`, `OWNG`, `KT` must be filled for the next ones): the kingdom's box at 27.3 px a map unit (the whole map would be about 4,370 x 2,460), all its 24 landmarks at their real places and full sizes, the neighbours' ground running to the edges with nothing on it, for joining later. Two Haiku looks, one blind: all 24 are there and nearly all known at once; the upside-down castle works at last (its towers point down: say what is on top, what hangs, what touches the grass). Drift is far smaller than on the whole map: half stand within 25 px (1 unit), the candy land and the spider 80 to 90 px off. Weak: the tree city is about eight tree houses round the palace, not a whole city; the fallen tree town reads as one log house; the striped stone trees as striped rocks; the pale neighbour ground is sparse. Waits for the designer.

**Round 10, real mountains** (point 3150). The plan's rows of triangles had been painted as triangles. Long grey bands (`map-sprite-2`) were no cure: a narrow band is filled with one row of equal cones. What works: `relief.py`, the mountains as a shaded terrain model (ridged noise under a range of changing width, snow on the crests; the two mountain lands as one massif), laid on every plan, and the words "Paint that same mountain country, following its crests, spurs and valleys" (`map-sprite-3`, plan `plan-5.png`). `fixes.txt` + `fix.py text|merge`: weak spots are repainted by an edit of the whole picture; Codex keeps the rest in register (no shift, measured), and only what changed in and round the boxes is taken over. An edit can swallow a neighbour (the volcano beside the red city, the witch's hut beside the slime town): check what stood next to each box.

**Round 11, the Elven Woods from the new map** (`woods-3`): `region.py woods woods-3 map-sprite-3` gives the painter the plan and, as a second picture, the same region cut from the whole map. The tree city became a great city (about 60 houses). The second picture also pulled in the neighbours' castles and moved landmarks to the whole map's places; since then the neighbours are only blurred colour in it. Locations: Sonnet reads boxes off four gridded crops (`at-woods.txt`), all 24 found, 21 sure. `kin.py`: the ground and the painter's words for all nine kingdoms; the other eight plans and texts are ready (`region.py <kingdom> <name> <whole map>`), not painted yet: the designer sees the two new pictures first.

On the page now: `map-sprite-5` (cities, western mountains, volcano and hut mended in two edits; the second took the golden jungle temples away, left so, the whole map is only the guide) and `woods-4` (striped trunks stand, one whole castle on its head, the neighbours' castles gone from the edges). Both looked at by Haiku: no rows of equal cones, no words, no seams seen.

**NEXT, on the designer's yes:** the other eight kingdoms the same way (paint, look, fix, show), then the locations from the pictures, then join the nine along their borders.

## Verdict

## Next
