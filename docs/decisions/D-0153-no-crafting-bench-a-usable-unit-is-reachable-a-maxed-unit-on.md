---
id: D-0153
title: "No crafting bench: a usable unit is reachable, a maxed unit only by luck"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

Ruling the currencies (D-0152), the designer stated the principle behind them, 2026-10-24: "in general the principle is, we do NOT want "crafting bench" or an easy way to ge a maxed out unit. a maxed out unit should be product of pure god-blessed rng" · "you can get USABLE unit via the currencies decently but to get maxzed out you need to pray hard / endgame chase it".

## Decision

**A design principle for every upgrade path (mercs, kits, currencies, buildings):**
- **Usable is reachable.** Gold, materials and the more common currencies (star-ups, hones) get a merc and their kit to a good, playable state at a decent pace.
- **Maxed is luck.** No path picks an outcome: no crafting bench, no "choose a mod", no "add a mod", no guaranteed reroll target, no shop for the rare currencies. A maxed merc (5★, the right skills and abilities, a full kit of fitting mods) comes only from stacked lucky rolls: the pull, the forge, the very rare rerolls (each with a spill risk).

## Consequences

- Checks every new upgrade idea: if it lets the player pick a result, or turns gold into a guaranteed top result, it breaks this principle.
- Already consistent: star-ups stop at 4½★ (5★ only from a pull), mods are engine-rolled with weights not guarantees (D-0139), hones and rerolls can fail or spill (D-0137, D-0152), no mod-add currency.
- The Merchant should not sell the very rare currencies (resolves part of D-0152's open question; whether it sells common ones stays open).
