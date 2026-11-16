---
id: D-0874
title: Salt drops to tier 3 and gains Seasoning (Food tier 4) and salted meat; the Hygiene need's tier 2 takes stone as bath salts in place of basic clothes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Salt (tier 4, the Workshop, from stone) had three uses: dye, the Hygiene need's Spa row and the Pasture's Salt Lick toggle. The designer, 2026-11-17, verbatim:

> suggest more uses for salt?

Claude offered (1) a Seasoning row replacing pottery in the Food need's tier 4, (2) cheese with salt, (3) leather with salt, (4) salted meat, a new good that barely decays; its pick was 1, and 4 with salt dropped to tier 3. The designer, verbatim:

> ok agree. move clay to work yard. remove basic clothes from hygien t2, and add stone instead (for "bath salts"). what do you think?

Claude's reading: "ok agree" takes Claude's pick, 1 and 4 with salt at tier 3. The clay move is D-0873.

## Decision

1. **Salt is tier 3** (was 4): the Workshop's salt yield opens at tier 3.
2. **Food tier 4: Seasoning** (salt) replaces the pottery row. Tier 4 is sweets, feast and seasoning. Pottery keeps beer and wine.
3. **Salted meat,** a new good made at the Kitchen from meat + salt, tier 3, **not perishable** (it decays at the goods rate, 0.5% a week, against meat's 3%, D-0850). It is a Food need row at tier 3, beside meal, bread and cheese.
4. **Hygiene tier 2: Bath salts** (stone) replaces the basic clothes row. Tier 2 is soap, bath salts and the very hot bath (coal). Basic clothes keeps the Clothing need's tier 2 and the Keep's tier 2.

## Consequences

- Salt is drawn weekly by the Mess Hall at tier 4 and feeds the Kitchen at tier 3, so stone, through salt, has a goods use mid-game.
- Salted meat gives the decay rates a choice: meat salted before winter keeps; meat left raw spoils.
- Hygiene tier 2 now leans on the Mine for two of its three rows (stone and coal); the balancer checks that Hygiene tier 2 is not walled where the Mine comes late.
- Each new recipe is its own tile pick (D-0871). Built with the goods build (D-0871 to D-0873).
