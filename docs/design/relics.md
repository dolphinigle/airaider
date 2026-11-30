# Relics: a relic drops finished; every unit holds one, given at the Reliquary

> **D-1181 (2026-11-30, the designer; D-1103 points 716-718):** the Reliquary's Artisan (any unit, at its best skill or the Skill notice's) crafts the weekly relic: it leans to that skill and the skill's Types; from tier 2 a stock relic sacrificed as the material gives it its value and two Slight (20%) leans; the relic shows "Made by" and "Material" as data, and its lore is the AI's alone. The record is [D-1181](../decisions/D-1181-the-reliquarys-artisan-crafts-the-relic-at-its-best-skill-a-sacrificed-material-gives-its-value.md); section 7 holds its rules.
>
> **D-1179 (2026-11-29, the designer; D-1103 points 700-708):** the Reliquary, the Inn for relics, deals a lowest-Value relic Unknown a staffed week and opens the Relic menu; every merc holds at most one relic, every thrall from the Reliquary's tier 2; no building, room or cell holds one. The record is [D-1179](../decisions/D-1179-the-reliquary-the-inn-for-relics-opens-the-relic-menu-every-unit-holds-one-relic.md); its proposal doc "The Reliquary" (https://claude.ai/artifact/Lmc7hndefTvbXT8EvY3sEn). Sections 3, 4 and 7 are its rules.
>
> **The spec since D-1178 (2026-11-29, the designer; D-1103 points 693-699).** A relic drops finished from its Unknown, D-0299's static relic: no Forge, no Materials, no Craftsmanship, no traits, no relic request. The rulings are [D-1178](../decisions/D-1178-relics-without-the-forge-a-relic-drops-finished-six-types-with-subtypes.md) (it supersedes D-1136 and amends D-0299, D-0427, D-0589, D-1096, D-1172); the value, Value stars and price stay [D-1096](../decisions/D-1096-relics-a-material-has-an-intrinsic-value-shown-as-a-value-quality.md)'s. [forge.md](forge.md) is superseded. The proposal doc is "Relics, Without the Forge" (https://claude.ai/artifact/ENRfTKMgfaAbdAbaheKAJq). "Claude's" marks a reading the designer has not changed.

## 1. Where a relic comes from

- **A relic Unknown**, from week 1 (D-1178: no Forge gate): the loot table's relic row (was the Material row), a Prestige ladder prize, an event's free Unknown, and the Reliquary's weekly ticket (section 7). It shows its leans before it is revealed (its Type lean, its quality leans, a Skill lean), as any Unknown.
- **Revealed (Identify, on Unknowns or the Relic menu), it is a relic at once**, loose in the stock. Before the Reliquary stands it waits in the stock or sells.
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
| Baubles | Valuables, Trinkets, Ingredient, Potion, Loot, Curio, Material | baubles.png |
| Literature | Tome, Scroll, Map, Book, Journal, Recipes | literature.png |
| Artwork | Painting, Statue, Tapestry, Instruments, Trophy | decor.png |

No rule reads a subtype.

## 3. The Type a unit wants (D-1179; D-1103 points 700, 704)

- **Every unit is dealt one wanted Type when it is made:** a merc one of the six, a thrall (and a captive, made as one) Metalwork, Clothing or Furniture (`P.slots.wantTypes`). A captive won over into a merc is dealt a merc's.
- **A relic of another Type works at half** (`P.slots.wrongType` 0.5): the whole effect, shown plainly on the unit, its card and the menu ("Wrong Type: half effect", the halved numbers).
- No building, room or cell asks a Type (D-1178's slot table is gone).

## 4. What a relic does on the unit holding it (D-1179; D-1022, D-1046)

- **Each quality at its own stars:** a work Skill quality raises that skill's working level (a skill the unit holds) by the star table's share (D-1046, D-1061); a Combat or Magic quality is that share of its classes' fight damage (E-0387); an Attribute quality +0.5 a star. Element and Style add nothing. The whole x (1 + 3% a Value star), x1.15 at 5★ (D-1096 point 14), x its Type fit.
- **Morale (a thrall's Terror):** its star x `P.morale.roomRelicPerPoint` (`cellRelicPerPoint`), x Value's bonus and the Type fit (Claude's reading: the relic's star stands for the old slot score, as the paper's anchor reads it).
- **Prestige:** a held relic that works gives its star (`P.prestige.perRelicStar`), whatever its Type; the Museum reads the average star over every unit that can hold one, the Colosseum the thralls', the Armory the mercs'.
- **Next week:** a relic given counts from the next week's start; taking it off stops it at once, so any change costs the unit its relic that week. The UI says "works from week N".
- **A unit that leaves** (dismissed, dead, sold, back to the pens) drops its relic into the stock.

## 5. Value and price (D-1096)

- **The Value quality shows the value in stars**, each a fixed gold band (`P.relic.valueRows`: the easy quest's whole reward at Lv 1, 6, 11, 16; 5★ a full nightmare reward at Lv 21).
- **The price = the star line (10 + 22.5 x (star - 1) gold) + the value.** The Market buys at half.

## 6. What went (D-1178, D-1179)

Materials and the Forge (the building, the Forger, the Type order, re-forging, the Forge's upgrades and their +10% value); Craftsmanship, the Type pick's 10% cut (with D-1172's free lean), the 5% extra quality; the six relic traits; the Broker's Hall's relic request (the Hall deals captive requests only); the nine Types, `TYPE_SKILLS` and the Type-to-workshop link. Every skill keeps a Job. D-1179: the Relic slots research, every building's relic slot and its Type ask, the slot score and its wants (a room's and a building's; the recruit and theme calls' Style picks with them), a relic's Effectiveness on a building (`relicMod`), the Dormitory's and the Prison's relic upgrades, the rooms' and cells' dealt Types, and every place-relic command but the Relic menu's. Saves: no compatibility (old saves reset).

## 7. The Reliquary and the Relic menu (D-1179; D-1103 points 702-708)

- **The Reliquary** is a tier-1 building (Quest and other, researched beside the Inn), the Inn for relics. **One Artisan** (D-1181, D-1103 point 716; was the Relic Hunter on Leadership, point 712): any unit, mercs and thralls, one place. A week it is staffed, End week deals one relic Unknown into the stock, crafted by it: its leans dealt as a loot relic ticket's, its star rolled by the Inn's rule (`ticketIr`: the Artisan's work x the Reliquary's whole Effectiveness, on the loot table's relic row), its **value 0** (the lowest band, 0 Value stars: "free, but MINIMAL VALUE relic ticket each week. so its not a reliable way to farm gold") unless a material gives its own.
- **The Artisan's skill** (D-1181): its highest skill (the skill's own level), so every skill works; the Skill notice's skill instead when it names one, even a low one (Combat: its best fighting class; Magic: its best magic class). Its work and Effectiveness read as any Job at that skill. The relic leans to that skill's Skill quality (a fighting class Combat, a magic class Magic) and to one of the skill's Types (`SKILL_TYPE_LEANS`, D-1181's table; one at random of two, none for Athletics, Leadership, Negotiation), both Likely (80%).
- **The material** (D-1181, D-1103 points 717-718), from the Reliquary's tier 2: a slot on its card and in the Relic menu takes any stock relic (a held one is taken off first). At End week, if the Artisan worked, the crafted relic takes the material's value (its Value stars) and the material is consumed, one a week; with no crafter it stays. It adds two **Slight (20%)** leans, marked as the material's: its Type and its best-starred quality (the best one whose kind is free).
- **Strength order:** the notices, the crafter's skill, the material; a weaker lean of the same kind gives way (the material's to any lean of its kind).
- **Made by and lore** (D-1181, point 718): the relic stores its crafter and material, shown as data in both UIs ("Made by <name>" with the face on the web, "Material: <relic>"). Its lore is the AI's alone: the relic call is given the crafter's name, one of its memories and the material, and writes a RimWorld-style art text of the piece. With the AI off a crafted relic has no lore.
- **Effectiveness and toggles** raise only that ticket's rarity: Polishing Balm (salve, T2), Blessed Wash (holy water, T3), Curio Cabinets (luxury furniture, T4); gold levels at T4 as any building.
- **Notices:** the **Type notice** (T1) names a Type, the **Skill notice** (T2) a Skill quality; each a free Likely (80%, `P.relic.noticeStrength`) lean on the Reliquary's own tickets, winning over a dealt lean of its kind (D-1181: and over the crafter's; the Skill notice also sets the Artisan's skill). No Style, Sharp or Exact notice.
- **The Relic menu** (screen `relics`, both UIs): building the Reliquary opens it. Every relic action happens there: give, take off, swap (giving over a held one sends it back to the stock; a relic another unit holds moves), sell, reveal relic Unknowns. Picking a unit sorts every relic it does not hold by the effect it would give it (its power: the stars that land on it, x Value's bonus and the Type fit). The building, room, cell and unit screens show a unit's relic read only, with a link to the menu.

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

## Built (2026-11-29, D-1179)

Where: `v5/src/engine/base/rules.ts` (`relicMenuOpen`, `thrallRelicsOpen`, `relicHolders`, `relicOf`, `holderOf`, `relicWorks`, `worksFrom`, `relicsInUse`, `syncWorn`), `base/actions.ts` (`relicChoices`, `giveRelic`, `takeRelic`, `relicNotice`, `takeOffPreview`), `base/week.ts` (`relicMorale`, the Prestige and bonus reads), `roster/index.ts` (`dealRelicType`, `typeFit`, `roomEffect`'s fit, `reliquaryTicket`, the notices), `roster/relics.ts` (`relicFor`, `relicsFor`, `relicPower`, `heldRelicLine`, `relicMenuState`), `roster/value.ts` (`valueStar(0)` is 0), `quest/index.ts` (the weekly ticket), both UIs (the Relics screen), the auto-player, the paper. Readings: [D-1179](../decisions/D-1179-the-reliquary-the-inn-for-relics-opens-the-relic-menu-every-unit-holds-one-relic.md) "Built".

## Built (2026-11-30, D-1181)

Where: `v5/src/engine/roster/artisan.ts` (the Artisan's skill, its leans, the material, the craft plan and lines), `roster/index.ts` (`reliquaryTicket` crafts; the reveal keeps `made`), `base/rules.ts` (`workJob`), `base/actions.ts` (`materialChoices`, `relicMaterial`), `data/content.ts` (`SKILL_TYPE_LEANS`), `P.tickets.strength.slight`, `P.relic.craftStrength` / `materialTier` / `materialStrength`, `text/ai.ts` and `ai/prompts/relic.ts` (the crafted relic's call), both UIs, the auto-player. Readings: [D-1181](../decisions/D-1181-the-reliquarys-artisan-crafts-the-relic-at-its-best-skill-a-sacrificed-material-gives-its-value.md) "Built".
