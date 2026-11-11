---
id: D-0531
title: An item whose good has none in stock leaves the basket for the week (its share goes to the need's other goods), and the auto-player's last Food/Drink untick habit is deleted
status: proposed
date: 2026-11-11
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0192, E-0164, E-0189]
sources: []
---

## Context

D-0510 left one designer question open: an item whose goods are all out of stock stayed in every merc's basket and kept its share (base.md "Shortage"), so a Mess Hall serving vegetables, fruit, meal and bread with only vegetables in stock fed every merc 25% of its Food, with plenty of vegetables on hand. Without a fix, E-0164's first round lost 249 mercs on seeds 1-8. The auto-player hid the trap with a habit in `wantedAccess` (`v5/src/cli/policy.ts`): it unticked such a Food or Drink good for every merc. A human has to do that merc by merc. The coordinator's brief (2026-11-11) asks for the smallest fix, a deletion, with the PROTOTYPE banner: "we are PROTOTYPING so we want the core game".

## Decision

1. **Engine (`week.ts` `shareOut`):** before the share-out, an item whose good has nothing in stock leaves the unit's basket for the week, as long as the basket still has a consumed good in stock. Its share goes to the need's other goods: the basket's Q is split across the goods items left. A good that is out is not eaten, and the need counts as served by what is there. A basket whose consumed goods are all out keeps them: the need is out as before (fed 0, the shortage event and the End week warning name the goods). A short item that is not empty keeps its share and is shared out as before. The rule applies to every basket, the thralls' dreads included.
2. **Kept:** tier items and their Morale points (an out item scores nothing that week, as before; only its draw moves), the even share-out of a short good, the leave ladder and `P.food.fedShare` 0.5 (D-0530), D-0450's floor, the rations (D-0451), Need Met Free (D-0406).
3. **Auto-player:** `wantedAccess` no longer touches Food or Drink at all. The empty-good untick for every merc existed only for this trap and is deleted. The per-merc rationing of the other needs is kept. It does something else: when a good covers only some mercs, it gives that good whole to the Morale-walled mercs and fighters first (a Morale choice, D-0510 item 2). An empty good of those needs was never unticked (`keep <= 0` skips it).
4. **Text:** `SHORTAGE_RULE` (the Needs screens in both UIs, the event banner) adds "a good with none in stock is not eaten, and the need's other goods take its share".

## Consequences

- E-0192, seeds 1-8 and 111-118 x 120, AI off, fedShare 0.5, against main 48864147:
  - 0 Food/Drink leaves.
  - 0 hungry/thirsty merc-weeks in weeks 1-12.
  - The Food stock at the first winter's start is identical on all 16 seeds.
  - Rungs at week 120 are within 10% of main on 7/8 tuning seeds and 6/8 held-out seeds (mean 97% each).
  - Hungry merc-weeks after week 12: 20 against main's 0. This is one whole-roster week, seed 1 week 76. It is a real vegetable shortage: meat, meal and bread were all out, and the Pasture's milk recipe ate 3.2 vegetables a week while the Farm made flax. Seed 1's path had left main's at week 42. The five E-0189 weeks were already 0 at fedShare 0.5 (D-0530).
- **WP golden regenerated** (v5/test/wp-golden.json). I checked the first difference on each seed against main (E-0192 `golden-check.mts`):
  - seed 2 is identical over 60 weeks.
  - Seed 1, week 42: main's habit unticks meat for 16 mercs one by one, and the new tree does nothing (the deleted habit). The meat leaves the basket by itself.
  - Seed 3, week 29: main unticked woodenware, which was out at plan time, for 12 mercs. The new tree's mercs eat the woodenware made that week, Food +2.
  - Seeds 4, 5 and 6, weeks 55, 32 and 33: a thrall's Keep basket with gruel or linen out moves that share onto water, herbs and linen (+0.15 each).
  - Each difference is the intended rule or the deleted habit.
- Pages: base.md "Shortage", balance.md (Basket Q), mercs.md (the ladder, Claude's readings). Tests: base.test.ts (D-0531 block), playtest.test.ts (End week: a thin fruit keeps its share; an out fruit hands it to vegetables).
- **For the designer:** this answers the open question from D-0510 and D-0530 ("should an empty Food or Drink item leave the basket?") the way E-0164's Next suggested. It is a game rule, so it stays `proposed` until the designer says yes.
