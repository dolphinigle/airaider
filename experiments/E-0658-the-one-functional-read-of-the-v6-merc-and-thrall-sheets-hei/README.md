---
id: E-0658
title: "The one functional read of the v6 merc and thrall sheets: height, effect points and bending points"
date: 2026-12-25
status: running
type: lab
question: Can one Haiku read a row of the sheet give the height, the effect points and the bending points of all 1,189 drawn v6 sheets, well enough to use without a look at each?
verdict: 'Yes: all 1,189 sheets have a height and points for all 14 pictures; points lie about 19 px from the corrected ones on a figure of 430, heights repeat within 3%, and a reader finds 6% of the points on the wrong part, mostly the front shoulder.'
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

**The pilot, 21 sheets** (`pilot.json`). Seven of them read twice: points 11 px apart in the middle (figure of 430; worst tenth 31), heights within 1.4%. The reader on 84 pictures: 92% of 854 points on their part or beside it, 8% off; of the dots moved on purpose it called 87% off. Passed; the prompt stayed as it was.

**The bulk run, 2026-12-25 02:44 to 08:55:** 3,504 calls, 19 seconds a sheet at three at once, 19 answers asked for again (broken JSON), no usage limit met. 52 rows with three or more points failed or made up were read once more (`mend.py`): 39 came better, 219 such points became 86. About $10.50 at list price, on the subscription.

| 1,189 sheets (811 mercs, 378 thralls) | |
|---|---|
| Height from the idle | 1,099 (42 of them thrown away by v5's check and kept because the crown point agrees: a peacock's tail, a bowl on the head, a parasol) |
| Height from talk and the walk | 89 (23 idles sit or squat, 66 are drawn at another size than the rest, mostly smaller so that something big fits) |
| Height from the crown point | 1 |
| Height from the bare outline | 0 |
| Pixels per cm | 1.23 to 2.03, middle 1.64; head to sole 292 px in the middle |
| Points head, neck, chest, belt, crown, ground made up by code | 349 of 99,876 (belt 170, ground 75, chest 61); two in five in the rest picture |
| Held things | 12,778 good, 11 failed |
| Swing arcs | 1,806, of which 1,194 through a point that was read, the others round the hand |
| Loose things, pictures with standing things, particle sources | 21,880, 2,447, 2,114 |

**Checked after the bulk run, on sheets drawn at random:**

- Read twice (18 sheets): points 11 px apart in the middle, worst tenth 33; heights 0 to 2.7% apart, 1.3% in the middle. The held thing has the same shape name in both reads in 168 of 214 cases (fist or thrown thing, staff or haft).
- The reader on 144 pictures (48 sheets): of 1,395 points 75% on, 19% beside, **6% off** (moved on purpose: 88% called off). Best: head, crown, feet (0 to 2% off). Worst: the **front shoulder, 25% off** (behind a raised arm or a held thing it lands on the forearm or the chest), then tool ends 11%, shoulderB and handB 9%. Neck and mouth are often a little beside (41 and 39%).
- By picture: idle 0% off, walk 2%, angry and surprised 3%; attack, celebrate and rest 10%. By people 4 to 9%, mercs 6 and thralls 7%: no kind stands out.
- Particle sources (`sources.py`, 45 boxes): 35 right, 5 partly, 5 wrong; 15 of 15 boxes put elsewhere were seen.
- The height read against the crown point of the other picture: 1.6% of the figure apart in the middle, nine in ten within 5%.

**The data** (`/mnt/work/airaider-splash/pages/fx/`): `data/<sheet>.json` and all of them in `points.json`; `failed.json` lists the 301 sheets with a height not from the idle (90), a body point made up or failed (233) or a held thing that failed (10); `raw/` the answers, `cut/` the keyed sheets, `overlay/` six sheets with the points drawn, `judge/` the readers' pictures. In a sheet's file: `px_per_cm`, `height`, `frames.<picture>` with `at` (its top left in the sheet), `size`, `points`, `how` (read, moved, fallback, failed), `hidden`, `items` (with `ok`, `from`, `glow`), `loose`, `still`, `sources`, `anchor` (body middle, ground), and `arcs`. Points are pixels of the picture's own box (add `at` for the sheet); only `sources` are shares of the box, as in `fx-read.py`. An arc is in the second picture's pixels, the first one laid over it by the anchors. `handF` is always the hand further right, not the one nearer to us.

## Verdict

Good enough to use without a look at each; a bend that needs the front shoulder should take it with care (between neck and hand). Pixels of one ruler over the whole picture work better than tenths of each cell, and one row of the sheet a call better than eight pictures.

## Next

`failed.json` for whoever builds the v6 import. The splashes and enemy sheets are not covered. The near and the far limb are not told apart (E-0634's engine takes them from the walk's order).
