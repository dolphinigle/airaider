---
id: D-1179
title: The Reliquary, the Inn for relics; it opens the Relic menu; every unit holds one relic; no building, room or cell slots
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: designer      # D-1103 points 700-712
supersedes: []
amends: [D-1178, D-1022, D-0427, D-0589]
superseded-by:
evidence: []
sources: []
---

The designer found relic assignment "really annoying" (D-1103 point 700) and asked for one building for relics. The proposal doc is "The Reliquary" (https://claude.ai/artifact/Lmc7hndefTvbXT8EvY3sEn). D-1178 stands otherwise: relics drop finished from week 1, six Types with subtypes, no Forge, Materials, Craftsmanship, traits or relic requests.

## The rules

- **The Reliquary** is a tier-1 building (point 702), the Inn for relics, as the Captive Market is the Inn for captives.
  - **The Relic Hunter** (point 712, was the Antiquarian on Crafting, points 706-707): one place, works on Leadership, mercs only, as the Inn's Recruiter (the designer: "leadership is the ticket skill"). A week the Relic Hunter works, End week deals one relic ticket into stock. **Amended by D-1181 (D-1103 points 716-718):** the Job is the Artisan, any unit, working at its best skill (or the Skill notice's), crafting the relic; from tier 2 a sacrificed material gives the relic its value.
  - **The ticket:** a relic ticket as loot deals one, leans shown before it is revealed. Its star is rolled by the Inn's rule (`ticketIr`: the Relic Hunter's work x (1 + the Reliquary's Effectiveness), on the loot table's relic row). Its **Value is the lowest band** (0 Value stars), so it is no way to farm gold (the designer: "free, but MINIMAL VALUE relic ticket each week. so its not a reliable way to farm gold").
  - **Effectiveness and toggles** work as the Inn's: they raise the ticket's rarity, nothing else. Toggles (point 708): Polishing Balm (salve, T2), Blessed Wash (holy water, T3), Curio Cabinets (luxury furniture, T4). Gold levels at T4 as any building.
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
  - R72's anchors were "one in the building, one in the merc". Point 711 (superseding point 706's toggles): one relic on its unit carries the whole share (a 3★ 20% at Lv 16, a 5★ 45% at Lv 21), so staffed buildings' Effectiveness is as before; the toggles stay 25 / 35 / 45%; the Arsenal and the Warehouse, staffless, lose their share.
  - R63: loot deals one relic per merc, not per slot, less the ladder's; the Reliquary's tickets sit outside the count, as the Inn's (R69; point 710).
  - R73 ("every building with Effectiveness has a relic slot") is retired with the slots.
- **Saves:** no compatibility; old saves reset.

## Built

Built 2026-11-30 (a branch off the D-1178 build; the rules above unchanged). Where: the source pages `docs/production-chains.html` (the Reliquary's card in Quest and other after the Inn, its toggles, no room or cell relic specials) and `docs/research-mock.html` (its research node), ported to `data/ledger.json` / `research.json`; `data/names.ts` (its names); `base/tree.ts` (`RELIQUARY`, `TYPE_NOTICE`, `SKILL_NOTICE`; no `RELIC_NODE`, no housing relic node); `base/rules.ts` (`relicMenuOpen`, `thrallRelicsOpen`, `relicHolders`, `canHoldRelic`, `relicOf`, `holderOf`, `worksFrom`, `relicWorks`, `relicsInUse`, `syncWorn`); `base/actions.ts` (`relicChoices`, the `giveRelic` / `takeRelic` / `relicNotice` commands, `takeOffPreview`, the notices' choices); `base/week.ts` (`relicMorale`, the Prestige source, the Museum, Colosseum and Armory bonuses); `roster/index.ts` (`Merc.relicType`, `dealRelicType`, `typeFit`, `roomEffect`'s fit, `reliquaryTicket`, the notices); `roster/relics.ts` (`relicFor`, `relicsFor`, `relicPower`, `heldRelicLine`, `relicMenuState`, `prizeRelic`); `roster/value.ts`; `quest/index.ts` (the weekly ticket); `P.slots` (`wantTypes`, `wrongType`, `thrallTier`), `P.relic.noticeStrength`; the text UI (`cli/screens/relics.ts`, read-only relic lines on the building, Dormitory, Prison and unit screens), the web UI (`web/screens/Relics.tsx`, the read-only `UnitRelic`), the auto-player (`relicAct`, `noticeAct`), the paper (`tools/balance`), tests (`test/reliquary.test.ts` replaces `slots.test.ts` and `room-wants.test.ts`). Removed: `Relic.slot`, `RelicSlotRef`, `BuildingState.relicWants` / `relicAsk`, `BaseState.relicSlots`, `Merc.wants` / `roomAsk`, `SLOT_TYPE`, `slotScore`, `wantStars`, `slotFit`, `slotFits`, `fitLines`, `openSlots`, `slotOpen`, `slotEff`, `relicIn`, `relicMod`, `buildingRelicMod`, `relicSlotState`, `relicSlotGuide`, `askedBy`, `RELIC_NAME`, the `placeRelic` / `unplaceRelic` commands, `P.slots.askTypes` / `buildingWantGroups`, `P.roster.wantRaceStyle` / `wantSkillShare`, the recruit call's room Style and the theme call's slot Style.

Claude's readings in the build (each the simplest):
- **The lowest Value band:** the Reliquary's ticket has value 0, and a value of 0 shows 0 Value stars (`valueStar`; every other value stays 1★ or more), so Value's bonus is x1 and its price the star line alone.
- **Morale and Terror:** a held relic gives its star x `roomRelicPerPoint` (`cellRelicPerPoint`) x Value's bonus x its Type fit: the relic's star stands for the old slot score, as the paper's anchor relic reads it (a 3★ relic, 3).
- **Prestige:** a held relic gives its star once it works, whatever its Type (the half is on the unit's effect); the Museum averages over every unit that can hold one.
- **Next week:** a relic works when the week is past the one it was given in (`Relic.given`); a relic moved from one unit to another is given again; taking it off stops it at once.
- **Thralls at tier 2** read the Reliquary's bought tier (not the Prestige-dimmed tier), so a short week never strips them.
- **The Relic Hunter** is mercs only, as the Inn's Recruiter (point 712; the Antiquarian it replaced was open to any unit). D-1181: now the Artisan, any unit.
- **The notices** are priced as the Inn's Wanted notice (Prestige, goods and gold at their half-tier); "free" is their lean (no cost to the odds). The Skill notice names a Skill quality (a work skill, Combat or Magic). Each wins over a dealt lean of its kind, so a ticket holds one Type lean and one Skill lean.
- **The ticket** deals its leans as a loot relic ticket's at its star (no Guaranteed promise lean, as the Inn's recruit has: a relic ticket's star is inherent).
- **The Reliquary** is a research root beside the Inn (no parent), its goal Prestige; its key number the ticket's mean star; its icon ⚱️; its names Claude's.
- **The menu:** giving over a held relic sends it back to the stock; a relic another unit holds can be moved; sell is the Market's price; relic Unknowns reveal there. Its one key number is a relic's **power** on the unit: the stars that land on it (a Skill quality on a skill or class it holds, an Attribute quality, the relic's own star for Morale) x Value's bonus x the Type fit.
- **A unit that leaves:** `syncWorn` sends every relic whose holder can no longer hold one back to the stock (dismissed, dead, sold, back to the pens).
- **The first ladder relic prize** is dealt a Type a merc holding no relic wants.
- **The AI calls:** the recruit call's `room` field (8 words in its render) and the theme call's `style` field (12 words; theme 177 → 153 words) went with the wants; nothing replaced them.
- **The auto-player:** researches and builds the Reliquary at 80 once a relic or relic Unknown is owned (30 before), staffs one Relic Hunter at 60 (as the Trafficker; D-1181: the Artisan, any unit); gives the best stock relic to a unit holding none first (power, the right Type winning a tie), swaps only for a power gain of 3 or more and moves only stock relics; keeps a relic a merc in the stock before the menu opens, after it the wanted ones and 2 spares; the Type notice names the Type most units without a right-Type relic want, the Skill notice the Job skill most staffed units work at.
- **The paper:** the building half moved into the toggles at every anchor (Lv 11's 2.5% too), so a toggle step nets 27.5 / 40 / 52.5%; the anchors' star table reads the designer's whole share (`RELIC_SHARE`), so a relic on its merc gives what it did; the Arsenal's and the Warehouse's relic share is dropped, not moved (they have no toggles; R73 retired). R63: the row's mercs (it holds no thralls) at each anchor's star; the Reliquary staffed every week off the row (as the captive route's Trafficker), its tickets counted at the anchor's star or above, each tier floored at 0. The result: loot deals about 35 relic tickets a game (was 150), the relic weight 1.33 → 0.181.
