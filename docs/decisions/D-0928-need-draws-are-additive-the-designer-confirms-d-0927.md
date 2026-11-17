---
id: D-0928
title: Need draws are additive, an item at a time (the designer confirms D-0927)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Claude told the designer that today's baskets split a need's fixed weekly amount evenly over the items switched on. That is D-0302's split basket, kept by D-0830 and replaced by D-0927 the same day. The designer, 2026-11-17, verbatim:

> wait... needs split evenly?

> i thught theyre ADDITIVE?

## Decision

A unit's draws are additive: each item switched on draws its own tier's budget a week, and the totals add up. This confirms D-0927 as the designer's ruling.

## Consequences

- The balancer building D-0927 (E-0365 or later) proceeds as briefed.
