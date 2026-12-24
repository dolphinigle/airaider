---
id: E-0658
title: "The one functional read of the v6 merc and thrall sheets: height, effect points and bending points"
date: 2026-12-25
status: running
type: lab
question: Can one Haiku read a row of the sheet give the height, the effect points and the bending points of all 1,189 drawn v6 sheets, well enough to use without a look at each?
verdict:
decisions: [D-1103]
commit:
---

## Question

The designer, 2026-12-25: "btw we have spare token today, so please do the particles / height checking on the merc/thrall sprites that we have so far" and "do it as background". The v6 game needs, for each sheet of E-0646, pixels per centimetre, the points `tools/fx-read.py` gives (body, held things, the sprite's own particle sources, swing arcs) and the bending points of E-0634 (crown, shoulders, feet, loose and standing things). Known accuracy to match: 11 to 32 px median on a figure of 430 (E-0634). Clearly worse on about twenty sheets, and the bulk run is not done.

## Setup

- `cuts.py`: each sheet keyed once with v5's magenta key, cells by the cyan lines as drawn (E-0646 `page/cut.py`'s way); `fx/cut/<sheet>.png` is the whole sheet with a clear background, the `.json` beside it the box of each picture.
- `fxlib.py`, `read.py`: one Haiku call for each row of the sheet (5, 5 and 4 pictures), about 1.15 MP, on one ruler for the whole picture; the answer is in **pixels of the picture**, not in tenths of a cell. `fx-read.py`'s prompt with E-0634's bending points, patched in, not edited. The hint is the row's name and gear and the sentence each picture was drawn from (E-0646). The first call also reads the height: the idle 700 px tall on its own ruler. At most 3 calls at once, `claude` CLI, model haiku, effort low.
- Answers stay in `fx/raw`; `read.py build` turns them into data by code only, so a better rule needs no new read. Every point is `read`, `moved` (onto the figure when 2 to 6% off it; the soles of the walk, and of feet on the ground, from the pixels, as in E-0634), `fallback` (from the outline) or `failed`; a part that cannot be seen is in `hidden`.
- **Height:** v5's read and check (`docs/design/unit-redraw.md` step 8). A read that check throws away is kept when the crown point of the other picture says the same (hats, horns, a raised weapon). An idle that sits, or is drawn at another size than the rest (outside 0.88 to 1.12), takes the size of talk and the two steps; the idle's own number stays in `idle_px_per_cm`.
- `bench.py` (against E-0634's corrected points), `again.py` (sheets read twice), `judge.py` (a Haiku reader on pictures with the points drawn as numbered dots, one dot in five moved on purpose), `stats.py` (the counts and `fx/failed.json`). `pilot.json`: the 21 pilot sheets.
- All pictures and data: `/mnt/work/airaider-splash/pages/fx/`.

## Result

**Before the pilot,** three sheets with corrected points (E-0634; 24 pictures, figure about 430 px):

| Way | Median miss | Worst tenth | Seconds a call |
|---|---|---|---|
| 4 pictures a call, effort low | 18.7 and 19.5 px (two runs) | 52, 50 | 17, 19 |
| 4 pictures, effort medium | 21.4 px | 50 | 26 |
| 8 pictures, effort low | 24.9 px | 56 | 24 |

By part (4 a call): hands 13, feet 13, tool ends 13, crown 17, chest 20, shoulders 24, head 25, neck 27, belt 35. Part of it is a fixed difference of meaning (the head's centre is not the face's centre): without it 13 to 15 px for head, crown and neck, 17 chest, 21 to 28 belt and shoulders.

**The ruler of the height read counts the picture's own pixels now.** With v5's ruler (the sprite's pixels, picture twice as large) Haiku gave the feet in picture pixels on 6 of the first 13 sheets.
