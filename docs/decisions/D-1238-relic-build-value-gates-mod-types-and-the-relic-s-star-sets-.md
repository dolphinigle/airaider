---
id: D-1238
title: "Relic build: Value gates mod types and the relic's star sets their rarity; the toggles take the relics' cut; the build's readings"
status: proposed
date: 2026-12-04
decided-by: designer
supersedes: []
amends: [D-1237, D-1236, D-1179]
superseded-by:
evidence: [E-0449]
sources: []
---

## Context

The designer, after the compact: "go ahead and implement the fulll relic rework. start with the core balancing table, see if anything needs to be adjusted etc. then implement everything. once done tlel me to play. keep the ai generated falvaors and stuffs." Mid-build (D-1103 point 994): "as usual minimize texts, like the [EPIC] text is probably unnecessary, instead of 4* just have four <> symbols, etc." and "btw value locks MOD TYPES only, not mod rarity. value != rarity" / "for example, low value relics cant roll attributre mods". The paper re-run with the star-driven draw (E-0449 `sim/map2.mjs`): the typical held skill mod (best of 3 fitting relics from hard quests, after the Reliquary's Effectiveness) is about 20 / 21 / 26 Effectiveness points at Lv 11 / 16 / 21, so the 5 / 15 / 30 share stands.

## Decision

**The designer's (accepted in their words, point 994):** a relic's Value opens mod types and never raises or caps their rarity. **Claude's readings, to confirm:**
- **The draw:** the relic's star sets its entries' rarity as a lootbox's star sets its contents' (loot `tierOdds(boxCap, boxIr(star))`); the star cap and its 1 in 100 stay (D-1237).
- **The gates (the designer's, points 995-996):** "ok i think gates should be: 1* skills. 2* buildings. 3* attributes. 4* the rest including morale". So Value 1★ skill mods, 2★ adds building mods, 3★ adds attribute mods, 4★ adds Morale, Damage, HP and Thrifty (5★ adds nothing new).
- **The core table (R17, R72, R18):** the relics' share falls to 5 / 15 / 30 (D-1237) and the Effectiveness targets stay the designer's 50 / 120 / 250%, so the 5 and 15 points the cut frees at Lv 16 / 21 go to the toggles: net 25 / 37.5 / 50% a step (shown 50 / 75 / 100%), was 25 / 35 / 45%. The other way, the targets falling to 115 / 235%, would re-derive every price.
- **R93's combat factor** (`P.foes.relic`, the balanced merc's relic in the foes' budget) becomes R72's 0 / 0 / 5 / 15 / 30% (BT-025; it still held the old room half, 2.5 / 10 / 22.5%), so quest foes grow about 2 / 5 / 6% at Lv 11 / 16 / 21.
- **Value no longer multiplies a relic's effect** (`valueBonus` is gone): the Reliquary's Effectiveness is the one multiplier (D-1236).
- **Sizes the spec left open:** Morale reuses the held relic's Morale rule (5% of Lv 16's Morale for a 3★, so 1.75 Morale a star; a thrall 1.35 Terror); Thrifty −6% of its holder's goods drawn a star (the building mod's size; its items and Morale unchanged).
- **A building mod** is a worker mod: +6% a star on its holder's own work at that building (x the Reliquary's Effectiveness).
- **Fits:** a skill mod on a skill the unit holds, a building mod where it can take the Job, Damage and HP on mercs; attribute, Morale and Thrifty always. Thralls still hold relics from the Reliquary's tier 2 (D-1179).
- **Relic Unknowns stay** (the reveal's moment), carrying only a star and a Value: no leans.
- **The Reliquary:** staffless, no upgrades but its tier steps (no toggles, notices, material or Artisan); Effectiveness 1 + 10% a tier step (the Warehouse's rule).
- **The orbs** are consumables (Reroll orb, Exalt orb, names open) used on the Relic menu once the Reliquary stands (not the Warehouse's Inventory). Their loot rows weigh the relic row's fitted weight; their value is the tier rows' level by star (as the fixed-star items).
- **The ladder:** every gold rung is an orb (52 reroll, 13 exalt); past the table a consumable rung pays the last reroll orb.
- **The hunt:** pick a skill mod and a lowest star; the Reliquary spends the lowest-star reroll orbs that reach the relic, each with its own dice, until the mod lands, none is left, or 500.
- **The UI** shows rarity as colour and stars as symbols, no rarity words or "4★" text on the relic cards.

## Consequences

- Built in v5 (engine, both UIs, the auto-player). The paper's own keys written: `base.toggleNet`, `morale.roomRelicPerPoint`, `morale.cellRelicPerPoint`, `loot.ticketWeights` (refitted with the orb rows in the table: recruit / captive / relic / box 0.462 / 0.262 / 1.24 / 0.412, was 0.41 / 0.216 / 0.977 / 0.353; R63), `foes.relic`; `base.relicModByStar` removed. The toggles' new nets move the derived prices by under 3% (`base.cost.*`), left for the next balance pass with the other parked keys.
- The auto-player gives relics by the stars that fit and spends one exalt and one reroll a week; the Warehouse combine keeps the higher star and draws its mods from the two relics'; a faction's relic request asks for a Type (Style is gone); the AI relic call gets the mods in plain words.
- Cut: the wanted Type and its half effect, Element, Style and Attribute qualities, the ⚡ power, the Artisan, the notices, the material and its carry-over, the weekly crafted relic.
- A count fix: D-1237's list (21 skills, 5 attributes, 16 buildings, Damage, HP, Morale, Thrifty) is 46 mods, not the 58 its title says.
- Still open: the orbs' names.
