---
id: E-0803
title: Three more homes for each of the nine factions, so that the Embassy has four backdrops each
date: 2027-01-02
status: running
type: lab
question: What are three more homes for each of the nine factions, as grand as the accepted one, so that the Embassy has four backdrops each?
verdict:
decisions: [D-1103]
commit:
---

## Question

Point 4490: "pls spawn subagent to make each faction has four possible faction backdrops instead of always one. ensure it uses the same procedure, then put the thing as proposal in aritfact". Point 4491: "the concept: all of them should be similarly GRAND btw".

## Setup

- **The same way as the nine** (E-0725 rounds 3 to 21): Codex on the subscription, 1536 x 1024, painted from words; only the faction's logo on grey attached, optional and "never force it" (points 3554, 3555), none for the Empire (`home-empire-20`); the events' style block; the right third quiet; painted again from scratch, never edited (point 3563).
- **Files:** `table.py` holds the 27 rows (concept, art concept, what makes it grand, view, light, the quiet third) and writes `table.json`, `art-table.json` (a pilot of 27, point 4490) and `prompts/`. `draw.py` paints (2 at a time), `look.py` asks Haiku, `page.py` and `page.html` make the page in `airaider-data/faction-backdrops/`.
- **The table, *Claude's*:** all 27 written side by side. The first draft had humble places (river quarter, shipyard, quay, courtyard); eleven were replaced after point 4491. A fresh Opus reader then read the rows beside the nine; its faults in 17 rows are mended (two halls too alike, quiet thirds that were not quiet, clever likenesses a painter would paint). A second fresh reader read the 17 again: five more faults of view or quiet third mended, twelve rows fine.
- The designer has not seen the table: it is shown with the pictures, as a proposal.

## Result

Nothing is drawn yet (quiet hour).
