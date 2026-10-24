---
id: D-0144
title: "Material trait count: engine rolls 1-3, independent of star"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0143 left open how many traits a material has. The designer: "note that unlike mercs, more isnt better here". Under D-0139 each trait adds +10 to its own mods, so more traits steer more draws but each one less (1 trait: 17% of draws; 2: 14% each; 3: 12.5% each; 5: 10% each, close to no steer). Claude proposed the count below; the designer: "your suggestion is good".

## Decision

- **The engine rolls the trait count, 1–3, independent of star:** 1 trait 45%, 2 traits 40%, 3 traits 15%.
- At the pull it deals **count + 2** traits; the AI picks exactly that many to fit the ticket line (D-0143).
- The count is a choice, not a rarity: one trait is a focused material to hunt a mod with, three a broad one. It shows on the material.

## Consequences

- design/equipment.md is updated.
