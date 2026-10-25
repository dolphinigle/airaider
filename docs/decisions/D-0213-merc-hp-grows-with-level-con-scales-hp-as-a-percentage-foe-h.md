---
id: D-0213
title: "Merc HP grows with level; CON scales HP as a percentage; foe hits follow the level's merc HP"
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0217          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

v4 gave mercs 30 HP at CON 10, ±3 a point, with no level term (mercs.md placeholder; the scale was left to the balance pass by the designer), and foe hits were 0.22 × that flat 30. So HP and foe damage stayed flat over a career while merc damage and foe HP grew with coins. The designer, playing v4 (2026-10-25): "mercs should get a baseline HP increase per level i think? so that enemy HP and damage also progress as level goes up, or is this alr done? and CON should give noticable hp right so tanks and mages feel diff." On Claude's proposal (below): "sounds good."

## Decision

- **Merc max HP = (30 + 3 × (level − 1)) × (1 + 10% per CON point above 10)** (reduced 10% a point below 10), then the merc's own increased/reduced max HP. Lv 1 is unchanged (CON 10: 30, CON 14: 42, CON 6: 18); Lv 10 CON 10 is 57, CON 14 about 80, CON 6 about 34: a high-CON tank stays about twice a frail caster at every level.
- **Foe hit = 0.22 × the standard merc HP of the foe's level** (CON 10: 30 + 3 × (level − 1)), so hits-to-down holds while both sides' numbers climb (about 7 at Lv 1, 13 at Lv 10).
- Foe HP keeps following the merc's expected best hit (D-0115 → D-0178); heals, shields and caps are shares of max HP, so they scale with it.

Working (Claude): the per-level 3 and the 10% per CON point are working sizes for the balance pass; the balance sims re-run after the change.

## Consequences

- design/mercs.md (the CON row) and design/enemies.md (Foe hit) carry the formulas.
