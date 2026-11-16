---
id: D-0879
title: The Entertainment need's tier-3 Brawling Cage uses cages
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0898     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 took the bandages off the Entertainment need's tier-3 Brawling Cage (Medicine keeps them), leaving it a room with no goods. The designer, 2026-11-17, verbatim:

> add Cage to entertainment T3

## Decision

The Brawling Cage (Entertainment tier 3) draws **cages** (the Smithy, tier 3: iron + rope).

## Consequences

- Cages serve no other Morale need, so D-0877's one-need rule holds. They also serve the thralls' Discipline tier 3, the beasts recipe and the Training Pit's Cage Fights toggle.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
