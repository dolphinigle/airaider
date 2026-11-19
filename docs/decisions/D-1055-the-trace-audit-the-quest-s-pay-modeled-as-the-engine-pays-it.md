---
id: D-1055
title: "The trace audit: the quest's pay modeled as the engine pays it (card level, a loss keeps its banked gold, drops out of the spendable surplus, checks inside the budget, the split on the whole pay); the increment's leftovers re-derived; hidden constants made tunables"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1048, D-1049, D-1053, D-1054]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

A read-only agent audited `balance-table.mjs --trace` after round 5 (E-0376). The coordinator asked for every item to be fixed through the derivation.

## Decision

1. **The quest's pay: the table models the engine.**
   - **The card's level.** A card sits at the threat's level + `quest.levelOffset`, and its budget is priced there. The levelOffset itself is Claude's (D-0520 / D-0521).
   - **Losses.** A loss keeps the fights' gold banked so far: (fights − 1) / (2 × fights) of the budget. "A loss pays 0" was the table's KISS (balance.md section 3, Claude's close of the time design), not a designer ruling. Keeping banked gold is Claude's reading too (E-0039 r4). So the table models the engine rule.
   - **Checks.** They sit inside the budget at their expected net (a pass at `checkAt` less a fail's stake), taken before the drops (`checksNet`). `questValue` counts them.
   - **The split.** It applies to the whole pay, the drops included at their budget value. The 1x part goes to Morale goods = 1 / (mult × payF). Materials come from the gold after the goods. The drops stay as they are.
   - **Goods drops.** They pay 1 / `goodsDiscount` of their slice (D-0305, a designer ruling: "you get MORE goods via quests"). This counts as quest goods for consumption.
   - **Unknown drops** are not spendable. Progress for purchases is the quest's gold and materials plus the side incomes. Side incomes are pegged at ½ of the quest's whole surplus over 1x.
   - The derivation iterates, damped, because an Unknown's worth is fitted to the prices that the spendable surplus sets.
   - The weekly quest is chosen by its spendable surplus plus its Unknowns. It is easy until the walkthrough buys the War Room's Medium quests upgrade (`WALK_MEDIUM` 2).
2. **The Inn's row:** `quest.innRowPerOutput` = `OLD_INN_ROW` (D-0300's 1) × INCREMENT / OLD_WP_PER_LEVEL = 1.43.
3. **The increment's leftovers:**
   - `healFee`: base (1 − INCREMENT), per level INCREMENT of HEAL_WEEKS of a week.
   - Training and trainee XP: a level is +INCREMENT base WP.
   - Tiles: INCREMENT of a tile a producer a level, and tile k once base WP passes start + k.
   - The stale cites are fixed.
4. **`TOGGLE_MIN`** is a tunable (0.2).
5. **The T1 leftover** (the level ledger's goods at the T1 peak) is drawn at Lv 7 and counted in Lv 8's threshold.
6. **`start.stock`** is rounded up and cites the weekly ledger.
7. **Thralls' dread items** use the merc method. `MORALE_PEAK` is retired, and the `dreadLevelWp` cite is fixed.
8. **Labels.** `GRIND`, `POINTS_PER_WP` and `SOFT_CAP`'s value are Claude's. `RELIC_ANCHORS`' 5★ at Lv 21 is Claude's reading.
9. **Minor:**
   - `prestige.purchase` is rounded, not floored up to 1; an indicator flags a tier under ½.
   - The Tailor's linen counts the Farm's flax hands.
   - `contracts.byTier` offers, `items.tierStep` and `captives.thrallsPerMaster` are written from their tunables.
   - `forge.cost` is derived from an Unknown's worth: base, perLevel, and a star as two half stars.
   - Hand-set and listed: `forge.cost.aimed`, `events.freeGoodsWp`, `base.seedUnits`.
   - `UNKNOWN_STAR` is derived from `RELIC_ANCHORS`. `UNKNOWN_PER_LEVEL` moved 0.15 → 0.25: the fit's indicator flagged a 1★ Unknown worth 2.2 T1 purchases.
   - The goods part of a price is rounded to the tenth WP.
   - An engine fix: a Captive buyer's price counts the captives that hold a common skill's ask now.

## Consequences

The Unknown drops take most of a T1 quest's surplus. At Lv 3 the medium quest's spendable surplus is 0.6 WP against 1.9 WP of Unknowns. So:
- T1 prices fall to 11 gold (0.4 wood + 7 gold);
- the T1 material share reaches its cap of 1, so a T1 quest pays no gold, only goods, materials and Unknowns;
- T1's gold comes from the opening (40) and the Contracts Office alone.

The confirming run reproduced it (E-0376): the opening's gold went in week 2, no office, gold 5 for 13 weeks, the company stuck at Lv 2. This is a design question for the designer: fewer or cheaper T1 Unknown drops, Unknowns counted in the purchases, or the goods part not paid by the quest at T1.
