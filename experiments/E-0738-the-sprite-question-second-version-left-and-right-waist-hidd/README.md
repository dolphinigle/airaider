---
id: E-0738
title: "The sprite question, second version: left and right, waist, hidden points, work contact, throw and spell starts, others, eyes"
date: 2026-12-29
status: running
type: lab
question: Can one Haiku call a row still read a merc's or thrall's sheet when it is also asked for what the designer added in D-1103 point 3758, and is anything else worth asking?
verdict:
decisions: [D-1103]
commit:
---

## Question

Every sheet gets one look, so the question must be complete before the bulk read (E-0737, paused). D-1103 point 3758: left and right as seen in the picture, waist, "hidden" as an answer, where the work happens and what flies off, in front or behind, a weapon changing hands, others in the picture, the eyes, where a throw or a spell leaves.

## Setup

- `question.py`: the words, a different set for each of the three rows; the plain names are turned into tools/fx-read.py's old ones and back in this one file.
- `fxlib.py`, `cuts.py`, `read.py`, `pairs.py`: E-0737's, changed only where the question needs it. Hidden points stay out of `points` (a guess for the breathing is kept apart in `guess`). Trails are made for the main and the off thing apart: two alike swords used to share one start.
- `pilot.json`: E-0737's 20 people and 10 more who throw, cast, spit, fight with two weapons or tend somebody. `python3 -B read.py pilot`, then `build`, `overlay`.
- **The pose texts read for more points** (the designer's idea): one reader takes every 12th person (518 of 6,212, `raw/pose-sample.txt`) and counts each find over all (`raw/pose-all.txt`); its report is `raw/pose-read-report.md`.

## Result

- **Three people through the new question:** 9 calls, all answered; a work spot with sparks for the smith, a throw spot for both throwers. Not judged for place yet.
- **The pose texts, read (29 December 2026):** [the report](pose-read-report.md): eight additions, nine wordings that go wrong, four things to drop. The additions are proposed to the designer; the wordings and drops are Claude's to apply.

- **Twelve people through the question with the additions** (`ex.py`, 36 calls, all answered): a sword's end on the floor, a jug's mouth, shut eyes, stone chips where an axe butt hits, suds under a brush, all marked. Weak: the foot of the thing worked at was not the same spot in both pictures on 1 of 7 (the melon, then the block), and it slid by 2% of the height or less on 5 of 7 already. The three before are in `raw/v2` (first wording).
- Shown to the designer as moving pictures: the first tab of [One pass over all art](https://claude.ai/artifact/Yc45oLY33J6fromo2o8tMC) (source `docs/design/effect-points-page/`).

## Next

The designer picks from the additions; then the question is finished and the 30 of `pilot.json` are read once.
