---
id: D-0521
title: The quest board is dealt at the world level, round(4 + rungs paid / 5) clamped to the board squad's fighting level -2..+1; cards at world -1 / 0 / +1; one threat line on the board
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: [D-0520]
superseded-by:
evidence: [E-0175, E-0177]
sources: []
---

## Context

D-0507 item 1 (the designer: "world level sounds good") puts the quest board on a level the squad does not set; "the sizes are the balancer's". E-0175's replay sized it (D-0520: round(4 + rungs / 5), clamped to the squad's fighting level +-2). Fable's engine-stage rule (2026-11-11) keeps that formula and changes one number: the clamp is asymmetric, because one level over the squad costs 50-90 points of played-out odds and one level under costs only pay; D-0520's +-2 left the easy card under 70% in 22% of weeks 1-30 and 13-18% of weeks 91-150, exactly the weeks the world sat at the top of the clamp. With +1 up the easy card (world - 1) never sits above the squad's level. The designer (2026-11-10): "rmb we are PROTOTYPING so we want the core game": no grace weeks, no catch-up rule, no second dial.

## Decision

1. **World level** = round(`quest.worldBase` + `quest.worldPerRung` 0.2 x Prestige rungs paid; the base is Fable's 4 here, 5 after the bench, D-0522), clamped to [the board squad's fighting level - `quest.worldClampDown` 2, + `quest.worldClampUp` 1] and to levels 1..25 (`worldLevel`, engine/quest/board.ts). `squadLevel` is used only inside the clamp.
2. **Cards** at world - 1 / world / world + 1 (`quest.levelOffset` easy -1, medium 0, hard +1; was -1 / +1 / +1 on the squad). `difficultyThreat` (the part level between cards on one board) and `sizeThreat` stay as they are; no foe or star factor is added.
3. **The board line** (both UIs, `worldView`): a shield chip in the board header, "Threat Lv 7 · your band Lv 8 · rises in 3 rungs", green when the band is at or above the threat, amber one under; the rungs to the next rise are projected from the formula (the next rung count whose rounded world is higher; with the round, 5 - (rungs mod 5) is off by the rounding, so the engine counts it). While the clamp holds the world (the base's progress is outside the band -2..+1), it reads "held to your band" instead, since paying rungs would not move it. The tip, one sentence: "The land's threat grows with your Prestige; quests are set to it." The text UI prints the same line above the cards. The threat is the dealt board's medium level, so the line always matches the cards.
4. **Bench tooling:** `bench --dump file.json` writes each week's board odds, the medium level, the board squad's level, the quest taken, its pay and rungs, and death weeks, for an experiment's own summary (E-0177's summarize.mjs).
5. Supersedes D-0520 (its size and cards stand; its +2 up-clamp becomes +1, and this record builds it).

## Consequences

- quests.md "The board" carries the world level; the "quest level follows the strongest squad" rule is gone (quests.md, balance.md, loop.md, combat.md).
- Every auto-played week from week 1 changes (the week-1 board's hard card is a level up), so the WP golden is regenerated (D-0522).
- The bench numbers and any tuning rounds are E-0177's.
