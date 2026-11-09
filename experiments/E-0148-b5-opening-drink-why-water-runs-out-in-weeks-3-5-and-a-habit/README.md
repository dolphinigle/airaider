---
id: E-0148
title: B5 opening Drink: why water runs out in weeks 3-5 and a habit that keeps a Drink runway
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "Thirst in the opening is rare (0 thirsty merc-weeks on seeds 1-40 and 201-208 x 12); seed 101's was a habit: the stall's 100 g Food bundle the week the Farm went up took the water yield's gold. Fixed by D-0479 (soonest-out first, this week's making read, the other leave maker's gold kept); neutral on 48 seeds (first rung 2-4 34/40 and 6/8, rungs by week 12 190 to 181)."
decisions: [D-0479]
commit: c8e8254c          # baseline; the fix is D-0479's commit
---

## Question

B4 (E-0147) saw seed 101 run out of water in weeks 3-5 and lose a 4-star starter to thirst in week 5, in every profile: the water yield's 3-water seed takes the 1.8 starting water, then the yield waited on gold while 148 g went to other buys. A sensible player who reads "Drink OUT · 3 short weeks and a merc leaves" keeps a Drink runway before any other buy. Question: on tuning seeds 1-8 (and 9-40 as breadth), how often does the opening (weeks 1-12) go thirsty, and does a habit that keeps the Drink (and Food) runway first remove it without costing the first rung? What would change my mind: thirst in the opening on 0 tuning seeds at baseline (then 101 is a one-seed accident and the fix is a number, e.g. start water), or a habit that removes thirst but moves the first rung later on more than 1 seed.

## Setup

HEAD c8e8254c, AI off. `diag-bench.ts`, `key.mjs`, `ratio.mjs`, `winter.mjs` copied from E-0147; `opening.mjs` (new) reads the opening per seed from the diag JSON. Baseline: seeds 1-40 x 12 weeks, seeds 201-208 x 12 weeks (fresh check seeds, not tuned on).

## Result

**Baseline (c8e8254c):** seeds 1-40 x 12: 0 thirsty and 0 hungry merc-weeks, 0 weeks with water at 0, no leave; first rung in weeks 2-4 on 34 of 40 (seed 10 week 9, 5, 15, 30, 35 week 5, 39 week 6). Seeds 201-208 x 12: the same zeros, first rung 6 3 4 4 3 4 3 5 (6 of 8 in weeks 2-4).

**Trace of seed 101 (`acts.ts`, a diagnosis only, no tuning on it):** weeks 1-2 the water yield is short of Prestige. Week 3: two rooms and two hires (6 mercs, water 0.8 against a 0.9 draw), the Farm built and staffed, then `buyWare` 5 vegetables for 100 g (113 to 13 gold), so the yield (now short only of gold, about 60 g with its seed) waits; water 0 in weeks 3-5, six mercs thirsty, a starter leaves in week 5; the yield is bought in week 6.

**Fix (D-0479, `rationAct`):** soonest-out need first; the Jobs settle and this week's making is read from the Week plan's preview before a stall buy; a stock-ahead bundle keeps the other leave need's first maker's gold. Seed 101's week 3 then buys the yield (113 to 53 g), water 1.2 at the week's end.

| run | thirsty / hungry merc-wk (wk 1-12) | first rung wk 2-4 | stall goods g a seed (wk 1-12) | gold at wk 12 (mean) | rungs by wk 12 (sum) |
|---|---|---|---|---|---|
| base 1-40 | 0 / 0 | 34/40 | 325 | 379 | 190 |
| D-0479 1-40 | 0 / 0 | 34/40 (seed 10: 9 to 7) | 333 | 354 | 181 |
| base 201-208 | 0 / 0 | 6/8 | 225 | 278 | 27 |
| D-0479 201-208 | 0 / 0 | 6/8 | 213 | 279 | 26 |

The preview adds no visible cost (18.9 against 24.3 s per 100 weeks for seeds 1-40).

## Verdict

Opening thirst is rare on these numbers; seed 101's was a habit a reading player would not have (Food bundle bought over the Drink maker). D-0479 fixes that class and is neutral elsewhere. No number changed: the yield's 3-water seed against 1.8 starting water empties the Drink stock at purchase, but the yield's own making covers that week on every seed seen.

## Next

E-0149: the late whole-roster hungry weeks (the rationing habit and recipes).

Optional. The follow-up it suggests.
