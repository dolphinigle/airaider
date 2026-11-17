---
id: D-0922
title: One spine, the expected WP a merc produces a week by week and tier, drives every budget, quest rewards included; a Fable agent rewrites the budget guide
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

This follows D-0921 (balance budgeted in WP a week per unit, by tier). `docs/design/balance.md` had per-system starting numbers and "pen and paper first" (D-0321 principle 11). It had no single income curve that every budget derives from. The designer, 2026-11-17, verbatim, in order:

> if this is not already included in the balance principle you should spawn a Fable agent (and only that task, fable is expensive) to redo the balancing guidelines / principles / budgeting starting points.

> same for balancing quest rewards, etc, it comes from this princpile.

> aka "how much WP is expected to be produced each week by each merc at certain weeks/tiers" then those numbers are moved around / experiment / etc.

> ok im leaving. balance it well

## Decision

1. **The spine:** the expected WP a merc produces a week, at given weeks and tiers. Every budget is a share of it: consumption X per Morale and dread tier, production effectiveness per building tier, quest rewards against home work, prices, wages, the Market. The balancer moves those numbers and experiments from there (guiderails, D-0920).
2. **One Fable agent rewrites the budget guide** in `docs/design/balance.md` around the spine, with starting points and today's gaps, and does nothing else. This is the designer's one exception to Opus only ("fable is expensive"). It changes no numbers. The E-0363 balancer fits the numbers to it.

## Consequences

- Every later balance brief starts from the spine table in `docs/design/balance.md`.
