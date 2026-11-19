---
id: D-1048
title: "Derivation round 3: an item draws its spending level's whole size scaled by merc WP, quest XP from a home worker's week, the room relic on the star table, the progress pays a price's gold part, T2 walkthrough"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-0927, D-0931, D-1022, D-1045, D-1046]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The coordinator's gate review of round 2 (E-0376) listed what still did not derive: a quester reached Lv 2 after one quest; a room relic's constant +0.5 working level a star was 12% at Lv 21; T2-T4 items drew less a week than a T1 one (0.43 / 0.16 / 0.25 against 0.505), so Morale a merc jumped 2.31 → 6.19 at Lv 7; gold piled at the T1 peak; no T2 walkthrough.

## Decision

Each is a formula on the key table (`balance-table.mjs --trace`):
1. **Item sizes:** an item at spending level t draws X_t = X1 × P(mid_t) / P(mid_1) (X1 = the T1 middle row's Morale goods / 5): 0.46 / 1.81 / 4.03 / 8.5 WP. The engine reads `morale.levelWp[t - 1]` as the whole draw at level t (D-0927/D-0931's slices from the own tier are replaced for merc needs; a raised T1 good draws X2 like a T2 item). Thralls' dreads keep the slices.
2. **Rows past T1:** a merc draws its row's home goods / manpower (the company turns on items as it feeds them), never under the T1 basics; the rest of the company's WP is a surplus column (the squad's gold). Morale to reach L + 1 = 10 × what a merc at L gets. Lv 6 → 7 → 8: 23 → 27 → 39.
3. **Quest XP** = a home worker's week at the quest's level × its multiplier / the easy one's (15 / 17.1 / 19.3 / 21.4, +5% a level): a Lv 1 quester reaches Lv 2 after two easy quests, in Lv 1's two weeks.
4. **The room relic** gives its merc the building relic's star table on its work: working levels = the star's share × the merc's base WP (`roomSkillTenths`), so a 3★ is 10% and a 5★ 23% at every level. `slots.skillPerStarTenths` is deleted.
5. **Prices:** the progress pays a purchase's gold part; its goods part (`GOODS_SHARE`) comes from the producers: price = progress / purchases a week / (1 − GOODS_SHARE) at the tier's middle (T1 33 gold + 1.5 wood).
6. **No separate tier-upgrade sink:** on paper T1's late gold (769 at the peak) is T2's early gold (T2's price is pinned at Lv 9, so Lv 7-8 cannot pay 1.5 a week; purchases wait and catch up by Lv 11). D-1046 point 2b (the T1 → T2 step priced as T1's sink) is withdrawn; tier upgrades cost their tier's price. Likewise the Prestige held over what T1's purchases hold at the peak is T2's headroom at its tightest level (Lv 7) and drives the rungs, not a surplus to spend.
7. **The T2 walkthrough** (`balance-table.mjs opening`): Lv 7-11 at 18.9 weeks a level, manpower 10 → 18 by 5-7 rungs a level, ~1.5 purchases a week (a backlog of up to 8 at Lv 8, caught up by Lv 11), 0.9 → 3.1 T2 items on a merc, gold spent as it comes.

## Consequences

`WALK_PRODUCERS` is deleted (no sink); `WALK_ORDER` and `OPENING_OUT` are the stated player model (listed in the trace). The designer's ">100% at Lv 1 and 2" holds at Lv 1 (138%) but not at Lv 2 (69%: four mercs draw 3 × 0.46 = 1.38 WP each against the Lv 2 row's 2 WP a merc): a question for the designer.
