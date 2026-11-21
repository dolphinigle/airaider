# Paper audit A: balance.md, Root targets, D-1040 to D-1069 (agent report, E-0383)

27 rules checked, plus D-1040 to D-1043 (clean); 7 misses. The first two are the most severe and share one cause: since E-0380 (D-1087) the squad's own WP has been counted as progress, not as consumption.

## X1 is a miss

- **The rule.** D-1053 point 1: "X1 = the Lv 3 row's Morale goods a merc ÷ the basic needs drawn there (4) = 1.64 ÷ 4 = 0.41". The 1.64 is (10.25 − 2.05) / 5, with the squad in. D-1045 point 1 and D-1048 say the same, as does the Fixed row "consumption = production at every level".
- **What E-0380 changed.** Only the pay's form: gold instead of goods. The designer's words assume the gold still buys goods ("player buy the missing goods in market"). The only cut to consumption they asked for is decay ("lower then consumption a bit"). No ruling takes the squad out of consumption.
- **The code.** derive.mjs:115, `mGoods = producers × p − pGoods` (the squad is gone); :244, t1Made = row(3).goodsMerc = 0.80, so X1 = 0.20.
- **The fix.** X1 = (m·p − Prestige − decay) / m ÷ 4 = (10.25 − 2.05 − 0.12) / 5 / 4 = **0.404**. Then X_t = 1.32 / 2.84 / 5.76 (now 0.65 / 1.40 / 2.83).
- **A second rule it breaks.** D-1045 ("the morale share at level 1 and 2 should be more than 100%"): Lv 1 is at 80% now. At X1 0.404 it is 121%, and Lv 2 about 106% with Prestige, which matches D-1053's table.

## Misses, most severe first

1. **The quest surplus and side incomes include the squad's own WP** (D-1058: "its whole expected surplus over its 1x part … side incomes are ½ of that same surplus"; balance.md 3.3: "the budget above the squad's own WP"). derive.mjs:82 `expected = payF·(half + loot) − pack` takes off only the pack; :99 side = ½·expected; :763 surplusWp the same. The cite at writes.mjs:107 says "over its 1x part", which the code doesn't do.

   | WP | Lv 3 | Lv 9 | Lv 14 | Lv 19 |
   |---|---|---|---|---|
   | Surplus, paper | 7.98 | 25.4 | 115.7 | 319.7 |
   | Surplus, rule | 3.88 | 12.0 | 66.3 | 220.2 |
   | Side incomes, paper | 3.99 | 12.7 | 57.9 | 159.9 |
   | Side incomes, rule | 1.94 | 6.0 | 33.1 | 110.1 |

   - Effect: progress, every tier's price (T1 5.6 WP should be about half), the office, treePer, the weeks a level and the opening gold are all inflated.
   - Fix: surplus = payF·(half + loot value) − budget/mult, the 1x part being n·P(Lc) + pack. **Fix this together with X1**, or the same WP is counted twice.
2. **Everything downstream of mGoods reads the short Morale WP:** the Morale-to-reach thresholds, the unmet penalties, the old Morale points, the room and cell relic per point, Y1 (thrall T = ¾·(U + w) with U short; Y1 is 0.112 now), and the worker places bought (D-1069 point 4). Fix: mGoods = (producers + squad)·p − pGoods.
3. **The `shares` check can't fail.** It divides by r.company, which is itself Morale + Prestige (balance-table.mjs:26), so it hid the miss. Fix: divide by production.
4. **The `sum` indicator has a second residual.** The Morale staff work at E − tog (no toggles, the designer's ruling), so production = (m − mStaff)·p + mStaff·base·(1 + E − tog). The gap is 3 / 29.8 / 104 WP at Lv 11 / 16 / 21.
5. **The T1 walkthrough uses the Market stall from Lv 2 without ever buying the Market.** stallGoods is 0.6 / 0.8 WP at Lv 2 / 3. D-1044 says "a new game has no Market", and the Market is not in WALK_ORDER.
6. **Decay isn't shown in the table** ("shown as columns; no hidden slice"; "49% morale 49% prestige 2% decay"). Lv 3 shows 65 + 33 + 0 = 98%. Add a decay column.
7. **Stale text:**
   - balance-numbers.md (43, 79-80, 161, 200-214) still says 250% at Lv 21, steps 40 and Morale buildings 115%; the tunables follow D-1079 (240, 30, 105).
   - "Tunables moved" lists Prestige staff at Lv 1 going 0 → 1, which D-1045 undid.
   - The cite at writes.mjs:89 still gives D-1065's formula, which D-1069 replaced.

**Clean:** P(L), the Effectiveness split, the Morale buildings' E, Prestige, the squad and staff integers, the quest budget and Arsenal E, item values, one price a tier at the middle, treePer and weeks, the Prestige a purchase holds, the rungs, the convex thresholds, the thrall peg, tiles and slot copies, and D-1040 to D-1043.

## Unsettled (for the designer)

1. How the squad's gold becomes Morale goods. At the stall, the markup comes out of progress: fine in T1 (mult × odds 1.7 against markup 1.5), but negative from T2 (about 1.7-1.8 against 2 / 3 / 4). Counting it one for one contradicts D-1045's "no markup slice".
2. Whether production counts the Morale staff at their lower Effectiveness (miss 4).

## Rulebook lines (rule · designer's words · row · check)

1. Merc WP · "base 1, each additional level adds 0.5" · every row · p = (1 + 0.5(L−1))(1 + EFF(L)).
2. Consumption = production · "we want consumption = production on each level" · every row · Morale + Prestige + decay + T1 surplus = the real output.
3. Shares sum to 100% · every row · the shares over production, never over consumption.
4. Lv 1-2 over 100% · "the morale share at level 1 and 2 should be more than 100%" (widened by D-1100 point 8) · Lv 1, 2 · surplus < 0 allowed only there.
5. X1 · "you can do the level 3 anchor" · Lv 3 · X1·4·m = m·p − Prestige − decay at Lv 3.
6. X_t · D-1048 · Lv 3 / 9 / 14 / 19 · X_t / X1 = P(mid_t) / P(mid_1).
7. Y1 / Y_t · "the formula is exactly the same with mercs" · Lv 3 · Y1·6 = T − s, scaled the same way.
8. Surplus over 1x · "quest surplus is quest surplus" · every row · expected = payF·value − budget/mult.
9. Side incomes · "peg side income to be half…", "NEVER exceed" · from Lv 2 · side = 0.5·(surplus over 1x).
10. One price a tier · "derive it at the middle … pick level 3" · Lv 3 / 9 / 14 / 19 · price = progress(mid) / PURCHASES.
11. Price includes goods · "the price should INCLUDe material cost" · goods part + gold part = price.
12. Prestige per company · Prestige = pStaff·p + pStaff·base·tog.
13. Morale buildings, no toggles · mEff = E − tog.
14. Squad · "squad is likely still 2 not 3" · Lv 1 / 2 / 12 · SQUAD = 1 / 2 / 3.
15. Quest budget · "(2 x 7.2 + 1/4 * 7.2) x 2.5" · budget = (n·P(Lc) + pack / Arsenal E)·mult.
16. Item values · value = ITEM_WP·P(mid).
17. Weeks a level · "you SHOULD NOT decide number of weeks" · weeks = count·0.8 / levels / treePer, with LEVEL_WEEKS for Lv 1-3.
18. Prestige a purchase holds · D-1059 · in use ≤ held on every walkthrough row (exists).
19. Rungs · "rewarded every few weeks" · the limit ≥ the row's manpower (exists).
20. Morale to reach · "isnt snaky, just convex" · the hull ≤ gets, steps never shrink (exists).
21. Thrall upkeep · "z = 3/4" · T = ¾·(U + w), U with the squad's goods in.
22. Peg · D-1060, D-1061 · group net / merc net = 4/3 (exists).
23. Defiance · defiance = p.
24. Opening · "smoothed out by starting stock/gold" · Lv 1-6 · no good under 0; the stall only once the Market stands.
25. Market markup · D-1085 · 1.5 / 2 / 3 / 4.
26. Relic slots · "every building with effectiveness has relic slots" · the Arsenal's E includes its relic.
27. Tiles and slot copies · D-1066 · tile = 10 + k gold; copies at T1 T1 T1 T2 T2 T3 T3 T4 T4.
