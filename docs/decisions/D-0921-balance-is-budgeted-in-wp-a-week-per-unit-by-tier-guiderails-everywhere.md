---
id: D-0921
title: Balance is budgeted in WP a week per unit, by tier; production effectiveness by tier too; budgets are guiderails so there is no wrong way to play
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After E-0362 kept goods at their tier frame as fixed facts, the designer ruled D-0920 (the tier frame is a guideline). Claude then explained how the split basket halves wood's draw when water joins the Discipline's tier 1 (D-0918). The designer, 2026-11-17, verbatim:

> pls record balance budgeting principle is WP/week. For example, for tier 1 needs, the key thing balancer needs to decides it the number X: how much WP/week/merc needed for that resource. For example, say X is 0.1. Then wood, who is worth 1 WP, is consumed at rate of 0.1 per week. Same for Tier 2 with a different X, etc. These are not hard guidelines but rather guiderails to make all the options roughly equally attractive and "there is no wrong way to play". Production building effectiveness is also roughly budgeted, e.g., at Tier 2, the baseline effectiveness from all sources (upgrades, relics, toggles) is set, Eg.., +10%. then the numbers are adjusted from that. Same principles everywhere.

## Decision

1. **Consumption is budgeted in WP a week per unit, per tier.** For each Morale or dread tier the balancer sets one number X, the WP a week a unit spends on that tier's goods. A good's draw in units is X over its value: at X = 0.1, wood (1 WP) is drawn 0.1 a week, and a 2 WP good 0.05. Each tier has its own X. Today's mechanism is this: `P.morale.itemWp` by tier, shared over the rows a unit has on (the split basket, D-0791, D-0830).
2. **Production effectiveness is budgeted per tier the same way.** For each building tier the balancer sets the baseline total effectiveness from all sources, upgrades, relics and toggles together (for example +10% at tier 2). Each source's number is then set as a share of that total.
3. **Same principle everywhere.** Each system is balanced from a budget per tier in WP a week (or a share of it): goods, Morale, toggles, prices, quests' rewards. The numbers are then adjusted from that start.
4. **Guiderails, not hard rules (D-0920).** A budget is where a number starts, so that all options are roughly equally attractive and "there is no wrong way to play". The balancer moves a number off its budget when play needs it, and says why.

## Consequences

- A balance pass starts with a paper budget: each tier's X, each building tier's effectiveness total, and every row, source and price checked against them. The bench comes after.
- The E-0363 balancer is told: it lays out the X per tier (needs and dreads) and the effectiveness budget per building tier, and lists where today's numbers leave them.
