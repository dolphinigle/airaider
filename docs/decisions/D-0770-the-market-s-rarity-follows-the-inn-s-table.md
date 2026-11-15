---
id: D-0770
title: The Market's rarity follows the Inn's table; with no Trader it stays as it is
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # narrows D-0668 (the Market on the old rows was Claude's call)            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0667 / D-0668 gave the Inn a new odds table (`P.quest.innRows`: 1★ almost gone by work 4, a small chance of 3★ and better from work 1) and left the Market on the old rows (`P.quest.marketRows`), Claude's call, asked of the designer as an open question. The designer, 2026-11-16, verbatim: "market rarity increase should follow inn. but since it has a 0 WP, the 0 WP should stay like current."

## Decision

With a Trader at work, the Market's wares take their star from the Inn's table, read at the Trader's work the way the Inn reads its own. With no Trader (work 0) the stall is exactly as it is now: the same small stock at the same odds.

## Consequences

- `P.quest.marketRows` shrinks to what the no-Trader stall needs (its first row); the staffed Market reads `P.quest.innRows`.
- The Market's "what work does here" lines print the Inn's odds for the Trader's work.
- Unbenched (the premium tickets get better at the same work): the next bench reads it.
