---
id: E-0137
title: B2 boosts as an investment: buy a boost that pays back within 10 weeks past the goal's gold (habit), normal seeds 1-4 x 120
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: If the auto-player buys an output boost that pays back within 10 weeks even when the gold is the top goal's (an investment, HABITS.boostFreePayback 10), do boosts become a real sink (D-0453 "its a key gold sink") without costing rungs or the opening?
verdict: "No: boosts bought past the goal's gold double their share (1% to 2% of spend, 43 copies against 20 over 4 seeds) but cost rungs (40 41 41 42 to 39 33 39 42; seed 2 -8) and quest pay (728 to 686 a week): the goal's gold is worth more than a 10-week return. Habit removed; boosts stay the leftover sink."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0132/E-0135: boosts take 1% of home spend, 0 copies on seeds 1 and 7, because `boostAct` keeps the top goal's gold and the goal is short of gold in 77% of weeks. The designer called the boost "a key gold sink" (D-0453); a real player reading "+20% water, pays back in 6 weeks" on the Research outline's payback-sorted sink list (D-0462) buys it. If rungs by week 120 fall on 2+ of 4 seeds, or the first rung or the opening's ration makers come later, the habit is wrong (gold for the goal is worth more than the return) and boosts stay the leftover sink; if boosts rise to a few % of spend with rungs level or up, keep it and size the curve on it.

## Setup

E-0135's tree plus the habit knob `HABITS.boostFreePayback` (policy.ts `boostAct`: a boost within that payback keeps the reserve, the ration base's gold and 4 weeks of wages, not the goal's gold; 0 is off and reproduces E-0135). E-0135's `diag-bench.ts` copy (HABITS_SET env): `HABITS_SET='{"boostFreePayback":10}' DIAG_OUT=raw/n4-bfp10.json npx tsx ../experiments/E-0135-…/diag-bench.ts --seeds 4 --weeks 120`. Baseline: E-0135 seeds 1-4.

## Result

`raw/n4-bfp10.txt|json` against E-0135 seeds 1-4 (`SEEDS=1,2,3,4 node key.mjs`):

| metric | E-0135 seeds 1-4 | boostFreePayback 10 |
|---|---|---|
| boosts copies by seed (gold) | 0 7 4 9 (2,223 g) | 15 13 6 9 (5,219 g) |
| boost share of spend | 1% | 2% |
| rungs by week 120 | 40 41 41 42 | 39 33 39 42 |
| quest pay a week | 728 | 686 |
| currency top share | 60 43 48 58% | 57 44 51 58% |
| idle gold (>2000, goal not short) | 1% | 1% |
| deaths | 10 | 15 |
| starting roster alive | 6/12 | 5/12 |

First rungs unchanged (weeks 4 4 10 9).

## Verdict

Pulling gold from the goal into boosts slows the ladder: the boost is a return on goods the base already makes enough of (its payback counts capped output only), while the goal is the next rung. The auto-player keeps the goal's gold (no habit change; the knob was removed). The boosts remain what D-0453 asks of them: an endless sink for gold the goal does not need (idle gold 1-2%), not mandatory.

## Next

The boost curve stays as built (D-0476).
