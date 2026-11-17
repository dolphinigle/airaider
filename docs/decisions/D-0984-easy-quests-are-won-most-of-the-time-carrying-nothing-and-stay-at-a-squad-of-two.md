---
id: D-0984
title: Easy quests are won most of the time carrying nothing, and stay at a squad of two
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The quest rework (Quest Rework artifact, https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB) asks for battle items from the medium quest up (D-0977, D-0982). Today the War Room's Squads of Three upgrade makes the board's quests ask a squad of three (D-0940). The designer, 2026-11-18, verbatim:

> easy quests should be winnable most of the time while carrying nothing

> and easy quests should remain 2 mercs, not three.

> (and the budgeting adjusted accordingly)

## Decision

1. **An easy quest is won most of the time with no battle items.** The balancer tunes it so.
2. **An easy quest asks a squad of at most two,** whatever the War Room's upgrades; Squads of Three applies to the medium quest and harder.
3. **The easy quest's budget follows:** its reward and enemy budgets are set for a squad of two that carries nothing (the balancer's numbers).

## Consequences

- Narrows D-0940 (Squads of Three) to the non-easy quests.
- Whether an easy quest has item slots at all (the artifact proposes none) stays open.
