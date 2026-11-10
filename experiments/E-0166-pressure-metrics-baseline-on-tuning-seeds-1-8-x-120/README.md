---
id: E-0166
title: Pressure metrics baseline on tuning seeds 1-8 x 120
date: 2026-11-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the pressure metrics added to the bench (D-0512), where does the current build (D-0510 on top of the WP refactor) stand on tuning seeds 1-8 x 120 for gold wall depth, the goal short of gold, the share of mercs at the Morale gate by 30-week band, quests taken (win %, hard share) by band, and idle gold after week 120?
verdict: "Baseline recorded (no tuning): the gold wall line passes 8/8 (deep share 0-20%, median depth 0.2-0.9 wk; goal short of gold 70-89% of wk 13-120) where the old 60% currency line fails 3/8; the Morale gate is 33% / 16% / 22% / 28% by band, under the 25-40% aim in weeks 31-90; quests win 91-97% and the hard share falls 60% -> 34%; idle gold after week 120 needs a 240-week run."
decisions: [D-0512]
commit: 70a54ae3 plus the D-0512 bench (code/pressure, committed with this record)
---

## Question

The pressure design (docs/design/pressure-design-2026-11-10.md, scratchpad full text §C and §D item 2) asks for numbers that say whether the player is ever uncomfortable: gold must be wanted (BT-005), Morale must be a gate the player feels (the designer's steer: Morale slack is a tuning fault), and quests must stay a risk. Before any tuning stage this run records where the build stands, so later stages compare against it. No tuning in this stage.

What would change our minds: nothing is tuned here; the run is a baseline. A bench crash, STUCK or NaN, or numbers far from E-0160's held-out readings (gold-only wall depth 0.4-1.2 weeks of income) would mean the metric is wrong, not the game.

## Setup

Code: branch `code/pressure`, the D-0512 bench (v5/src/cli/bench.ts, its "Pressure" section and the replaced currency pass line). `run.sh`: `npm run -s cli -- bench --seeds 8 --weeks 120`, AI off (bench default), no `--set`, under the heavy-process lock. Output in `raw/normal-8x120.txt` (gitignored).

## Result

8 of 8 seeds ran 120 weeks: no crash, STUCK, NaN or error line; 188.5 s per 100 weeks (about 58 min). Every balance.md pass line says yes.

**Gold wall (D-0512 line), per seed:**

| seed | gold-walled wk | median depth (wk of income) | deeper than 3 wk | goal short of gold, wk 13-120 | old line: gold share of blocked wk |
|---|---|---|---|---|---|
| 1 | 106 | 0.5 | 2% | 89% | 55% |
| 2 | 84 | 0.4 | 1% | 71% | 34% |
| 3 | 104 | 0.7 | 11% | 88% | **68%** |
| 4 | 97 | 0.9 | 18% | 82% | **71%** |
| 5 | 101 | 0.6 | **20%** (on the line) | 84% | 60% |
| 6 | 91 | 0.8 | 5% | 81% | **64%** |
| 7 | 93 | 0.3 | 3% | 76% | 43% |
| 8 | 79 | 0.2 | 0% | 70% | 39% |

The new line passes 8/8; the old 60% line would fail seeds 3, 4 and 6.

**By 30-week band, all seeds pooled:**

| weeks | at the Morale gate | quests taken | win % | hard share |
|---|---|---|---|---|
| 1-30 | 33% | 240 | 91% | 60% |
| 31-60 | **16%** | 239 | 94% | 47% |
| 61-90 | **22%** | 239 | 97% | 34% |
| 91-120 | 28% | 235 | 96% | 34% |

Idle gold after week 120: not measured (a 120-week run has no such weeks; the line prints "-").

Other numbers: deaths 3 3 2 1 4 5 2 2, 0 Food/Drink leaves; rungs by week 120: 44 41 33 37 38 40 42 50; Morale-walled 12%; longest pile 4 weeks; quests overall easy 302 taken (98% won), medium 233 (92%), hard 418 (93%).

## Verdict

The metrics work and the baseline is on record. Gold is wanted and its wall is shallow on every seed. The Morale gate is too open in weeks 31-90 (16-22% against the pressure design's 25-40% aim), so the designer's steer holds: Morale slack is the first tuning target. Quests get safer as the game goes: wins rise to 96-97% while the hard share falls from 60% to 34%. Idle gold needs an 8 x 240 run.

## Next

The tuning stages compare against this run: the Morale gate (forLevel, itemPoints, basketQ), wages, and the world level. Read idle gold on an 8 x 240 run.
