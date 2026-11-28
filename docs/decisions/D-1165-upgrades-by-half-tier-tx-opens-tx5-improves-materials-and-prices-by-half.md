---
id: D-1165
title: Upgrades by half-tier (T1, T1.5 ... T4.5); TX opens a tier and pays the tier before's goods, TX.5 improves it; prices at each half's middle row
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: designer      # D-1103 points 661-668; the engine and paper readings marked Claude's below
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

3. **Prices by half** (Claude's proposal on point 662, accepted with points 664 and 668): TX runs from a tier's start to its middle level (Lv 1-3, 7-9, 12-14, 17-19), TX.5 after it to the peak (4-6, 10-11, 15-16, 20-21). Each half is priced at its middle row, the mean of its first and last level: Lv 2, 5, 8, 10.5, 13, 15.5, 18, 20.5. A half-level is the mean of its two rows' prices (the paper's `lerp`). The price splits into goods and gold as a tier's price does. A tier step keeps its peak row's price (Lv 6 / 11 / 16). Written as `P.base.cost.half` (8 entries), which replaces `cost.build` and `cost.other`.

**Engine and paper readings (Claude's):**
- **The clamp reads the half:** a T2 building's step to T2 and its tier-1 nodes are T2, bought with the build (its T2 content hangs on the step; point 664: "anything a TX upgrade needs ... is TX or earlier"). Section 6 point 37.
- **A worker slot** pays its tier's TX row. On paper it counts in TX, since its price row (the tier's middle) ends TX.
- **The research nodes:** Relic slots and Auto tiles are T2.5. Auto tiles keeps its gold, one T2 tier price.
- **Gold levels** keep one T4 tier price.
- **The Skill Star-up** is switched off (D-0632). It pays its target tier's TX.5 row.
- **The paper by half:** purchases are counted per half from the engine's `nodeHalf`. Each half's tree rate is read at its middle row. A tier's rate is its purchases over the weeks they take at each half's rate, and a tier's weeks stay spread evenly over its levels (R50). The walkthroughs buy TX purchases at TX levels; a TX.5 level buys the TX ones left first, then TX.5's. The opening simulation buys T1 purchases at Lv 1-3 and T1.5 purchases at Lv 4-6, after the T1 ones still left.
- **The ladder ends sooner:** the paper's game is 7 weeks shorter (Lv 21 at week 947, was 954), so the ladder has 316 rungs (was 319). The reward rows of rungs 317 and 318 go with them.

## Consequences

- **No loop:** no upgrade pays a material its own half unlocks. `test/half-tiers.test.ts` derives this from the ledger's recipes: every material a purchase at half h pays, and every good feeding its recipe, is unlocked before h.
- **The paper's prices** (WP / gold): T1 1.9 / 19, T1.5 3.3 / 33, T2 15.7 / 157, T2.5 22.7 / 227, T3 62.9 / 629, T3.5 86.8 / 868, T4 308.2 / 3,082, T4.5 423.1 / 4,231.
- **Gold piles in TX:** from T2 a tier's TX purchases run out before its middle level. Lv 9, 14 and 19 buy nothing (R29 broken), and gold piles to 4,353 / 28,325 / 143,120. The TX.5 levels end with 37.6 / 57.1 / 25.6 purchases unbought. Bought as the gold allows, T2.5 is 1,296 gold short and T3.5 4,750 gold short. This is left for the designer, with nothing moved to hide it (balance.md section 6 point 36).
- **Where it is written:** balance.md R15, R17, R25, R29, R49, R121 and R122, and section 6 points 24, 25, 29 and 36-38. `production-chains.html`'s material lines. `P.base.cost.half`.

## Options considered

- Point 661's first proposal: an upgrade pays the tier below's materials whenever it unlocks its own tier's material. Superseded by the designer's half-tiers.
