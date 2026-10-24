---
id: D-0192
title: "Regen heals before damage stacks tick"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0191 ticks every stack but Shocked each time the holder acts, before the action. The order between stacks was unset. The designer, 2026-10-24: "regen should heal first."

## Decision

- **When the holder acts, Regen heals first, then the damage stacks tick.**
- Working (Claude): the damage stacks then tick together as one sum, so the order among Bleed, Poison and Burn never matters; a merc on Death's Door healed above 0 by Regen leaves it before the damage lands.

## Consequences

- Regen can save a unit that would die to its DoTs this action.
- design/statuses.md says it.
