---
id: D-1165
title: Upgrades by half-tier (T1, T1.5 ... T4.5); TX opens a tier and pays the tier before's goods, TX.5 improves it; a half lasts as long as its purchases take, priced at its middle week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # D-1103 points 661-669; the engine and paper readings marked Claude's below
supersedes: []
amends: [D-1136, D-1144]
superseded-by:
evidence: []
sources: []
---

## Context

A tier-t upgrade paid its line's tier-t building materials (D-1136), but some of those materials are unlocked by tier-t upgrades themselves: bricks is a T2 Work Yard yield and the T2 yield upgrades cost bricks; coal too; steel and glassware at T3; machinery at T4. The designer, verbatim (D-1103 point 661): "theres a bad resource dependnecy cycle. the T2 upgrades mostly require Planks and Bricks. Plank is fine, its a T1 goods and easily producible. but Bricks is a T2 goods that itself require bricks. pls propose how to fix most of these, including how to fix it for the larger tiers too."

Prices were one a tier at the tier's middle row (R15, R49).

## Decision

The designer, verbatim: "i think you need to classify ALL the upgrades to: T1, T1.5, T2, T2.5, T3, T3.5, T4, and T4.5. the "1.5" means its intended to be purchased closer to after you are settled at that tier. the T2 means its purchase at initial T2. For example, T1 should only require wood. T1.5 can require wood, clay, stone, or hides. T2 requires planks. T2.5 requires bricks too. in General TX should only require T(X-1) goods, while TX.5 can require Tx. what do you think" (point 661); "The GOLD value should also be adjusted. so previously, we balance by only having core balancing table at T1 till T4 and the price is jsut flattened per tier right? now you should classify to T1, T1.5, ..., and propose in the core balancing table where is the T1, T1.5, etc. for reference, T1, T2, T3, T4 "gates" are level 6, 11, 16, and 21 yea?" (point 662); "ok the above is fine. go ahead" (point 668, on Claude's list).

1. **The classification** (`base/tree.ts` `nodeHalf`, one function for the engine, both UIs' cost text and the paper; balance.md R122):
   - **TX:** a building's build, at the tier it opens; every yield; the Dormitory's rooms and the Prison's cells; the War Room's Medium, Hard and Nightmare quests; every upgrade of a gold building (the Contracts Office, the Broker's Hall, the Market, the Captive Market) but its tier steps.
   - **TX.5:** everything else: Effectiveness and its toggles, relic slots, notices and targeting, the Super lean, the Arsenal's battle items, the Forge's benches, the Warehouse's upgrades, Fine and Lavish supplies, need items, servings and places, every other upgrade of a non-production building, and the T5 upgrade (T4.5).
   - **A tier step** (the one that buys tier k) is T(k−1).5, the last purchase of its tier.
   - **A worker slot** keeps its own price ladder (D-1066).
   - **The clamp:** a node is no earlier than its building's opening tier's TX (the Broker's Hall opens at T2, so its tier-1 Medium Requests is T2).
2. **Materials by half and line** (Claude's table, accepted with point 668; `docs/production-chains.html` `DEFAULT.materialLines.halves`, which replaces `tiers` and `step1`): TX pays the tier before's goods, TX.5 may pay its own tier's; two materials split the WP evenly.

   | | Yard (gatherers) | Works (workshops etc.) | Halls (the rest) |
   |---|---|---|---|
   | T1 | wood | wood | wood |
   | T1.5 | clay, stone | wood, stone | clay, hides |
   | T2 | planks | planks, iron | planks |
   | T2.5 | planks, bricks | bricks, iron | planks, furniture |
   | T3 | bricks, iron | bricks, furniture | furniture, rugs |
   | T3.5 | steel, glassware | steel, glassware | rugs, velvet |
   | T4 | steel | steel, glassware | velvet, rugs |
   | T4.5 | machinery, steel | machinery, glassware | luxury furniture, rugs |

3. **Prices by half** (Claude's proposals on points 662 and 669, accepted with point 669, the designer, verbatim: "yup"): **a half lasts as long as its purchases take.**
   - **The boundary:** in a tier of W weeks, TX takes W × tx ÷ (tx + tx5), where tx and tx5 are its halves' bought purchases over their tree rates. TX ends at that week, read as a fractional level by the paper's cumulative weeks. This replaces the first build's middle level (Lv 3 / 9 / 14 / 19), under which whole TX levels bought nothing and gold piled (R29 broken).
   - **The price:** each half is priced at its middle week. A week is read at a row coordinate where row L stands at the middle of its level's weeks, linear between rows (the paper's `lerp`; so 10.5 for two even levels 10-11, as before). The price splits into goods and gold as a tier's price does.
   - **The fixed point:** the boundary is circular (the prices move the rates, the rates the boundary), so the previous pass's boundary prices each pass of the derivation's fixed point. It is derived output, never a tunable.
   - **The walkthrough:** a level split by the boundary buys TX purchases in its TX weeks, then the TX ones left and TX.5's in its TX.5 weeks.
   - **Unchanged:** a tier step keeps its peak row's price (Lv 6 / 11 / 16). Written as `P.base.cost.half` (8 entries), which replaces `cost.build` and `cost.other`.

**Engine and paper readings (Claude's):**
- **The clamp reads the half** (confirmed, point 669): a T2 building's step to T2 and its tier-1 nodes are T2, bought with the build (its T2 content hangs on the step; point 664: "anything a TX upgrade needs ... is TX or earlier").
- **A worker slot** pays its tier's TX row. On paper it counts in TX, since its price row (the tier's middle) ends TX.
- **The research nodes:** Relic slots and Auto tiles are T2.5. Auto tiles keeps its gold, one T2 tier price.
- **Gold levels** keep one T4 tier price.
- **The Skill Star-up** is switched off (D-0632). It pays its target tier's TX.5 row.
- **The paper by half:** purchases are counted per half from the engine's `nodeHalf`. Each half's tree rate is read at its middle row. A tier's rate is its purchases over the weeks they take at each half's rate, and a tier's weeks stay spread evenly over its levels (R50). The walkthroughs buy TX purchases at TX levels; a TX.5 level buys the TX ones left first, then TX.5's. The opening simulation buys T1 purchases at Lv 1-3 and T1.5 purchases at Lv 4-6, after the T1 ones still left.
- **The ladder keeps its rungs:** with the derived boundary the paper's game reaches Lv 21 at week 955, so the ladder keeps its 319 rungs and its reward table.

## Consequences

- **No loop:** no upgrade pays a material its own half unlocks. `test/half-tiers.test.ts` derives this from the ledger's recipes: every material a purchase at half h pays, and every good feeding its recipe, is unlocked before h.
- **The boundary** (point 669): T1 at week 22.5 (Lv 5.47, 58% of its weeks), T2 at week 88.6 (Lv 8.92, 38%), T3 at week 228.0 (Lv 13.30, 26%), T4 at week 562.6 (Lv 18.49, 30%).
- **The paper's prices** (WP / gold, at the middle week's row): T1 2.6 / 26 (row 3.90), T1.5 3.7 / 37 (5.73), T2 14.3 / 143 (7.46), T2.5 21.0 / 210 (9.96), T3 55.5 / 555 (12.15), T3.5 78.2 / 782 (14.65), T4 276.6 / 2,766 (17.24), T4.5 381.1 / 3,811 (19.62).
- **Gold** (T2 / T3 / T4): every walkthrough level buys and every tier's bought purchases are bought by its peak (R29 holds). The gold left at the boundary is 651 / 930 / 19,531. The TX.5 weeks' purchases cost 15,008 / 64,604 / 225,641 gold against 15,705 / 65,950 / 294,781. The peak's gold is 697 / 1,346 / 69,141. T4's weeks hold the grind (Lv 20 twice, R50), so its rate finds nothing to buy for 31.4 purchases and its gold goes to the gold levels.
- **Under the first build's middle-level boundary:** Lv 9, 14 and 19 bought nothing, gold piled to 4,353 / 28,325 / 143,120, and T2.5 and T3.5 were 1,296 and 4,750 gold short.
- **Where it is written:** balance.md R15, R17, R25, R29, R49, R121 and R122, and section 6 points 24, 25, 29 and 36-38 (36 and 37 settled by point 669). `production-chains.html`'s material lines. `P.base.cost.half`.

## Options considered

- Point 661's first proposal: an upgrade pays the tier below's materials whenever it unlocks its own tier's material. Superseded by the designer's half-tiers.
