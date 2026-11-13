---
id: E-0201
title: Tile and slot prices by budget: one quick bench against main (D-0554)
date: 2026-11-13
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do D-0554's budgeted tile and slot prices plus D-0555's 2 starting tiles keep the opening and pacing of main, with no gold wall?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0554, D-0555]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0549's tile and slot prices were placeholders (a tile 20 g x 1.25 at every tier, a slot copy x1.5). D-0554 prices them by a paper
budget against the median gold income by week band (the last bench: weeks 1-10 94 g a week, 11-30 283, 31-60 691, 61-90 1044, 91-120
948): tile gold by the building's Build tier (25 / 80 / 200 / 400 g), x1.2 a tile bought; a slot copy x1.8. D-0555 (the designer) starts
every tiled building with 2 tiles instead of 3, so the opening buys its third tile. The bench only catches stalls and walls: would a
later first rung, a deep gold wall in the opening, or tiles and slots eating most of the gold change our minds?

## Setup

Worktree `code/tile-price` on main 3c5806c5. `cd v5 && npm run -s cli -- bench --quick --baseline main` (seeds 1-2 x 60, then seed 1 x
120; the main baseline from the bench cache), once, inside the heavy lock. Normal player, AI off. Output: `raw/bench.txt`.
