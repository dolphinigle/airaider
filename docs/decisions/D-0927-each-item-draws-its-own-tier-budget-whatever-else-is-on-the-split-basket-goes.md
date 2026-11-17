---
id: D-0927
title: Each item draws its own tier's WP budget a week, whatever else is on; the split basket goes (mercs and thralls alike)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0830]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0363]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Today a need's or dread's weekly basket is a fixed amount split evenly over the items the unit gets (D-0302's split basket; D-0830 kept it after the designer said "split basket: just do whats right, i dont understand."). So switching an item on draws the others less. D-0918 moved water into the Discipline's tier 1 beside wood. The thralls' wood draw halved, 0.30 to 0.15 a week, and the Keep's three remaining tier-1 goods each rose by a third.

The designer, 2026-11-17, verbatim:

> "halving wood" sounds incorrect. so i thought it should behave the same with mercs that all of them cost the same WP?

Mercs work the same way today; they halve too. D-0921's own example is a fixed X per resource: "say X is 0.1. Then wood, who is worth 1 WP, is consumed at rate of 0.1 per week." The designer's model is the own-budget rule that the Fable review proposed in E-0352: every item costs its tier's X whatever else is on.

## Decision

1. Each item a unit gets draws its tier's budget, X WP a week, whatever else is on, for mercs and thralls alike. In units, that is X over the good's value (durables keep their rate).
2. The rule is the same for every item. Adding an item adds its X, and dropping one subtracts its X.
3. X per tier is the balancer's to set from the spine (balance.md section 5). Because a need's total now grows with its items, today's `itemWp` 1 / 1.5 / 3.5 / 7 is re-derived on paper before any bench.

## Consequences

- Switching an item on costs its X and gives its Morale; the other items are not drawn less.
- The next balancer builds it first, re-sets X on paper, then benches. NEW GAME on merge.
- The designer may reverse this; it is the coordinator's reading of the designer's words.
