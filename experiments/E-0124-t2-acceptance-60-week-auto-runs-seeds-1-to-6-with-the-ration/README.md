---
id: E-0124
title: T2 acceptance: 60-week auto-runs, seeds 1 to 6, with the ration habits (Food and Drink leaves, winter, carried HP)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the auto-player's ration habits (D-0458), how many mercs leave over Food and Drink in 60 weeks, does the first winter pass, and how do carried HP and the Medicine shortage show up?
verdict: Report only (tuning is T3): 0 Food and 3 Drink leaves over 6 seeds x 60 weeks (all in the opening, weeks 6 to 8, none in a winter), every winter passed with Food in stock, quests won 93% (6 of 9 with a wounded goer), 7 deaths; the Medicine shortage hit one seed hard (seed 3: 15 weeks with no medicine, 12 unhealed); linen is out 9 to 27 weeks a seed (no Laundry, no harm).
decisions: [D-0458]
commit:
---

## Question

Stage T2 of the night build (D-0449 to D-0452 accepted, T1 built the engine): the auto-player had no habits for water, herbs or linen, so 40-week runs lost many mercs to thirst (D-0456 Consequences). After the habits of D-0458, the acceptance asks for 60-week auto-runs on seeds 1 to 6 reporting Food and Drink leaves, winter survival, the win rate with carried HP and deaths. Report only; the balance pass (T3) tunes the numbers.

## Setup

Night worktree, branch `code/night-2026-11-07`, the T2 tree before its commit (T1 head e9557351 plus the T2 changes). AI off, offline.

```
cd v5 && npm run -s cli -- bench --seeds 6 --weeks 60
```

The bench's new rations line per seed and its Rations table (D-0458): leaves over Food and Drink (in a winter week), weeks each ration good ended at zero, weeks with every Medicine good out, weeks a merc ended carrying a wound, the squad's HP share at each quest start, quests won (all, and those with a wounded goer). A day-by-day diagnostic of the opening (per-week ration stocks, leaves, buys) was a scratch script, not kept.

Before the habits (T1 head, the scratch diagnostic, seed 1): 7 mercs left over Drink by week 12 and 11 by week 24, water at zero from week 3 while gold piled past 2,000.

## Result

| seed | left Food | left Drink | winter Food stock at each start | water out (wk) | herbs out | no medicine | unhealed | HP at start <90% | quests won | deaths |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0 | 5.7 / 22.3 / 39 / 62.7 / 46.4 | 1 | 1 | 0 | 0 | 0 of 60 | 57/60 | 1 |
| 2 | 0 | 0 | 3.5 / 13.8 / 25.1 / 41.7 / 40.9 | 0 | 4 | 4 | 2 | 0 of 60 | 54/60 | 0 |
| 3 | 0 | 0 | 4.4 / 11.5 / 25.4 / 29.9 / 22.6 | 3 | 19 | 15 | 12 | 8 of 60 (lowest 24%) | 50/60 (6/9 wounded) | 0 |
| 4 | 0 | 0 | 3.3 / 17.5 / 21.4 / 55.6 / 69.6 | 0 | 11 | 0 | 0 | 0 of 59 | 57/59 | 2 |
| 5 | 0 | 2 | 3.4 / 16.1 / 11.5 / 11.7 / 10.7 | 4 | 0 | 0 | 0 | 0 of 59 | 57/59 | 2 |
| 6 | 0 | 1 | 4.6 / 16.5 / 33.8 / 40.2 / 56.3 | 3 | 0 | 0 | 0 | 0 of 60 | 57/60 | 2 |

Over seeds: 0 Food leaves, 3 Drink leaves (none in a winter week), 7 deaths; quests won 93% (332 of 358), with a wounded goer 67% (6 of 9); squad HP under 90% at the start of 2% of runs. Linen out 9 / 25 / 27 / 18 / 24 / 20 weeks (no Laundry yet, so nothing is lost but the stock line). Pass lines: all yes but "no currency the wall over 60%" (seed 3 63%). Speed 49 s per 100 weeks.

Observations:
- The Drink leaves are in the opening (weeks 6 to 8, seeds 5 and 6): the starting water (1.8, about 4 weeks for 3 starters) runs out before the Work Yard's water yield and its second Laborer are in, once recruits join. The Mess Hall's Server now ranks below the ration makers (D-0458).
- Wood is the opening's wall on poor seeds: one or two Work Yard Laborers make wood and water while the Hygiene ration draws 0.15 wood a merc a week; seed 2 (30-week scratch run) waited on wood for every build from week 5 to 12 with 6 mercs. D-0452 flagged it ("Wood doubling as the build material is the main balance risk").
- The Medicine shortage is rare but sticky on a seed with no Survival holder (seed 3: no Hunter, the Market came late): 15 weeks out, wounded goers start at down to 24% HP.

## Verdict

The habits keep Food fully and Drink almost fully stocked over 60 weeks; every first winter passed. Left to T3: the opening water clock (start stock or the yield's timing), wood against the Hygiene ration and the builds, the herbs source when nobody holds Survival, and linen with no Laundry.
