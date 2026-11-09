---
id: E-0140
title: B2 late game on the committed numbers: normal seeds 1-3 x 240 (late gold and its sinks)
date: 2026-11-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the committed B2 numbers (D-0475..D-0477, commit 83930975), does gold keep a wanted use to week 240 (idle gold under 5% of seed-weeks, no pile over 10 weeks), and do the late rosters hold now (no Drink leaves, top level rising)?
verdict: "Rosters hold (Drink leaves 158 to 0, top level 17/19/19 at week 240, median level 17, rungs 48 56 56 against 53 48 50) but late gold outruns its sinks: idle gold (over 2000, goal not short of gold) 16% of seed-weeks (E-0132 4%), all after week 120 and worst on seed 3 (28 of weeks 211-240, 19 weeks with no goal at all); income 1333 a week (945), Market goods 38% of spend in weeks 211-240, boosts 1%. Late sink work next (E-0141)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 83930975
---

## Question

E-0132's 3 x 240 had 158 Drink leaves (top level 18 to 8 and 16 to 6 on seeds 1 and 2), idle gold behind other walls 4% of 720 seed-weeks, boosts unbought after week 120 and Market goods 22-30% of home spend late. If idle gold passes 5% or a gold pile lasts over 10 weeks after week 120, the late game needs a sink (boost growth first, D-0476) or a designer question; if Drink or Food leaves return, the habit has a gap.

## Setup

Commit 83930975, AI off, E-0132's `diag-bench.ts`: `DIAG_OUT=raw/normal-3x240.json npx tsx … --seeds 3 --weeks 240`. Baseline E-0132's normal-3x240.

## Result

`raw/normal-3x240.{txt,json,summary.txt}` (about 55 min), against E-0132's 3 x 240:

| metric | E-0132 | E-0140 |
|---|---|---|
| Food / Drink leaves | 1 / 158 | 0 / 0 |
| rungs by week 240 | 53 48 50 | 48 56 56 |
| top level at week 240 by seed | 8 6 18 | 17 19 19 |
| big events in the last 30 weeks | 218 200 192 (rehires) | 153 108 84 |
| starting roster alive at 240 / dismissals a run | 0/9 / 34.7 | 1/9 / 12.7 |
| income / quest pay a week | 945 / 892 | 1333 / 1282 |
| idle gold (>2000, goal not short) | 27 of 720 (4%) | 114 of 720 (16%) |
| idle by 30-week band, seed 1 / 2 / 3 | - | 0 0 0 0 2 3 5 8 / 0 1 0 3 5 6 4 9 / 0 0 1 1 11 10 17 28 |
| currency top share | 54 48 53% | 53 57 61% (NO, seed 3) |
| longest pile | - | 7 weeks (line holds) |
| quest stars 3★, wk 211-240 | - | 50% (2★ 29%) |
| quest pay p50 / wages, wk 211-240 | 4.5-5.6 | 5.5 |
| tickets 2★+ / 1.5★+, wk 211-240 | 1★ 94-97% | 8% / 21% |
| home spend wk 211-240 | 1,029-1,419 | 1,856 a week: Market goods 38%, wages 18%, slot copies 17%, star-ups 9%, tier steps 8%, boosts 3% |
| boosts by seed | 0 8 4 | 8 5 42 (6,742 g on seed 3) |
| star-ups | - | 309 (52,800 g; to 3★+ 46) |
| deaths per 100 weeks | 3.8 | 3.1 |

The idle weeks' goals: slot copies short of goods (Farm, Hunter's Lodge, Pasture), Tier 3 steps short of goods, and on seed 3 no goal at all (19 weeks: nothing left to buy).

## Verdict

D-0475 holds to week 240 and the late roster grows instead of churning. With the rosters intact and D-0477's stars (half the late quests 3★ at x1.8 budget) income keeps rising while the base runs out of buys: after week 120 gold idles behind goods walls and, on a finished base, behind nothing. The pile line still passes (something small is bought most weeks), so the late sink is the economy's open line. The boosts, D-0476's named first lever, take only 1-3% late.

## Next

E-0141: the boost price growth 1.25 to 1.15 (D-0476's first lever) on seeds 1-3 x 240.
