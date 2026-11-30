---
id: D-1182
title: The Reliquary's material carries over by chance; the crafter leans a subtype and the Type notice names one of its Types; the Relic menu gamified
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-30
decided-by: designer      # D-1103 points 719-724
supersedes: []
amends: [D-1181, D-1179, D-1178]
superseded-by:
evidence: []
sources: []
---

The designer reworked D-1181's material and the crafter's leans (D-1103 points 719-721, 723-724) and asked that the Relic menu be gamified (point 722). D-1181 stands otherwise: the Artisan at its best skill, the material slot from tier 2, "Made by", and lore written only by the AI.

## The rules

- **The material carries over by chance** (point 719, the designer: "it should have a CHANCE to transfer another aspect of the relic, e.g., one of its skill stars, etc, with randomization. in general, the material lean should influence in a way that makes sense"). This replaces point 718's two Slight leans. The chances are design numbers in `P.relic.carry`.
  - **Value** (point 721: "value: it should not ALWAYS. it should SHRINK a bit, e.g., 50% chance the value shrinks by 5 or 10%."): the value always carries. Half the time it shrinks by 5% or 10%, at even odds.
  - **One quality, 25%:** one of the material's qualities (Skill, Attribute, Element, Style), picked at random.
    - It takes the place of the new relic's quality of the same kind. It is not added on top.
    - The crafter's own Skill quality is never overwritten: a carried Skill quality takes a free quality slot, or does not carry.
    - Its star comes over whole or ½★ lower, at even odds. The designer dropped Claude's "never above the material's own star" line (point 721).
  - **Its Type, 20%,** was in point 721. Point 724 made it moot: every skill now leans a subtype, and the subtype decides the Type. So the Type does not carry.
  - **Before the reveal,** the Reliquary's card and the relic Unknown say what may carry: "may carry from the Frost Cloak: one of Frost ★★ / Leadership ★ (25%) · value 300 (may shrink up to 10%)".
  - **After the reveal,** the relic stores what carried. The quality is marked ♻️, and the relic call is told, so the lore may mention it.
  - Slight (20%), the material's strength, is gone, with its glyph.
- **Material, a Baubles subtype** (point 720: "add a new bauble tyep: Material" "(its from Miners)"). Mining leans Material or Tool.
- **The crafter leans a subtype** (point 723): the crafting skill leans one of its subtypes, Likely, picked at random. Each subtype belongs to one Type, so the subtype decides the Type. A hit lean fixes both the subtype and the Type, even with the AI off, and the relic call is given that subtype as its only kind. This replaces D-1181's skill Type leans. The designer's table:

  | Skill | Subtype leans |
  |---|---|
  | Melee | Weapon, Shield, Gear |
  | Ranged | Weapon, Ammunition, Machinery |
  | Smithing | Weapon, Armour, Tool |
  | Intimidation | Restraints, Weapon |
  | Mining | Material, Tool |
  | Cooking | Cookware, Tableware, Recipes, Ingredient |
  | Alchemy | Potion, Ingredient |
  | Doctor | Potion, Journal, Book |
  | Nature | Ingredient, Curio |
  | Magic | Tome, Scroll, Curio |
  | Spirit | Trinkets, Curio, Statue |
  | Lore | Book, Tome, Journal |
  | Crafting | Chair, Table, Storage, Bed, Lighting |
  | Tailoring | Cloak, Coat, Robe, Hat, Clothes |
  | Artistry | Painting, Statue, Tapestry, Instruments |
  | Animal Handling | Restraints, Trophy |
  | Survival | Trophy, Ingredient, Loot |
  | Athletics | Boots, Gear, Trophy |
  | Leadership | Map, Tapestry |
  | Negotiation | Valuables, Accessory |

  Amended by D-1183 (D-1103 points 725-727): the designer's final table replaces this one and the new Metalwork subtypes below.

- **Three new Metalwork subtypes** (point 723):
  - **Gear:** whetstones, oils, straps, belts.
  - **Ammunition:** arrows, bolts, quivers.
  - **Machinery:** clockwork, crossbow works.
- **The Type notice names one of the crafting skill's Types** (point 724, the designer: "(i.e., betwen literature or art)").
  - **What it offers:** only the Types the skill's subtypes cover. Leadership offers Literature or Artwork. Cooking offers Metalwork, Literature or Baubles; named Metalwork, it leans Cookware or Tableware. A skill with one Type, such as Smithing, has nothing to pick.
  - **What it does:** it narrows the subtype lean to that Type's subtypes, still at Likely.
  - **When it lapses:** a named Type the crafting skill does not cover (the crafter or the Skill notice changed the skill) lapses. The card says so, and the skill's own leans apply.
  - **What went:** the old rule "the Type notice wins over the crafter's Type".
- **The Relic menu is gamified** (point 722: "finally, do amke the relic ui gameified and good to use"; gamification is a key point of the real game, grand-plan.md).
  - **The company:** each unit is a portrait with a relic socket.
  - **The shelf:** relic tiles, with filter chips by Type and a sort.
  - **Picking or dragging:** picking a unit, or dragging a relic, lights the fits. Each tile and socket shows the ⚡ power change.
  - **Actions:** drag a relic to give it. Sell and Sacrifice sit on the tile.
  - **Feedback:** a pop on give, and "works from week N" as an hourglass badge.
  - **Readable:** no fact appears only on hover, and the menu works at phone width.

## Built

Built 2026-11-30, on the side branch after D-1181. The rules above are unchanged.

**Where:**
- `data/content.ts`:
  - `SKILL_SUBTYPE_LEANS`, which replaces `SKILL_TYPE_LEANS`;
  - `SUBTYPE_TYPE`;
  - Metalwork's Gear, Ammunition and Machinery.
- `P.relic.carry` (`shrink` 0.5, `shrinkBy` [0.05, 0.1], `quality` 0.25, `wholeStar` 0.5).
- `roster/artisan.ts`:
  - `craftSubtypes`, `craftTypes`, `craftSkill`, `noticeOn`, `craftOptions`;
  - `craftLeans`, which now leans a subtype;
  - `leanedSubtype`, `subtypesText`, `subtypeLeanText`;
  - `materialOf`, `shrinkValue`, `carryOver`;
  - `carryText`, `ticketCarryText`, `carriedText`;
  - `craftPlan`, which now has `subtypes`, `named`, `lapsed` and `carry`.
- `roster/relics.ts`: `rollRelic` takes the subtype from the hit Type lean, and `newRelic` applies the carry.
- `roster/index.ts`: `reliquaryTicket` (the shrink and the material snapshot), `noticeLeans` (now the Skill notice's only), `noticeLines`, and the reveal's result line.
- `base/actions.ts`: the Type notice's choices (the crafting skill's Types, two or more) and its check.
- `types`:
  - `Lean.subtype`;
  - `RelicMaterial` and `RelicCarried` on `RelicMade`;
  - `RelicReq.material.carried`.
- `text/ai.ts` and `ai/prompts/relic.ts`: the subtype is the call's only kind when a lean fixed it, and the line "From the Frost Cloak it kept frost power."
- **The web UI:**
  - `web/screens/Relics.tsx` and `relics.css`, rebuilt;
  - the Reliquary's craft panel (the subtype leans with their Type pictures, the lapsed notice, the carry line);
  - the Unknowns shelf's carry line.
- **The text UI:** the carry line on relic Unknowns (`screens/relics.ts`, `roster.ts`), the craft lines and the notice hint.
- **The auto-player:** the Type notice names only a Type the crafting skill covers.
- **Tests:** `test/artisan.test.ts`, `reliquary.test.ts`, `pull.test.ts`, `tickets.test.ts`, and `test/gui/relics-save.ts` / `relics.mjs`.

**Removed:**
- Slight: the `Strength`, `P.tickets.strength.slight`, the ○ glyph and the dashed-ring icon;
- `Lean.from`, `materialLeans` and `P.relic.materialStrength`;
- `SKILL_TYPE_LEANS`, and the Mining-to-Material special case that point 723's table replaced.

Claude's readings in the build (each the simplest):
- **Roguery** leans Loot, Valuables or Map: Claude's proposed row (D-1103 point 723), which the designer's edits left as it was; the builder had missed it and given Valuables or Loot, corrected by the coordinator.
- **Rolls and where they happen.**
  - **The shrink** rolls at End week with the ticket, so the Unknown shows its value. The quality rolls at the reveal, on s.rng after the relic's own roll.
  - **The ticket keeps a snapshot of the material:** its name, Type, value and qualities. The material itself is consumed when the ticket is dealt.
- **The carried quality's slots.**
  - **Which quality is the crafter's own:** the Skill quality a hit Skill lean named, from the crafter or the Skill notice.
  - **Slots:** a relic holds three qualities (two found, one Skill). A carried quality takes a free slot only when the relic has no quality of its kind to replace.
  - **No carry:** when no slot is free, or when it is a Skill quality the relic already holds by name.
  - **Star floor:** a 1★ quality never drops below 1★.
- **The subtype lean.**
  - **Lean shape:** a Type lean that names its subtype (`{ kind: 'Type', name: 'Metalwork', subtype: 'Weapon' }`), shown as "Weapon (Metalwork)".
  - **A miss:** the Type and the subtype are dealt as for any relic, and the AI may then pick the subtype from its Type's list.
- **The Type notice.**
  - **Which skill it reads:** the Artisan's crafting skill, or with no Artisan the work skill the Skill notice names.
  - **With neither:** it offers no Type, and a named one waits. The card says "no crafter this week".
- **The menu.**
  - **Drag:** a dragged tile gives by walking the listed choices. It picks the unit (rpu), gives the relic (rgv), then returns to where the screen was.
  - **Sacrifice:** a stock tile dropped on the material slot sends rmt.
  - **Filter and sort** are view state only. The text UI already lists relics best first and needs no new action.
- **The prompt:** "From the Frost Cloak it kept frost power." Two zero-context Opus reads found that a line about the kept Type ("its shape" / "the same form") was ambiguous. Point 724 then dropped the Type carry, so only the quality line remains, which the reads understood as meant.
- **The paper:** no change. `node tools/balance-table.mjs --check --fresh` flags only the known R35, R38, R87 and start.gold / start.stock.
