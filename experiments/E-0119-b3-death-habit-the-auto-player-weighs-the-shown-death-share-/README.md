---
id: E-0119
title: B3 death habit: the auto-player weighs the shown death share when it picks a quest (deathCost)
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "Does an auto-player that counts the shown death share as a cost (HABITS.deathCost easy budgets per expected death) cut deaths to under 3 per 100 weeks on every seed without losing rungs or quest pay?"
verdict: "Rejected at both weights: pricing the shown death share cuts deaths from 2.6 to 0.5 (deathCost 10) and 0.4 (deathCost 3) per 100 weeks, but the player then drops hard quests (weeks 91-120: hard 41% to 18% and 16%), quest pay over weekly wages there falls from 4.3 to 2.4-2.5, gold in falls 776 to 603-650 a week, and at deathCost 3 the currency line fails (seed 3 gold 71%). Deaths are the price of hard quests at today's numbers. HABITS.deathCost stays 0 (kept as a test knob)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64 + D-0448 (working tree)
---

## Question

E-0115: 25 deaths over 8 seeds x 120 weeks (2.5 per 100 weeks; seed 4 8, 6.7 per 100), every one on a hard quest with a squad of 3, 21 of 25 on won quests with the shown odds 54-96%. The odds the player sees say 'a merc dies in N% of runs' (estimateQuest's dies share), but the auto-player's quest value is win x budget less expected downs x HABITS.injuryCost x the easy budget: it never reads the death share. A sensible player prices a likely death (a levelled merc gone). The habit test: value less dies x HABITS.deathCost x the easy budget, deathCost 10 (a dead merc costs about ten easy quests). Kept if deaths fall to under 3 per 100 weeks on the median and under the baseline on seed 4, with rungs by week 120 within 2 of the baseline median, quest pay per week within 5%, and the hard share of quests still at least 30%. Dropped otherwise.

## Setup

Code: policy.ts `bestSquad` keeps estimateQuest's `dies`, `chooseQuest` subtracts it (HABITS.deathCost, default 0 so nothing else moves). From v5/, AI off: `DIAG_OUT=../$E/raw/normal-8x120.json npx tsx ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3-bench.ts --seeds 8 --weeks 120 --habits deathCost=10` (seeds 1-8), control E-0116 (the same working tree with deathCost 0). Arm B, added after arm A missed on quest pay: `--habits deathCost=3` into `raw/normal-8x120-dc3.*`.

## Result

Against E-0116 (deathCost 0, same working tree):

| | E-0116 (0) | arm B (3) | arm A (10) |
|---|---|---|---|
| deaths by seed | 0 5 6 0 5 3 4 2 | 0 1 0 0 0 2 0 1 | 0 1 0 0 0 3 1 0 |
| deaths per 100 weeks | 2.6 | 0.4 | 0.5 |
| quests weeks 91-120: easy / medium / hard | 33 / 26 / 41% | 55 / 29 / 16% | 61 / 21 / 18% |
| quest pay over weekly wages, weeks 61-90 / 91-120 | 4.6 / 4.3 | 3.2 / 2.5 | 3.2 / 2.4 |
| gold in a week (median of seeds) | 776 | 650 | 603 |
| rungs by week 120 (median) | 43 | 43 | 42 |
| currency line | yes (37-51%) | NO (seed 3 71%) | yes (38-59%) |
| Contracts Office gold a week | 66 | 74 | |

Every death in E-0115/E-0116 was on a hard quest with a squad of 3; the deaths that remain at deathCost 3 or 10 are 3-4 a run.

## Verdict

A player who prices death as the odds show it stops taking hard quests late, and late quest pay falls back toward B1's level. The death rate (one merc every 40 weeks, all on hard quests) is the cost of the hard quests that keep quest pay high; tuning it is a hard-quest pay or threat question (BT-003), not a habit. No decision; HABITS.deathCost 0 stays as a knob for that later test.

