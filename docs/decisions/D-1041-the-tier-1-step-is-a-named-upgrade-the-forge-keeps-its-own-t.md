---
id: D-1041
title: The tier-1 step is a named upgrade; the Forge keeps its own tier step; the building relic's curve; gold levels gate on the building's tier
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-0643, D-1022, D-1018]
superseded-by:
evidence: []
sources: []
---

## Context

Balance pass 1 builds the rest of the Effectiveness sources (balance-numbers.md, "The target split over the sources" and "Buildings with no toggles"): tier steps at +10% each from tier 1 to 4, gold levels in tier 4 only, and a building relic whose Effectiveness grows more steeply than its score with no cap. The rulings leave the engine's shape open on four points.

## Decision

1. **The tier-1 step is a named tier-1 upgrade, "Fittings".** It adds one tier step's Effectiveness (`P.base.tierStepMod`, 0.1). It does not raise the building's tier, change its picture or open anything. It is priced as any other tier-1 upgrade. It is the last node of a building's tree, so the other nodes keep their choice ids.
2. **Which buildings have it:** every building whose Effectiveness is the building mods'. Housing has no Effectiveness. The Warehouse and the Arsenal keep their own formula (`P.inventory.tierStep`, `P.items.tierStep`). **The Forge keeps its own tier step,** +5% on tiers 2 to 4 with no tier-1 step (`P.forge.tierStepMod`). The ruling says the Arsenal and the Forge "keep their own Effectiveness", and the Forge's need table is sized on +5%.
3. **The building relic's Effectiveness is `relicModCoef` × its slot score ^ `relicModPower`,** with no cap (`P.base`). It starts at 0.015 and 2, so a score of 5 gives 38%. Both are placeholders the balancer sizes to the building relic's share of the split.
4. **A room's or cell's relic gives its skill and attribute bonus while it sits in the unit's open slot.** A Prestige shortfall dims its Morale or Terror as before. It does not dim the bonus. A relic left in an empty room works on nobody.
5. **A gold level is offered once the building itself stands at tier 4** (`P.base.goldBranch.fromTier`). The Research screen lists the level with the gate "after" the building's top step. Levels bought keep counting.
6. **The Prestige ladder's first relic prize** is dealt a Type that a merc's room or a thrall's cell asks for (D-1022 point 5).

## Consequences

- base.md "Open details" and forge.md rule 16 read this way.
- `P.base.relicModPerPoint` and `relicModCap`, `P.slots.skillCapTenths` and `attrCapTenths`, the `equip` slot kind and `Merc.equipAsk` are gone.
- A merc is dealt one slot Type fewer, so every seed's dice moved. The golden replay differs.
- The relic curve has no cap: a well-matched relic of a high score adds a great deal at the starting numbers (a score of 10 gives 150%). The balancer sizes it before play.

## Options considered

- **A tier node `t1`:** the Research screen puts a tier node in its row's step place, which is Build's at tier 1, and a tier node moves the building's tier.
- **The Forge on the shared +10% and the tier-1 step:** one rule fewer, but it changes the Forge's work against its need table, which the ruling leaves as it is.
