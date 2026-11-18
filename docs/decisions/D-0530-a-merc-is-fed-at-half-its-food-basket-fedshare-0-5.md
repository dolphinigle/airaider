---
id: D-0530
title: A merc is fed at half its Food (Drink) basket (P.food.fedShare 0.6 -> 0.5)
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
amends: [D-0510]       # backfilled 2026-11-18 from the text
superseded-by:
evidence: [E-0189, E-0183, E-0164]
sources: []
---

## Context

The pressure targets ask for 0 hungry merc-weeks after week 12. E-0183 (tuning seeds) had two whole-roster single hungry weeks late, read then as the seed's path. The held-out re-bench E-0189 (seeds 111-118) had five: seed 114 week 21, 117 weeks 23 and 105, 113 week 58, 112 week 148, 76 merc-weeks, every merc of the roster each time, no leave (one week, then fed again).

Traced by hand (seed 114 week 21, seed 113 week 58, the CLI): the merc's Food basket has two consumed items and one of them is nearly empty, with plenty of Food in stock (seed 114: meal 0.1 of 0.9, vegetables 13.6; seed 113: meat 0.1 of 0.6, Food 83). The short item is shared out to every merc at 11-17% of its share, so each merc eats (1 + 0.11..0.17) / 2 = 0.55-0.58 of its basket, under `fedShare` 0.6: the whole roster is Hungry. The auto-player's habit (D-0510) unticks a Food good for everyone only when it is empty (under one merc's draw), and the End week label does not project the hunger, so a human gets no warning either; fixing it by hand is the per-merc untick chore D-0510 removed.

## Decision

`P.food.fedShare` 0.6 -> 0.5: a merc is fed when it eats at least half its Food basket's consumed goods (Drink the same). A two-item basket with one item full and the other empty or thin is fed; a real shortage (the one Food good shared under half, or two of three items empty) still makes the merc Hungry and starts the leave ladder. One number, no rule, no new habit.

## Consequences

- E-0189 fix round, same seeds (111-114 x 240, 115-118 x 120): hungry merc-weeks after week 12 go from 76 to 0; every other number of the bench is identical (rungs, the Morale gate, gold, wages, deaths, starters), because a single Hungry week changes nothing else in the auto-played path. The WP golden (seeds 1-6 x 60) passes unchanged, so it is not regenerated.
- Amends D-0510's number (0.6), not its habit change. mercs.md (the ladder, Claude's readings) and balance.md (Food, Drink and the calendar) say "half".
- The open designer question from D-0510 (should an empty Food or Drink item leave the basket?) stays open, but it no longer causes hunger with one of two items out.
