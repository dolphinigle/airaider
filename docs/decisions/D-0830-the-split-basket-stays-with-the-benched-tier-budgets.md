---
id: D-0830
title: The split basket stays, with the benched tier budgets; no own-budget rule
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0352, E-0353]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A need's weekly draw is split evenly over the items switched on (the designer's D-0302). The Fable review (E-0352) found the split cancels the rising cost of a Morale point by tier and proposed that each item draw its own budget whatever else is on. The balancer (E-0353, D-0806) showed the cost can rise inside the split, with every tier cheaper (`itemWp` 1 / 1.5 / 3.5 / 7, durables at full budget). The choice was put to the designer, who answered, 2026-11-16, verbatim:

> split basket: just do whats right, i dont understand.

## Decision

The split basket stays as built, with D-0806's numbers. The own-budget rule is not built.

- What the designer asked for ("higher Morale progressively more expensive") holds inside the split with D-0806's budgets: the step cost of a point rises tier by tier and upkeep by level is monotone.
- The split is what the player sees today (turn an item on and the others are drawn less); the own-budget rule would be a new rule with a new feel, and every line would need a fresh bench. Prototype: keep the benched rule.
- The cost is that every tier is cheaper than before D-0806. If Morale reads as too cheap in play, the balancer raises the budgets together.

## Consequences

- The question is closed; the balancer tunes `itemWp` inside the split.
