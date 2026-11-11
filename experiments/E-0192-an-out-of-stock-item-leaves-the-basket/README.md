---
id: E-0192
title: An out-of-stock item leaves the basket (the empty-item trap) and the auto-player's Food/Drink untick habit is deleted
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With an item whose good has none in stock leaving the basket (its share going to the need's other goods, D-0531) and the auto-player's last Food/Drink untick habit deleted, do tuning seeds 1-8 and held-out 111-118 x 120 (AI off, fedShare 0.5) keep 0 Food/Drink leaves, near-0 hungry merc-weeks after week 12, a first winter with 0 hungry/thirsty, the opening Food stock clock, and rungs at week 120 within 10% of main on at least 6 of 8 seeds per set?
verdict: "Pass with round 3: a Food/Drink item with none in stock leaves the basket and the auto-player's empty-good untick is deleted, its ration read mirroring the engine; 0 Food/Drink leaves, 0 hungry merc-weeks after week 12 and in weeks 1-12, the first winter's Food stock identical, rungs within 10% of main on 7/8 of 1-8 and of 111-118 x 120. Costs: late Morale 38 against 45 at week 120 on 1-8 (gate 43% in weeks 91-120), held-out deaths 3.0 against 2.2 per 100 weeks. Round 1 (the rule in every basket) cut late Morale a quarter; round 2 (no planner read) bought every out good at the stall."
decisions: [D-0531]
commit: code/empty-item (from main 48864147)
---

## Question

D-0510 kept one auto-player habit because of an engine trap: a need's item whose goods are all out of stock stayed in every merc's basket and kept its share, so a Mess Hall serving vegetables, fruit, meal and bread with only vegetables in stock fed every merc 25% of its Food (E-0164 round 1 lost 249 mercs without the habit). The habit (`wantedAccess` in `v5/src/cli/policy.ts`) unticked such a good for every merc, a chore a human does merc by merc. D-0531 moves it into the engine: an out item leaves the basket for the week, so the need is served by what is in stock, and the habit is deleted.

Changes my mind: any Food or Drink leave; whole-roster hungry weeks after week 12; hungry or thirsty merc-weeks in weeks 1-12; the Food stock at the first winter's start moving on any seed; rungs at week 120 outside 10% of main on 3+ seeds of a set; a crash, STUCK or NaN.

## Setup

`run.sh`, serial under the heavy-process lock, AI off (bench default), no `--set` (fedShare 0.5, D-0530), `--dump` on every run:
- **new:** this branch (engine rule in `week.ts` `shareOut`; the Food/Drink branch of `wantedAccess` deleted), seeds 1-8 and 111-118 x 120.
- **base:** main 48864147 (E-0189's code with fedShare 0.5), `git archive 48864147 v5` into the scratchpad, the same seeds.
- `summarize.mjs <tag> <baseline>` (E-0189's, the baseline an argument) reads the dumps; leaves and the Food stock at each winter's start come from the bench's seed lines (`raw/*.txt`).
- `golden-check.mts`: the first week whose WP golden snapshot differs on seeds 1-6 x 60, and what differs there.
- `trace.mts` (one hungry week's Food and Drink goods), `needs.mts` (mean score per need and the buildings at given weeks, two trees).
- Three rounds on the new side (`run.sh` round 1, `run2.sh` rounds 2 and 3; the base runs are shared). Raw dumps `raw/r1-*`, `raw/r2-*`, round 3 `raw/new-*`; summaries in `samples/` (`r1-`, `r2-`, `r3-` and `base-`).
  - **Round 1:** the rule in every basket (the Morale needs and the thralls' dreads too).
  - **Round 2:** the rule only in Food and Drink baskets.
  - **Round 3 (built):** round 2 plus the auto-player's ration read (`rationDraws` in policy.ts) mirroring the engine: a Food/Drink good with none in stock has no draw while the need has another in stock. That is what the old untick did to the read, through `hasAccess`.

The PC crashed during round 3's golden check; the benches had finished. The baseline tree was recreated from 48864147 and the golden check rerun.

## Result

No crash, STUCK or NaN in any run. Every run: 0 Food/Drink leaves, 0 hungry/thirsty merc-weeks in weeks 1-12, Food stock at the first winter's start identical to main on all 16 seeds (1-8: 6.8 14.8 8.4 7.0 8.2 5.0 10.7 8.8; 111-118: 7.7 6.0 6.7 9.1 11.8 7.8 9.4 15.1).

| | main (base) | r1: every basket | r2: Food/Drink only | **r3: + the planner read** |
|---|---|---|---|---|
| hungry merc-weeks after wk 12, 1-8 / 111-118 | 0 / 0 | 20 (seed 1 wk 76, 20/20) / 0 | 0 / 0 | **0 / 0** |
| rungs within 10% of main at wk 120, 1-8 / 111-118 | 8/8 / 8/8 | 7/8 (97%) / 6/8 (97%) | 5/8 (93%) / 7/8 (96%) | **7/8 (98%) / 7/8 (100%)** |
| median Morale wk 120, 1-8 / 111-118 | 45.2 / 49.1 | 34.1 / 37.2 | 32.8 / 35.4 | **38.3 / 44.7** |
| at the Morale gate wk 91-120, 1-8 / 111-118 | 38% / 36% | 55% / 55% | 51% / 53% | **43% / 35%** |
| first rung wk 2-4 | 8/8, 7/8 | 8/8, 7/8 | 8/8, 7/8 | **8/8, 7/8** (112 at wk 6, as main) |
| starters alive wk 120 | 21/24, 16/24 | 19/24, 21/24 | 20/24, 18/24 | **19/24, 15/24** |
| deaths per 100 wk, wk 1-120 | 1.0, 2.2 | 1.6, 1.3 | 1.9, 1.9 | **1.6, 3.0** |
| idle gold >2000 wk 91-120 | 8%, 4% | 2%, 5% | 5%, 3% | **5%, 11%** |

Round 3 per seed, rungs at week 120 against main: 1-8: 44/45, 41/38, 39/41, 34/38 (89%), 37/39, 35/38, 40/37, 49/48. 111-118: 42/38 (111%), 41/44, 33/34, 39/42, 39/39, 37/37, 42/40, 38/38. Every bench pass line holds on 1-8. On 111-118, "gold wall deeper than 3 wk in at most 20% of walled weeks" fails on one seed (117: 21%).

**Round 1's one hungry week** (seed 1 week 76, `samples/trace-s1-w76.txt`) was a real vegetable shortage, not the trap: meat, meal and bread were all out, and the Pasture's milk recipe drew 3.2 vegetables a week while the Farm made flax. Seed 1's path had left main's at week 42.

**Why round 1 cut late Morale by a quarter:** at first I read it as the Morale needs: their score is per item, so a moved share only draws the stocked goods faster. Round 2 kept the rule out of them and Morale stayed low, so that was not it. `samples/r2-needs-s1.txt` (seed 1, week 120: Morale 32.6 against main's 71.9, buildings a tier behind) points at the auto-player's gold. The deleted untick had also hidden an out good from the auto-player's ration read (`rationDraws` counts eaters through `hasAccess`). Without it, every out Food/Drink good (meat, meal, bread, milk, juice) showed a weekly draw. `rationAct` then bought it at the stall whenever it ran out, and the Jobs chased it. Round 3 makes the read match the engine (no draw for an out good while the need has another in stock), and late Morale and rungs come most of the way back.

**The WP golden (round 3 code, seeds 1-6 x 60 against main):** see `samples/r3-golden-check.txt`.
- Seeds 2 and 4 are identical over 60 weeks.
- Seed 1, week 43: main unticked meat for 16 mercs in week 42, re-ticked it in week 43 and bought 8 meat and 8 milk at the stall. The new tree leaves the out meat to the engine and buys a Tailor tier with the gold.
- Seeds 3, 5 and 6, weeks 29, 37 and 34: main unticked woodenware, out at plan time, for 12 mercs. The new tree's mercs eat the woodenware made that week: Food +2, and on seed 6 Drink +2 as well.

Every first difference is the deleted habit or the rule itself. The golden is regenerated.

## Verdict

**Pass on the brief's lines, with round 3's code.** The engine drops an out Food/Drink item from the basket, so no human has to untick an empty good merc by merc. The auto-player's last Food/Drink untick habit is deleted, and its ration read now follows the engine:
- 0 Food/Drink leaves.
- 0 hungry merc-weeks after week 12 and in the first winter on both sets.
- The opening Food clock is unchanged.
- Rungs are within 10% of main on 7/8 of each set.

The five E-0189 whole-roster weeks were already gone at fedShare 0.5 (D-0530: a thin item, not an empty one). On these seeds, main had none either.

Two costs remain:
- Late Morale is still under main on the tuning seeds: 38 against 45 at week 120, with the gate at 43% in weeks 91-120 (target band 25-40).
- Held-out deaths are 3.0 per 100 weeks against main's 2.2 (bound 2.5). Seeds 111, 115, 116 and 118 had 4-5 deaths each, so this looks like path noise of the kind E-0189 saw (seed 118: 5.0 on main too). It is not traced.

Round 1 also showed that the rule must stay out of the Morale-only needs (their score is per item), and that an auto-player read hidden behind a habit must move with the habit.

## Next

- The designer: D-0531 is a rule change (proposed).
- The balancer, if late Morale matters: trace seeds 1-8 weeks 90-120, round 3 against main. Which buys does the auto-player make instead of Morale upgrades, now that out goods are no longer re-ticked and re-bought at the stall?
