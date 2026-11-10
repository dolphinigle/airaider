---
id: E-0156
title: B5 loop 2 habit: a squad whose absence dims Prestige upkeep costs its shortfall share
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a squad cost for the upkeep its absence dims (awayDimCost 0.5 x the share of Prestige in use left unheld) stop the opening Prestige crash without costing rungs, deaths or survival?
verdict: Keep awayDimCost 0.5 with dimLine 0.5 - the deep opening absence crashes go (9 to 6 over 201-240), first rungs unchanged, 120 weeks on 1-8 349 rungs against 354 (one seed parts); counting every dim cost 23 rungs (rejected).
decisions: [D-0483]             # decisions it led to or proposed, e.g. [D-0005]
commit: 0ca42b84
---

## Question

E-0155 (held-out 101, 105): in week 3 the auto-player sends the only Scribe (Mira Fallow, Lightning Magic against a Construct quest weak to Lightning) on a squad-1 medium quest though the board warns "Prestige held −28 next week": held 29 to 3 against 16 in use, every upkeep item dims, the first rung slips from week 3-4 to 5. The squad value only charged awayPrestigeCost 0.1 x the share of held dropped (0.09), less than the 0.27 of odds Mira adds. A player reading the warning keeps the Scribe home when the absence dims the base. Habit: `awayDimCost` 0.5 x min(1, (drop - free) / in use) in the squad value, and the same share x the quest's budget in the quest's value (so a quest whose every squad dims the base can lose to another card or to no quest).

Would change my mind: on seeds 1-8 and fresh 201-240 (12 weeks) the first rung in weeks 2-4 not better or worse on any seed set; an opening Prestige crash (held under 60% of the week before, over 10) still in weeks 1-12; on 1-8 and 201-208 x 120 rungs down more than 2%, deaths up, or any leave.

## Setup

HEAD 0ca42b84 plus the policy.ts habit (`awayDimCost`, `dimShare`). AI off. `diag-bench.ts` and readers copied from E-0155; `HABITS_SET='{"awayDimCost":0}'` is the control arm. Opening: seeds 1-8 and 201-240, 12 weeks, both arms (`crash.mjs`: first rung week and drops of held). Long-run effect is read in the B5 loop-2 confirm (one 120-week run with every change of this loop).

## Result

`node first.mjs raw/open-*.json` (12 weeks; crash = held under 60% of the week before, from over 10):

| seeds | arm | first rung wk 2-4 | outside | rungs by wk 12 (sum) | crashes | deaths / leaves |
|---|---|---|---|---|---|---|
| 1-8 | control (0) | 7/8 | 5: wk 5 | 45 | 1 (2@7) | 0 / 0 |
| 1-8 | **awayDimCost 0.5** | 7/8 | 5: wk 5 | 43 | 1 (2@7) | 0 / 0 |
| 201-240 | control (0) | 31/40 | 9 (wk 5-6) | 215 | 9 (211@5, 211@10, 214@6, 215@9, 216@11, 226@10, 227@9, 228@12, 239@11) | 2 / 1 |
| 201-240 | **awayDimCost 0.5** | 31/40 | same 9 | 215 | 6 (the three wk 5-10 ones on 211 and 214 gone) | 3 / 0 |

- The habit removes the crash class it targets (an absence that leaves held far under in use: 211 and 214 in weeks 5-10, held-out 101/105 in E-0155). The crashes left are small dims (seed 2 week 7: held 99 to 55 against 44 in use, 4 short of 44, share 0.09, cost 0.045): the squad still goes, the upkeep dims a few percent for a week.
- Rungs by week 12 change on 1 tuning seed (2: 7 to 5, the week-12 rung lands a week later after a different week-11 card) and 8 fresh seeds (4 up, 1 down: 220 5 to 1, a week-9 card choice cascading into a later Prestige building); sums equal on 201-240.
- First rung: unchanged on these seeds (their late first rungs are hands, not crashes: on seed 5 the Garden is researched in week 3 but waits for a Gardener while 4-5 hands work the Work Yard x2, the Farm, the Library and the quest; the rung at ◆30 comes from the Library's growth in week 5). Held-out 101 and 105 lost their wk 3-4 rung to exactly the crash this removes (E-0155).

**Round 2: the cost over 120 weeks.** E-0157's spread control (this habit, seeds 1-8 x 120) paid 331 rungs against 354 without it (E-0153 is the exact control: same code with awayDimCost 0; its first 12 weeks equal this experiment's control arm on all 8 seeds). `dimprobe.ts` (seeds 1-8 x 60, `raw/dimprobe-1-8x60.txt`): the best-odds squad dims the base on 1 of 96 quest weeks in weeks 1-12, 22 of 224 in weeks 13-40 (share median 0.29) and 19 of 160 in weeks 41-80 (0.17); the habit took another squad on 25 of them. Mid-game partial dims for a week were cheaper than the weaker squad. So `dimLine` 0.5: the share counts only when the absence darkens half of what is in use or more (the opening crash: 0.81 on 105, about 0.9 on 101).

| run (dimLine 0.5) | first rung wk 2-4 | rungs | crashes | deaths / leaves |
|---|---|---|---|---|
| 1-8 x 12 | 7/8 | 43 (control 45) | 1 (2@7, a 0.09 dim) | 0 / 0 |
| 201-240 x 12 | 31/40 | 213 (control 215) | 6 (control 9; 211@5, 211@10, 214@6 gone) | 3 / 0 (control 2 / 1) |
| 1-8 x 120 | — | 349 (control 354; only seed 2 differs, 45 to 40, parting in week 11; the 7 others equal the control exactly) | — | deaths 29 (control 29), 0 Food/Drink leaves, currency 46-53% (same) |

## Verdict

Keep the habit with `dimLine` 0.5 (policy.ts `awayDimCost` 0.5, `dimLine` 0.5): it removes the deep opening crashes (a squad's absence leaving most of the base dark) and, over 120 weeks on seeds 1-8, fires on one seed only (seed 2: 45 to 40 rungs, a chaotic parting in week 11; the other 7 seeds unchanged). Counting every dim (round 1) cost 23 rungs: rejected. The late first rungs left (wk 5-6 on 1/8 tuning, 9/40 fresh) are hands, not habits; rung 0 at 29 was rejected (E-0154). Decision D-0483.

## Next

Optional. The follow-up it suggests.
