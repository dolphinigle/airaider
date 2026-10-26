---
id: D-0268
title: "Foes don't follow the mercs' balance math; they may cheat"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0269          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Mercs live under strict math: coins from attribute + skill level (D-0069, D-0255), every card on the ability budget (D-0221), heal and shield caps (D-0115 → D-0178). Foes already differ in places (flat hits sized on the level's merc HP, D-0217; no coin flips). The designer, 2026-10-26: "enemy balance math is diff than players. in particular enemies can 'cheat'."

## Decision

**Foes are balanced by their own math, not the mercs'.** They may break the rules mercs live under (the ability budget, coin rules, caps, cooldown and use limits, stat rules) when that makes a better fight. What bounds them is the fight: the threat budget of the pack (D-0119 → D-0174) and the principles in design/enemies.md (hard but winnable, nothing bullshit: shown hits, big hits capped against the target's max HP).

## Consequences

- The balance pass (v4-scope owed item 2) tunes foes directly (damage by level, move resistance for big foes) without pricing them on the merc budget.
- A foe card that looks "over budget" next to a merc card is not a bug.
