---
id: D-0885
title: Fragrance, a new good (flowers + spirits + glassware), for the Hygiene need's tier 4 and the Salon's tier 4
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 took the Spa's salt off the Hygiene need's tier 4, leaving the steam room, hair dye and an open slot. The designer, 2026-11-17, verbatim:

> add new recipe: fragrance. what do you suggest recipe for it should be? used for hygiene T4 (and you can find a use for another building)

## Decision

1. **Fragrance,** a new good made at the Alchemy Lab, tier 4: **flowers + spirits + glassware** (perfume: flowers steeped in spirits, bottled; the same shape as the potion). Claude's recipe.
2. **Hygiene tier 4: Perfume** (fragrance) fills the open slot. Tier 4 is the steam room, hair dye and perfume.
3. **The other use (Claude's pick): the Salon's tier-4 Prestige toggle** is Perfumed Rooms (fragrance), replacing Banquet (feast). Feast keeps the Food need's tier 4 and the Inn's Fine Rooms.

## Consequences

- Fragrance serves one Morale need, so D-0877's rule holds. Flowers gain a late use; spirits and glassware gain a third.
- An Alchemy Lab yield upgrade at tier 4, as liqueur and medicines.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
