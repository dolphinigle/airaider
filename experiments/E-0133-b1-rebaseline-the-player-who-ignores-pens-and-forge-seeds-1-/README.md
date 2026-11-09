---
id: E-0133
title: B1 rebaseline: the player who ignores pens and forge, seeds 1 to 8 x 120 weeks
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the new baseline, does the player who never builds pens or forges (BT-011, D-0428 item 9) reach every Prestige rung later than the normal player, and how do its gold, Morale and rations differ?
verdict: "BT-011 holds on 6 of 8 seeds and fails on 2: ignoring pens and forge reaches median 33 rungs by week 120 against 40 (rung 30 at week 95 against 61), is level to rung 15 (rung 5 two weeks sooner), and is ahead on seeds 5 and 8 (39/37, 42/40). Idle gold behind other walls 7% of seed-weeks (normal 2%); Market goods 21% of its spend; Drink leaves 44 (normal 89), the same habit bug."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 1a27da1a
---

## Question

BT-011's acceptance: ignoring both semi-optional systems must still reach every rung, only later. On the old baseline (E-0108, E-0113) the ignoring player led rungs 1 to 10 and trailed from rung 15-30, behind on 6 of 8 seeds by week 120, and piled gold behind Prestige walls (peaks 21k-32k). What would change the plan: if it reaches as many rungs as the normal player (or more), the pens and forge lack pull; if it falls more than about a third behind or stalls on a rung, they are not optional; if its idle gold is now taken by boosts and star-ups, BT-008's worry for this player is closed.

## Setup

HEAD 1a27da1a, params untouched, AI off. E-0132's `diag-bench.ts` with `--ignore` (`HABITS.ignoreOptional`): `--seeds 8 --weeks 120 --ignore`, run by E-0132's `run.sh`. Compared with E-0132's normal run on the same seeds.

## Result

HEAD 1a27da1a, 8 seeds x 120 weeks, `--ignore`, AI off, 142.6 s per 100 weeks. Printed bench `raw/ignore-8x120.txt`; summary `raw/ignore-8x120.summary.txt` (E-0132's `summarize.mjs`).

**Rungs paid, normal (E-0132) / ignore, at week 12 / 20 / 30 / 60 / 90 / 120:**

| seed | 12 | 20 | 30 | 60 | 90 | 120 |
|---|---|---|---|---|---|---|
| 1 | 7/7 | 9/10 | 12/14 | 28/20 | 37/30 | 40/33 |
| 2 | 1/1 | 4/5 | 9/11 | 26/19 | 37/24 | 38/29 |
| 3 | 3/3 | 7/7 | 12/13 | 31/26 | 35/28 | 38/33 |
| 4 | 1/1 | 7/7 | 11/14 | 33/29 | 38/36 | 40/36 |
| 5 | 3/3 | 4/3 | 6/7 | 18/22 | 35/28 | **37/39** |
| 6 | 4/5 | 7/6 | 8/9 | 30/24 | 37/28 | 42/33 |
| 7 | 1/1 | 6/6 | 10/9 | 21/19 | 30/22 | 40/32 |
| 8 | 1/1 | 1/1 | 8/6 | 20/23 | 36/33 | **40/42** |
| median | 1/1 | 6/6 | 9/9 | 26/22 | 36/28 | 40/33 |

Median week a rung is first paid, normal / ignore: rung 1 7/7, 5 16/14, 10 27/29, 15 37/38, 20 45/54, 25 55/69, 30 61/95, 35 82/not by 120. Longest run with no rung 10-34 weeks (normal 11-26).

**Pass lines:** every progress line yes; currency line NO (52 45 63 63 59 63 43 63%: gold on seed 4, goods on seeds 3, 6, 8); Morale-walled 14%; piles at most 7 weeks; growth to the end yes. Gap under 4 weeks 72-97% by seed (seed 1 72%, seed 7 79%).

**Gold:** income 762 a week (quest pay 97%, ladder 2%, offers 0.2%), spend 749 (tier steps 26%, Market goods 21%, wages 17%, slots 11%, rooms 8%, star-ups 3%, boosts 1%). Gold over 2000 with the goal not short of gold: 71 of 960 seed-weeks (7%; normal 18, 2%), the goal then mostly a Tier 4 step short of goods; over 1000, 17% (normal 10%). Peaks 2561-4501 (normal 2402-3891).

**Rations:** no Food leave; 44 Drink leaves on 4 seeds (17 in winter; normal 89 on 7 seeds); first-winter hungry or thirsty merc-weeks 0 on every seed; no-medicine weeks 0-11 (seed 6: 11, unhealed 10); linen out 18-49 weeks; wood at 0 before week 9 on 3 seeds (seeds 2, 3, 7, as normal).

**Quests:** 958; easy 172 won 98%, medium 249 won 93%, hard 537 won 94%; deaths 27 = 2.8 per 100 weeks (normal 2.2). Paid mean 344 / 610 / 932 gold by difficulty.

**Units (BT-012):** starting roster alive at the end 10/24 (normal 9/24); dismissals 18.4 a run (normal 17.1); star-ups 145 (18,923 g, 3% of home spend); boosts 1-17 a seed (1% of spend). Level p10/median/p90 at week 120 5/12/14 (normal 3/11/14); Morale median 54 (normal 46).

## Verdict

Semi-optional holds in its main sense (the ignoring player reaches the rungs later: 17% fewer by week 120, from rung 20 on), but on 2 of 8 seeds ignoring is ahead at week 120 and up to rung 15 it is level or ahead, so the pens and forge add nothing before about week 40 and are not reliably worth their cost after. Levers in E-0132's plan (P4, BT-011). No decision.

## Next

Recheck after the Drink-rationing habit fix (E-0132's plan P1): Drink leaves cost the normal player twice the ignoring player's.
