# Relics: a relic drops finished

> **The spec since D-1178 (2026-11-29, the designer; D-1103 points 693-699).** A relic drops finished from its Unknown, D-0299's static relic: no Forge, no Materials, no Craftsmanship, no traits, no relic request. The rulings are [D-1178](../decisions/D-1178-relics-without-the-forge-a-relic-drops-finished-six-types-with-subtypes.md) (it supersedes D-1136 and amends D-0299, D-0427, D-0589, D-1096, D-1172); the value, Value stars and price stay [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md)'s. [forge.md](forge.md) is superseded. The proposal doc is "Relics, Without the Forge" (https://claude.ai/artifact/ENRfTKMgfaAbdAbaheKAJq). "Claude's" marks a reading the designer has not changed.

## 1. Where a relic comes from

- **A relic Unknown**, from week 1 (D-1178: no Forge gate): the loot table's relic row (was the Material row), a Prestige ladder prize, an event's free Unknown. It shows its leans before it is revealed (its Type lean, its quality leans, a Skill lean), as any Unknown.
- **Revealed (Identify, on Unknowns), it is a relic at once**, loose in the stock. Before the Relic slots research it waits in the stock or sells.
- **Its roll is the one ticket formula** (D-1096 point 47): every lean rolls at its strength first (a starred lean that applies a floor on the one curve), then:
  - its **Type**: the Type its Type lean names, else random of the six;
  - its **subtype** (flavour only): the AI writing it picks one of its Type's subtypes, else the engine deals one;
  - **1-2 found qualities** (Element, Style, Attribute, one a group) and **one Skill quality** (a Skill lean that applied names it), each with stars on the one curve from 1★;
  - its **star** (rarity): the ticket's;
  - its **value**: the ticket's whole value, set where it drops (the loot budget it took; outside the loot an easy quest's loot part at its level).
- **No level, no Craftsmanship, no traits, no rerolls.**

## 2. Six Types and their subtypes (D-1103 points 695-698)

| Type | Subtypes (flavour, as a merc's combat style) | Picture |
|---|---|---|
| Furniture | Chair, Bed, Storage, Table, Lighting | furniture.png |
| Clothing | Cloak, Coat, Robe, Hat, Boots, Gloves, Clothes, Accessory | wearable.png |
| Metalwork | Weapon, Armour, Shield, Restraints, Tool, Cookware, Tableware | metalwork.png |
| Baubles | Valuables, Trinkets, Ingredient, Potion, Loot, Curio | baubles.png |
| Literature | Tome, Scroll, Map, Book, Journal, Recipes | literature.png |
| Artwork | Painting, Statue, Tapestry, Instruments, Trophy | decor.png |

No rule reads a subtype.

## 3. Which Type a slot asks (D-1103 point 699; Claude's table)

| Type | Asked by |
|---|---|
| Metalwork | Workshop, Smithy, Mine, Work Yard, Farm, Kitchen, Arsenal, Armory, Prison, Torture Chamber, Discipline Yard, Training Pit, Captive Yard |
| Baubles | Alchemy Lab, Apothecary, Infirmary, Laboratory, Shrine, Brewery, Embassy, Zoo |
| Furniture | Dormitory, Guild Hall, Inn, Tavern, Mess Hall, Thrall Mess, Warehouse |
| Clothing | Tailor, Laundry, Hunter's Lodge, Pasture, Bathhouse, Training Ground, Captive Market |
| Artwork | Atelier, Museum, Garden, Colosseum, Salon, Common Room |
| Literature | Library, Scriptorium, War Room, Contracts Office, Broker's Hall |

- A merc's room is dealt one of Furniture, Artwork, Literature, Baubles or Clothing when the merc is made; a thrall's cell one of Metalwork, Clothing or Furniture.
- The Prison's entry is unused: its slots are its cells'. The Market has no slot.

## 4. What a relic does in a slot

- **The slot score is the plain average of the stars of the wanted qualities the relic holds**, each at its own stars; a missing one counts 0. The wants are as before: the Job's skill, the theme's Style, one random want (a Value want reads the Value star).
- **The effect reads the star table** (D-1046), x (1 + 3% a Value star), x1.15 at 5★ (D-1096 point 14).
- Rooms and cells keep their skill, attribute, Morale and Terror effects, at the qualities' own stars. A placed relic's Prestige is its star.

## 5. Value and price (D-1096)

- **The Value quality shows the value in stars**, each a fixed gold band (`P.relic.valueRows`: the easy quest's whole reward at Lv 1, 6, 11, 16; 5★ a full nightmare reward at Lv 21).
- **The price = the star line (10 + 22.5 x (star - 1) gold) + the value.** The Market buys at half.

## 6. What went (D-1178)

Materials and the Forge (the building, the Forger, the Type order, re-forging, the Forge's upgrades and their +10% value); Craftsmanship, the Type pick's 10% cut (with D-1172's free lean), the 5% extra quality; the six relic traits; the Broker's Hall's relic request (the Hall deals captive requests only); the nine Types, `TYPE_SKILLS` and the Type-to-workshop link. Every skill keeps a Job. Saves: no compatibility (old saves reset).

## Built (2026-11-29, D-1178)

Where: `v5/src/engine/roster/relics.ts` (was `forge.ts`: `rollRelic`, `newRelic`, `prizeRelic`, `ticketKinds`, `drawKind`, the slot guide, `marketPrice`), `roster/value.ts` (`valueStar`, `valueRow`, `outsideValue`, `thingPrice`, `valueBonus`), `roster/index.ts` (the reveal, `slotScore`, `wantStars`, `roomEffect`), `data/content.ts` (`RELIC_TYPES`, `RELIC_SUBTYPES`, `SLOT_TYPE`), `P.slots.askTypes`, `P.relic.foundCount`, `text/ai.ts relicRequest` with `ai/prompts/relic.ts`; the paper in `tools/balance` (the relic kind is the `mat` count; open from T1).

Claude's readings in the build (the spec was silent; each the simplest):
- **The Type lean rolls at its strength** like every other lean (it used to stay unrolled as "a Type it suits"): the strongest Type lean that applied names the Type; none applied, random of the six.
- **The relic's own text call** names it, writes its line and picks its subtype from its Type's list (the forge call's `kind` logic). The Material call's quality picks (a deal of found-quality values, the merc picker) went with the Material: the engine's roll stands.
- **A relic reveal is rare by its star** (P.finds.revealStar, as a Material's was, D-0808); a relic a Prestige prize pays keeps its find moment.
- **The ladder**: the first relic prize stays a finished relic dealt a Type some room asks (D-1022 point 5); every later relic prize (was a Material Unknown) is a relic Unknown at the prize's star (rung kind `relicUnknown`).
- **The Colosseum's and the Armory's bonus** read the star of the relics in the thralls' cells and the mercs' rooms (was their Craftsmanship).
- **The relic slots research's readiness** is unchanged (any building at tier 2); it never read the Forge.
- **The Broker's Hall's research** follows the Training Pit alone (was the Pit or the Forge); its auto-player want is the Pit's and the pens'.
- **The Warehouse combine** takes no Craftsmanship and no traits: the Type of one of the two, the value between theirs, 2-4 qualities from their pool.
- **The War Room's reward targeting** never names a relic (a rare find, D-0426 item 4).
- **E-0398's curios that held a 'material'** hold a relic now (`port-locations.mjs` maps the word).
- **The Warden's Resistance** keeps the old Forge need table's written method; its two inputs (the Forge's tier-step and upgrade mods, 0.05 and 0.25) are frozen as `OLD_FORGE_MODS` in the paper's tunables.
- **The paper's relic supply**: the relic row is fitted to the relic slots' anchors as before, now counted from T1; a relic keeps its ticket's whole value (`D.relicValue`: no pick cut, no Forge upgrades).
