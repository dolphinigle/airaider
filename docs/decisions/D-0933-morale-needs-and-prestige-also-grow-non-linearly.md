---
id: D-0933
title: The non-linear rule holds for the Morale needs and for Prestige too
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0936   # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0932: Morale from spending grows less than linearly. The designer, 2026-11-17, verbatim, right after:

> same for morale needs, same for prestige

> anyways balancer go

## Decision

1. **The Morale needs** follow the same rule. Each further step of a need, a new item or a higher tier, costs more WP for each point of Morale than the one before. So the Morale a merc carries gets progressively dearer.
2. **Prestige** follows the same rule. Each further Prestige gained, from research, upgrades and buildings, costs more for each point than the one before.
3. The curves are the balancer's numbers, checked on paper against the spine. The balancer shows the cost of a point of Morale, and of Prestige, step by step.

## Consequences

- The balancer goes ahead with this in scope.
