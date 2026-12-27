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

**NEXT (point 3129: the design is good): the concept art, ONE Codex picture of the whole map first**, 1672 x 941, woodcut. To do: (1) a painter's plan from the design with no circles, names or border bands: coast, region colours, rivers, ridges, the 14 cities as roof patches, and a mark for each landmark that the picture can carry (`sheet.py` made round 2's plan with 48; 223 will not fit one 1672-pixel picture at a size one knows, so choose the headquarters, the cities and the biggest, about 50); `sheet.py` and `prompt.py` still read the old names (`HOMES`, `MARKS`) and must take `flags.py` MARK, `SEAT` and `CITY`; (2) `prompt.py map-3`, words from `looks.txt` and `flags.py`; (3) `draw.sh map-3 1672x941 <plan> <start-5-home.jpg>`; (4) a Haiku look (cities, landmarks, no text, no odd figures), then a new tab on the same page. Then the pieces, a kingdom at a time, the Elven Woods first. The page can also get a view with every place's own area outlined (offered, not asked for).

## Verdict

## Next
