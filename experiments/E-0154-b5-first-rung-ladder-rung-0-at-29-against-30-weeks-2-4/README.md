---
id: E-0154
title: B5 first rung: ladder rung 0 at 29 against 30 (weeks 2-4)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "Rejected: rung 0 at 29 puts the first rung in weeks 2-4 on 38 of 40 seeds (from 33; never week 1) but costs rungs by week 12 (200 to 191; fresh seeds 34 to 29) and Medicine on the fresh seeds (no-medicine/unhealed 13/7 to 23/19). Kept at 30."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 986bf8aa
---

## Question

B4 (E-0147) put the first rung in weeks 2-4 on 4 of 8 held-out seeds (D-0478's target; tuned 7 of 8). On the B5 build (986bf8aa) seeds 1-40 x 12 have 33 of 40, seeds 201-208 6 of 8. A lone staffed Library holds 26-28 (ladder.test.ts), so 29 is the lowest rung 0 that the baseline never completes. Question: does 29 bring weeks 2-4 to nearly every seed without a week-1 rung or other cost? What would change my mind: any week-1 rung, rungs by week 12 down, or Medicine worse.

## Setup

986bf8aa, AI off, `diag-bench.ts --weeks 12 --set prestige.ladder.first=30|29` on seeds 1-40 and 201-208; `med.mjs` (E-0151).

## Result

| rung 0 | seeds | first rung wk 2-4 (wk 1) | rungs by wk 12 | no-med / unhealed wk 1-12 | wood-walled seeds |
|---|---|---|---|---|---|
| 30 | 1-40 | 33/40 (0) | 200 | 19 / 9 | 5 |
| 29 | 1-40 | 38/40 (0) | 191 | 21 / 10 | 1 |
| 30 | 201-208 | 6/8 (0): 6 3 4 4 3 4 3 5 | 34 | 13 / 7 | 1 |
| 29 | 201-208 | 6/8 (0): 5 3 4 3 2 3 3 5 | 29 | 23 / 19 | 1 |

## Verdict

An earlier first rung is cheap to get but the early prize (a 3-star recruit, one more mouth) pulls the rest of the opening back. The week-2-4 line is a target, not a gate: 30 stays.

## Next

Optional. The follow-up it suggests.
