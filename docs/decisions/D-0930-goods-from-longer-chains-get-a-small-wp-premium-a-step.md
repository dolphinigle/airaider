---
id: D-0930
title: Goods made through more production steps get a small WP premium a step, still on budget
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0363]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-17, verbatim:

> (for goods that went through several production chain, the balancer should give them a WP boost, but it is already done right? because they are theoretically "harder" to produce so worth a bit more but still balanced)

It is not done. Today a good is worth its inputs plus its own work (at least 0.5 WP), so every WP of work adds 1 WP of value at every step. E-0363's held value-frame patch (D-0915) sets every good to exactly its tier frame, again at 1 WP of value a WP of work. No step pays a premium.

## Decision

1. A good made through more production steps is worth a bit more than the work in it: each processing step adds a small premium, for the extra buildings, hands and planning a long chain takes.
2. The premium is the balancer's number. It is a percent a step, or the simplest equivalent, and should be small (on the order of 10% a step). It stays inside the budget guide: D-0915's rule that no recipe costs more than its good still holds, and the premium is counted once (D-0924).
3. It reads through `goodValue` like every price, so draws, the Market, Supply and build costs follow it with no separate rule.

## Consequences

- The balancer builds it with the value-frame fix (work item 2) and shows a paper table: chain depth, value, the work in it, and the premium.
