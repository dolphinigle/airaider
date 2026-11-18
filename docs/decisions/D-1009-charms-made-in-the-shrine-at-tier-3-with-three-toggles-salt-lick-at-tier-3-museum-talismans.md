---
id: D-1009
title: Charms, a tier-3 good made in the Shrine from woodenware and herbs; the Shrine at tier 3 with three toggles; the Museum's Talismans; Salt Lick at tier 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

While the mod and counter build (D-1000 to D-1006) ran, the designer, 2026-11-18, verbatim:

> ok once thats done before balancer, i want to add one more goods type: "charms": made from woodenware and herbs in the Shrine. moev shrine to T3. similarly add 3 toggleable goods there. pls propose what charms are used for outside of the obvious battle item use

Claude proposed the Shrine's toggles (Votive Candles on honey and Libations on wine at tier 3, Incense on fragrance at tier 4), the Spirit blessings on charms, and three uses (Entertainment T3 Fortune-telling, the Keep's T3 Keepsakes, the Inn's Guest Ale turned Lucky Charms). The designer (verbatim):

> those toggles good for shrine. your uses are not good, suggest more

Claude listed more (Pasture T3 Herd Charms, Museum T3 Talismans in place of Preserving, Training Ground T3 Talismans of Valour, Salon lucky charms, Discipline T3 Hexes, spirit essence from charms, charm bracelets, a charm carried on every quest). The designer (verbatim):

> wait pasture has no t3 toggle? what does pasture have?

Claude listed the Pasture (toggles T2 Animal Treats on gruel, T4 Salt Lick on salt, T4 Blessed Herd on spirit essence) and offered Salt Lick at tier 3. The designer (verbatim):

> salt has been lowered to T3

> ok museum use is good

> ok do that, then fix the goods artifact / decisions by adding charms. then once done do put in the game implement, and balancer should also balance this new goods with the other balancer tasks we have for them. once you have all this understood, ready for /compact

Claude then recorded the Spirit blessings on charms as its reading. The designer (verbatim):

> yes spirit essence should use charms. i think just put in museum, nowhere else.

Claude asked whether "nowhere else" also takes the Spirit blessings off charms. The designer (verbatim):

> yes spirit blessing consuming charm is apprporiate.

## Decision

1. **Charms:** a new good, tier 3, made in the **Shrine** from **woodenware + herbs**.
2. **The Shrine comes at tier 3** (was tier 4); charms are its base good, spirit essence a tier-4 recipe upgrade **made from charms + oil** (was sweets + oil).
3. **The Shrine's toggles:** **Votive Candles** (honey, tier 3), **Libations** (wine, tier 3), **Incense** (fragrance, tier 4).
4. **The Museum's tier-3 toggle is Talismans (charms),** replacing Preserving (soap). **No other building, need or dread uses charms.**
5. **The Pasture's Salt Lick is a tier-3 toggle** (was tier 4; salt is tier 3, D-0874).
6. **Charms are a battle-item good** (the "obvious battle item use"): **the four Spirit blessings (D-1003) consume charms** in place of belts and clasps (designer-confirmed).
7. **Order:** after the mod build merges, build charms into the game, then the balance pass (D-1007) balances charms with its other tasks.

## Consequences

- Claude's reading: spirit essence takes charms in place of sweets, keeping oil (idea 6 as offered).
- The goods page (`docs/production-chains.html`, artifact v160) carries the recipe, the tier, the Shrine card, the Museum and Pasture toggles; D-0574's "Shrine, no toggles" gives way, as it did for the Laboratory (D-0993).
- The other uses Claude offered are not taken.
