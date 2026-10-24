---
id: D-0137
title: "Hone raises the kit's level; odds set by the kit's star"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0135 and D-0136 left open whether a hone raises a kit's star or its level. The designer had set the odds by star ("1 star to 2 star is like 70% but 4 star to 5 star is like 10%").

## Decision

The designer, 2026-10-24: "it raises the LEVEL not star."

- **A hone raises a kit's level by 1.** Its star and mods stay.
- **The chance of success is set by the kit's star** (working, Claude, from the designer's endpoints): 1★ 70%, 2★ 50%, 3★ 30%, 4★ 15%, 5★ 10%; half stars sit between.
- A fail destroys the kit; no pity (D-0135).

## Consequences

- Plain, low-star kits are easy to carry up a level; a high-star kit is a gamble to lift. design/equipment.md is updated.
