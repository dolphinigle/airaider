---
id: E-0193
title: Automatic level-ups bench
date: 2026-11-11
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With level-ups automatic at End week (D-0544) and the auto-player's level-up click deleted, do seeds 1-8 x 120 (normal player, AI off) keep rungs at week 120 within 10% of main 7aac1da9 on at least 6 of 8 seeds, deaths per 100 weeks within 0.5, the first rung in weeks 2-4 on at least 6 of 8, 0 Food/Drink leaves and a Morale gate share by band no worse, and how much does the wage bill move?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0544]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/auto-levelup (from main 2ff511df; baseline main 7aac1da9)
---

## Question

The designer (2026-11-11): "level up should be automatic". D-0544 levels every unit that can at End week, after wages, through the click's own code, and the auto-player's level-up habit goes. The auto-player already clicked every legal level-up first thing in planning, so the game should barely move: the level-up lands the same week in effect and the new wage starts the same week.

Changes my mind: rungs at week 120 outside 10% of main on 3+ of 8 seeds; deaths per 100 weeks more than 0.5 above main; the first rung outside weeks 2-4 on 3+ seeds; any Food/Drink leave; a band's Morale gate share worse than main's; a crash, STUCK or NaN.

## Setup

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
