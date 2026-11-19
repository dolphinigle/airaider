---
id: D-1077
title: "Lv 2 -> 3 takes 2.5 quests (the designer's 'two or three'); T1's other levels share the rest of the tier's weeks"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1046]
superseded-by:
evidence: []
sources: []
---

## Context

The designer's play: Lv 2 felt slow with weeks of nothing to buy. On paper Lv 2 lasted 4.2 weeks (66 XP, 3.7 quests) like every T1 level. Reproduced in the auto-player (seeds 1 and 3): the company sits at Lv 2 from week 3 past week 17, its Prestige full (12 of 13 in use, all from the Library) and its gold piling up; every merc's Morale is negative (only the Mess Hall serves), so Morale holds it at Lv 1's support. The paper's Lv 2 bought 8 purchases with Prestige 15 held; the company that buys them in its first weeks then waits on XP with nothing left to buy.

## Decision

The designer, verbatim (2026-11-20): "level 2 -> 3 is too slow, i had several weeks without anything to buy. probably make it faster. 1 -> 2 is one or two quests right? 2 -> should be two or three quests."

1. **`LEVEL_QUESTS` { 1: 2, 2: 2.5 }** (replaces `LV1_QUESTS`): a level's quests to the next; its weeks = the quests x the weekly quest's XP over a home worker's week (Lv 2's medium quest: 2.5 x 1.14 = 2.9 weeks). 2.5 is the middle of the designer's "two or three" (Claude's reading). T1's other levels share the rest of its weeks.

## Consequences

- XP to next: Lv 2 45 (was 66), Lv 3-6 75 / 78 / 82 / 85 (was 69-79); the walkthrough's Lv 2: 2.9 weeks, 5.5 purchases, Prestige 21 held / 8 in use at its end. `--check` clean; applied; WP golden regenerated.
- Still open, to work next: the auto-player's purchase order (it spends the Library's Prestige on the office, the Market and research before a second need building, so Morale stalls), the queued "lag".
