---
id: D-0665
title: Each worker gives a Prestige building the same Prestige, whatever its places
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Prestige building's workers' part is 26 x the building's work ÷ the Job's most places (balance.md; `recountPrestige` in `v5/src/engine/base/week.ts`), so every Prestige building tops out alike however many places it has. The cost: one worker at the Library (two Scribe places) counts half of what the same worker counts at the Armory (one place), and the Library is divided by two even before its second place is bought. The designer, 2026-11-15 playtest, after the building screen showed the sum (D-0664), verbatim: "the two slots thing sounds broken though. each worker should roughly give the same amount of prestige? armory only having one slot means the other base WP should come from added effectiveness from relic or something? otherwise thats broken right?"

## Decision

**Each worker gives a Prestige building about the same Prestige, whatever the building's places: the division by places goes.** A building with more places can hold more because more hands work there; a one-place building grows through its Effectiveness (tier steps, toggles, a relic, gold levels) and its unique bonus.

The balancer (D-0645) then re-sets the one number, Prestige a point of work (`P.prestige.buildingPerW`, 26), and the buildings' top figure (`buildingMax`) so the Prestige pace holds (rungs about 25 to 30 by week 60, 37 to 40 by week 120, the first rung in week 2 to 3).

## Consequences

- An economy change: a bench before and after, the golden re-based.
- A second place on a Prestige building becomes worth buying and filling; the Colosseum's three thrall places count three times.
- `prestigeFormula` (the building screen's sum) and `docs/design/balance.md`, `prestige.md` follow.
