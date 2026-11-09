---
id: D-0423
title: Balance A: Morale gating from Lv 3 and a quest board with a difficulty ladder (BT-002, BT-003)
status: accepted
date: 2026-11-07
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0101]
sources: []
---

## Context

BT-002: a first Mess Hall alone (about 1.4 Morale) carried a merc to Lv 4, so Morale gated nothing in the opening. BT-003: the designer saw every quest at 98%. The bench now prints what the board offered (the shown odds of the squad a player would send, per card), not only what was taken, and found the cause in the opening: squad 1 read easy 96 / medium 91 / hard 88%, squad 2 96 / 75 / 65, squad 3 88 / 59 / 54 (the founder alone out-fights the level table), and medium's threat (1.1) sat above hard's (1.0). The "98%" itself is the display: 24 wins of 24 simulated runs show as (24 + 0.5) / 25.

## Decision

1. **Morale to reach a level** (`P.morale.forLevel`): Lv 2 stays 0 (an early success: Food served); Lv 3 to 8 become 1.5 / 2.5 / 3 / 3.5 / 4 / 4.5 (were 1 / 1 / 1.5 / 2 / 3 / 4); Lv 10 to 13 become 11 / 18 / 26 / 36 (were 8 / 14 / 21 / 31; E-0039 r3's 12 / 18 / 25 / 34 before the smoothing) and Lv 15 to 17 become 58 / 71 / 84 (were 55 / 67 / 80). The anchors Lv 9 (5), 14 (44), 18 (95), 20 (165) stay. A tier-1 item with its service is about 1.4 Morale, so the first need building answers Lv 2, a second Lv 4, three tier-1 needs Lv 7 and all six the Lv 9 anchor.
2. **Foe strength by squad size** (new `P.quest.sizeThreat`, foes' HP and damage x this, 1.4 / 1.12 / 1): the board's foes are sized per squad member, and one fighter meeting them alone (the 4★ founder) is far above the table.
3. **Difficulty step** (`P.quest.difficultyThreat`): easy 1, medium 1.0 (was 1.1), hard 0.95 (was 1.0). The ladder is then easy about 90 to 96%, medium 61 to 79%, hard 35 to 57% on the shown odds of the squad a player would send; the cards are bimodal (a hard card is a sure win or out of reach more often than in between), as they were.
4. **Pay for risk** (`P.quest.budgetDifficulty`): medium 4.5 (was 4), hard 7.5 (was 6). With real odds on the cards a hard quest is chosen less, and the quest income of three of four seeds fell by a fifth to a half; paying the risk brought gold back under a 60% wall on every seed.
5. **The estimator display** (BT-003, both UIs): the odds text says "24 of 24 sims won" (or "0 of 24") for an unbroken streak and "71% (46 of 64 sims)" otherwise (`oddsText`, `QuestEstimate.sims`, `FightEstimate.sims`); the numbers the auto-player and the bench read are unchanged. No probability label was moved to manufacture difficulty.

## Consequences

Board odds (the shown odds of the squad a player would send, mean over cards), 4 seeds x 120 weeks, final run: easy 90 to 96% in every band; medium 77 / 79 / 61 / 69 / 62% in weeks 1-10 / 11-25 / 26-40 / 41-80 / 81+; hard 35 / 56 / 53 / 57 / 52% (before: easy 96, medium 90 to 64, hard 81 to 57, falling with the weeks). Morale-walled share of mercs 9% (the line is 10 to 40%: still just under). Balance pages updated (balance.md Morale table). The taken win rates stay high (easy 98, medium 92, hard 96%): the auto-player takes the best card it likely wins, as a sensible player does; the spread is on the board, not in what a careful chooser picks. `HABITS.minWin` (0.6) was not touched. Hard in weeks 1 to 10 reads 35% on average (a squad of 1 at x1.4): ease `sizeThreat[0]` to 1.3 if it plays too hard.

## Options considered

Raising `levelOffset` (medium +2, hard +3): the same mean, but it also raises every quest's pay and rounds on whole levels; the threat factors are finer and leave pay to the budget. A uniform threat for all squad sizes: hard read 90%+ in weeks 1 to 10 and 35% in weeks 80+.
