---
id: E-0114
title: "B2 two premium tickets a Market tier for the rich seeds' idle gold"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a second premium ticket a Market tier (premiumPerTier 1 -> 2) take the Prestige-walled idle gold left after D-0444 on the seeds that still have it (1, 5-8), without slowing their ladder?
verdict: "Rejected: premiumPerTier 2 did not take the idle gold (seed 1 Prestige-walled idle weeks 30 -> 33) and cost rungs on 5 of 5 seeds (by week 120: 51/44/44/36/40 -> 48/40/43/21/37); seed 7 ran 55 weeks idle and peaked at 16,693 gold. One premium ticket a Market tier stays."
decisions: []
commit: dcb2b487
---

## Question

After D-0444 to D-0446 (E-0113 normal 8 x 120) gold over 2000 with the goal short of Prestige and not of gold is 54 of 960 seed-weeks (6%; E-0107 95, 10%), 30 of them on seed 1, whose top squad earns about 1,400 gold a week against about 500 elsewhere. The other idle-looking weeks (58 of 112) are a goal short of goods the stall holds (iron and clay at Market tier 3), where the player saves gold for the goods and the step (seed 1 probe, weeks 76-97: goal 1600 gold + 960 at the stall against 2000-2200 on hand), so gold is wanted there. The premium sink buys only from gold past the goal's and 4 weeks of wages, so a second ticket a tier drains only a surplus seed: a sink that grows with the surplus but is priced by the roster's top level (ambition), not the bank. Cross-check: E-0110 (premium drains piles, small); E-0013 C2 (a shop sinks only if its stock is wanted: recruits are).

What would change my mind: kept only if Prestige-walled idle gold falls on seeds 1, 5-8 against E-0113, their rungs by week 120 stay within 3, and nothing else breaks; if idle gold does not move, the remaining idle gold is a Prestige-free-sink question for the designer.

## Setup

`run.sh` (from v5/, AI off, E-0107's diag-bench.ts, `--set roster.premiumPerTier=2`): seed 1 and seeds 5-8 x 120. Control: E-0113 `raw/normal-8x120.json` (same commit, same seeds).

## Result

| seed | idle behind Prestige, ctrl -> p2 | rungs by week 120 | peak gold | premium gold a week (p2) |
|---|---|---|---|---|
| 1 | 30 -> 33 | 51 -> 48 | 6235 -> 5409 | 192 |
| 5 | 1 -> 0 | 44 -> 40 | 3882 -> 3093 | 0 |
| 6 | 2 -> 1 | 44 -> 43 | 3529 -> 2850 | 78 |
| 7 | 12 -> 25 (55-week idle run) | 36 -> 21 | 3112 -> 16693 | 280 |
| 8 | 6 -> 0 | 40 -> 37 | 3746 -> 2946 | 40 |

Seeds 5-8: currency line NO (61 51 79 39%), pile line NO (seed 7, 24 weeks), Morale-walled 17%. Seed 1: Morale-walled 8% (under the 10% line). Seed 7's ladder stalled from about week 40 (14 rungs by week 60, 21 by 120) while its gold piled; the premium buys came from the gold its Prestige steps would have needed later.

## Verdict

One premium ticket a Market tier stays (D-0444's habit as is). A larger premium supply spends the gold that later carries the Prestige-walled goals and slows the ladder; it is not a wanted sink for the rich seed's surplus. The idle gold left (6% of seed-weeks, half on seed 1) has no numeric answer found in this pass (E-0112: dearer nodes; this: more premium tickets): a gold sink that needs no Prestige is the designer question (NOW.md).
