# Audit A report (balance.md section 3 lines 94-509, and section 4), repo at 99a297e57

Key table (section 4): clean. The doc's block equals the paper's output; at all 21 rows the columns sum as the rules say.

## Misses
1. R42's quest table (line ~442; rule text ~436) still says 1.75× / 2× / 2.25× / 2.5×. D-1169 changed them to 2.15 / 2.45 / 2.75 / 3.05 ("The quest multipliers are 2.15 / 2.45 / 2.75 / 3.05 (were 1.75 / 2 / 2.25 / 2.5)"); tunables.mjs QUEST and rules.mjs R42 use the new values. Fix: the column becomes 2.15× / 2.45× / 2.75× / 3.05×, booked at REWARD_CHECK_PASS 0.3 (D-1169).
2. (CODE, Claude fixes himself) R105's check can never fire.
3. (CODE, Claude decides) R5 reads the Warehouse at T2.
4. R1's Reads line (line ~102) says "production = manpower × merc WP"; since D-1100 point 19 it is (manpower − Morale staff)·P + Morale staff·base·(1 + E − toggles) (Lv 21: 1,193.5, not 34 × 38.5 = 1,309). Fix: copy the Check line's formula into the Reads line.
Looks odd but is correct: the key table's progress header wording (leave it).

## Stale Status lines (line: old → paper)
- 259 R24: opening 10.89 vegetables / 20.45 water / 400 gold → 10.94 / 14.11 / 430; "830 lower (319 against 1,150)" → 817 lower (1,209 against 2,026); Lv 7 reached at week 49.4 on the table → 48.6; "start.* parked, temporary (point 623)" → the designer's since point 1277 (R26 already says so).
- 271 R26: wood's own lowest point 8.3 WP → 7.47.
- 291 R103: "1 to reach Lv 2" → 0 (R34's leeway).
- 302, 304, 308 R104 / R105: still quote D-1128 / D-1139 lows, including the written clay 3.05, contradicting R25 (no clay at the start). The paper's opening is 10.94 vegetables, 14.11 water, 26.38 wood, 0 clay.
- 314 R118: table weeks 21.1 / 35.3 / 49.4 → 20.9 / 34.7 / 48.6; "none of 34 weeks without progress" → 9 of 34 have none (weeks 18, 19, 26, 28-33); manpower limit reaches 10 at week 7 → week 8; largest stocks: vegetables 5.1 / water 5.8 (week 1) / wood 5.9 / clay 4.6 / gold 11.5 weeks of 56 gold → vegetables 6.2 / water 4.4 (week 34) / wood 6.4 / no clay entry / gold 29.1 weeks of 39 gold; opening 400 gold → 430; "the apply indicator lists the two keys" → no key is written or listed any more.
- 326 R120: "T2 at week 31 … the table's 39.9" → simulation week 34, table 48.6.
- 358 R34: Lv 8 margin 23.16 → 23.25.
- 364 R35: "flat from Lv 20 to 21" → nothing is flat: progress 265.3 → 300.0.
- 371-372 R36: completeness guideline 17 / 8 / 5% → 20 / 11 / 7%; a merc's goods at the T2 peak 5.60 → 5.59; own items on at the peaks 2.96 / 1.46 / 1.15 → 2.98 / 1.48 / 1.14.
- 400 R123: at the middles 0.79 → 0.77; "9.87 against 8.20" → 9.89 against 8.22.
- 411 R124: Lv 21 Morale WP a merc 21.10 → 20.32 (D-1238: Morale buildings 105% → 100%).
- 426 R40: T2 raw hold 7.30 → 7.17; most purchases waiting mid-tier T2 / T3 / T4 15.8 / 15.9 / 6.5 → 25.9 / 20.6 / 10.7; holding purchases 92 / 102 / 120 / 89 of 122 / 174 / 202 / 148 → 73 / 76 / 86 / 65 of 120 / 170 / 198 / 144.
- 448 R42: medium budget 30.1 WP / 301 gold at Lv 6 → 36.9 / 369; 68.4 / 684 at Lv 11 → 84.5 / 845; medium expected surplus 11.2 / 25.2 → 10.5 / 24.2; easy reward at Lv 16 577 (and 655) → 804 gold; at Lv 21 1,191 → 1,656.
- 460 R44: 13.5 → 12.8.
- 466 R45: 49.13 / 170.05 → 49.07 / 169.75.
- 472 R46: 24.57 / 85.02 → 24.53 / 84.88.
- 478 R47: progress 59.94 / 233.63 → 59.75 / 232.55; T4 nothing to buy for 29.6 purchases / 40.8 weeks → 28.8 / 39.8; stall 8.4 / 10.1 of 16.2 / 56.5 → 8.5 / 10.4 of 16.1 / 56.0.
- 486 R49 (rule text): the Lv 16 step 51.2 WP [17.1, 341] → 51.1 [17.0, 341]; "47 of 122" → 47 of 120.
- 506-508 R122: middle rows 4.01 / 5.76 / 7.42 / 9.92 / 12.21 / 14.71 / 17.39 / 19.69 → 3.99 / 5.74 / 7.38 / 9.88 / 12.17 / 14.67 / 17.34 / 19.67; boundaries (week, level, share of tier weeks) T1 28.4 / 5.51 / 57% of 49.4 → 27.6 / 5.48 / 57% of 48.6; T2 77.3 / 8.84 / 37% of 75.9 → 74.8 / 8.77 / 35% of 74.1; T3 162.7 / 13.41 / 28% of 132.4 → 157.5 / 13.34 / 27% of 129.9; T4 330.3 / 18.78 / 36% of 204.5 → 319.9 / 18.69 / 34% of 199.5; prices WP / gold T2 9.4 / 94 → 9.3 / 93; T2.5 13.5 / 135 → 13.4 / 134; T3 32.9 / 329 → 32.6 / 326; T3.5 43.8 / 438 → 43.5 / 435; T4 186.1 / 1,861 → 183.8 / 1,838; T4.5 256.4 / 2,564 → 254.5 / 2,545; purchases by half 70 / 52 / 64 / 110 / 57 / 145 / 52 / 96 (646) → 68 / 52 / 60 / 110 / 53 / 145 / 48 / 96 (632) (the Market's 14 stall upgrades removed at points 1289 / 1294); gold left at the boundary 31 / 142 / 13,722 → 94 / 249 / 12,804; the T2.5 / T3.5 / T4.5 weeks' purchases against gold held 7,920 / 33,872 / 131,251 against 7,953 / 34,187 / 174,858 → 7,832 / 33,640 / 130,330 against 7,972 / 34,039 / 172,335; gold at the peaks 33 / 315 / 43,606 → 140 / 399 / 42,005; most purchases waiting on gold 6.0 → 5.8; T4 nothing to buy 29.6 / 40.8 → 28.8 / 39.8.

## Unsettled (designer; do not edit for these)
- Progress-every-week (point 652) after point 1310: 9 of T1's 34 weeks show no progress, gold piles to 1,140 by week 34.
- Mid-tier Prestige waits: up to 25.9 T2 purchases waiting at Lv 8; no rule bounds mid-tier waits.
- R24 checks the paper's own opening (430 gold), not the written 200 gold opening.
