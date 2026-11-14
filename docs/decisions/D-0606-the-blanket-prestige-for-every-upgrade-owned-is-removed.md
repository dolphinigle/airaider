---
id: D-0606
title: The blanket Prestige for every upgrade owned is removed
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Every upgrade owned gives 1 Prestige held, whatever it does (`P.prestige.perUpgrade: 1`, balance.md), so a Work Yard yield upgrade shows "+1 Prestige". The same kind of blanket Prestige for every building was removed by D-0363. The designer, 2026-11-14, playtest: "why does \"work yard yield water 1\" upgrade give prestige? that makes no sense?", and after the answer, verbatim:

> the blanket prestige rule should be removed. probably want balancer to fix it after.

## Decision

(designer) **The blanket Prestige rule is removed: an upgrade gives no Prestige for being owned. The balancer fixes the balance after.**

Claude's build, the designer may overrule:

- `P.prestige.perUpgrade` and the "upgrades" Prestige source are deleted (the Prestige screen loses that tile; an upgrade's card no longer shows a Prestige gain). Prestige then comes from the Prestige buildings (tier, work, unique bonus) and placed relics only.
- **The balance follows in the same merge**, so the designer's game is never left short: Prestige held falls by one an upgrade owned, and the ladder and the Prestige in use read held, so the balancer restores the pace with the Prestige buildings' own numbers (`buildingPerTier`, `buildingPerW`), fitted on the quick bench to main's lines (first rung by week 2 to 3, rungs paid by week 60 and 120, Prestige-walled weeks, no stall).

## Consequences

- An economy change: one quick bench before and after, then the golden regenerated.
- A game in progress loses the upgrades' Prestige at the next week's count; the fitted building numbers give it back.
