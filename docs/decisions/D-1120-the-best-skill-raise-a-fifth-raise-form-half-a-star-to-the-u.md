---
id: D-1120
title: "The best-skill raise: a fifth Raise form, +half a star to the unit's highest skill, a tier under the specific raise"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-25
decided-by: designer      # the item and its rarity are the designer's (D-1103 point 320); how the engine does it is Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

FT-035, D-1103 point 320. The designer: "add a more common item that raises a merc's HIGHEST skill star rating". Claude proposed it on the Inventory System page (docs/design/inventory-system.artifact.html, "Raise your best skill"). On the proposal the designer said: "its half rarity below raise a skill specific. ALSO pls add it to the prestige ladder -- check first, does prestige ladder have a raise skill item". The ladder half was then held back: the designer is redesigning the whole Prestige ladder's rewards, a new table of rungs with both raise sets placed at the star caps' cusps. So this record covers the item and its loot only.

## Decision

**A fifth form of the Raise item, `best`** (`ItemKind 'raise'`, `ItemForm 'best'`):
- **What it does:** +½★ to the unit's highest-starred skill, up to the item's star. The skill's level and XP are kept, as with the other raises.
- **Ties:** when several skills share the top star, each one is a target and the player picks.
- **The cap:** it can't be used when the best skill is already at or above the item's star. The unit's target is dimmed with "best skill already 4★". A lower skill is never a target.
- **Who:** the units the generic raise works on (mercs and thralls; no captives).
- **Rarity:** half a rarity word below the specific raise, which is one "+" step of the 13 tiers. The loot table's raise row (`P.loot.rows` 'raise') deals `item:raise:best:2.5` at tier 4 (Rare), 3★ at 5, 3½★ at 6, 4★ at 7, 4½★ at 8 and 5★ at 9 (Legendary+). The row's weight is unchanged, so raises now drop at Rare for the first time.
- **Level and value:** `P.loot.itemLevel['raise:best']` is the specific raise's (2½★ Lv 11 up to 5★ Lv 21), so it is worth what a specific raise of its star is worth, and half that when sold.
- **Words:** the name is "Raise best skill 3★"; the text is "+½★ to the unit's highest skill, up to 3★".
- **Both UIs:** it shows like the other raises (the ⭐ icon, its rarity chip). In the text UI its targets are listed choices and it is used by its choice.

Not built: **the ladder's best-skill raises.** They wait for the ladder redesign.

## Consequences

- engine/inventory (FAMILIES, itemName, itemText, itemTargets, applyUse), types/inventory (`ItemForm`), params (`loot.itemLevel`, `loot.rows`). Tests: `v5/test/raise-best.test.ts`.
- The auto-player uses it as it uses a specific or generic raise: on a skill the unit fights or works with.
- The paper reads the new cells: the raise row now competes at tier 4, which nudges the loot ticket rows' fitted weights (R63's fit: Materials 0.712 → 0.774, boxes 0.367 → 0.397). Nothing was written; the next balance pass owns it.
- The Inventory System page's proposal is marked decided; currency.md "Built" lists the form.
