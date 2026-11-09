---
id: E-0142
title: B2 late gold for goods: the Market's standing stock 12/16 to 16/32 at tiers 3/4, normal seeds 1-3 x 240
date: 2026-11-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: If a Tier 3/4 Market stands more of each build material and need good a week (P.roster.marketStandingQty [5, 8, 12, 16] to [5, 8, 16, 32]; still 2x value and a Trader at work), does the late gold that idles behind goods walls (E-0140: 16% of seed-weeks, all after week 120) buy the goods its goals wait on, without the Market replacing production or costing rungs?
verdict: "No: idle gold 16% to 12% of seed-weeks (target under 10%), seed 3 still idles 26 of weeks 211-240 and seed 2 peaks at 11,096; rungs 160 to 162; Market goods 23% of all spend (27-33% late) and home production a little lower on seed 2 (721 to 662). More Market goods do not empty the late gold; kept [5, 8, 12, 16]. The late sink is a designer question."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 83930975
---

## Question

E-0140/E-0141: after week 120 the goals wait on cost-rung goods (slot copies, Tier 3/4 steps) while gold idles; boosts do not take it (E-0141). E-0028 (findings): gold that buys bulk keeps quest gold useful. The designer: the Market is an expensive emergency valve and must not replace production. Reject if idle gold stays over 10%, if the Market's share of late spend passes about half (a substitute, not a valve), if home production falls, or if rungs fall on 2 of 3 seeds. Only Tier 3 and 4 bundles change, so weeks 1-60 move little.

## Setup

Commit 83930975, AI off, E-0132's `diag-bench.ts --seeds 3 --weeks 240 --set roster.marketStandingQty=[5,8,16,32]`. Baseline E-0140.

## Result

`raw/m32-3x240.*` against E-0140:

| metric | E-0140 | stock [5, 8, 16, 32] |
|---|---|---|
| rungs by week 240 | 48 56 56 | 50 56 56 |
| idle gold (>2000, goal not short) | 114 of 720 (16%) | 86 (12%) |
| idle by band, seed 1 / 2 / 3 | 0 0 0 0 2 3 5 8 / 0 1 0 3 5 6 4 9 / 0 0 1 1 11 10 17 28 | 0 0 0 0 1 0 3 1 / 0 1 0 2 3 4 1 13 / 0 0 0 6 5 7 13 26 |
| gold peaks | 4247 5431 5276 | 3860 11096 6250 |
| Market goods share of spend (all / wk 211-240) | 23% / 38% | 23% / 27% |
| home production (goods as gold a week) by seed | 465 721 740 | 461 662 733 |
| income a week | 1333 | 1278 |
| currency top share | 53 57 61% | 70 50 55% |
| deaths | 22 | 20 |

## Verdict

Gold that cannot buy the late goods is not the whole late problem: with twice the Tier 3/4 bundles the late weeks still idle on the seed whose base is finished, and a richer Market starts to stand in for production. On these rules the late game (after about week 150) has more gold than anything a sensible player wants; the numbers that made gold wanted through week 120 (D-0477) do not reach a finished base. Recorded as a designer question (NOW.md).

## Next

Designer question: a late gold sink. B3/B4 should read idle gold after week 120 on the held-out seeds.
