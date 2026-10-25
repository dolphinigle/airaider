---
id: D-0267
title: "Level curve 4, 6, 9, 13, 20, 40, 80 from Lv 3, for grinding before stronger foes"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0266]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0266 slowed the curve from Lv 3 (4, 5, 6, 8, 10, 15, 25). The designer, 2026-10-26: "i suggest: 4, 6, 9, 13, 20, 40, 80. this is because later in balance pass, we're going to bump up enemy power level from level 4 onwards so we want to give player a bit more time to 'grind'."

## Decision

D-0266 is replaced. **On-level quests to the next level: 1, 2, 4, 6, 9, 13, 20, 40, 80** (Lv 1→2 up to 9→10). Lv 4 after 7, Lv 5 after 13, Lv 6 after 22, Lv 7 after 35, Lv 8 after 55, Lv 9 after 95, Lv 10 after 175. Working (Claude): 10→11 takes 160 and 11→12 1000, so mercs still end near Lv 10.

## Consequences

- More time at each level from Lv 4, ahead of the planned foe power bump from Lv 4 (v4-scope owed item 2).
- design/mercs.md follows.
