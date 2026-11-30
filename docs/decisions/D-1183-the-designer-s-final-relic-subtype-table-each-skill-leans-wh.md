---
id: D-1183
title: The designer's final relic subtype table: each skill leans what it makes, three Types or more
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 723-728
supersedes: []
amends: [D-1178, D-1182]
superseded-by:
evidence: []
sources: []
---

## Context

D-1182 built the Artisan's subtype leans from point 723's table. The designer then reworked it (D-1103 points 725-727): "we want at least three TYPES per skill" (point 725); "it should be things that amkes sense the skill MAKES, not necessarily what they use" (point 726); then wrote the table out, with edits, until "ok good enoguh" (point 727). Point 728: "the go ahead and implement (1)". The page is https://claude.ai/artifact/Jn6sCyTN2US1X5So1yddsy (version 8).

## Decision

The designer's final table (D-1103 point 727, "The final table"). The rules of D-1182 stand: the Artisan's skill leans one of its subtypes at Likely, the subtype decides the Type, and the Type notice names one of the Types the skill's subtypes cover.

**Types and their subtypes:**

| Type | Subtypes |
|---|---|
| Metalwork | Melee Weapon, Ranged Weapon, Firearm, Armour, Restraints, Tool, Tableware, Contraption |
| Clothing | Cape, Hat, Boots, Gloves, Clothes, Accessory |
| Furniture | Chair, Table, Storage, Bed, Lighting |
| Baubles | Valuables, Curio, Ingredient, Potion, Material |
| Literature | Scroll, Map, Book, Journal, Recipes |
| Artwork | Painting, Statue, Tapestry, Instruments, Trophy |

**What each skill makes (its subtype leans):**

| Skill | Subtype leans |
|---|---|
| Melee | Melee Weapon, Journal, Curio |
| Ranged | Firearm, Ranged Weapon, Trophy, Cape |
| Smithing | Melee Weapon, Firearm, Armour, Tool, Restraints, Statue, Boots, Gloves |
| Intimidation | Restraints, Accessory, Table |
| Mining | Material, Tool, Storage |
| Cooking | Tableware, Ingredient, Recipes |
| Alchemy | Lighting, Potion, Material, Recipes |
| Doctor | Tool, Potion, Journal, Book |
| Nature | Hat, Ingredient, Tapestry |
| Magic | Lighting, Book, Scroll, Clothes, Hat, Accessory |
| Spirit | Accessory, Curio, Statue |
| Lore | Book, Journal, Scroll, Painting, Curio |
| Crafting | Tool, Tableware, Contraption, Ranged Weapon, Chair, Table, Storage, Bed, Instruments |
| Tailoring | Cape, Hat, Clothes, Gloves, Boots, Tapestry, Bed |
| Artistry | Painting, Statue, Instruments, Book, Accessory |
| Animal Handling | Restraints, Ingredient, Accessory |
| Survival | Contraption, Ingredient, Material, Trophy |
| Athletics | Material, Melee Weapon, Chair |
| Leadership | Map, Tapestry, Accessory |
| Negotiation | Valuables, Curio, Journal, Scroll, Painting |
| Roguery | Contraption, Map, Valuables, Curio |

- **Gone:** Shield, Gear, Ammunition, Cookware; Coat, Cloak and Robe (now Cape: "combine coat/cloak/rober to cape"); Tome (Book: "remove tome, book should cover it"); Loot (Material, Ingredient: "remove loot btw, material and ingredient should cover it"); Trinkets (Curio: "i notice curio and tirnkets are too imilar, combine them").
- **Renamed:** Machinery is Contraption; Weapon is Melee Weapon. **New:** Ranged Weapon, Firearm, Cape.
- **Every skill covers three Types or more** (point 725), so the Type notice always has a pick: Leadership's names Literature, Artwork or Clothing (point 724's own example, now with Accessory's Clothing).
- **Names are written in full** wherever the player reads them.

## Consequences

- No number moves: the leans' strength, the notice, the material carry and the paper are D-1182's. Old saves reset (no compatibility).
- The AI relic call's `kind` list is the new words, lower-cased ("melee weapon", "ranged weapon", "firearm" ...); the prompt is otherwise unchanged.
- design/relics.md sections 2 and 7 carry the table.
- The per-subtype relic icons are drawn apart (D-1103 point 728, the Batch API).

## Built

Built 2026-11-30.

**Where:**
- `v5/src/engine/data/content.ts`: `RELIC_SUBTYPES` and `SKILL_SUBTYPE_LEANS` replaced by the table; `SUBTYPE_TYPE` follows from them.
- Everything else reads the table: `roster/artisan.ts` (`craftTypes`, `craftOptions`, the Type notice's choices in `base/actions.ts`), `text/index.ts` (the AI-off subtype and name), `text/ai.ts` (the relic call's kinds), the Reliquary's craft panel (`web/screens/Building.tsx`), the Relic menu and the text UI. Only comments' examples changed there.
- `v5/test/prompts/relic.txt` re-rendered (the kind line: 8 subtypes, the user part 69 → 72 words). A zero-context Opus reader explained every input and output field. It noted that "firearm" is also a ranged weapon. That overlap is in the designer's table, and the AI's kind is flavour only, so the prompt keeps the bare words.
- **Tests:** `test/artisan.test.ts` pins the whole Type table, the gone names, every skill's leans naming real subtypes and covering three Types or more, Mining's three leans, a two-word subtype reaching the relic call as "melee weapon", Smithing's notice (Metalwork, Artwork or Clothing; Clothing leans Boots or Gloves), Leadership's notice (Literature, Artwork or Clothing only), and a lapsed notice (Cooking named Metalwork, the crafter then at Leadership).

**Claude's readings:**
- **The order inside a Type** is the table's; the Types keep `RELIC_TYPES`' order. Nothing reads the order but the AI-off hash, so a relic's AI-off subtype and name change with the table (no saves kept).
- **The lapsed-notice test moved** from Cooking-then-Melee (Melee now makes a Journal, so Literature no longer lapses) to Cooking-then-Leadership. D-1182's "a skill with one Type, such as Smithing, has nothing to pick" no longer happens: no skill has fewer than three Types.
