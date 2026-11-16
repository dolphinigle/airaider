---
id: D-0890
title: The Hunter's Lodge's tier-3 Gear Belts toggle (leather) becomes Hunting Gloves (gloves)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0889 gave the Smithy's tier 3 a Smith's Gloves toggle. Claude's second suggestion was the Hunter's Lodge's tier 3, Hunting Gloves replacing Gear Belts (leather). The designer, 2026-11-17, verbatim:

> hunter lodge too

## Decision

The Hunter's Lodge's tier-3 toggle **Gear Belts** (leather) becomes **Hunting Gloves** (gloves). Its other tier-3 toggle, Cage Traps (cages), stays.

## Consequences

- Gloves now serve the Clothing need's tier 3, the Smithy and the Hunter's Lodge. Leather loses one toggle; it keeps the Clothing need's tier 2, the thralls' Discipline and its recipes.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
