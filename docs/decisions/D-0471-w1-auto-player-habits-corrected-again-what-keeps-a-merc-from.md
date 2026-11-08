---
id: D-0471
title: W1 auto-player habits, corrected again: what keeps a merc from leaving comes first, and a pinched ration's next source keeps its gold and goods
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0470]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0126, E-0128]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0470 corrected D-0469's habits. On its final tree, one merc left over Food (seed 10, week 11). D-0470 put this outside the habits ("a gap in the opening's wood economy"). A third W1 review showed that was wrong. The first W1 tree (8797729e) lost no merc over Food on 50 seeds. The round-2 habit change (the Work Yard's slot copy keeps no Drink gold) moved seed 10's opening.

On seed 10, the slot copy, the Mess Hall and a room were all bought in week 6. Wood fell to 2.3. Then a week-8 room took 1.25 of the 1.98 wood. The Market needed 2 wood and lacked only 0.02. The winter halt came (weeks 9 to 11). The Market, the stall that sells food all winter, waited on wood while 600 gold sat in hand. Vegetables stayed at 0 and a merc left.

The cause is in the habits. `rationCostGoods` and `keepGold` protect only a leave need's first makers. Once the Farm and the water yield stand, nothing keeps the gold and goods that the Food ration's next source needs. That source is the one D-0426's pinch already puts first: the Market, or a slot copy of a pinched good's maker.

Players hate replacing units (D-0468, designer). Starting characters should usually survive, and a merc leaving over Food is a lost unit. This is a policy fix only (`v5/src/cli/policy.ts`, D-0321 principle 9). No game rule or `params.ts` number changes.

## Decision

D-0470's three habits, unchanged, plus a fourth. All four follow one reading: what keeps a merc from leaving (the Food and Drink rations, D-0449) comes first.

1. **A leave need's first ration maker keeps its maker's hand busy on the goods it still costs** (`rationCostGoods`, `HABITS.rationCostSlot` 97.5). This applies while no built building makes that need's ration. Slot copies are not first makers. (D-0469 item 1.)
2. **The leave makers' gold is kept from Morale-only buys and other needs' makers** (`keepGold`, `leaveMaker`). The Food ration's maker and a leave need's first ration maker spend freely. The Mess Hall's build and another need's first ration maker keep `foodMakerGold` + `drinkBaseGold`, minus their own need's part. Every other buy keeps the whole food and drink base's gold. A research is weighed like its build. (D-0470 item 2.)
3. **A buyable first maker comes before a stall bundle, and "buyable" follows buyAct's own rule** (`keepsGold`, `rationAct`). (D-0470 item 3.)
4. **While a Food or Drink ration good is in a pinch, the pinch's next source keeps its gold and goods** (`pinchSource`, `pinchNext`, `pinchGold`, `keepsGoods`).
   - The pinch is D-0426's `foodPinch`: a good short of its winter stockpile, or drawn faster than it is made with under `HABITS.urgentWeeks` of stock.
   - Its sources are the ones D-0426 already pushes: a slot copy of a pinched good's maker, or the Market's research or build. `pinchSource` is now the one rule for that push and for this keep.
   - The next source is the cheapest such build or slot copy (by WP, then gold) that waits only on gold or goods, not on Prestige.
   - Every buy in `buyAct` keeps the next source's goods. After the buy, the WP left in the source's materials must still cover the source's WP.
   - Every buy also keeps the next source's gold, but only while the source lacks no goods. A source that waits on goods keeps those goods instead, because gold comes in faster.
   - Exempt: the source itself, a buy that carries a Food or Drink ration (the Work Yard's slot copy included), the Food ration's maker, and a Dormitory room. A room houses a recruit, and every source needs hands. When rooms were held back as well, seeds 5 and 17 ran short of hands: the Library stood empty, Prestige fell and dimmed the water yield, and mercs left over Drink.
   - `roomAct` (housing a met recruit) is unchanged.

## Consequences

Measured on the W1 review-3 tree (E-0128, after column).

- **Seeds 1 to 50, 40 weeks:**
  - Food leaves: 1 (seed 10) on D-0470's tree, now 0.
  - Drink leaves: still 0.
  - Water yield after week 6: still 0 seeds.
  - Wood under the yield's 1 unit before the yield is bought: still 0 seeds.
  - Wood at 0 at a week's start before week 8: 7 seeds (9 before), always after the yield is bought.
  - Week 41 medians: gold 990 (1076.5 before), mercs 13 (13).
- **The cost is Morale.**
  - The Mess Hall (Morale only, D-0456 item 1) now waits behind the pinch's next source more often. Through week 16 on seeds 1 to 50, its median build week moves from 4 to 8. It comes after week 8 on 24 seeds (7 before), and it is still unbuilt at week 16 on 3 seeds (1 before).
  - The Market is not built sooner: 38 seeds by week 16 (40 before). The next source is often the cheaper Farmer slot copy.
  - Read with D-0468: a late Mess Hall costs Morale, while a merc who leaves is a lost unit.
- **Bench, seeds 1 to 4, 40 weeks:**
  - Quests won 93% (149/160); D-0470's tree won 91% (143/158).
  - No merc left over Food or Drink.
  - Week 40 medians: mercs 12, gold 1190, upgrades 63, rungs 13 (D-0470: 13, 720, 57, 14).
- **Tests:** `test/policy-winter.test.ts` has a new seed-10 test: through week 12, no merc leaves over Food or Drink. It fails on D-0470's policy (one hunger leave). D-0469's and D-0470's tests still pass.
- ARCHITECTURE.md's "The rations" bullet carries item 4.

## Options considered

- **Keep only the goods, not the gold.** Food leaves were also 0 and the Mess Hall's median week stayed at 4 (12 seeds after week 8), but 4 mercs left over Drink after week 12 (seeds 26 and 30). On seed 26 one Laborer split wood and water, wood held at 0 from week 19, and the Work Yard's slot copy could not be paid.
- **Hold back rooms too** (in `buyAct` and `roomAct`). This brought back 7 Drink leaves (seeds 5 and 17) through the hands and Prestige collapse described above.
- **Extend `rationCostGoods`, the slot rank, to the next source's materials.** This does nothing on seed 10, where the Work Yard already had both its hands from week 6. The wood was spent, not left unmade.
