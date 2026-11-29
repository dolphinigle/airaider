---
id: D-1179
title: The Reliquary, the Inn for relics; it opens the Relic menu; every unit holds one relic; no building, room or cell slots
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 700-706
supersedes: []
amends: [D-1178, D-1022, D-0427, D-0589]
superseded-by:
evidence: []
sources: []
---

The designer found relic assignment "really annoying" (D-1103 point 700) and asked for one building for relics. The proposal doc is "The Reliquary" (https://claude.ai/artifact/Lmc7hndefTvbXT8EvY3sEn). D-1178 stands otherwise: relics drop finished from week 1, six Types with subtypes, no Forge, Materials, Craftsmanship, traits or relic requests.

## The rules

- **The Reliquary** is a tier-1 building (point 702), the Inn for relics, as the Captive Market is the Inn for captives.
  - **The Antiquarian** (point 706): one place, works on Crafting (Claude's pick from the proposed Crafting, Lore and Spirit; Crafting holds one other Job). A week the Antiquarian works, End week deals one relic ticket into stock.
  - **The ticket:** a relic ticket as loot deals one, leans shown before it is revealed. Its star is rolled by the Inn's rule (`ticketIr`: the Antiquarian's work x (1 + the Reliquary's Effectiveness), on the loot table's relic row). Its **Value is the lowest band** (0 Value stars), so it is no way to farm gold (the designer: "free, but MINIMAL VALUE relic ticket each week. so its not a reliable way to farm gold").
  - **Effectiveness and toggles** work as the Inn's: they raise the ticket's rarity, nothing else. Toggles: Candlelit Vault (candles, T2), Incense (incense, T3), Spirit Wards (spirit essence, T4). Gold levels at T4 as any building.
  - **Notices** (point 706): the **Type notice** (T1) names a Type and every Reliquary ticket leans to it; the **Skill notice** (T2) names a skill and every Reliquary ticket's Skill quality leans to it. Free, Likely (80%), the Reliquary's own tickets only. No Style, Sharp or Exact notice.
- **The Relic menu** (point 703): building the Reliquary opens it, a screen of its own in the main navigation and in the text UI. Every relic action happens there: give, take off, swap, sell, reveal tickets. Before it is open, relics wait in stock and sell at the Market. Picking a unit sorts the stock by the effect each relic would give it.
- **Every unit holds at most one relic** (point 700): every merc, and every thrall from the Reliquary's tier 2 (Claude's pick, point 706).
  - **Wanted Type:** dealt when the unit is made: a merc one of the six Types, a thrall one of Metalwork, Clothing or Furniture.
  - **The effect** is today's room (cell) relic effect moved onto the unit: each quality at its own stars (skill, attribute, combat share, x (1 + 3% a Value star)); a merc's relic counts for Morale and a thrall's for Terror as a room's and a cell's did.
  - **Wrong Type:** the whole effect x 50%, shown plainly on the unit, its card and the menu ("Wrong Type: half effect"; point 704).
  - **Next week** (point 701): a relic given counts from the next week's start; taking it off stops it at once. Any change costs the unit its relic that week. The UI says "works from week N".
  - A unit that leaves drops its relic back into stock.
- **Gone:** the Relic slots research, every building's relic slot and its fixed Type ask (D-1178's table), the slot score and its wants, a relic's Effectiveness on a building (`relicMod`), the Dormitory's and the Prison's relic upgrades, the rooms' and cells' dealt Types, and placing relics anywhere but the Relic menu (those screens show the unit's relic read-only).
- **The paper** (re-derived, no bench):
  - R72's anchors were "one in the building, one in the merc". The merc's half stays (R93). The building half (10% at Lv 16, 22.5% at Lv 21) moves into the toggles (Claude's pick, point 706), so the Effectiveness targets hold (Lv 21 250%).
  - R63: loot deals one relic per unit, not per slot (the mercs on the manpower row, the thralls from T2), less the Reliquary's and the ladder's; the relic row's weight is fitted to the rest.
  - R73 ("every building with Effectiveness has a relic slot") is retired with the slots.
- **Saves:** no compatibility; old saves reset.
