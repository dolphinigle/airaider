---
id: E-0678
title: "The inside-building screens in the paper frame: the Tavern first (concept art for v6)"
date: 2026-12-26
status: running
type: lab
question: "How does each kind of building without tiles look in the accepted paper frame, starting with the Tavern?"
verdict:
decisions: [D-1103]
commit:
---

## Question

FT-138 (point 2682): every inside-building screen redone in the frame of E-0675, each with its own wood carving. The designer: "yes go ahead start with the tavern." The other Morale buildings follow its layout, so it comes first; the designer's word settles it.

## Setup

`python3 mock/assets.py` builds the pictures and takes the frame's look out of E-0675 `farm.html`; `mock/play/inside.html` is the screen (`#1` to `#6` a tier, `#ups-<tier>`, `#card`); `node mock/look.cjs [hash ...]` checks for overlaps and saves `raw/look/`; `python3 page.py` builds the page.

What it shows is settled: the accepted Tavern (E-0642, point 2202: ten drinks, on, off, run out, for sale, locked; a barkeep and a free place), a good's states and its card with the faces from the Morale screen (E-0667), the frame, the crew and the upgrades from the farm (points 2649 to 2723).

**Drawn new: nothing.** Rooms: I to IV the accepted ones of E-0648 (point 2603), V and VI the older ones. Woodcut: the week's Morale one (E-0669 `dr-w-mood.png`). **Standing in until drawn:** the upgrades show the room at each tier instead of the grand islands (FT-136).

*Claude's, to be judged:* a row a tier with a plate a drink, its switch on the plate, a press on it opens who drinks it; from tier IV on, when V and VI show, the plates lie flat. *In the pictures only:* the drinks of V and VI are stand-ins, stocks are one example.

**Proposed before any drawing (point 2671):** the strips six buildings a sheet of 1536 x 1024, about 110 px each (they show at 56, at 4K 112), about nine sheets for 50 buildings, on Codex, no money, 2 to 3 minutes each; first one sheet with the Tavern on it.

## Result

Page: https://claude.ai/artifact/QhN3CKJTHWHBNWGqUVxEfh (slug `bfe4e7ae-f370-48a9-84e3-c018a86c2850`). Overlap check clean on all tiers; Haiku read every plate right, the states clear, "none left" the least so.

**The Tavern is accepted (point 2728):** "looks good … go ahead and make everything"; then "dont make the others. fix the top bar first". Agreed with it: the strips' sheets and the Tavern's islands, both 1536 x 1024.

**The carved strips of all buildings (point 2732), accepted with the Tavern (point 2736: "the wood carvings look good, tavern looks good"):** 50 new ones on nine sheets of 1536 x 1024, Codex, no money, 67 to 87 seconds each; what each shows is in `strips.py` (Claude's choice). `python3 strips.py` writes the prompts; `./draw.sh sheet-N 1536x1024 ../../docs/img/concept-art/merc/strips/strip-merc.webp`; `python3 cut.py N` cuts each to one repeat, 112 px wide, in the six tier colours (`raw/strips/<building>-t<1..6>.webp`); `looks.py N` makes the pictures to check (size on screen; the join); `carvings.py` the page. Haiku, at the size on screen and without the names, knew what every strip shows and saw no joins; two redrawn on sheet 10: the torture chamber's spiked wheel looked like a ship's, the captive yard was thin. Farm, smithy and Embassy keep theirs. The Tavern's screen has its own now.

## Next

The Dormitory with its Rooms tab ("do the next room"), then the other buildings of FT-138 (contents: E-0642 `mock/rooms.js`; names: E-0648 `tiers.txt`); the Tavern's six islands, one sheet of 1536 x 1024, already allowed (point 2728).
