---
id: D-1138
title: "The Market built for FT-049: goods only, in any amount; each stall upgrade opens one goods family's tier (Food and Drink, Materials, Cloth and Remedies, Arts and Rites)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's ask is FT-049 (D-1103 point 585); the families, the free start and the reading of the ask are Claude's (the coordinator's design)
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

FT-049, the designer, verbatim (D-1103 point 585): "pls add todo to change market: no longer has purchasing limit, can buy as many as you want and no goods restriction: each upgrade unlocks more goods to buy, now that markets can only be used to purchase goods". The stall before (D-1122): seven random goods bundles a week, standing bundles of the tier-1 goods, build materials and need goods (`P.roster.marketStandingQty` 5 / 6 / 8 / 10 by Market tier), a pack's two units of an unlocked item's goods, a plain Unknown some weeks; goods up to the Market's tier + 1; each ware bought once.

## Decision

**What is built** (`v5/src/engine/base/stall.ts`, `base/tree.ts` `STALL_FAMILIES`):

1. **Goods only.** Read from the designer's "now that markets can only be used to purchase goods": the stall's plain Unknown is gone with the weekly wares (`restockMarket`, `Ware`, `QuestState.market`, the prepared week's `market` deleted). Selling at the Market is unchanged. `marketTable` stays only for the Forge's opening Materials (D-0797).
2. **No purchase limit.** A good on the stall is bought in any whole amount, at its stall price: its value x its tier's markup (`P.quest.goodsMarkup` 1.5 / 2 / 3 / 4x, D-1025, D-1085), food x`P.calendar.winterFoodMult` in a halt week (D-0426), rounded to whole gold on the total. Nothing sells out; the stall draws no dice. Refused: a locked good, a fraction, short gold, any buy in debt; nothing in a Market Closed week (D-1126). The command `buyGoods { good, qty }` takes any amount outside the choices (as a make-until target does); the listed `w<n>` choices buy one unit of each open good.
3. **Each upgrade opens more goods.** Goods are grouped by their maker building into four families: Food and Drink (Farm, Pasture, Hunter's Lodge, Kitchen, Brewery), Materials (Work Yard, Mine, Workshop, Smithy), Cloth and Remedies (Tailor, Alchemy Lab, Apothecary), Arts and Rites (Shrine, Laboratory, Scriptorium, Atelier). A good's family is its first maker in the ledger that the table names, read generically, so the goods port's new goods and its Brewery, Scriptorium and Atelier join without a code change; a good with no maker in the table is never sold. Building the Market opens T1 Food and Drink and T1 Materials (the opening's needs and wood). Every other family tier with goods is one upgrade on the Market's tree, "Stall: Cloth and Remedies, T1" and so on (12 today), bought at that tier like any node (T1 for T1 goods; a T2-T4 one hangs under the Market's tier step), priced like any other node of its tier (`nodeCost`'s default: the tier's other-node price and Prestige held; no new price). A dark tier step darkens its stall upgrades (D-0307), as any node's.
4. **Screens.** Text UI: the market screen lists each family tier, open ones with each good's `w<n>`, unit price and stock, locked ones with their goods and the upgrade that opens them; `cli buy <good|w<n>> <n>` buys any amount. Web: one shelf a family tier, open ones first, each good a card with its unit price, an amount box (5 by default) and the Buy button (its cost; greyed with the reason), locked ones dimmed with a lock and the upgrade's name. The Market's research nodes say which goods they open; its work box and key number ("goods: n kinds on the stall") read the families.
5. **Auto-player** (`cli/policy.ts`, habits, not tuned): it buys in lots of `HABITS.stallLot` (5 / 6 / 8 / 10 by Market tier, the old standing bundle, now a habit), with its old rules (a ration short, the goal's lacking material, a pack's goods up to two packs, spare gold for used goods and build materials), over every open good; it opens a family (the upgrade, or the Market tier step that a wanted family's next tier waits on) when it wants a good of it: the top goal's goods, a ration it draws with no maker at work, the food pinch's, a pack's (score +`HABITS.wallPush`). The stall-Unknown habits are gone.

**Placeholders:** none in the game. `HABITS.stallLot` is a habit (the auto-player's lot size), not a game number.

**Deleted params:** `start.marketWares`, `roster.marketGoodsQty`, `roster.marketItemQty`, `roster.marketStandingQty`, `roster.marketNeedFrom`, `roster.marketTicket`, `roster.marketOwnGoods`, `quest.marketMarkup`. None was a paper key.

## Consequences

- **For the paper pass (not balanced here):** the stall is now unlimited, so gold buys any good the open families sell at the markup; the 12 stall upgrades each hold their tier's Prestige like any node; a T1 good outside the two free families (linen) waits on an upgrade, where it stood on the stall before. The ledger's Market card text (owned by the goods port) still says "Buy recruit, captive and material Unknowns": the names table (`data/names.ts`) now says goods only.
- **Seeds:** every seed draws differently from the week after its Market is built (the old stall drew dice and ids for its wares each week). The WP golden is regenerated after checking each seed's first differing week against its Market build: seed 1 Market week 3, first diff week 4 end; seed 2 week 4 / week 5 end; seed 3 week 3 / week 4 end; seed 4 week 2 / week 3 end; seed 5 week 4 / week 5 end; seed 6 week 3 / week 4 end (earlier weeks equal; the id counter shifts from there too).
- Tests rewritten with comments saying why: the stall's Unknown, standing bundle and tier + 1 tests (roster, need-places, captives, finds, forge, recruit-level, policy-pens, factions, base, balance-r5, playtest, loop, event-screens, food, policy-winter, integration's `--set` example, preload, quest); seed 2's ties in relations.test (its dice move from week 5); views.test leaves out a unit given a moodlet at End week (the relationship dice the projection cannot foresee; this fixture now reaches such a week). New: `test/market-stall.test.ts`, `test/gui/market.mjs`.
- design/: quests.md's Market section points here (its older bullets marked history); the Factions page's Market card notes it.

## Sample for the designer

Text game, seed 11: `new --seed 11`, `auto --weeks 32`, `do skip`, `show market` (week 33, winter, gold 80):

```
Market stall: goods in any amount at 1.5/2/3/4x value by tier · w<n> buys one · buy <good> <n> buys any amount
Winter: food costs x2 this week (no food is gathered).
  Food and Drink T1: w1 vegetables 30g (have 10.1) · w2 flax 15g (have 0.9) · w3 herbs 15g (have 0)
  LOCKED Food and Drink T2: grain, fruit, flowers, milk, hides, fish, mushrooms, juice, gruel · opens with the upgrade "Stall: Food and Drink, T2" (Research)
  Materials T1: w4 wood 15g (have 1.2) · w5 water 15g (have 0.7)
  LOCKED Cloth and Remedies T1: linen · opens with the upgrade "Stall: Cloth and Remedies, T1" (Research)
```

`buy herbs 2`: "Bought 2 herbs for 30 gold (gold 50)." · `buy linen 1`: "Cannot buy 1 linen: linen is not on the stall yet (Stall: Cloth and Remedies, T1)." · `buy wood 99`: "Cannot buy 99 wood: not enough gold." The Market's tree: "Stall: Cloth and Remedies, T1: the stall sells linen, in any amount (Cloth and Remedies, tier 1) · ◆2 · 🪙 10 · 🪵 wood 0.5"; the auto-player ranks it seventh of its goals that week (Clothing is out and nothing makes linen).
