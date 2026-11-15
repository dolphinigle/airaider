---
id: D-0667
title: The Inn's and the Market's star odds blend between two rows
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inn's recruits and the Market's Unknowns draw their quality star from a table of odds rows, one row a point of the building's work above 1 (`P.quest.innRows`), read at the whole point: work 1.9 drew from the same row as work 1.0. With the rule now written on the building screen (D-0664), the designer, 2026-11-15, verbatim: "the inn chance should smooth when its between two tiers."

## Decision

Between two rows the odds are blended by the fraction of the way (`starRow` in `v5/src/engine/roster/index.ts`): work 1.5 draws from odds halfway between row 1 and row 2. Whole points and the top row are unchanged. The Inn's draw, the Market's draw and its premium tickets, and the mean-star key number all read the blended row; the building screen says "In between, the odds move smoothly."

## Consequences

- Every bit of an Innkeeper's or Trader's work counts, not only a whole point.
- A draw at a fractional work changes, so the WP golden is re-based.
