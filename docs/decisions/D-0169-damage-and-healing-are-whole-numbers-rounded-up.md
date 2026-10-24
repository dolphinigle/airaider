---
id: D-0169
title: "Damage and healing are whole numbers, rounded up"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

In E-0016's first fight Claude showed damage with decimals (12.3, 5.2, a 1.6 Bleed tick). The designer, 2026-10-24: "in real game damage is just rounded i think, rounded up".

## Decision

- **Every damage number is a whole number, rounded up** after all multipliers (and after the cap). A foe's 6.56 hit deals 7; a 1.6 Bleed tick deals 2.
- Claude extends it to healing, shields and HP (working): all whole numbers, rounded up.

## Consequences

- Rounding up lifts small numbers most: the Lv 1 foe hit goes 6.56 → 7 (+7%), Lv 1 DoT ticks 1.6 → 2 (+25%). The balance pass should check low-level DoTs.
- design/mercs.md (coins) and design/enemies.md (foe numbers) say it.
