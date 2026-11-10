---
id: D-0510
title: A merc is short of Food or Drink only under 60% of its share, and the auto-player no longer rations Food or Drink per merc
status: accepted
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0164]
sources: []
---

## Context

The pressure design (docs/design/pressure-design-2026-11-10.md, A(c)) found that the Food/Drink leave rule (D-0426, D-0449) asked for a weekly per-merc chore. A short good is shared out evenly (base.md "Shortage"), and with `P.food.fedShare` 1 a merc 3% short of fruit has a short week, so three thin weeks lose mercs unless the player unticks the good for some mercs every week. The auto-player did this chore in two places in `v5/src/cli/policy.ts`: `wantedAccess` (Food and Drink rationed to the hungriest and thirstiest) and `shareGuardAct` (a last pass before End week that unticked a running-dry good for one merc at a time). The designer turned down a new shortage order: it "seems pretty dumb for a prototype", and "rmb we are PROTOTYPING so we want the core game".

## Decision

1. **One number:** `P.food.fedShare` 1 -> **0.6**. A merc is short of Food (Drink) only when it got under 60% of its basket's consumed goods. A thin week from the even share is not a short week. The ladder (Hungry, warned, leaves on the 3rd short week in a row) is unchanged.
2. **The auto-player stands for a human who does not micro-manage:** `shareGuardAct` is deleted, and so is the per-merc Food/Drink rationing in `wantedAccess`. The other needs keep their rationing; it is a Morale choice, not a leave.
3. **Kept:** the habit that takes a Food or Drink good with none in stock off every basket while another good of that need is in stock. An empty item keeps its share of the basket (base.md "Shortage"). So a Mess Hall serving vegetables, fruit, meal and bread with only vegetables in stock feeds every merc 25%, even with 40 vegetables on hand. E-0164's first round deleted this habit too and lost 249 mercs on seeds 1-8 (seed 4: 90). This is not a weekly per-merc chore: the good comes off once for everyone while it is empty.

## Consequences

- E-0164, seeds 1-8 and 201-208 x 120: 0 Food/Drink leaves. The first winter has 0 hungry/thirsty merc-weeks. The opening is unchanged: on every seed, the Food stock at winter's start and the Market goods gold in weeks 8-12 equal the old habits' numbers. Hungry or Thirsty thoughts now appear later in the game (115 merc-weeks over the 16 seeds, 6 whole-roster short weeks after week 50). They are warnings the player sees, and nobody left.
- The WP golden (v5/test/wp-golden.json) is regenerated: the auto-played weeks change from each seed's first Food/Drink access pick under the old habits (E-0164 golden check).
- Pages touched: design/mercs.md "Food and Drink leave", design/balance.md (the Food line). No screen changes: the Hungry/Thirsty thoughts and warnings read the same, and they now follow 0.6.
- Open: the empty-item trap (a bought Food or Drink item whose goods are not made yet halves everyone's share) still needs the player to untick that good for every merc, or switch the item off at its building. That is a core design question for the designer (see NOW.md).
