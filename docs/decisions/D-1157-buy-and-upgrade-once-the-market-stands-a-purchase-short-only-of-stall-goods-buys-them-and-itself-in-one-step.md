---
id: D-1157
title: Buy and upgrade once the Market stands; a purchase short only of stall goods buys them and itself in one step
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # the designer's QoL (D-1103 point 643); how the engine does it
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, verbatim (D-1103 point 643): "ok ONCE the market is build, add a qol where i you missing rss AND the rss is sold in market, for the resarch button add a button of "purchase and ugprade"." D-1103 point 617 ruled that no purchase auto-buys a missing good. This is a second button the player presses, so it is allowed. The Market's stall (D-1138) sells goods only, in any amount, at value x the tier markup (food x2 in a halt week). Its open families decide what it sells.

## Decision

- **Engine:** a new command `buyAndUpgrade` (`building`, and `node` for a tree node; no `node` means the build). It is listed only when all of these hold:
  - the stall is selling (the Market stands and is not closed);
  - the purchase's only gate is its cost (`nodeState` now returns that gate apart from the shortfall);
  - its Prestige is covered;
  - every missing good is on an open shelf (`onStall`);
  - the gold covers the cost's gold plus the stall's price of the missing units.
  
  `stallTopUp` (base/stall.ts) works out the units. Each missing good's units are exactly what `shortOf` finds lacking: a material's even share of the WP (D-1136) less the stock, and the seed's units less the stock, taking the larger when one good is both. Their price is `stallUnit` x units, rounded **up** to whole gold so that no sliver of a good comes free. The stall's `buyGoods` sells whole units only, so this rounding is new. The command buys those units (one `market` event: "Bought 0.7 stone at the stall (10 g) for Work Yard: Tier 2."), then applies the plain `buy` or `build` in the same step, which logs its own event. If anything else is short, it is not listed, and the plain buy shows the shortfall as before.
- **Choice ids:** the plain choice's id + `buy`: `ru<b>n<k>buy` on Research, `up<k>buy` on a building's card, `bd<b>buy` on the Base. The label is "Buy 0.7 stone (10 g) and upgrade Work Yard: Tier 2 (cost)" or "... and build Salon (cost)". The preview carries `stallGold` and the goods.
- **Web:** a "Buy & upgrade (N g)" button (`TopUpBtn`, screens/parts.tsx). Its tip lists each good bought, its units and its gold. It appears in the Research side panel under the short node's reasons, on the building card's place buys, and on the Base's Build palette as "Buy & build (N g)". There, as with a plain build, it asks for a plot and builds there. The plain button stays as it was.
- **Text UI:** the choice is in the numbered list. Research's tree line and `look` add "or Buy 0.7 stone (10 g) and upgrade ... [ru12n2buy]". A card's place-buy line adds it too. A card screen hides a non-place buy-and-upgrade, as it hides the plain non-place buy.
- **Auto-player:** off. Its stall habit buys whole lots (HABITS.stallLot) toward its top goal ahead of time and saves gold for them. Exact fractional top-ups would change its spending and the bench numbers, which this QoL must not do.

## Consequences

The research view's RNode carries an optional `topUp` (the choice id, the label, the goods and their gold), which both UIs read. No rule or number moves for a purchase made the old way. Tests: test/buy-and-upgrade.test.ts (engine). GUI: test/gui/buy-up.mjs, with its save from test/gui/buy-up-save.ts.
