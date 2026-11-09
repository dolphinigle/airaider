---
id: E-0150
title: B5 BT-012 habit: the starting crew is never dismissed for a better recruit
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "keepStarters removes every starter dismissal (6 to 0 on seeds 1-8, 9 to 0 on 201-208 by week 30), starters alive at week 30 17 and 14 to 23 and 23 of 24, rungs 106 to 107 and 101 to 100: adopted (D-0481)."
decisions: [D-0481]
commit: c8e8254c          # plus the B5 working tree (see Setup)
---

## Question

BT-012 failed on held-out seeds (E-0147: starters alive 11 of 24 at week 120); 4 of the 13 starters lost were dismissed by the auto-player in weeks 5-16 at Lv 1-6 (and E-0145 on the tuning seeds: dismissals are rookie churn, but starters among them). D-0468 says players HATE replacing units and the starting characters should mostly survive; a human told that never dismisses the starting crew for a slightly better recruit (they buy a room or pass the recruit). Question: does `HABITS.keepStarters` (never dismiss a merc with the game from week 1 and no ticket) remove starter dismissals without costing rungs? What would change my mind: rungs by week 30 down more than 3% on seeds 1-8 or 201-208, or the fighters walled / gap lines failing (a weak starter holding a room a needed fighter would take).

## Setup

Code: c8e8254c plus D-0479, E-0149's rationing and the new `HABITS.keepStarters` (policy.ts `keptStarter`, used by `unknownsAct` and `premiumBuys`' weakest merc) and E-0151's `freeRationNoPush` (both default on). A/B by `HABITS_SET='{"keepStarters":false}'`. Seeds 1-8 and 201-208 x 30 weeks each, AI off, `diag-bench.ts`; starters alive at week 120 come from the B5 confirm.

## Result

Params at D-0480 (wood 22, herbs 4.5) in both arms. `diag.fallen` gives the starters' causes.

| run (x 30 weeks) | starters dismissed | starters alive wk 30 | all dismissals | rungs by wk 30 (sum) | deaths |
|---|---|---|---|---|---|
| seeds 1-8, keepStarters off | 6 | 17/24 | 37 | 106 | 1 |
| seeds 1-8, on | 0 | 23/24 | 36 | 107 | 2 |
| seeds 201-208, off | 9 | 14/24 | 32 | 101 | 3 |
| seeds 201-208, on | 0 | 23/24 | 32 | 100 | 2 |

The "fighters walled under half the game" line reads NO in all four 30-week runs (the opening's levels outrun Morale before the Mess Hall's tiers; the line is judged over 120 weeks).

## Verdict

The starters' dismissals were a habit; the rookies still churn. Starters lost later are injury deaths of veterans on hard quests (a numbers and design reading, BT-012); the week-120 count is in E-0152.

## Next

Optional. The follow-up it suggests.
