---
id: D-0190
title: "Shocked procs only on direct damage"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0193            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

E-0017 drafted Shocked (Lightning's stack) as +potency damage on each hit the holder takes, count −1 per hit. The designer, 2026-10-24: "shocked should only proc on direct damage."

## Decision

- **Shocked adds its potency only to direct damage**, and its count goes down by 1 then. Damage-over-time ticks (Bleed, Poison, Burn) never proc it.
- Working (Claude): the extra is Lightning damage, cut by the target's Lightning Defense; a multi-hit procs it once per hit (D-0160).

## Consequences

- Shocked pairs with multi-hit squads, not with DoT squads.
- design/statuses.md says it.
