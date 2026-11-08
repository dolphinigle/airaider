---
id: D-0470
title: W1 auto-player habits, corrected: what keeps a merc from leaving comes first, one gold rule says what can be bought now (buyAct and rationAct), no buy keeps its own need's part
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0469]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0126, E-0128]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0469 set three auto-player habits for the opening's Work Yard stall (E-0126). Two W1 reviews then found gaps in it. First, the Work Yard's slot copy kept the Drink maker's gold for itself, so it waited until it had twice its price. Second, `rationAct` and `buyAct` used different rules for whether a first maker "can be bought now", which left a gap where neither got bought. With the Hunter's Lodge researched and about 60 gold on seeds 4 and 7, `rationAct` skipped the herbs because the Lodge counted as buyable, while `buyAct` held the Lodge back to save the Farm's and the water yield's gold. D-0469's numbers came from the policy before either fix. Players hate replacing units (D-0468, designer). This is a policy fix only (`v5/src/cli/policy.ts`, D-0321 principle 9). No game rule or `params.ts` number changes.

## Decision

D-0469's habits, with items 2 and 3 corrected. They all follow one reading: what keeps a merc from leaving (the Food and Drink rations, D-0449) comes first.

1. **A leave need's first ration maker keeps its maker's hand busy on the goods it still costs** (`rationCostGoods`, `HABITS.rationCostSlot` 97.5). This applies while no built building makes the Drink ration. The materials of its first maker (the water yield's wood) rank that maker's first hand at 97.5 until the maker is bought. That is above the Mess Hall's Server (97, which is Morale only since D-0456 item 1) and below a Prestige hold (98) and the ration makers. Slot copies are not first makers. (Unchanged from D-0469.)
2. **The leave makers' gold is kept from Morale-only buys and other needs' makers** (`keepGold`).
   - The Food ration's maker (the Farm) and a leave need's first ration maker spend freely.
   - The Mess Hall's build, and another need's first ration maker (the Hunter's Lodge for herbs, the Market or the Farm as linen's or flax's maker), keep the leave makers' gold (`foodMakerGold` + `drinkBaseGold`) but not their own need's part. The Work Yard's slot copy, a Drink maker, therefore keeps only the Farm's gold.
   - Every other buy keeps the whole food and drink base's gold, as before.
   - A research is weighed like its build.
3. **A buyable first maker comes before a stall bundle, and "buyable" follows buyAct's own rule** (`keepsGold`, `rationAct`). When a ration need's first maker can be bought now, `rationAct` skips that need's stall bundle for the pass and the maker is bought instead. "Can be bought now" means the maker is not short and its gold (for a research, its build's gold) still leaves the gold reserve plus its `keepGold`. This is the same test `buyAct` applies. So a maker that `buyAct` holds back never holds back its need's stall goods.

## Consequences

Measured on the final W1 tree (E-0128, after column).

- **Seeds 1 to 50, 40 weeks:**
  - Water yield bought after week 6: 7 seeds before, 0 now.
  - Drink leaves: 18 on 5 seeds before, 0 now.
  - Food leaves: 21 on 2 seeds before, now 1, on seed 10 in week 11. That seed's opening is short of wood with 600 gold in hand: the Market, the Hunter's Lodge and the Farm's slot copy each wait on wood. This is a gap in the opening's wood economy (E-0128 Next), not in these habits.
  - Wood under the yield's 1 unit before the yield is bought: 9 seeds before, 0 now.
  - Wood still hits 0 before week 8 on 9 seeds (17 before), always after the yield is bought.
- **Bench, seeds 1 to 4, 40 weeks:** quests won 91% (143/158), the same as E-0126's 91%. No merc left over Food or Drink.
- **Tests:**
  - `test/policy-winter.test.ts` keeps D-0469's original bound and regression tests.
  - A new test checks the slot copy's week on seeds 1 and 4.
  - A new test covers seeds 4 and 7 with the Lodge researched at 60 gold: the herbs are bought and the Lodge waits. It fails on the policy before this record.
- ARCHITECTURE.md's "The rations" bullet carries the habits.
