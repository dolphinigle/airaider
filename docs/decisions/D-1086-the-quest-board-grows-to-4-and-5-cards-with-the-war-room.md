---
id: D-1086
title: "The quest board grows with the War Room: 4 cards from its T2 step (2 easy, 2 medium), 4 with Hard quests (1 easy, 2 medium, 1 hard), 5 with Nightmare quests (1 easy, 1 medium, 2 hard, 1 nightmare)"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1006]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "btw should show 4 quests instead i think starting from Tier 2, so it shows 2 easy 2 medium, later 1 easy 2 medium 1 hard, later 1 easy 1 medium 2 hard 1 nightmare."

1. Start 3 easy; Medium quests (T1) 2 easy + 1 medium; the War Room's T2 step 2 easy + 2 medium (4 easy without Medium quests: Claude's); Hard quests (T3) 1 easy + 2 medium + 1 hard; Nightmare quests (T4) 1 easy + 1 medium + 2 hard + the standing nightmare. `weeklyDiffs` (quest/board.ts). The board lays 4 cards in a row (2x2 under 1360px), 5 as 3 + 2.

## Consequences

- No paper change (one quest a week). Known, older: the top bar scrolls sideways at 390px.
