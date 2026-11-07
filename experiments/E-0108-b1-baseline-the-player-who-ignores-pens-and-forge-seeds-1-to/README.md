---
id: E-0108
title: "B1 baseline: the player who ignores pens and forge, seeds 1 to 8 x 120 weeks, untuned"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does the player who never builds pens or forges (BT-011, D-0428 item 9) reach every Prestige rung later than the normal player, and how does its gold and Morale differ?
verdict: "BT-011 fails both ways: ignoring pens and forge is AHEAD for rungs 1 to 10 (rung 10 at median week 18 against 21), behind from rung 15 (rung 30 at week 89 against 61), and by week 120 it equals or beats the normal player on 3 of 8 seeds (44/42, 41/41, 35/34); median rungs 33.5 against 42. It piles gold behind Prestige walls (seed 1 31940, seed 6 16829 at their peaks; 71 pile weeks against 19)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: ce20ef26
---

## Question

BT-011's acceptance: ignoring both semi-optional systems must still reach every rung the normal player reaches, only later. E-0104 (60 weeks, seeds 1 to 3) had 31 / 28 / 29 rungs ignoring against 38 / 36 / 37; NOW's 60-week runs had the ignoring player ending richer (3213 / 1772 against 1675 / 420). What would change the plan: if the ignoring player reaches as many rungs as the normal one (or more), the pens and forge are not worth using and need a pull; if it falls more than about a third behind, they are not optional.

## Setup

HEAD ce20ef26, params untouched, AI off. `diag-bench.ts` from E-0107 with `--ignore` (`HABITS.ignoreOptional`): `DIAG_OUT=…/raw/ignore-8x120.json npx tsx ../experiments/E-0107-…/diag-bench.ts --seeds 8 --weeks 120 --ignore`. Compared with E-0107's normal run on the same seeds.

## Result

HEAD ce20ef26, 8 seeds x 120 weeks, `--ignore`, AI off. Printed bench: `raw/ignore-8x120.txt`; `summarize.mjs`: `raw/ignore-8x120.summary.txt`.

Rungs paid by week 30 / 60 / 90 / 120, normal (E-0107) / ignore:

| seed | 30 | 60 | 90 | 120 |
|---|---|---|---|---|
| 1 | 24/24 | 37/37 | 48/41 | 52/43 |
| 2 | 16/18 | 29/32 | 38/41 | 42/44 |
| 3 | 18/19 | 28/30 | 36/37 | 41/41 |
| 4 | 12/10 | 25/19 | 38/29 | 42/31 |
| 5 | 17/11 | 30/16 | 41/28 | 44/32 |
| 6 | 16/12 | 29/16 | 40/17 | 45/32 |
| 7 | 11/13 | 18/26 | 22/30 | 34/35 |
| 8 | 7/10 | 25/20 | 38/29 | 42/32 |

Median week a rung is first reached, normal / ignore (seeds reaching it): rung 5 11 / 9, rung 10 21 / 18, rung 15 28 / 32, rung 20 42 / 45, rung 25 52 / 60, rung 30 61 / 89, rung 35 74 (7) / 72 (4), rung 40 101 (7) / 84 (3), rung 45 83 (2) / none.

- Pass lines: gap<4 in 80% of weeks 1-120 NO (53 to 96% by seed; normal passed), currency wall over 60% NO (seed 6 Prestige 73%), pile over 10 weeks NO (seed 6 stock 24 weeks, seed 1 10), the rest yes. Morale-walled 16% (seed 6 39%, fighters 45%).
- Gold: income 736 a week (quest 95%), spend 692; median on hand 1014 / 1776 / 2088 / 881 at weeks 30 / 60 / 90 / 120, peaks 31940 (seed 1, week 120), 16829 (seed 6), 2885 to 5250 elsewhere. Gold-pile weeks (over 20 x wages, nothing spent) 71 of 960 (normal 19); the goal then is Prestige-short in 60 of them (Dormitory room, Zoo Feeding, Infirmary Tier 4).
- No thralls ever, so hands are short: buildings with Jobs and nobody working at End week: Kitchen 100%, Tavern 82%, Tailor 76%, Bathhouse 65% of built weeks (normal 52 / 37 / 49 / 31%).
- Quests: 953; easy 98%, medium 93%, hard 94% won; deaths 16 (1.7 per 100 weeks); no merc left over Food.
- Materials found 0 to 7 a seed (all sold, as the switch says).

## Verdict

The pens and forge are not semi-optional in the D-0428 sense yet: the ignoring player is faster for the first ten rungs (it spends nothing on Captive Quarters, the Yard, the fee or tickets), and on 3 of 8 seeds never falls behind. On the other 5 it falls 10 to 13 rungs behind by week 120, with more need buildings standing unstaffed (no thralls), which fits a hands limit; not isolated here. Its gold piles behind Prestige walls (principle 7). Levers are in E-0107's plan (BT-011 section).
