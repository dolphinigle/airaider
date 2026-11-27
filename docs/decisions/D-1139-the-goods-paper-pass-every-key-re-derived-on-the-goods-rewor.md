---
id: D-1139
title: "The goods paper pass: every key re-derived on the goods rework's content"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the derivation (balance.md principle 11: derived, not a ruling); the choices with no formula are flagged in balance.md section 6 points 21-25
supersedes: []
amends: []
superseded-by:
evidence: [E-0411]
sources: []
---

## Context

D-1136 built the goods rework (112 goods, seven merc needs with Quarters, the thralls' 2/4/4/4 options, DEFAULT's toggles, the materials by line, every production building at T1 but the Laboratory, research from any Prestige building) with placeholders; D-1138 the unlimited stall and its 12 upgrades; D-1076 the manpower limit following the Prestige held. `--check` failed 40 indicators. The designer, verbatim (D-1103 point 609): "balance: just rebalance everything since goods change change everything"; point 608: "DERIVE everything and balance the goods WP production etc from the guide NEVER INVENT STUFFS, and to balance via math NOT via benching"; point 606: "quarters: it should be balanced so the core balancing table holds / adjusted only. you should start there with the core balancing table / the starting "golden" playthrough to adjust. Decay of the new goods: up to u. Building materials: up to u."; point 607: "with 7 we still want to require 5/7 instead for starters, but for T2 -> T3 youll have to see if its better to +1 or just keep same as b4."

Pen and paper only (no bench, no auto-player, no seed run). E-0411 holds the method and the log.

## Decision

### The paper reads the new content (structure, no number tuned)

- **Needs and rations from the content:** the basic needs (a ration each) are data `BASIC_NEEDS` (five of the seven: Entertainment and Quarters have none), their T1 goods read from the ledger; the old fixed `NEED_GOOD` map, the `ration` list and the tunable `BASIC_NEEDS` are deleted. R12's "one Morale staff never over its need's budget" divides by the content's seven needs.
- **The loot model tracks every tier-1 good by name** (31; it held eight, so 30 R80 indicators read NaN).
- **The building materials by line and tier** (data `materialLines`, `costLine`): the paper no longer writes `base.costMaterials` (gone from the engine); the prices block shows each line's materials; the stall's markup on a purchase's goods part is each material's own good tier's (`stallGold`), 1.5 / 1.75 / 2.71 / 3.21 on the tree's mix by tier (was the purchase tier's 1.5 / 2 / 3 / 4).
- **The opening ledger carries the T1 materials** (wood, clay, stone) as goods: before the stall the walkthrough buys its eight named purchases (the Library, the Mess Hall, the Farm, the Work Yard's clay yield at Lv 1, `WALK_MATERIALS`; the Tavern, the water yield, the Contracts Office, the Market at Lv 2), more than the tree's rate of six, each its line's materials (Halls and Yard: wood + clay); from the stall the tree's T1 mix (wood 50%, clay 35%, stone 15%). Clay is made from week 2 (every Halls and Yard cost pays half in clay and nothing the company starts with makes it: without the yield a company that spends its clay before the Market cannot buy either, E-0411); the stall buys first the materials no standing maker makes (stone), for their draw past the pull's of them (D-1087 point 2), the rest wood and clay.
- **E-0411's zero-context audit:** the places count a made unit's own recipe work (was 1 WP on a cheaper first recipe; no key moved), the time and morale blocks read the tree rate and the seven T1 options, and the stale status lines of R34-R116 are brought to the blocks.
- **A good is made on the walkthrough once its yield stands:** water is the Work Yard's yield now (bought with the Tavern at Lv 2), so Lv 1 drinks the stock; wood is the Work Yard's Build good from week 1.
- **A hand's maker is chosen by what it makes there, the biome in** (R105: a Hunter's-Lodge-down base ran herbs 0.08 short while the choice read the work at face value).
- **Quarters' per-merc picks** are outside the options and the walkthrough (a note in the indicators' "Left open"; `R36` checks Quarters holds one fixed good a tier).

### The rules changed (balance.md)

- **R19 replaced** (point 591, "it is okay forlower tier goods to fill higher tier ones"): a toggle draws a good of its own tier or lower (was: T3 and T4 toggles their own tier's). The 7 R19 indicators were DEFAULT's ruled toggles.
- **R36: the seventh need's counts settled.** T1: the walkthrough serves the five basic needs, one need building a level (`WALK_ORDER` without Entertainment's old no-good room, gone with the content), so the Lv 7 threshold asks 5 T1 goods of 7 (new check `R36`). **T2 on: the same count as before, not one more**: a tier's count is the row's Morale goods a merc over its item size X_t (R31), which the seventh need moves neither; one more would need a size rule of its own (no formula gives one, principle 2) or more Morale WP than the table has. The seventh need lowers the completeness guideline instead (T1 71%, T2 17%, T3 8%, T4 5%).
- **R38: the thralls' Terror per good at 2/4/4/4** takes Claude's lean (points 606, 608): the mercs' formula unchanged, Y 0.202 / 0.661 / 1.420 / 2.938; no number moves.
- **R41 with D-1076:** a rung's manpower counts while the Prestige held reaches it; on the table the held never falls, so the limit is the rungs paid (new check: a row's held never under the row before's).
- **R25, R26:** the building materials are goods of the ledger; wood stays the designer's 10 (its lowest point 8.0), clay and stone derived.
- Status lines updated: R12, R24, R30, R34, R40, R49, R50, R80, R104, R105. Section 6 gains points 21-25.

### Every key re-derived (old → new), grouped

- **The opening:** `start.gold` 85 → 130; `start.stock` vegetables 6.34 → 7.15, water 7.14 → 9.42, wood 11.24 → 10.1, clay 5.62 → 3.05, stone 5.62 → 0 (D-1136's placeholders gone).
- **Prices** (one a tier, R49): `base.cost.build` / `tierStep` / `other` / `slot` [[0.5, 10], [6, 121], [26.6, 531], [140.4, 2809]] → [[0.7, 14], [6.1, 121], [24, 479], [117.5, 2349]]; `base.cost.slotCopy` re-read at its levels; `base.goldBranch.baseGold` 4213 → 3524, `prestige` 23 → 21, `prestigeStep` 12 → 11; `base.tile.autoGold` 181 → 182; `base.officeW` [1, 7.1, 14.6, 31.8] → [1.4, 7.1, 13, 26.8]; `contracts.surplusWp` re-read by level. T1 rose because the easy card is priced at its own level now (E-0410 dropped the engine's level offset; the written keys still had easy at L − 1), T3 and T4 are D-1129's re-derivation, never written before.
- **Morale:** `morale.forLevel` [0, 0, 0, 4, 8, 12, 16, 21, 29, 37, 45, 54, 63, ...] → [0, 0, 0, 3, 6, 9, 13, 17, 26, 35, 44, 53, 62, 72, 83, 94, 106, 118, 135, 153, 171, 190] (each T1 level asks one more T1 item; Lv 13-21 unchanged). `morale.levelWp` 0.379 / 1.239 / 2.664 / 5.513 and the dread sizes unchanged.
- **Time:** `roster.levelWeeks` Lv 4-6 5.56 → 10.82, T2 23.62 → 25.62, T3 43.13 → 45.47, T4 94.85 → 111.69 (T1 has 98 purchases, was about 50; section 6 point 21).
- **Prestige:** `prestige.purchase` [2, 3, 10, 23] → [1, 3, 9, 21]; `prestige.ladder.rungs` 278 → 318 rungs (24, 34, 40, 45, 49, ...); its boxes and prize boxes re-read (a week of progress where each lands); `quest.worldPerRung` 0.072 → 0.063; `prestige.ladder.rewards` re-placed by E-0406's rules (E-0411 `rungs.mjs` rebuilds `rungs.json` from the paper, then `rewards.mts`): 238 consumable rungs, 18 potions, 130 Skill XP, 65 gold, 13 raises (at rungs 13 to 243, the cusps Lv 7-20), 12 rares; 41,965 gold over the game (was 38,148).
- **Loot:** `loot.easyReward` [18, 35, 53, ...] → [18, 53, 72, ..., 1348] (the card's own level); `relic.valueRows` [18, 113, 273, 577, 6569] → [18, 135, 315, 655, 6569]; `loot.skillXpScale` 4.24 / 5 / 3.16 → 3.24 / 4.21 / 2.34; `loot.ticketWeights` 0.0663 / 0.1 / 0.939 / 0.323 → 0.06 / 0.0902 / 0.894 / 0.312; `quest.unknownKinds` 16.44 / 8.13 / 75.44 → 15.33 / 7.65 / 77.03.
- **Goods:** `data/balance.json` covers all 111 goods (35 rows before; the engine's `PLACEHOLDER_GOODS` path is removed, so `goodValue` reads the paper's table alone, and test/goods.test.ts checks the coverage). Gems are made now (stone + bombs), 7.72 WP by R80; `RAW_VALUE`'s gathered 4 no longer applies.

### Choices with no formula (Claude's; flagged where the designer may want them)

- The Work Yard's clay yield at Lv 1 (`WALK_MATERIALS`, a new tunable, Claude's) and the named early buys counted over the rate (section 6 point 25).
- The walkthrough's five T1 needs and their order (Food, Drink, Medicine, Hygiene, Clothing; Entertainment and Quarters left for later), and its makers (the Work Yard's water yield with the Tavern).
- The materials before the stall are the walkthrough's own buys (section 6 point 25); stone 0 at the start (point 24).
- The perishable list (D-1136's: v5's list plus eggs, soup, grog, mead, mulled wine): food and drink that spoil, the preserved ones keep (jerky, preserved food); it does not enter the table, whose decay share reads the two rates' mean (R5).
- `BOUGHT` 0.8 kept for T1's larger tree (section 6 point 21).

## Consequences

- `--check` is clean; the apply wrote 25 keys (and 3 more on its fixed point), the ladder rewards table, and `data/balance.json`.
- T1 lasts 39.5 weeks (was 24) and the game about 953 weeks (Lv 20 about 730); each T1 purchase holds 1 Prestige (was 2).
- The opening needs clay from week 1 (every Halls and Yard cost pays half in clay) and has no stone until the stall (Lv 3) or a Mine.
- Open for the designer: balance.md section 6 points 21-26 (26: the pull's goods pay a cost's goods part whatever good they are, so the paper's stall buys nothing at T3-T4; lean keep).
- **The auto-player lags the paper** (the WP golden, regenerated after the numbers were final): at week 60 its companies hold 0-7 mercs at Lv 5-7 (the paper: Lv 8, 12 manpower), and seeds 2 and 3 empty by week 20 with 230-360 gold idle (seed 2 researches no Market while its water and vegetables run out; seed 3 rehires by week 40). A habit, not a number (balance.md section 1 step 7): for the auto-player's debugging while the designer plays. Tried and reverted: the auto-player wanting its own tier's materials (seed 2 empties either way).
- Tests: the pinned ones updated with comments (Skill XP values, the easy rewards at their own levels, the ladder's kinds, the moodlet table, the seeded snapshots); the forge auto-player test is back on; test/goods.test.ts checks balance.json covers every good; the suite 1165 passed, 64 skipped, 0 failed.
