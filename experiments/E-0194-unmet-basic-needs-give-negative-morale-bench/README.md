---
id: E-0194
title: unmet basic needs give negative Morale bench
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does an unmet basic need's Morale penalty (D-0546, Food 2, Drink 2, Hygiene 1, Clothing 1) keep the opening, deaths, leaves and rungs of main, and is each penalty felt but carried in under 40% of merc-weeks after week 20?
verdict: holds: 0 Food/Drink leaves, deaths 1.7 vs 1.5/100wk, first rung 8/8, rungs within 10% on 5/8 (mean 100%, path noise); penalties after week 20 Clothing 4% of merc-weeks, Drink and Hygiene 0%; gate 59/21/30/35% by band (main 43/23/36/39)
decisions: [D-0546]       # decisions it led to or proposed, e.g. [D-0005]
commit: ddc8991e          # the commit or tag of the code it ran on, if any
---

## Question

The designer (2026-11-11): an unfulfilled basic need "should give negative morale when unfulfilled" (D-0546). Before, only Food had a penalty; a Hygiene or Clothing shortage only meant no Morale from that need. This moves the Morale economy (the gate), so per AGENTS.md it gets a small bench against main. Lines: no Food/Drink leaves, hungry merc-weeks after week 12 near 0, deaths per 100 weeks within 0.5 of main, first rung weeks 2-4 on at least 6 of 8, rungs at week 120 within 10% on at least 5 of 8 (path noise: report, do not tune), the Morale gate share by 30-week band (report; the pressure target is 25-40%), and the merc-weeks carrying each penalty by band. A penalty carried in more than 40% of merc-weeks after week 20 would be crushing: the verdict then names the one number to lower (not changed here).

A quick look before the bench (seed 1 x 30) showed the auto-player leaving Clothing unmet for every merc from week 7 on: its habit bought a Hygiene or Clothing ration only once the need's building stood, "while its shortage costs nothing" (D-0458). With the penalty that premise is gone, so the habit now buys those rations like the others (policy `rationBuyFor`; a sensible player would, balance-for-competent-players). Seeds 1-2 x 40 then carried a penalty only in weeks 1 (Food, the ration before the Mess Hall, as before) and 7 (seed 1, linen out one week).

## Setup

- New: branch `code/unmet-penalty` at ddc8991e (D-0546: `P.morale.unmetPenalty` { Food 2, Drink 2, Hygiene 1, Clothing 1 }, the auto-player's `rationBuyFor` buying the Hygiene and Clothing rations). Baseline: main 2f9ce734 (`git archive` into the scratchpad; no v5 change since the branch point d5d8813a).
- `run.sh`: `npm run -s cli -- bench --seeds 8 --from 1 --weeks 120 --dump raw/<tag>.json`, normal player, AI off, serial under the heavy lock. The bench dump gains `un` (mercs carrying each unmet penalty each week) and `left` (Food/Drink leave weeks); the baseline has neither (no penalty there; its leaves read from its text output: 0 on all seeds).
- `summarize.mjs new-s1-8 base-s1-8` (E-0193's plus the penalty table and the leaves). `golden-check.mts` (OLD=baseline v5): the first differing WP-golden week per seed and why.

## Result

Full tables: `samples/summary-new.txt`, `samples/summary-base.txt`.

| line | new | main | target |
|---|---|---|---|
| Food/Drink leaves | 0 | 0 | 0 |
| hungry merc-weeks after week 12 | 0 | 0 | ~0 |
| hungry merc-weeks weeks 9-12 | 8 (seed 3) | 0 | - |
| deaths / 100 weeks (wk 1-120) | 1.7 | 1.5 | within 0.5 |
| first rung weeks 2-4 | 8/8 | 8/8 | >= 6/8 |
| rungs at 120 within 10% of main | 5/8 (mean 100%: 92, 133, 88, 100, 98, 87, 103, 102%) | - | >= 5/8 |
| starters alive at 120 | 16/24 | 20/24 | >= 14/24 |
| wages weeks 1-120 | 150,054 | 165,972 (-9.6%) | report |

Morale gate share (mercs at the level their Morale supports), by band: new 59% / 21% / 30% / 35%, main 43% / 23% / 36% / 39% (pressure target 25-40%). The opening is tighter (weeks 1-30 +16 points: Clothing out in weeks 5-17 on most seeds), the middle and late bands land a few points lower than main (path noise and fewer levels: wages -9.6%).

Merc-weeks carrying each penalty (share of all merc-weeks in the band):

| band | merc-weeks | Food | Drink | Hygiene | Clothing |
|---|---|---|---|---|---|
| 1-30 | 1993 | 56 (3%) | 0 | 0 | 336 (17%) |
| 31-60 | 3468 | 0 | 0 | 0 | 337 (10%) |
| 61-90 | 4171 | 0 | 0 | 0 | 80 (2%) |
| 91-120 | 4549 | 0 | 0 | 0 | 0 |
| after week 20 | 13023 | 0% | 0% | 0% | 4% |

Food is the ration week 1 before the Mess Hall (as before). Clothing by seed: seeds 1, 5 one week; 3, 4, 7 two to five weeks around weeks 6-20 (the starting linen runs out before a flax-and-Tailor chain runs); seed 8 weeks 5-17; seed 6 45 weeks (18-65): its Tailor is staffed but its Farm, the only flax maker, has no worker and no Market stands, so no linen is made or bought (an auto-player habit hole: `rationMakers` counts a built, unstaffed Farm's flax as made). Drink and Hygiene never go unmet: water and wood are made early for the leave and the builds.

A quick look before the bench (seed 1 x 30, the habit not yet fixed) had Clothing unmet for every merc from week 7 to the end: the penalty without the habit fix would have been carried in about 100% of merc-weeks.

WP golden (`samples/golden-check.txt`): seeds 1, 3, 4, 5 first differ in week 6-7 done, Morale −1 (and the level it supports) for the mercs whose linen ran out (Clothing unmet); seed 2 in week 10 end, the auto-player buying 5 linen (100 gold, the habit); seed 6 in week 6, a different quest pick (the habit now values a short ration's drops, `rationDropBonus` through `rationBuyFor`). All are the intended change; regenerated.

## Verdict

The rule holds every line: no leaves, deaths within 0.2, the opening's first rung on 8/8, rungs within 10% on 5/8 (path noise, mean 100%). It is felt in the opening (Clothing in 17% of merc-weeks in weeks 1-30, the gate 59%) and rare after (Clothing 4% after week 20, Drink and Hygiene 0%): no penalty is near the 40% line, so no number needs lowering. It bites only when a player lets a ration run out; a player who ignores linen pays −1 per merc for as long as it lasts (seed 6). Keep D-0546's values.

## Next

- The auto-player's seed-6 hole (a built, unstaffed Farm counts as making flax for the Tailor's linen) is a habit fix for a later balance pass, not tuned here.
- Food keeps its ration-week penalty (D-0546 item 3); whether Food should follow the goods rule too is the designer's call.
