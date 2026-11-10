---
id: E-0164
title: Food leave threshold: lower P.food.fedShare and drop the auto-player's Food/Drink untick micro
date: 2026-11-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the auto-player's Food/Drink un-tick micro deleted (it plays a human who does not micro-manage) and P.food.fedShare lowered from 1 (0.6 first, then 0.5 or 0.75), does the even share of a short good keep 0 Food/Drink leaves and 0 hungry/thirsty merc-weeks in the first winter on tuning seeds 1-8 and fresh 201-208 x 120, with the opening's Food/Drink stock clock unchanged?
verdict: "Pass at P.food.fedShare 0.6 (one value): 0 Food/Drink leaves on tuning 1-8 and fresh 201-208 x 120, 0 hungry/thirsty merc-weeks in weeks 1-12, the opening identical to the old habits; the per-merc rationing and shareGuardAct deleted, but the all-mercs untick of an EMPTY Food/Drink good must stay (without it 249 left on seeds 1-8)."
decisions: [D-0510]
commit: 05390f8e plus the D-0510 working tree (code/pressure)
---

## Question

The pressure design (docs/design/pressure-design-2026-11-10.md, A(c)) found the Food/Drink leave rule asks the player for a weekly per-merc un-tick chore: a short good is shared out evenly, and under P.food.fedShare 1 a merc 3% short of fruit is a short week, so three thin weeks lose mercs unless the player unticks the good for some mercs each week (the auto-player did this with wantedAccess's Food/Drink rationing and shareGuardAct). The designer rejected a new shortage order as too much for a prototype ("seems pretty dumb for a prototype"). The smallest fix is one number: a merc is short only when it got well under its share.

Changes my mind: any Food or Drink leave on the 16 seeds at all three values (then the old habits stay and it goes to the designer); hungry/thirsty merc-weeks in weeks 9-12; the opening's Food stock at the first winter's start or the Market goods gold in weeks 8-12 moving clearly from the baseline (the opening must stay tight); a crash, STUCK or NaN.

## Setup

Branch code/pressure from 05390f8e, AI off (bench default), no `--set`. The bench is `diag-bench.ts` (E-0160's copy, `bench.ts` unchanged since then), read with `winter.mjs` and `key.mjs` (E-0160's) and `hunger.mjs` (new: leaves, hungry+thirsty merc-weeks by span, whole-roster short weeks after week 50). `run.sh TAG WEEKS` runs tuning seeds 1-8 and fresh seeds 201-208 serially under the heavy-process flock.
- **base:** the old code (fedShare 1, old habits), 16 seeds x 20 weeks: the opening baseline.
- **f06 (round 1):** fedShare 0.6; `shareGuardAct` and ALL of `wantedAccess`'s Food/Drink branch deleted. Seeds 1-8 x 120, then stopped.
- **g06 (round 2):** fedShare 0.6; `shareGuardAct` and the per-merc Food/Drink rationing deleted; the untick of an empty Food/Drink good for every merc kept. 16 seeds x 120.
- **Golden check:** `golden-check.mts` plays the WP golden seeds 1-6 x 60 on the old tree (a detached worktree at 05390f8e) and on the new one. It lists each Food/Drink access pick and the first week whose snapshot differs from `v5/test/wp-golden.json`. `AT=seed,week` lists the picks at one week.

## Result

| | base (old, 20 wk) | f06: all Food/Drink unticks deleted | **g06: empty-good untick kept** |
|---|---|---|---|
| Food/Drink leaves, seeds 1-8 x 120 | 0 in wk 1-20 | **236 Food + 13 Drink** (seed 4: 90, seed 5: 79) | **0** |
| Food/Drink leaves, seeds 201-208 x 120 | 0 in wk 1-20 | not run | **0** |
| hungry/thirsty merc-weeks wk 1-12 and wk 9-12 | 0 / 0 | 0 / 0 | **0 / 0** on 16 of 16 |
| Food stock at the first winter's start (1-8; 201-208) | 12.4 11.6 12.3 7.9 19.1 8.3 7.1 11.3; 7.5 4.9 6.6 7.5 14.8 13.7 7.8 11.7 | same | **same, every seed** |
| Market goods gold wk 8-12 | 0-400 by seed | same | **same, every seed** |
| hungry+thirsty merc-weeks, whole game | - | 3854 | 79 (1-8), 36 (201-208); 6 whole-roster short weeks after week 50 |
| rungs by week 120 (median) | - | - | 40 (1-8), 38 (201-208) |
| deaths, starters alive at wk 120 | - | - | 22, 17/24 (1-8); 16, 20/24 (201-208) |
| crash, STUCK, NaN | none | none | none |

**Why round 1 failed:** the shares were not thin. Every merc sat at 0.25-0.50 with plenty of vegetables. Seed 4 in week 39: vegetables 34.5 in stock, but the fruit, meal and bread items had none. An empty item keeps its share of the basket (base.md "Shortage"), so every merc ate 25%. The old `wantedAccess` took an empty good off every basket while another good of the need was in stock (D-0446, D-0475). That puts the whole share on the stocked good. It is not the per-merc micro, so round 2 keeps it.

**The golden (seeds 1-6 x 60):** seeds 2, 5 and 6 replay exactly. Seeds 1, 3 and 4 differ first in the week where the old habits made a per-merc Food pick. Seed 1, week 37: the old tree unticks meat for 12 mercs one by one, the new tree does nothing. Seed 3, week 51: the old tree unticks and re-ticks fish per merc, the new tree only unticks the empty meal for everyone. Seed 4, week 19: the old tree unticks fruit (0.3 in stock) for 5 of 9 mercs, the new tree does nothing. The golden is regenerated (D-0510).

## Verdict

**Pass with one value, 0.6.** No other value was needed. The weekly per-merc Food/Drink chore is gone: the even share plus "short only under 60%" keeps every merc fed on 16 seeds x 120. The opening's Food clock is unchanged. Hungry thoughts still show up mid-game as warnings, and nobody leaves. One thing the number cannot fix: an empty Food/Drink item drags every merc's share down until its good is unticked for everyone. The auto-player keeps that habit. A human must still do it one merc at a time, or switch the item off at its building. That goes to the designer as a core question (D-0510, NOW.md).

## Next

The designer's call on the empty-item trap. The smallest rule would be that an item with none in stock leaves the basket (its share goes to the need's other goods), which deletes the habit. That is an engine rule change, so it is not Claude's to make.
