---
id: E-0361
title: Goods build: one tile per recipe, the new goods and need rows, thralls' basics
date: 2026-11-17
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the reworked goods table (D-0871 to D-0904: one tile per recipe, unit work per recipe, mushrooms, clay at the Work Yard, salt at tier 3, gloves, fragrance, roast, the new need and dread rows, thralls' five basics) built, does the game still feed its mercs, keep Morale reachable and run every new good, against E-0357 and E-0360?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer reworked the goods table in `docs/production-chains.html` (D-0871 to D-0904). The goods build ports it and builds its rules: a good with several recipes at a building is several tile picks (D-0871), a tile's unit work is its tier frame less its own recipe's inputs (D-0894), thralls draw the five basics as an always-on ration (D-0903). Check level: rule + economy, one quick bench (seeds 1-2 x 60, seed 1 x 120), the default and the thrall company (`HABITS.thralls=many`), against E-0357 (h2 and the decay rounds) and E-0360 (w1). No tuning: a re-budget of the whole game comes next, by a separate balancer. What would change our minds: a hungry week or a merc leaving over Food or Drink; a good nobody makes or a recipe tile that never runs; Morale-walled share well above E-0357's 7-19%; salt drawn faster than it is made (a wall on bread, cheese and Hygiene's bath salts); Hygiene tier 2 never drawn before the Mine.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
