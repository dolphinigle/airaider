---
id: D-0189
title: "Bleed ticks each time the holder acts"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0170, D-0188]
superseded-by: D-0191            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0170 procs statuses at the start of the affected unit's turn; D-0188 made Bleed, Poison and Burn plain damage at turn start. The designer, 2026-10-24: "bleed should be potency damage eerytime they act" (Limbus Company's Bleed).

## Decision

Everything in D-0170 and D-0188 stands except:
- **Bleed deals its potency each time the holder acts**, and its count goes down by 1 then. Poison and Burn still tick at turn start.
- Working (Claude):
  - any action counts (attack, support, move); a stunned unit doesn't act, so it doesn't bleed; a boss with two actions bleeds twice a round;
  - the tick comes as the unit acts, before the action; if it kills the unit, the action is lost.

## Consequences

- Bleed punishes busy units (bosses) and spares stunned ones; Bleed + Stun don't stack up on one target in the same turn.
- design/statuses.md says it.
