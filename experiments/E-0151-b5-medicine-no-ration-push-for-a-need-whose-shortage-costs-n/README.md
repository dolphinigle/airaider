---
id: E-0151
title: B5 Medicine: no ration push for a need whose shortage costs nothing now (Clothing's flax yield before the Laundry)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "The habit did nothing (no-medicine weeks 73 to 74 on seeds 1-40 x 12; reverted), nor a Medicine push of 70 (47); the cause is the opening's wood wall plus a 5-week herb clock. Numbers fixed it: start wood 22 and herbs 4.5 (D-0480) give 19 no-medicine and 9 unhealed weeks (from 73/39), wood-walled seeds 16 to 5, rungs by week 12 +11%, first rung unchanged."
decisions: [D-0480]
commit: c8e8254c          # plus the B5 working tree (see Setup)
---

## Question

Medicine out stays RARE for a sensible player (D-0451, designer). E-0147 failed it at the margin on held-out seeds (101 8/7, 103 7/6 no-medicine/unhealed weeks); but the opening alone on seeds 1-40 x 12 (E-0148's runs) shows 69 no-medicine and 40 unhealed weeks, with 7/7, 7/6, 7/2, 6/5 on seeds 14, 24, 8, 27, so the tuning seeds' "unhealed at most 3" was luck. The goals in those weeks (E-0148 raw): the top goal is "Farm: flax" (the flax yield, Clothing's first maker, scored as a starved need's yield 99 plus rationPush 25) for weeks 3-8 while herbs are 0 and the Hunter's Lodge (herbs, rationPush 45) waits; seed 24 even buys output boosts. Clothing short costs nothing before the Laundry (D-0450, D-0456 item 1), so a reading player puts the Hunter's Lodge first. Question: does dropping the ration push (and the starved-yield score) for a need whose shortage costs nothing now cut the opening's no-medicine weeks? What would change my mind: no-medicine weeks down under a third, first rung later on more than 2 of 40 seeds, or rungs by week 12 down more than 5%.

## Setup

Code: c8e8254c plus D-0479, E-0149, E-0150's keepStarters and `HABITS.freeRationNoPush` (policy.ts `freeNow`: no rationPush and no starved-yield score for a need with rationBuyFor 0). A/B by `HABITS_SET='{"freeRationNoPush":false}'`. Seeds 1-40 x 12 and 201-208 x 12, AI off, `diag-bench.ts`, `opening.mjs`.

## Result

`med.mjs` (new): weeks 1-12, no-medicine and unhealed weeks, herbs-0 weeks, seeds with wood under 0.5 in weeks 1-8, first rung. Numbers by `--set start.stock.wood=W,start.stock.herbs=H`; the habit arm by `HABITS_SET`.

| arm (seeds 1-40 x 12) | no-med / unhealed | herbs-0 wk | wood-walled seeds | first rung wk 2-4 (wk 1) | rungs by wk 12 | gold wk 12 |
|---|---|---|---|---|---|---|
| baseline (wood 16, herbs 3) | 73 / 39 | 82 | 16/40 | 34/40 (0) | 180 | 348 |
| freeRationNoPush habit | 74 / 50 | 85 | — | 33/40 (0) | 179 | 422 |
| wood 22 | 58 / 30 | 72 | 5/40 | 33/40 (0) | 190 | 357 |
| wood 22, Medicine push 70 (habit) | 47 / 27 | 52 | 6/40 | 35/40 (0) | 182 | 350 |
| wood 16, herbs 4.5 | 37 / 23 | 54 | 15/40 | 34/40 (0) | 182 | 386 |
| wood 20, herbs 4.5 | 20 / 8 | 32 | 11/40 | 33/40 (0) | 201 | 364 |
| **wood 22, herbs 4.5** | **19 / 9** | 32 | **5/40** | 33/40 (0) | 200 | 340 |

Seeds 201-208 x 12 (fresh check): baseline 31 / 23 no-med/unhealed (201 8/6, 204 7/7, 208 7/6), rungs 25; wood 22 herbs 4.5: 13 / 7 (worst 204 4/3), wood-walled 2 to 1, rungs 34, first rung 6 of 8 both.

Seed 27 (baseline): wood 0-0.3 in weeks 3-8, goal "build Captive Quarters" (goods), gold 84 to 659, herbs 0 from week 5, Market and Hunter's Lodge unbuilt (each 2 WP wood).

## Verdict

The opening's Medicine shortage was the wood wall and a short herb clock, not a priority habit. D-0480 sets wood 22 and herbs 4.5. The habit (`freeRationNoPush`) was reverted: it changed nothing.

## Next

Optional. The follow-up it suggests.
