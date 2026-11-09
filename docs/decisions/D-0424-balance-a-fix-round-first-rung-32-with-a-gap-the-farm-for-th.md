---
id: D-0424
title: Balance A fix round: first rung 32 with a gap, the Farm for the Mess Hall, squads that leave the Cook home, Morale Lv 10 to 17, XP x1.5, quest threat 1 / 0.94 / 0.92 (BT-001, BT-002, BT-003, BT-007)
status: accepted
date: 2026-11-07
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0102]
sources: []
---

## Context

An independent check of E-0101 (D-0422, D-0423) found the ladder's first rung paid in week 1 on every seed (a staffed Library holds 26 to 28 and rung 0 sat at 22), rungs 1 to 4 paying in one week, the Morale supply arriving at weeks 7 to 17 (so Lv 2 was late and level pace lagged), and taken quest win rates of 94 to 98%. Diagnosis by trace (E-0102): the auto-player built a Mess Hall without a Farm (a Farm stood by week 9 on 2 of 12 seeds) and sent the Cook on quests, so Food went unserved; held is lumpy and rung spacing was smaller than a lump; the quest cards are bimodal at every threat and luck setting tried. These are numbers and auto-player policy (E-0068), the balancer's; no design or accepted rule changes.

## Decision

1. **Ladder** (BT-001, BT-005; D-0367): `P.prestige.ladder.first` 32 (was 22: above a lone staffed Library, so the baseline never pays it; reached with the second Prestige source, weeks 2 to 4), new `afterFirst` 16 (rung 1 sits at 60, then 72, 86, 101, 118 ... so a source's lump does not sweep the early rungs). Rewards unchanged. `HABITS.ladderPushRungs` 2 to 1 (the Prestige push applies to the first rung only).
2. **Auto-player** (E-0068): (a) `starvesNeed`: research and build of the maker of a good a built Mess Hall's items lack (the Farm) score 99 with no unbuilt penalty; (b) the squad's value subtracts `awayNeedCost` 0.12 per need `awayCost` says it leaves unserved and `awayPrestigeCost` 0.1 times the share of held Prestige lost; (c) `idlePrestigeJobs`: `prestigeJobCost` 0.25 for each Prestige building's Job whose every possible worker is on the squad, while free Prestige is under 5% of held plus 5 (without it a seed sat 90 weeks at held = in use, 110,161 gold, with the two Leadership holders on every squad and the Guild Hall idle).
3. **Morale** (BT-002): `forLevel` Lv 10 to 13 are 12 / 21 / 30 / 41 (were 11 / 18 / 26 / 36), Lv 15 to 17 are 60 / 73 / 87 (were 58 / 71 / 84); Lv 3 to 9 and the anchors (9, 14, 18, 20) unchanged.
4. **XP** (BT-007, within D-0390: the bar still holds one level of overflow): `workXp` 15, `traineeXp` 30, `questXp` 30 / 45 / 68 (each x1.5).
5. **Quests** (BT-003): `difficultyThreat` medium 0.94 and hard 0.92 (were 1 and 0.95; a 0.03 step moves the shown odds by about 6 points). Not touched: probability labels, `formSpread`, Weak / Resist, `HABITS.minWin`.

## Consequences

Measured in E-0102 (8 seeds x 120 weeks): the first rung pays in weeks 2 to 4 on 9 of 12 seeds (never week 1), later rungs spread (medians 4 / 5 / 6 / 9 / 10 / 14); Morale 1.4 at week 5 (was -1.7) and the mean level 2.7 / 4.3 / 5.5 at weeks 10 / 20 / 30 (pre-stream 1.8 / 3.6 / 5.0); the board reads easy 90 to 95 / medium 64 to 76 / hard 45 to 61%; every pass line holds except the Morale-walled share (9%, line 10) and one 11-week stock pile. The **taken** win rates stay 94 to 99%: the cards are bimodal, so the chooser takes sure cards; this is not a number to move (BT-004's fights are left alone). design/balance.md updated (Morale table, ladder, XP, board threat). Deaths rose from 6 in 480 seed-weeks to 19 in 960 (the harder hard and the longer game).

## Options considered

`formSpread` 0.45 / 0.7, Weak / Resist 1.3 / 0.7, `levelOffset` hard 2, `minWin` 0.4 / 0.5: none moved the taken rate (E-0102). A uniform shift of every Morale gate instead of Lv 10 to 17: it would take the Lv 3 / 4 steps the designer wants as a deliberate improvement. Raising XP bars instead of XP rates: contradicts D-0390's thin slice.
