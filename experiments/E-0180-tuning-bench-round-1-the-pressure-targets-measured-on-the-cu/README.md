---
id: E-0180
title: Tuning bench round 1: the pressure targets measured on the current code (tuning seeds 1-8 x 120, 1-3 x 240)
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Before any tuning, where does the current code (code/pressure at 08f28f65, the world level built) stand against the tuning stage's five pressure targets (Morale gate share, goods needs that bite, wages against quest pay, idle gold and gold wanted, balance.md's pass and survival lines), by 30-week band?
verdict: "Before tuning, targets 1-4 fail and 5 holds: the Morale gate is 15% and 20% in weeks 31-90 (25-40 aim; Morale supports 3-4 levels over the mean level), nobody is hungry but 3 whole-roster short weeks (59 merc-weeks, seeds 1 and 4, weeks 103-114) while the need chains hold 72-78% of the Job hands in every band, wages are 16-18% of quest pay after week 120 (25-30 aim), idle gold over 2000 is 28% of weeks after 120 (26-50% in weeks 151-240: rich and idle late); the goal is short of gold in 70-89% of weeks 13-120 on 8 of 8 seeds and every pass and survival line holds (rungs equal to E-0177 r3 on 8 of 8, first rung weeks 2-4 on 8 of 8, deaths 1.6 per 100 weeks, starters 18 of 24)."
decisions: [D-0524]
commit: code/pressure 08f28f65 plus the D-0524 dump fields (bench tooling only)
---

## Question

The designer's steer on the pressure design (2026-11-10, verbatim): "the morale thing seems to be a balancing thing? same with goods needs?": Morale slack and goods needs that are always met are tuning, not new rules. This round measures only; nothing is tuned. The targets (the tuning stage's brief, by 30-week band):

1. the share of mercs at the Morale gate 25-40% in every band from week 30; the fighters Morale-walled under half;
2. goods needs bite: the need chains hold a real share of the hands late (the share of Job hands on need-chain Jobs by band), 0 hungry merc-weeks after week 12;
3. wages climb toward 25-30% of quest pay in weeks 121-240 (from about 13-21%);
4. idle gold over 2000 in under 5% of weeks after week 120; the goal short of gold in over 60% of weeks 13-120 (every seed);
5. every pass and survival line in balance.md: rungs at week 120 within 10% of the post-world-level baseline (E-0177 r3: 40 43 42 36 46 44 38 49), the first rung in weeks 2-4 on at least 6 of 8 seeds, deaths at most 2.5 per 100 weeks, starters alive at least 14 of 24 at week 120, no band where the player is rich and idle.

What would change our minds: if every target already held there would be nothing to tune; the expectation (E-0166, E-0177) is that the Morale gate sits under 25% mid-game, nobody goes hungry (needs always met) and wages stay near 13-21% of quest pay late.

## Setup

Code: `code/pressure` at 08f28f65 (the world level, D-0521, D-0522) plus D-0524's dump fields (bench tooling; the auto-played weeks are unchanged: rungs at week 120 equal E-0177 r3's on every seed). `sh run.sh base` runs the bench (`npm run -s cli -- bench`, AI off, the default spread profile) on seeds 1-3 x 240 and 4-8 x 120 with `--dump`, serial under the heavy-process lock (37 + 30 min). The auto-player is deterministic, so seeds 1-3's first 120 weeks are the 8 x 120 run's. `node summarize.mjs base` prints the targets table (`samples/base-summary.txt`). Later tuning rounds: `sh run.sh <tag> "" "--set a.b=x"`, then `node summarize.mjs <tag>`.

Definitions: at the gate = mercs under the top level whose level is the one their Morale supports (D-0512), the weekly share averaged; fighters walled = the share of mercs with a battle skill whose XP is full and Morale short; need hands = Job hands (mercs and thralls in a slot) in a Gatherers, Workshops or Morale building, over all Job hands (D-0524); hungry = mercs whose hunger or thirst ladder is above 0 at the week's end; wage/pay = wages paid over quest pay banked; idle = a week ending over 2,000 gold while the goal is not short of gold (D-0512); goal short of gold = the auto-player's wanted purchase is short of gold at End week.

## Result

Both runs: no STUCK, NaN or error line; every balance.md §2 pass line `yes` (no-progress, drought, gap<4 in 80% of weeks 1-120, fighters walled under half, gold wall depth, gold wanted, Morale-walled 10-40% at 11% and 14%, no pile over 10 weeks, growth to the end). 0 leaves over Food or Drink.

**By 30-week band** (seeds 1-8 to week 120, seeds 1-3 after):

| band | at gate (25-40 from wk 31) | fighters walled (<50) | need hands | hungry merc-wk after wk 12 (0) | wages / quest pay (25-30 late) | gold > 2000 | idle > 2000 (<5 late) | goal short of gold | deaths / 100 wk |
|---|---|---|---|---|---|---|---|---|---|
| 1-30 | 39% | 28% | 77% | 0 | 16% | 0% | 0% | 67% (wk 13-30) | 0.4 |
| 31-60 | **15%** | 12% | 78% | 0 | 15% | 9% | 3% | 73% | 0.8 |
| 61-90 | **20%** | 14% | 74% | 0 | 18% | 21% | 3% | 88% | 3.3 |
| 91-120 | 29% | 14% | 72% | **59** | 19% | 42% | 8% | 86% | 1.7 |
| 121-150 | 34% | 9% | 75% | 0 | **18%** | 49% | **9%** | 86% | 4.4 |
| 151-180 | 25% | 9% | 77% | 0 | **17%** | 64% | **26%** | 66% | 1.1 |
| 181-210 | 32% | 14% | 76% | 0 | **18%** | 74% | **27%** | 67% | 1.1 |
| 211-240 | 26% | 10% | 75% | 0 | **16%** | 84% | **50%** | 46% | 3.3 |

After week 120 (seeds 1-3, 360 seed-weeks): gold over 2000 in 68%, idle 28% (100 weeks), wages 17% of quest pay.

**Per seed (weeks 1-120):**

| seed | rungs at 120 (vs E-0177 r3) | first rung | starters at 120 | goal short of gold wk 13-120 | fighters walled | deaths / 100 wk | hungry merc-wk |
|---|---|---|---|---|---|---|---|
| 1 | 40 (100%) | 2 | 2/3 | 89% | 20% | 2.1 (x240) | 39 |
| 2 | 43 (100%) | 2 | 3/3 | 80% | 17% | 1.3 (x240) | 0 |
| 3 | 42 (100%) | 3 | 2/3 | 70% | 12% | 1.7 (x240) | 0 |
| 4 | 36 (100%) | 3 | 3/3 | 84% | 29% | 0.8 | 20 |
| 5 | 46 (100%) | 4 | 2/3 | 81% | 13% | 2.5 | 0 |
| 6 | 44 (100%) | 3 | 3/3 | 72% | 18% | 0 | 0 |
| 7 | 38 (100%) | 4 | 1/3 | 75% | 11% | 4.2 | 0 |
| 8 | 49 (100%) | 3 | 2/3 | 86% | 17% | 2.5 | 0 |

Lines: rungs within 10% 8/8 (identical: no tuning yet) · first rung weeks 2-4 on 8/8 · starters alive at week 120 18/24 · deaths in weeks 1-120 1.6 per 100 weeks (3 x 240: 12 in 720 weeks, 1.7) · goal short of gold over 60% of weeks 13-120 on 8/8.

Observations:
- **Morale slack:** the bench's medians (seeds 1-3) show the level Morale supports 3-4 levels over the mean merc level from week 20 (week 60: mean Lv 8.6, Morale supports 11.8; week 120: 11.6 against 15; week 180: 14.6 against 18). The gate bites in weeks 1-30 (39%) and from week 91 (25-34%), not in weeks 31-90 (15-20%).
- **Goods needs:** the hungry merc-weeks are 3 whole-roster weeks (seed 1 weeks 103 and 108, 19 and 20 mercs; seed 4 week 114, 20 mercs), each a single week (no ladder, no leave). Otherwise every merc is fed every week. The need chains already hold 72-78% of the Job hands in every band (about 21 of 30 hands in weeks 91-120 with ~20 mercs and ~10 thralls), so the hands share is not where needs fail to bite: the needs are met with room to spare (linen runs out 22-30 weeks a seed, a Clothing item, not a ration that ladders).
- **Wages** sit at 15-19% of quest pay in every band, flat: quest pay and wages both grow with level.
- **Gold:** wanted through week 120 on every seed (70-89%), then a pile grows: gold over 2000 in 49% of weeks 121-150 rising to 84% in 211-240, and in half of weeks 211-240 the goal is not short of gold either (rich and idle).

## Verdict

The current code fails targets 1 to 4 and holds target 5. The tuning has three numbers to move and one line it must not break: (1) Morale slack in weeks 31-90 (`P.morale.forLevel` at Lv 6-12, or the Morale that need items give, `itemPoints` / `basketQ`); (2) needs that are met with room to spare (the gate and the goods cost, not the hands share, which is already 72-78%); (3) wages flat at about a sixth of quest pay (`wagePerLevel`, so they climb late); the late idle gold (target 4) should follow from (3). The pass and survival lines hold with room on every seed; deaths (1.6 per 100 weeks) and starters (18 of 24) leave little room for a harder board. No decision proposed; D-0524 records the bench fields.

## Next

The next tuning round: tune the wage curve and the Morale gate's mid levels, one number at a time, against this table.
