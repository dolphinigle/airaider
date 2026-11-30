---
id: D-1178
title: Relics without the Forge: a relic drops finished; six Types with subtypes; no Materials, Craftsmanship, traits or relic requests
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 693-699
supersedes: [D-1136]
amends: [D-0299, D-0427, D-0589, D-1096, D-1172]
superseded-by:
evidence: []
sources: []
---

The designer found the Forge "VERY VERY annoying" (D-1103 point 693). Relics go back to what worked before: D-0299's static relic, rolled once and never changed. The proposal doc is "Relics, Without the Forge" (https://claude.ai/artifact/ENRfTKMgfaAbdAbaheKAJq).

## The rules

- **A relic drops finished.** Every Material source deals a relic ticket instead, from week 1: the loot's Material row becomes the relic row (no Forge gate), the Market's ware, the ladder's Material and relic prizes, and events. A relic ticket shows its leans before it is revealed (its Type lean, its quality leans), as a Material ticket did.
  - Before the Relic slots research a relic waits in stock or sells.
- **A relic holds:**
  - its star (rarity, the ticket's star);
  - one Type;
  - a subtype (flavour only);
  - 1-2 found qualities (Element, Style, Attribute) and one Skill quality, with stars, rolled as a Material's were;
  - its value, shown as Value stars (the same gold bands).
  - It has no level, no Craftsmanship, no traits and no rerolls.
- **Six Types** (point 695): Furniture, Clothing, Metalwork, Baubles, Literature, Artwork. A ticket's Type lean names its Type; otherwise random.
- **Subtypes, flavour only, as a merc's combat style** (points 604, 696-698). The AI writing a relic picks one of its Type's subtypes, which sets its name, text and picture; with the AI off the engine deals one. No rule reads it.

| Type | Subtypes | Picture |
|---|---|---|
| Furniture | Chair, Bed, Storage, Table, Lighting | furniture.png |
| Clothing | Cloak, Coat, Robe, Hat, Boots, Gloves, Clothes, Accessory | wearable.png |
| Metalwork | Weapon, Armour, Shield, Restraints, Tool, Cookware, Tableware, Gear, Ammunition, Machinery (D-1182, D-1103 point 723) | metalwork.png |
| Baubles | Valuables, Trinkets, Ingredient, Potion, Loot, Curio, Material (D-1103 point 720) | baubles.png |
| Literature | Tome, Scroll, Map, Book, Journal, Recipes | literature.png |
| Artwork | Painting, Statue, Tapestry, Instruments, Trophy | decor.png |

Amended by D-1183 (D-1103 point 727): the designer's final subtype table replaces this one.

- **A building's slot asks a fixed Type** (point 699). Claude's table:

| Type | Asked by |
|---|---|
| Metalwork | Workshop, Smithy, Mine, Work Yard, Farm, Kitchen, Arsenal, Armory, Prison, Torture Chamber, Discipline Yard, Training Pit, Captive Yard |
| Baubles | Alchemy Lab, Apothecary, Infirmary, Laboratory, Shrine, Brewery, Embassy, Zoo |
| Furniture | Dormitory, Guild Hall, Inn, Tavern, Mess Hall, Thrall Mess, Warehouse |
| Clothing | Tailor, Laundry, Hunter's Lodge, Pasture, Bathhouse, Training Ground, Captive Market |
| Artwork | Atelier, Museum, Garden, Colosseum, Salon, Common Room |
| Literature | Library, Scriptorium, War Room, Contracts Office, Broker's Hall |

  - A merc's room is dealt one of Furniture, Artwork, Literature, Baubles or Clothing when the merc is made.
  - A thrall's cell is dealt one of Metalwork, Clothing or Furniture.
- **The slot score** is the average stars of the wanted qualities the relic holds (a missing one counts 0). The wants are as today: the Job's skill, the theme's Style, one random want. Each quality counts at its own stars. The effect reads the star table, x (1 + 3% a Value star).
  - Rooms and cells keep their skill, attribute, Morale and Terror effects at the qualities' own stars.
- **Selling:** price = the star line + the value; the Market buys at half.
- **Gone:**
  - Materials and the Forge: the building, the Forger, the Type order, re-forging, the Forge's upgrades and their +10% value;
  - Craftsmanship, the Type pick's 10% cut (with D-1172's free lean), the 5% extra quality;
  - the six relic traits (point 696);
  - the Broker's Hall's relic request (point 699), so the Hall deals captive requests only;
  - the nine Types, `TYPE_SKILLS` and the Type-to-workshop link.
  - Every skill keeps a Job (checked).
- **Saves:** no compatibility; old saves reset (point 694).
- **The paper:** re-derived, no bench.
  - The relic row's weight is fitted to the relic slots' anchors and now deals in T1.
  - A relic keeps its ticket's whole value.
  - No Craftsmanship cap.
  - The Forge leaves the build list.

## Built

Built 2026-11-29 (branch of the D-1178 build; the rules above unchanged). Where: `v5/src/engine/roster/relics.ts` (was `forge.ts`), `roster/value.ts`, `roster/index.ts` (the reveal, the slot score), `data/content.ts` (`RELIC_TYPES`, `RELIC_SUBTYPES`, `SLOT_TYPE`), `P.slots.askTypes`, `P.relic.foundCount` (was `P.forge.foundCount`), the relic text call (`text/ai.ts relicRequest`, `ai/prompts/relic.ts`), both UIs, the auto-player, the paper (`tools/balance`). Removed: the Forge (its building, research node, line membership, names, screens and commands), Materials, Craftsmanship, `P.forge`, `P.relic.pickCut` / `extraQuality` / `forgeUpgradeValue`, the relic traits, the Broker's Hall's relic request (`P.broker.relicMult`), `TYPE_SKILLS`, the Forge's notice event and its Material gift, the auto-player's `forgeAct` and `relicRequestAct`. The design page is [relics.md](../design/relics.md); forge.md is superseded.

Claude's readings in the build (each the simplest):
- **The Type lean rolls at its strength** like every lean (it was unrolled, "a Type it suits"): the strongest Type lean that applied names the Type; none applied, random of the six.
- **The relic's text call** names it, writes its line and picks the subtype from its Type's list (the forge call's `kind` logic). The Material call's quality picks went with the Material: the engine's roll stands.
- **A relic reveal is rare by its star** (`P.finds.revealStar`, as a Material's, D-0808); a Prestige prize relic keeps its find moment.
- **The ladder**: the first relic prize stays a finished relic in a Type some room asks (D-1022 point 5); the later relic prizes (were Material Unknowns) are relic Unknowns at the prize's star (rung kind `relicUnknown`).
- **The Colosseum's and the Armory's bonus** read the star of the relics in the thralls' cells and the mercs' rooms (was their Craftsmanship); the ledger's text says so.
- **The relic slots research's readiness** is unchanged (any building at tier 2; it never read the Forge).
- **The Broker's Hall's research** follows the Training Pit alone (was the Pit or the Forge); the auto-player wants it once the Pit and the pens stand.
- **The Warehouse combine**: no Craftsmanship, no traits (the Type of one of the two, the value between theirs, 2-4 qualities from their pool; `P.inventory.combineTraits` went).
- **A faction's "Material ticket" loot lean** (the Dragon Throne) is its "Relic ticket" lean.
- **E-0398's curios that hold a 'material'** hold a relic (`port-locations.mjs` maps the word).
- **The Warden's Resistance** keeps the old Forge need table's own method; its two inputs (the Forge's tier-step and upgrade mods, 0.05 and 0.25) are frozen as the paper's `OLD_FORGE_MODS`, so `P.captives.resistance` stands.
- **The paper**: the relic ticket is the `mat` count, open from T1 (`lootUnlocks` has no forge gate; the relic row's weight is fitted to the relic slots' anchors counted from T1); `D.relicValue` keeps the ticket's whole value; R74 now checks that no Forge or Forge value rule is left; R76 checks every level.
- **Building slots** are kept as they are, only re-typed: the designer's next change (D-1179) replaces every relic slot.
