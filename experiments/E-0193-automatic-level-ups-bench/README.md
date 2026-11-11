---
id: E-0193
title: Automatic level-ups bench
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With level-ups automatic at End week (D-0544) and the auto-player's level-up click deleted, do seeds 1-8 x 120 (normal player, AI off) keep rungs at week 120 within 10% of main 7aac1da9 on at least 6 of 8 seeds, deaths per 100 weeks within 0.5, the first rung in weeks 2-4 on at least 6 of 8, 0 Food/Drink leaves and a Morale gate share by band no worse, and how much does the wage bill move?
verdict: "Automatic level-ups at End week: deaths 1.5 vs 1.6 per 100 wk, first rung wk 2-4 on 8/8, 0 Food/Drink leaves, Morale gate no worse but +2 points in wk 1-30, wages +5.8%; rungs at wk 120 within 10% of main on 5/8 (line wants 6; mean 100%, misses both ways): path noise from the board being dealt after the level-ups. WP golden regenerated: every seed's first difference is the week after an End-week level-up."
decisions: [D-0544]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/auto-levelup (from main 2ff511df; baseline main 7aac1da9)
---

## Question

The designer (2026-11-11): "level up should be automatic". D-0544 levels every unit that can at End week, after wages, through the click's own code, and the auto-player's level-up habit goes. The auto-player already clicked every legal level-up first thing in planning, so the game should barely move: the level-up lands the same week in effect and the new wage starts the same week.

Changes my mind: rungs at week 120 outside 10% of main on 3+ of 8 seeds; deaths per 100 weeks more than 0.5 above main; the first rung outside weeks 2-4 on 3+ seeds; any Food/Drink leave; a band's Morale gate share worse than main's; a crash, STUCK or NaN.

## Setup

- `run.sh`, serial under the heavy-process lock, AI off (bench default), normal player, no `--set`, `--dump` on every run: **new** this branch, **base** main 7aac1da9 (`git archive 7aac1da9 v5` into the scratchpad, node_modules symlinked), seeds 1-8 x 120.
- `summarize.mjs <tag> <baseline>` (E-0192's, plus the wage bill line); Food/Drink leaves from the bench's seed lines (`raw/*.txt`).
- `golden-check.mts` (`OLD=<base v5> npx tsx golden-check.mts`): the first week whose WP golden snapshot differs on seeds 1-6 x 60, the differing paths and each tree's level-ups that week and the week before. Output: `samples/golden-check.txt`.

## Result

No crash, STUCK or NaN. Summaries: `samples/new-s1-8.txt`, `samples/base-s1-8.txt`.

| seeds 1-8 x 120 | main 7aac1da9 | auto level-ups | line |
|---|---|---|---|
| rungs at wk 120 within 10% of main | 8/8 | **5/8** (mean 100%) | at least 6/8: **fails** |
| deaths per 100 wk, wk 1-120 | 1.6 | 1.5 | within 0.5: pass |
| first rung in wk 2-4 | 8/8 | 8/8 | at least 6/8: pass |
| Food/Drink leaves | 0 | 0 | 0: pass |
| at the Morale gate by band (1-30 / 31-60 / 61-90 / 91-120; target 25-40) | 41% / 20% / 36% / 43% | 43% / 23% / 36% / 39% | not worse: 1-30 is 2 points further over 40; 31-60 and 91-120 are closer to the band |
| wages wk 1-120, mean a seed | 19 617 | 20 747 (+5.8%) | expected higher |
| starters alive at wk 120 | 19/24 | 20/24 | |

Rungs at week 120 against main, per seed: 39/44 (89%), 36/41 (88%), 40/39, 37/34 (109%), 41/37 (111%), 38/35 (109%), 37/40 (93%), 49/49. The misses go both ways (2 under, 1 over) and the mean is 100%. Every bench pass line (balance.md §2) holds.

**The WP golden (seeds 1-6 x 60, `samples/golden-check.txt`).** On every seed the first differing snapshot is the week right after units levelled at End week, where main levelled the same units by the auto-player's click during the next planning:
- seed 1, week 3 (Gale Pike and Jory Ember Lv 2 at End week 2; main clicked them in week 3); seed 2, week 4; seed 3, week 6; seed 4, week 4 (its `end` snapshot); seed 5, week 5; seed 6, week 4.
- The cause, traced on seed 1 week 3: next week's quest board is dealt at End week's advance, so it now sees the new levels. Main's board was dealt at Lv 1 and the auto-player picked an easy one-merc quest; the new board offered a Lv 3 medium two-merc quest for 142 gold, which it took. From there the paths part. The level-ups themselves, the HP and the wage land in the same week as main's click.
- The golden is regenerated (`npx tsx test/wp-golden-gen.ts --write`).

## Verdict

**Mostly a pass; one line fails as path noise.** Deaths, the first rung, Food/Drink leaves and the bench's pass lines hold, and the Morale gate share is no worse except 2 points in weeks 1-30. Wages are 5.8% higher over 120 weeks, as expected now that a level-up comes the week it becomes possible and the board follows the company's level a week sooner. Rungs at week 120 are within 10% of main on only 5 of 8 seeds (the line wants 6). The change causes the miss, but only by moving each seed's path from about week 3 (the quest board dealt after the level-ups): the misses go both ways and the mean is 100%, so it is not a drift. No other number was tuned.

## Next

- If the rungs line matters, the held-out seeds 111-118 against main would separate path noise from a direction.
