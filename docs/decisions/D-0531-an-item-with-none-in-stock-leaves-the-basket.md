---
id: D-0531
title: A Food or Drink item whose good has none in stock leaves the basket for the week (its share goes to the need's other goods), and the auto-player's last Food/Drink untick habit is deleted
status: superseded
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by: D-0805      
evidence: [E-0192, E-0164, E-0189]
sources: []
---

## Context

D-0510 left one designer question open. An item whose goods were all out of stock stayed in every merc's basket and kept its share (base.md "Shortage"). So a Mess Hall serving vegetables, fruit, meal and bread with only vegetables in stock fed every merc 25% of its Food, with plenty of vegetables on hand. Without a fix, E-0164's first round lost 249 mercs on seeds 1-8.

The auto-player hid the trap with a habit in `wantedAccess` (`v5/src/cli/policy.ts`): it unticked such a Food or Drink good for every merc. A human has to do that merc by merc. The coordinator's brief (2026-11-11) asks for the smallest fix, a deletion, under the PROTOTYPE banner: "we are PROTOTYPING so we want the core game".

## Decision

1. **Engine (`week.ts` `shareOut`): in a Food or Drink basket, an item whose good has nothing in stock leaves the basket for the week.** This holds while the basket still has a consumed good in stock.
   - Its share goes to the need's other goods: the basket's Q is split across the goods items left.
   - A good that is out is not eaten, and the need counts as served by what is there.
   - A basket whose consumed goods are all out keeps them, so the need is out as before: fed 0, and the shortage event and the End week warning name the goods.
   - A short item that is not empty keeps its share and is shared out as before.
2. **The other needs and the thralls' dreads are unchanged:** an out item keeps its share.
   - Their score is per item, so moving the share would only draw the stocked goods down faster.
   - E-0192 round 1, with the rule in every basket, had late Morale about 25% lower and the gate at 55% in weeks 91-120.
   - "Fed" is a share only in Food and Drink.
3. **Kept:**
   - tier items and their Morale points: an out item scores nothing that week, as before; only its draw moves;
   - the even share-out of a short good;
   - the leave ladder and `P.food.fedShare` 0.5 (D-0530);
   - D-0450's floor, the rations (D-0451), Need Met Free (D-0406).
4. **Auto-player: `wantedAccess` no longer touches Food or Drink.**
   - The empty-good untick for every merc existed only for this trap, and it is deleted.
   - Its ration read, `rationDraws`, now gives a Food/Drink good with none in stock no draw while the need has another in stock. This mirrors the engine, and it is what the untick did to that read through `hasAccess`. Without it, E-0192 round 2 bought every out good at the stall each week and chased it with Jobs: rungs within 10% of main on 5/8 tuning seeds, late Morale 33 against 45.
   - The per-merc rationing of the other needs is kept, because it does something else. When a good covers only some mercs, it gives the whole good to the Morale-walled mercs and the fighters first (a Morale choice, D-0510 item 2). An empty good of those needs was never unticked (`keep <= 0` skips it).
5. **Text:** `SHORTAGE_RULE` (the Needs screens in both UIs and the event banner) adds "a Food or Drink good with none in stock is not eaten, and the need's other goods take its share".

## Consequences

- **E-0192 round 3,** seeds 1-8 and 111-118 x 120, AI off, fedShare 0.5, against main 48864147:
  - 0 Food/Drink leaves.
  - 0 hungry merc-weeks after week 12, and 0 hungry/thirsty in weeks 1-12.
  - The Food stock at the first winter's start is identical on all 16 seeds.
  - Rungs at week 120 are within 10% of main on 7/8 of each set (mean 98% and 100%).
  - Costs: late Morale is lower on the tuning seeds (median 38 against 45 at week 120; at the gate in weeks 91-120, 43% against 38%). Held-out deaths are 3.0 per 100 weeks against 2.2 (bound 2.5), not traced.
  - The five E-0189 whole-roster weeks were already 0 at fedShare 0.5 (D-0530: a thin item, not an empty one).
- **The WP golden is regenerated** (v5/test/wp-golden.json). The first difference on each seed against main is the intended change (E-0192 `golden-check.mts`, `samples/r3-golden-check.txt`):
  - Seeds 2 and 4 are identical over 60 weeks.
  - Seed 1, week 43: main unticked meat for 16 mercs in week 42, re-ticked it in week 43 and bought meat and milk at the stall. The new tree leaves the out meat to the engine, buys no stall meat or milk, and spends the gold on a Tailor tier.
  - Seed 3, week 29: main unticked woodenware for 12 mercs while it was out at plan time. The new tree's mercs eat the woodenware made that week (Food +2).
  - Seeds 5 and 6, weeks 37 and 34: the same woodenware case (seed 6 in Drink too): Food (and Drink) +2.
- **Pages:** base.md "Shortage", balance.md (Basket Q), mercs.md (the ladder, Claude's readings).
- **Tests:** base.test.ts (the D-0531 block: four Food items with only vegetables feed every merc whole; all out is out; Morale points; the stock draw adds up) and playtest.test.ts (End week: a thin fruit keeps its share; an out fruit hands it to vegetables).
- **For the designer:** this answers the open question in D-0510 and D-0530 ("should an empty Food or Drink item leave the basket?") the way E-0164's Next suggested. It is a game rule, so it stays `proposed` until the designer says yes.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): its rule (an out good leaves the basket, the share goes to the need's other goods) was accepted inside D-0805.
