---
id: D-0792
title: "The overnight balance pass's numbers: decay 0.75% gold / 0.25% goods / 1% perishable, hard's enemy budget 2.75, and two auto-player habits"
status: accepted
date: 2026-11-16
decided-by: claude        # the balancer (D-0645: the balancer has the final say on the numbers)
supersedes: []
superseded-by:
evidence: [E-0350]
sources: []
---

## Context

The designer went to bed asking for a proper balance pass (D-0789): "pls do balancer properly ... seems like some budgeting is wonky?", and on D-0790's decay: "it should be very small so its not noticable early game but becomes more noticable at end game (you cant hoard too much…)". E-0350's first round (R0) on the merged tree (D-0790's decay at its first values, D-0791's item budget, everything unbenched since E-0290) put hard's shown odds at 34.5% (window 50-62), rungs at 23.0 / 34.8 (25-30 / 37-40), gold at 1,136, and on 12 x 60 seeds 7 mercs left over Drink. The decay-off control on the same tree read hard's odds 51-57%: goods decay at 1% / 3% took 30% of the goods the base made in weeks 1-30 (the Morale goods among them, so levels and the squad fell behind the world level).

## Decision

1. **Decay** (`P.base.decay`): gold 1% -> **0.75%**, goods 1% -> **0.25%**, perishable 3% -> **1%** a week. Weeks 1-30 lose 1.6% of the gold coming in and about 0.4 WP of goods a week; late, gold held settles about 3,150 (weeks 91-120) with weeks-100-120 slopes of -40 to +55 a week by seed, against 4,200 and one 19,500-gold hoard with no decay. Tried: 1% / 0.5% / 1.5% (hard's odds 37.8%).
2. **Hard's enemy budget** (`P.quest.enemyBudget.hard`): 2.8 -> **2.75**. With the decay retuned 2.8 read 43% and 2.7 read 67% (bench weeks 41-80); 2.75 reads 50.9% (weeks 81+: 57.8%), won hard 93%.
3. **Auto-player habit: a luxury item gives way to the basic needs' share of its good** (`itemToggleAct`, `cli/policy.ts`): a Morale item outside Food and Drink whose good the Food, Drink or Medicine baskets also draw (Wash Day on water, the Herbal bath on herbs) is switched off while the stock and the week's making cannot cover `urgentWeeks` (2) of those baskets' draw plus its own, and back on after. With D-0791 a cheap good's luxury item draws it in bulk, and left on it took the wounded's herbs (herbs out median 30 seed-weeks a seed -> 4-5) and the Drink ration's water.
4. **Auto-player habit: a thirsting or hungry base staffs its water and food makers first** (`HABITS.rationShortSlot` Food and Drink 102, above `prestigeHoldSlot` 101): while a Food or Drink ration covers under twice its buy-for weeks. Since D-0666 every Prestige building holds only with its workers, and the hold took the Work Yard's hands while mercs left over Drink (12 x 60: 7, then 5, then 8 mercs on single seeds; with this, none).
5. **Not changed:** the Guild Vaults node's price (its first level returns about 3 gold a week at a 3,000-gold base: rarely worth it, which fits an endgame relief against hoarding; the auto-player never buys it, as a sensible player at these hoards would not); its Prestige part (◆6-13, small against late Prestige). `HABITS.ladderPushRungs` (3 -> 5 and 8 did nothing on the trap seeds) and `HABITS.dimLine` (0.25: one trap seed fixed, another made worse) stay.

## Consequences

- The WP golden re-based once at the end of E-0350; the designer's running game takes the numbers at once (no rule or state change); a new game is needed for D-0791's swaps (D-0789).
- Still out of window (E-0350 R4): one seed in six (12 x 60: one in twelve) under 20 rungs by week 60 (the Prestige opening trap with a 8-10 merc roster); won easy 96% against 97; goods out above E-0290 on that seed (herbs, wood).
- Design pages: balance.md (Decay), quests.md (the enemy budget).
