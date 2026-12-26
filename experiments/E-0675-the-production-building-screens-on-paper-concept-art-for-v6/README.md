---
id: E-0675
title: "The production building screens on paper: concept art for v6"
date: 2026-12-26
status: running
type: lab
question: "Which paper layout suits the production buildings' screen, for a farm with 12 tiles?"
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer likes the Embassy's paper look and wants the production buildings in a similar one (points 2623, 2628). An earlier try, the accepted screen with its panels turned to paper by code (E-0670 round 4), was "ugly", and the dark one stayed (point 2576). So this time the layout is open and the pictures are drawn whole. The designer's pick settles it.

## Setup

What the screen shows is settled (E-0642, points 2174 to 2210): the crew, the sum, the toggles, Auto, the tiles, the goods, the upgrades. `screens.py` writes the prompts, `run.sh jobs1.txt` draws them on Codex (`draw.sh`). References: the accepted farm (facts), the end of the week on paper (paper, ink, icons, unit cards), the unit page, the Embassy round 2 `f2-b`.

**Round 1, the farm in week 25, two tries each:** `a` like the Embassy (workers left, the painting over a sheet in the middle, tiles and goods right); `b` the room over the whole screen, three papers on it (the accepted layout); `c` like the unit page (a tall painting, a printed strip, one great sheet); `d` like the end of the week (a sheet for each subject).

## Result

**Round 1 is on the page:** https://claude.ai/artifact/CMWHd7V4Efbg74k4gDsgqP (slug `5bf172fc-92b4-4766-8a69-9e338ad790a2`; `pick.json` says what is shown, `page.py` builds `raw/page/`). Two tries of each layout, about 2 to 3 minutes a picture on Codex. The small numbers are still being copied out blind from enlarged crops. The designer: "just do farm", so no smithy until a layout is picked. Waits for the pick.
