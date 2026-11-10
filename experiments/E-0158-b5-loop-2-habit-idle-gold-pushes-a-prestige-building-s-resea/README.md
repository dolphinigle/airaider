---
id: E-0158
title: B5 loop 2 habit: idle gold pushes a Prestige building's research
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does pushing a Prestige building's research and build while gold piles (past the reserve and 15 weeks of wages) unwedge a Prestige-stalled base without costing rungs or survival over 120 weeks?
verdict: Keep idlePrestigePush - from the by-hand week-21 save Prestige 82 to 121 by week 25; seeds 1-8 x 120 neutral (348 against 349 rungs, fires on 2 seeds).
decisions: [D-0484]             # decisions it led to or proposed, e.g. [D-0005]
commit: 0ca42b84
---

## Question

E-0155 by hand (seed 105): after an off-policy opening the auto-player sat at "Next ◆58" for 16 weeks (weeks 5-21) with gold climbing to 1,888, researching the Infirmary, Tailor, Market and Hunter's Lodge, never a second Prestige building (the Garden, ◆5). The next rung always waits on Prestige; a player with gold piling adds a Prestige source. Habit: `ladderPush` (25, research and build of a Prestige building) also applies while gold less the reserve exceeds `pileWeeks` (15) weeks of wages (`idlePrestigePush`).

Would change my mind: from the by-hand save (week 21, gold 1,553, Prestige 50/44) the habit does not research a Prestige building that week; over seeds 1-8 x 120 rungs down more than 2% against E-0156's 349, any Food/Drink leave, deaths up, the currency line failing on a seed, or idle gold up.

## Setup

HEAD 0ca42b84 plus D-0483 (E-0156) and this habit, AI off. (1) The E-0155 by-hand save on seed 105, week 21 (copied, never re-saved over), `cli auto --weeks 1 --quiet false` then 3 more weeks, with the habit and with `idlePrestigePush: false`. (2) `diag-bench.ts --seeds 8 --from 1 --weeks 120`, against E-0156's `normal-1-8x120-line` (same code without this habit).

## Result

(1) By-hand save, seed 105 week 21 (gold 1,553, Prestige 50 in use 44, "Next ◆58"): with the habit the auto-player researches and builds the Garden (◆5, 25 g) that week; by week 25 Prestige 121 (in use 107), "Next ◆130". With `idlePrestigePush: false` it researches the Inn and buys Library Tier 2: Prestige 82 (in use 72) at week 25.

(2) Seeds 1-8 x 120 (`node key.mjs`), against E-0156's `normal-1-8x120-line` (same code without this habit):

| | rungs (by seed) | deaths | idle gold | currency line | starters alive | quest gold/wk |
|---|---|---|---|---|---|---|
| without (E-0156) | 349 (42 40 43 42 42 48 43 49) | 29 | 4% | 46-53% | 15/24 | 966 |
| **with** | 348 (42 40 43 42 42 45 43 51) | 31 | 4% | 46-56% | 14/24 | 965 |

It fires on 2 of 8 seeds (6 and 8; the other six equal exactly); 0 Food/Drink leaves either way.

## Verdict

Keep (D-0484): it unwedges the by-hand stall (Prestige 82 to 121 by week 25 from the same save) and is neutral over 120 weeks on the tuning seeds (348 against 349 rungs; fires on 2 seeds). The pure auto-player rarely piles gold early, so the bench barely sees it; it is a habit for states a human's opening leaves.

## Next

Optional. The follow-up it suggests.
