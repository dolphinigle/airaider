---
id: E-0650
title: "Opening an unknown: the hooded stranger and the covered cage, a playable mock"
date: 2026-12-24
status: running
type: lab
question: How is an unknown recruit or captive uncovered in v6, using only the splash and the sprite?
verdict:
decisions: [D-1103]
commit:
---

## Question

D-1103 point 2220: under a cover is the idea for v5's "ticket"; the reveal may only use art the game has (the splash, opaque, so framed; the sprite, cut out); the cover must not tell man from woman; opening comes before loot.

## Setup

- **The art that serves every unit,** drawn once: `compose.py` (the cloak worn, flying, fallen; the cage covered, open, its cloth flying; the fort's gatehouse and the prison's arrival hall, both empty). `covers.py` keys the magenta, splits the sheets and dyes the blue trim in the five rarity colours, so one drawing serves all.
- **The people** are real v6 art: the splashes, and the first sheets of folder 4's sprite run (`cut.py`, E-0646's cutter pointed at copies in `raw/sheets`). Recruits: a woman and a man each way (Meera, Bertold, Vashti, Silvan); captives Radek, Amara, Zugra. Names, lines and numbers are *Claude's* examples.
- `mock/` plays it (`index.html`): **A** on the spot (the person stands where the cover stood, the splash a small framed picture), **B** the big picture (the cloth sweeps over the screen and falls from the splash, large), **C** in a row (all uncovered in place, one at a time or all, the picked one in a band below). `mock/shot.cjs <out> <A|B|C>` shoots every state and lists overlaps.
- What shows before opening, from v5's shelf: the star and the promised skill. After: name, level, stars, skills, attributes, the line, rooms or pens free, the weeks they wait, Hire and Dismiss, Keep and Let go.

## Result

The mock runs in all states with no page errors.
