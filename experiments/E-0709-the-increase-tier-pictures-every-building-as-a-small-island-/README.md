---
id: E-0709
title: The increase-tier pictures: every building as a small island of land, tiers 1 to 4
date: 2026-12-27
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Which shape should the increase-tier pictures have, and do they work with the rooms accepted in E-0691?
verdict: a room as an open box in the woodcut style, the tier's color on its walls, its own icon row where the room does not read, no flags; all 53 buildings at tiers 1 to 4 accepted and in the assets
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

FT-136: the upgrade screen shows a grand picture for a building's next tier. The look is accepted (D-1103 point 2641: the whole building as a small island of land, a colour woodcut). Does it work with the rooms accepted in E-0691, one sheet of tiers I to IV a building? The designer (2026-12-28), to the proposal to start with one sample: "yup go ahead, that should be cheap right?"; "just make sure your image style etc is correct".

## Setup

- `islands.py`: the words of the accepted sheets (E-0675 `tu-smithy-1`, `tu-c-2`, E-0678 `tu-tavern`), now four tiers on one square sheet; what stands in each tier comes from the accepted room's row (E-0691 `layouts.txt`), two or three things. The accepted smithy (houses) or farm (open places) is attached for the style.
- `./draw.sh tu-<id> 1024x1024 <reference>`: Codex, no money, about 90 s a sheet; it returns 1254 x 1254, so an island is about 600 px (shown at 352 at most).
- `python3 page.py OUT`: cuts the islands (`raw/cut/<id>-<tier>.webp`) and builds the page. https://claude.ai/artifact/GmhgqthHiK4eGreZAdWNzQ (slug `7fb6e147-d182-41f0-b824-1914712effdd`).

## Result

**Round 9, all accepted (point 3252).** Only the Training Pit is drawn again with restraints big enough to see small; the Thrall Mess and Discipline Yard were too, and went back on the designer's word (`raw/pics/old/room-<k>-not-used.png`). In the game's assets: `v6/fort/increase-tier`, 212 WebP (`page.py OUT`, then `export_icons.py OUT`); the original sheets: `raw/final`, Google Drive `fort-increase-tier-2026-12`.

**Round 8, all 53 buildings, accepted (the Training Pit but for its restraints).** `queue.sh` draws `raw/queue.txt` six at a time (41 sheets in about 13 minutes, free), `watch.py` has Haiku read each as it comes (`raw/logs/check/`). About half of the 41 have their own rows in `icon_rows.py`. New shapes in `rooms_box.py`: a yard with a man-high wall (Tournament Grounds, Garden, Hunter's Lodge, Work Yard, Pillory Hall, Discipline Yard, Captive Yard), a quarter of an arena, a watchtower's top, a pasture; `CUT` strikes terraces, carpets and signs from the rooms' rows. Drawn twice, one tier or three changed: Work Yard 4 (a crane hung over nothing), Scriptorium 4 (bookmarks like banners), Broker's Hall 1, 2, 4 (the artist had put a kneeling figure on the boards; now only cuffs and a chain, and the prompt says a hall for grown captives). Blind, hard to know: Discipline Yard, Dormitory 3 (a chapel), Infirmary 4 (a bedchamber), Training Pit 4 and Pillory Hall 4 (throne rooms), Watchtower 4 (a shrine), Contracts Office. The page has one file a building, its tiers side by side (`page.py` OUT/pub).

**Round 7, icons with their own rows: accepted, the Captive Market made even (point 3239).** `icon_rows.py` holds the rows that replace the room's where that makes no sense as an icon. Inn 2 to 4: made beds and a laid supper table, from tier 3 a stair to a gallery of open guest rooms. Embassy 1 to 4: no flags; a table with seats facing each other and a treaty with a red wax seal. Gate 2: no banners. Captive Market: people. The service refused the first prompt (captives in shackles on the stand: "safety_violations=[abuse]"); the second had only a trader and buyers; the designer: "should include the captives too, men should be shirtless and msucular". The third has the captives behind the bars, plainly named, as the accepted rooms have them (E-0691 `from_row.py` `folk()`), and passed at the first try: 3, 4, 5 and 3 captives, all grown, the men bare-chested and muscular, the women in tunic and trousers. Blind, tier 1 is now a slave market, 2 a prison, 3 holding cells, 4 a throne room. Inn 1 and Gate 1, 3, 4 are kept from the sheets before (`page.py` `KEEP`, `raw/pics/old/<k>-1.png`). `askicon.py` now also asks blind, no name given: Inn 2 an inn room, Inn 3 a sleeping loft over a hall, Inn 4 a noble guest suite; Embassy a hut, a parlor, a banquet hall, a council chamber (never an embassy); Gate 2 and 3 gates, Gate 1 a barn, Gate 4 a palace hall.

**Round 6, the Prison again and six more hard ones: accepted but the Inn, the Embassy, the Captive Market and Gate 2's banners.** On round 5: "prison one is bad. pls check how we do the rooms, the rest is good. demo more hard ones like embassy, inn, torture chamber". The fault: the rows' `front` column was not read. In the fort the whole room IS the cell, with a wall of bars and a locked gate across its front; now so here too, along both front edges (`KIND`, `room()`), chains on the walls, stools and bowls left out. Drawn: Prison, Torture Chamber, Embassy (tier 4 copies the nine banners, second picture attached: E-0691 `raw/pics/banners9.png`), Inn, Gate (its gateway cut see-through by `page.py`), Mine (its rock has the color), Captive Market; first try each. `askicon.py <Building ..>` reads a sheet beside its rows. Weak by Haiku: Prison 1 still a little like a pen (a log cage, as in the table); Torture Chamber 4 has a red and gold cabinet, not a black one; Embassy 3's seats face forward.

**Round 5, five more: Farm, Port, Library and Bathhouse accepted, the Prison not.** The Brewery "looks good. draw 5 more, vary them" / "include hard things like prison etc": Farm, Port, Prison, Library, Bathhouse, first try each, 74 to 103 s. The places that are no plain room have their own box and walls in `rooms_box.py` `KIND`: the Farm a piece of land with a chest-high fence in the tier's color, the Port a piece of cave whose rock has it, the Prison dull paint and no gold (a dungeon is never luxurious, 3206). A carpet is drawn only where the table names one (Library 4). Haiku: no serious fault; weakest: Port 1 and 2 (a cove, a boatyard) and Prison 1 (a pen) read less at a glance; tiers 2 and 3 close in richness in Farm, Library, Bathhouse.

**Round 4, from the rooms' table: the Brewery, accepted (point 3235).** `rooms_box.py <Building ..>` writes one prompt a building out of its four accepted rows (space, big things, three small ones; carpets, rugs and curtains left out) with the tier's color on the upper walls; `./draw.sh room-<id> 1024x1024 <E-0675 tu-smithy-1.png>` (the smithy only for the style). The Brewery, first try, 102 s: every row's things there but the round wall of tier 2; green and blue read at once; no carpet. Two takes from a shortened row were drawn just before it and not shown (`raw/pics/old/box-*`).

**Round 3, tiers 2 and 3 told apart.** The room as a box is picked (point 3233). `walls.py`, three ways, one try each: 1 (`f`) stronger materials, warm round fieldstone in timber against cold smooth blue-grey blocks; 2 (`g`) the same and the outline grows, low, square, tall and pointed, tallest; 3 (`h`) the tier's color as paint and cloth on the walls. Color distance of the upper halves (Lab) between tiers 2 and 3: 12.7 before, now 38, 32 and 32. Tiers 1 and 2 are now the nearest pair: 10, 5 (their outlines differ) and 10.

**Round 2, five shapes of the Brewery** ("can you demo several options. eg one without the buildings, one shaped like a room instaed of building, etc"). `options.py` writes the prompts, same style words and reference: A the building (round 1), B no building, only its things on a piece of ground, C the room as an open box, D the room from the front, 2:1 like the fort's rooms (3:2 sheet), E the main thing alone. One try each, 67 to 97 s. Haiku: all in the accepted style; tier 3 barely richer than 2 in B, 2 than 1 in D and E; no holes from the cutting.

**Round 1, the Brewery.** First try. Haiku beside the smithy's and the tavern's sheets: "same set"; the copper a little shinier, the details a little denser; no people or letters, nothing cut off, each tier richer.

**Next:** nothing here. Tiers 5 and 6 wait for their upgrades (point 2444).
