---
id: E-0141
title: B2 late gold sink: boost price growth 1.25 to 1.15, normal seeds 1-3 x 240
date: 2026-11-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a gentler boost price growth (P.base.boost.growth 1.25 to 1.15, D-0476's first lever) take the late idle gold of E-0140 (16% of seed-weeks after week 120) into boosts without costing rungs?
verdict: "No: idle gold 16% to 13% of seed-weeks, but only because the runs diverged (seed 1's quest gold fell 954 to 552 a week and it walled on gold 81%; seed 2 now idles 27 of weeks 211-240 after 53 boosts, 9,707 g); rungs 160 to 158. A cheaper boost is not the late sink: it adds output the base cannot use, while the late buys wait on goods. growth stays 1.25 (D-0476)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 83930975
---

## Question

E-0140: after week 120 gold idles behind goods walls and on a finished base behind nothing (seed 3: 28 of weeks 211-240), boosts 1-3% of spend; the auto-player buys a boost only from gold the goal does not need and only while it pays back within 30 weeks on used output, so cheaper later copies stay under that payback longer. If idle gold stays over 10% the boost is not the late sink (it pays only on output the base can use, and a finished base uses little more), and the late sink becomes a designer question; if rungs fall on 2 of 3 seeds, reject.

## Setup

Commit 83930975, AI off, E-0132's `diag-bench.ts --seeds 3 --weeks 240 --set base.boost.growth=1.15`. Baseline E-0140.

## Result

`raw/g115-3x240.*` against E-0140:

| metric | E-0140 (1.25) | growth 1.15 |
|---|---|---|
| rungs by week 240 | 48 56 56 | 46 58 54 |
| idle gold (>2000, goal not short) | 114 of 720 (16%) | 97 (13%) |
| idle by band, seed 1 / 2 / 3 | 0 0 0 0 2 3 5 8 / 0 1 0 3 5 6 4 9 / 0 0 1 1 11 10 17 28 | all 0 / 0 2 2 2 9 15 24 27 / 0 0 0 0 0 8 5 3 |
| boosts by seed (gold) | 8 5 42 (8,187 g) | 2 53 7 (10,557 g) |
| boost share of spend, wk 211-240 | 3% | 4% |
| quest / office gold by seed | 954/39 1284/21 1609/19 | 552/38 1596/5 923/36 |
| currency top share | 53 57 61% | 81 57 60% |
| deaths | 22 | 9 |

The idle weeks' goals (both runs): slot copies and Tier 3/4 steps short of goods (Farm, Hunter's Lodge, Pasture slots; iron and clay at the cost rung), or no goal.

## Verdict

Late gold idles because the late buys wait on cost-rung goods, not because boosts are dear: a seed that bought 53 boosts still idled. Price growth only moves which seed idles (the runs are chaotic over 240 weeks). Keep D-0476. The late lever is goods for gold (E-0142) or a designer call.

## Next

E-0142: the Market's standing stock by tier (P.roster.marketStandingQty) on seeds 1-3 x 240.
