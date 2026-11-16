---
id: D-0900
title: The Hygiene need's tier 3 adds wash basins, which use pottery
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Hygiene tier 3 had Towels (wool, D-0882) and Bath salts (salt, D-0886), its last open slot among the Morale needs. Claude offered a mud bath (clay), a petal bath, a sand scrub or razors (a new good). The designer, 2026-11-17, verbatim:

> ok put pottery there T3 hygiene i think

## Decision

Hygiene tier 3 is towels (wool), bath salts (salt) and **wash basins** (pottery; Claude's label).

## Consequences

- Pottery left the Food need's tier 4 (D-0874, "too easy" there); it serves no other Morale need, so D-0877's rule holds. It also feeds beer and wine.
- Every Morale tier is now full: no open slot is left.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
