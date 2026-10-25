---
id: D-0231
title: No foe-class-specific cards: cards answer foes through damage types and elemental weaknesses
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A card review proposed Holy "Turn the Dead", a bonus against undead foes (Holy's theme says "warding off the dead"). The designer, 2026-10-25: "turn the dead bad. pls add to design: we DONT want enemy class specific skills, because itll just keep growing. instead we want elemental weakness / damage types".

## Decision

- **No card works only against a foe class** (undead, beasts, constructs, a family). Such cards multiply with every new family.
- **Cards answer foes through damage types and elemental weaknesses**: a foe family's Defense per damage type (enemies.md, statuses.md) and the Vulnerability tokens (Fire Vulnerability…) carry it; a skill's damage type is its answer.
- Holy's "warding off the dead" is flavor: it shows through its damage type and its wards, never an anti-undead rule.

## Consequences

- design/ability-budget.md and design/mercs.md (Holy) carry it. No existing card targets a foe class.
