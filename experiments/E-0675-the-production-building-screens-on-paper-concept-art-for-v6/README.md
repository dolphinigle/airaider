---
id: E-0675
title: "The production building screens on paper: concept art for v6"
date: 2026-12-26
status: done
type: lab
question: "Which paper layout suits the production buildings' screen, for a farm with 12 tiles?"
verdict: "The room free at the left, the workers on a sheet along the bottom, one great sheet with a faint woodcut at the right: the new interface of the production buildings, held by a farm of 12 tiles and a smithy of 36."
decisions: [D-1103]
commit:
---

## Question

The designer likes the Embassy's paper look and wants the production buildings in a similar one (points 2623, 2628). An earlier try, the accepted screen with its panels turned to paper by code (E-0670 round 4), was "ugly", and the dark one stayed (point 2576). So this time the layout is open and the pictures are drawn whole. The designer's pick settles it.

## Setup

What the screen shows is settled (E-0642, points 2174 to 2210): the crew, the sum, the toggles, Auto, the tiles, the goods, the upgrades. `screens.py` writes the prompts, `run.sh jobs1.txt` draws them on Codex (`draw.sh`). References: the accepted farm (facts), the end of the week on paper (paper, ink, icons, unit cards), the unit page, the Embassy round 2 `f2-b`.

**Round 1, the farm in week 25, two tries each:** `a` like the Embassy (workers left, the painting over a sheet in the middle, tiles and goods right); `b` the room over the whole screen, three papers on it (the accepted layout); `c` like the unit page (a tall painting, a printed strip, one great sheet); `d` like the end of the week (a sheet for each subject).

## Result

**Round 1 is on the page:** https://claude.ai/artifact/CMWHd7V4Efbg74k4gDsgqP (slug `5bf172fc-92b4-4766-8a69-9e338ad790a2`; `pick.json` says what is shown, `page.py` builds `raw/page/`). Two tries of each layout, about 2 to 3 minutes a picture on Codex. Copied out blind from enlarged crops: `a` and `d` right in every number; `b` has 15 tiles for 12; `c-2` says "+70%" twice. The designer: "just do farm", so no smithy.

**The designer on round 1 (points 2633, 2634):** the real tier 1 Farm in place of the drawn one; layout `c`, its sheet smaller, the workers along the bottom, the left free; the same frame for every building.

**Round 2, the farm as a working screen** (`mock/play/farm.html`, `#ups`; `mock/assets.py` builds its pictures first, `node mock/look.cjs` checks): the room 1150 x 790 of 1920 x 1080, the strip 56, the sheet 716 (37% of the screen, before 60%), the workers' paper along the bottom. The great sheet is the unit page's own paper; the workers' sheet (`pl-main-2`), the strip (`st-farm`, the first of three) and the woodcut (`wc-farm`) are drawn for it on Codex (`plates.py`, `jobs2.txt`, `jobs3.txt`). Drawing only blank papers and setting the facts by code keeps every number right and the frame the same from building to building. Facts and sums: the accepted farm of week 25 (tier 3; its picture is tier 1's, the only tier drawn). Works: workers and fertilizers on and off, a good then its fields, buying a field, upgrades. "Auto" only switches.

**Round 3, the Upgrades tab with grand tier pictures** (points 2636, 2637, 2638; `tiers.py`, `jobs4.txt`, six sheets on Codex, 1536 x 1024, the farm's six tiers a sheet; contents from E-0648 `tiers.txt`). A row a tier, I at the top; the next tier's row is 370 px high with a 352 px picture, name and price, the rest share what is left. V shows from IV, VI from V. `farm.html#ups-<a|b|c>-<1..6>`; `mock/ups.cjs` finds nothing out of place in all 18. Kinds: `a` a gateway of the tier's material, `b` a crest with tools and harvest, `c` the whole farm as an island. Haiku: all six tiers right in each, no people or letters; `b` 8, `a` and `c` 7 of 10; in `a` tier 4's timber frame is near tier 2's. Shown: a-1, b-2, c-2. *Made up:* prices of V and VI (one blueprint), no other upgrades there yet.

**Round 4** (points 2641 to 2643): kind `c` picked; the workers' cards 134 x 182 px (were 180 x 292; the accepted screens' are 12 to 19% of the height, Haiku's measure), the room 894 px high (was 790); the carved strip in the tier's colour (`strip-t1..6`, ground recoloured by code, wheat cream), the tier banners in the rarity colours, here and in E-0667. `look.cjs`, `ups.cjs` clean; Haiku: faces whole, six colours clearly apart.

**The farm is accepted as concept art (point 2645)**, its woodcut toned down from 42% to 27%, the crew's from 30% to 20%. Pictures: `docs/img/concept-art/screens/building-1-farm.jpg`, `building-2-farm-upgrades.jpg`, `building-2-farm-upgrades-tier-v.jpg`; notes for the builder: concept-art.md, "The building screen on paper".

**Round 5, the smithy in the same frame** ("try the smithy too"; `farm.html#smithy`, `#smithy-ups-c-<tier>`; `smithy.py` writes its prompts, `jobs5.txt`, `jobs6.txt`; `node mock/look.cjs smithy`, `mock/ups.cjs smithy`): week 80, tier IV, the accepted smithy of E-0642 with its own data and sum (33 work x 2.9 = 96, every good's change equal to its engine's). 36 tiles in eight columns of 75 px, each with a 34 px icon of its good at the top left (the designer: "can you add small icons to the tiles to indicate what it produces"), the blocked ones red-rimmed with what is missing (a skill of 10, hardwood); three toggles side by side, the strength on one button that steps through; nine goods in three columns, the six inputs under them. its own strip and six tiers, the pilot of an indoor building for FT-136: an open-fronted house on its island.

**Round 6, the workers at the left** (the designer: "ok try this: put the worker faces on the left instead, without background paper (so just floating worker slots). the image just goes all the way to the obtotm"): the cards float in a column at x 24, five of them fill the height; the room is 1156 x 1080, its crop moved right (81%) so that the smithy's bellows and the farm's barrel are whole. **Turned down: "bottom is better".**

## Verdict

**Accepted as the new interface of the production buildings (point 2649):** the workers along the bottom, as in round 5. Saved with notes for the builder in concept-art.md, "The production buildings on paper". The other kinds of building (Morale, Prestige, prison, Embassy and so on) still have to be set into the frame; the Embassy waits in E-0673.

**Lesson:** a screen of data is best concept-arted as a working page: drawn blank papers, woodcuts and icons with the facts set by code. No number was ever wrong, a layout was changed in minutes, and the second building showed at once where the frame gets tight.

**After the verdict (point 2656):** gold and Prestige taken off the sheet; the game's top bar on paper above (68 px), the close button at the end of the tabs. Pictures saved again. Page version `1798260498-f087`.

**Clean-cut paper and new top bars (point 2662):** the workers' sheet is cut straight with a printed double line; the torn top bar was turned down, three new ones wait in E-0673. The saved pictures still show the torn paper: save them again once a bar is picked.

**The Upgrades tab shows materials since 2026-12-26 (D-1103 point 2754):** `ups.js`, `costs.js` and `art-mats.js` in `mock/play/` are copies; the originals and the how are in E-0678.
