---
id: D-0901
title: Parchment is a tier-3 good; games lose the parchment recipe and three parchment toggles move to tier 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Parchment (the Workshop, from hides or flax) was tier 2. The designer, 2026-11-17, verbatim:

> parchment should be upgraded to T3 i think

## Decision

1. **Parchment is tier 3;** the Workshop's parchment yield opens at tier 3.
2. To keep the rule that nothing uses a good from a later tier (Claude's choices, the designer may flip any):
   - **Games** (tier 2) are made from planks only; the parchment recipe (cards) goes.
   - Three tier-2 toggles move to tier 3 with their parchment: the Workshop's **Blueprints**, the Tailor's **Patterns** and the Training Ground's **Manuals**.
3. Parchment's tier-3 uses stand: the Entertainment need's Reading and the Library's Copying.

## Consequences

- The Workshop, the Tailor and the Training Ground have no tier-2 toggle; each has two at tier 3.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
