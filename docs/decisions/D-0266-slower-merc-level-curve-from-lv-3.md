---
id: D-0266
title: "Slower merc level curve from Lv 3"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0105]      # partial: the quests-to-level curve
superseded-by: D-0267          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0105's curve (on-level quests to the next level): 1, 2, 2, 3, 3, 4, 5, 10, 20, 100, … The designer, playing, 2026-10-26: "up to level 3 is great. level 4 feels a little bit too fast?" then "yeah leveling up is way too fast. need balancing there." The working numbers are Claude's.

## Decision

Everything in D-0105 stands except the curve: **1, 2, 4, 5, 6, 8, 10, 15, 25, 100, 1000, 10000** (Lv 1→2 and 2→3 unchanged). Lv 4 after 7 on-level quests (was 5), Lv 5 after 12 (8), Lv 8 after 36 (20), Lv 10 after 76 (50).

## Consequences

- Measured with the auto-player (8 seeds × 40 weeks, with D-0264 and D-0265): the top merc reaches Lv 4 in week 9 (was 6), Lv 5 in week 15 in half the seeds (week 18 before, but the auto-player wins less than a person).
- With the harsher below-level XP (D-0265), the mid levels are the ones that slow most; play decides the next cut.
