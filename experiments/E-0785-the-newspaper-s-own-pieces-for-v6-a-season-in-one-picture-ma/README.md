---
id: E-0785
title: The newspaper's own pieces for v6: a season in one picture (masthead and the calendar's four weeks), printer's ink, the cellar of old papers, the report's digits
date: 2027-01-01
status: done
type: lab
question: Can the newspaper's own pieces be drawn on Codex as sheets and cut by a script, so that none is cut out of a concept picture?
verdict: Yes. Eleven sheets, each drawn once, gave ten large pictures and 27 small pieces; a season's masthead and calendar band come from one picture, so they match.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The newspaper, the report, the old papers and the calendar need pieces of their own (v6-work 6.8), and nothing may be cut out of a concept picture (point 4191). Can one drawing hold what belongs together, so that it matches?

## Setup

- Codex subscription, one picture a sheet, by the designer's words on interface pieces (point 4134; `art-table.json`, `art-gate.mjs`).
- `seasons.py` writes the four season prompts, `prompts/` holds all eleven, `draw.sh <name>` draws one (`SHAPE=` wide or tall), `all.sh` draws what is missing in two chains, `cut.py` cuts everything; `cut_year.py` the year's page, `cut_report.py` the report's (its dividers and woodcuts are those of E-0669 and E-0690, accepted before, and four dividers drawn here).
- Haiku looked at every sheet and at the cut pieces on cream paper.

## Result

- 40 to 60 seconds a sheet, none drawn twice.
- **Large, loaded when seen:** `/mnt/work/airaider/assets/v6/paper-screens/`, in the game `paper/screens/<name>`: `spring-title`, `spring-weeks` and the same of the other seasons, `cellar`, `cellar-sunrise` (`sunrise` is only its source).
- **Small, always there:** `v6/apps/game/Kit/printed/`: `ink`, `hand`, `stamp`; `scribe-week`, `scribe-0` to `-9`; `sign`, `pennant`, `parchment`, `medallion`, `plate`, `disc`, `ribbon-blue`, `ribbon-cream`; `old-paper-year`, `old-paper`, `cat`.
- **The cellar:** its four rows were drawn 185, 163, 137 and 149 points high. `cellar.py` makes them equal and blends the carved sunrise into the board of a second picture (`cellar-sunrise`), for while a year still runs; the feather and the lantern stay before it. Where the slots lie is in `OldPapersPage.cs`.
- **The calendar band:** the great tree takes the first 16%, each of the four weeks an equal quarter of the rest.
- Small faults that stay: the fort on the sunrise has a square tower; the cat's back is close to the sheet's edge.

- **What is still drawn by the code and is to be drawn** (point 4337): [PIECES.md](PIECES.md); folder 4 draws it together with folder 5's list in E-0783.

## Verdict

Draw what belongs together as one picture with white between, and cut it by script. A new piece in `Kit/printed` needs an `.import` file with `importer="image"`, like its neighbours.
