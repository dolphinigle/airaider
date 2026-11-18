---
id: D-1007
title: Pressure never eases; early it comes from low skill and low WP, later the growing output is funnelled into new goods needs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

BT-015: the need draws are too small (a 6-merc squad eats 0.2 vegetables a week), so the early game lost its pressure. The designer ordered the next balance pass to focus on it, 2026-11-18, verbatim:

> go ahead and do the quest changes, then balance, with the focus of returning the early game pressure we had before. we want pressure throughout game if possible.

> so the key etenet is this. early game pressure because effectiveness and wp are low (level 1 mercs). over time it eases since mercs become more skillful, effectivness rises, and more goods are produced. but these become funneled into new goods needs, e.g., toggles, etc, so the prsesure hsould ideally never ease.

> if player struggle early game thats good as longa s progress is made still.

> the previous version (prior to the quest changes) had good early game pressure.

> where i always need the extra water etc

> liek building toggles or morale toggles etc.

## Decision

1. **Early pressure comes from low skill:** Level 1 mercs work at low effectiveness and earn low WP, so the needs bite from the start.
2. **Growth eases it on its own:** mercs grow more skilful, effectiveness rises, more goods are produced.
3. **Struggling early is good, as long as progress is still made.**
4. **The reference feel is the build before the quest changes,** where the player always needed the extra water and the like.
5. **New goods needs absorb the surplus:** the extra output is funnelled into new goods needs (building toggles, Morale toggles and the like), so **the pressure should ideally never ease.**

## Consequences

- The balance pass after the mod build (D-1000 to D-1006) tunes to this: need draws felt in units from week 1 (BT-015), and each tier's new needs and toggles priced so that the growing output stays spoken for.
- Claude's reading of "the previous version": main at f3368974e (the Inventory merge, the last build before the quest rework 22e464b8a and its balance pass ffb503e70). The balancer compares early-game cover (water, rations, shortfalls in weeks 1-30) between that build and the new one, finds what the quest changes eased (pay, upkeep, drops, the Market's item goods) and puts the pressure back.
- The bench should report pressure across the run (stock cover in weeks, needs short), not only at the start.
