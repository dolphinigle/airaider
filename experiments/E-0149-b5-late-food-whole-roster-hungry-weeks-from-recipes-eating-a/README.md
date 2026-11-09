---
id: E-0149
title: B5 late Food: whole-roster hungry weeks from recipes eating a Food good, the rationing habit counts their draw
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: The one question this answers, ending in a question mark?
verdict: "Counting the recipes' draw cut the weeks with 8+ mercs short after week 50 from 25 to 16 (still on 7 of 8 seeds; no Food/Drink leave either way, rungs 347 to 346); the rest come from the share estimate (seed 5 week 58: 0.9 bread for 20 mercs), so a Week-plan guard (D-0482 part 2) reads the preview's fed shares before End week; measured in E-0152."
decisions: [D-0482]
commit: c8e8254c          # plus the B5 working tree (see Setup)
---

## Question

B4 (E-0147) saw Food leaves late (held-out seed 106 around week 112, seed 102 weeks 230-240) and single weeks with the whole roster hungry on 7 of 8 seeds after week 50; the tuning seeds show the same single weeks (E-0144's normal run: 1-4 whole-roster hungry weeks after week 50 on 7 of 8 seeds). The probe (seed 1, week 92): the Week plan projects all 20 mercs short of Food with fruit 6 in stock; the Tavern's juice recipe draws the fruit before the baskets, and the auto-player's rationing (`wantedAccess`) counted the stock as the baskets' supply. A player reading "Short for the needs: fruit" unticks the fruit for the mercs it cannot cover. Question: does counting last week's recipe draw in the rationing remove the whole-roster hungry weeks on seeds 1-8 x 120 without other cost? What would change my mind: whole-roster hungry weeks after week 50 still on 3+ seeds, or rungs by week 120 down more than 3%.

## Setup

Code: c8e8254c plus D-0479 (E-0148) plus this habit in `wantedAccess` (policy.ts): a leave need's consumed good's supply is the stock less last week's recipe draw (`flows[g].drawn`). Baseline: E-0144's `raw/normal-O.json` (the same numbers and seeds before D-0479). Run: `diag-bench.ts --seeds 8 --from 1 --weeks 120`, AI off; `probe.ts` (E-0148) for the seed-1 reading.

## Result

`late.mjs` (new): per seed the weeks after week 50 with 8+ mercs short of Food or Drink, leaves, Medicine, starters.

| run (seeds 1-8 x 120) | weeks 8+ short after wk 50 (seeds) | short merc-weeks | Food/Drink leaves | no-med / unhealed | rungs by 120 | currency line top share by seed | speed s/100 wk |
|---|---|---|---|---|---|---|---|
| E-0144 normal-O (before D-0479) | 25 (8/8) | 461 | 0 | 14 / 6 | 347 (median 43) | 48-58%, pass | 268 |
| D-0479 + recipes' draw | 16 (7/8) | 311 | 0 | 17 / 6 | 346 (median 41) | 41-61%, NO on seed 8 (61%) | 357 |

Other key lines (key.mjs): idle gold 7% to 5% of seed-weeks; goal short of gold 77% to 75%; quest gold 1030 to 946 a week (RNG path: deaths 24 to 27); starters alive 14/24 both; dismissals 10.6 to 11 a run. The 357 s per 100 weeks is the preview read in `rationAct`.

**What is left (probe.ts on seed 5, HABITS of this run):** week 58, the preview's Food share is 82% for all 20 mercs: bread 0.9 in stock, meal 0 and vegetables 81.5. `wantedAccess` estimates a good's draw as the basket's Q over all four served items (0.0375 a merc) while each basket holds three (meal is unticked: 0.05), so it keeps bread for everyone and the stock covers 90%. The same in Drink (seed 4 week 117, seed 7 week 94: 20 thirsty).

## Verdict

Part of the late hunger was the recipes' draw; the rest is the share estimate. The class fix is to read the preview the player sees: D-0482 part 2 (`shareGuardAct`) unticks a dry good for the least-short mercs until the preview shows them fed. Probe after it (seed 5, weeks 57-59): Food and Drink shares 100% for every merc. The 8 x 120 confirm runs in E-0152.

## Next

E-0152 (the B5 confirm on seeds 1-8 and 201-208).

Optional. The follow-up it suggests.
