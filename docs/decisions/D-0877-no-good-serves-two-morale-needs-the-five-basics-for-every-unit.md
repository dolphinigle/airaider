---
id: D-0877
title: No good serves two Morale needs; bread is salted; mercs and thralls share the five tier-1 basics
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After D-0874 to D-0876 (salt at tier 3, Seasoning, cheese from milk and salt, no salted meat), Claude listed more uses for salt. The designer, 2026-11-17, verbatim, in four messages:

> ok yea bread and cheese add salt. remove herbs from T3 hygiene -- why is it even there? while we're at it, lets remove the double duty morale stuffs. remove fine clothes from entertainment. remove salt from hygienie. remove pottery from food (too easy). pls update the artifact first. then let's see what we can add

> T1 discipline should consume stone i think. T1 keep should consume vegetables.

> T1 discipline should consume wood not stone

> (this is so that all units both mercs and thralls have a baseline 5 goods they always need: linen, herbs, water, vegetables, and wood

## Decision

The goods table (`docs/production-chains.html`, the source of `ledger.json`) as updated:

1. **Bread** is made from grain + salt (cheese from milk + salt is D-0875).
2. **No good serves two Morale needs.** The designer named herbs (Hygiene tier 3), fine clothes (Entertainment's Theatre), salt (Hygiene's Spa) and pottery (Food tier 4, done by D-0874). Claude removed the other doubles from the need they fit least (Claude's choices, the designer may flip any):
   - Hygiene tier 3: the Barber's iron and steel tools (Medicine keeps Surgery and Prosthetics) and Cloaks (Clothing keeps the cloak).
   - Clothing tier 2: Washing's water (Drink keeps water). Clothing tier 3: Laundry soap (Hygiene keeps soap).
   - Entertainment tier 3: the Brawling Cage's bandages (Medicine keeps them). The Brawling Cage and the Theatre stay as rooms with no goods, as the Den.
   The emptied rows are marked "open slot": Hygiene tier 3 (all three) and tier 4 (one), Clothing tier 2 and tier 3 (one each). What fills them is the next talk.
3. **The five tier-1 basics are the same for every unit:** linen, herbs, water, vegetables and wood. Mercs have them as the five needs' tier-1 goods. Thralls: the Keep's tier 1 is water, vegetables, herbs and linen (herbs and linen move up from tier 2), and the Discipline's tier 1 is wood ("Hauling wood"; it had no goods).

## Consequences

- The page's checks now list any good serving two Morale needs (none) and the open slots.
- Whether thralls draw the five as an always-on weekly ration, as mercs do (D-0449), is not ruled; this record sets only the dread tables.
- Built with the goods build (D-0871 to D-0876). The builder regenerates `ledger.json` from the page (`v5/scripts/port-data.mjs`).
