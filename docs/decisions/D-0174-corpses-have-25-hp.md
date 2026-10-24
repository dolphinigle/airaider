---
id: D-0174
title: "Corpses have 25% HP"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0171]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

D-0171 gave a corpse 50% of the foe's max HP. A few turns later in E-0016 the designer, 2026-10-24: "corpse hp should be 25% yea 50% is too much".

## Decision

Everything in D-0171 stands except the corpse's HP:
- **A corpse has 25% of the foe's max HP**, rounded up (D-0169).

## Consequences

- design/enemies.md says it. The live corpse in E-0016 drops from 4 to 2.
