# Audit B report (balance.md section 3 from line 510, and section 6), repo at 99a297e57

Verdict: no paper formula wrong; every miss is balance.md text a later ruling or the point-1334 re-apply left behind.

## Misses
1. R114 / R115 Status (lines ~904, 908, 910) contradict the paper and settled point 51: they say "the paper still prices the full take" and "the paper does not count" Raided −20; since point 1276 the paper caps the take (derive.mjs ~1706-1745, purse and short). At T2-T4 the table's company is short (gold in 43.1 / 96.4 / 282.8 WP vs take 130.3 / 373.1 / 764.9), so a lost raid there is Raided −20. Answer cost T2-T4 4.4 / 37.8 / 168.2 WP (Status 21.8 / 120.8 / 313.1); a week 0.24 / 2.10 / 9.35 WP, 0.3 / 0.7 / 1.1% of the company, 1.0 / 3.5 / 4.0% of progress (Status 1.21 / 6.71 / 17.40; 1.3 / 2.1 / 2.1%; 5.2 / 11.2 / 7.4%); take 373.1 / 764.9 (Status 373.3 / 765.3); the clock opens at week 35 (Status 36). R115 a merc-week −0.02 / −0.36 / −1.23 / −2.23; short it holds a merc 4 / 2 / 8 / 8 weeks.
2. Seeds still in the doc (R79 line ~702, the "Who sets each tunable" list, section 6 point 45): point 1293 (09426af39) removed SEED_WP, base.seedUnits and every seeded yield cost. Fix: delete the sentence, the list entry and point 45, citing point 1293.
3. R78's rule text keeps the finished first relic (line ~690): point 1168 made every relic prize a relic ticket (v5/src/engine/base/ladder.ts:85-86; derive.mjs:1412 reports 0 finished relics). Its Status "2★ recruit boxes 193 / 272 / 316" is now 69 / 206 (rungs 12, 24).
4. R55 (line ~544): the wage is 0.33 not 0.34; round(0.33 × 1.5) = 0 (roster/index.ts:188), so the first whole-gold wage comes at Lv 3, not Lv 2.
5. R61 (line ~582): the fit's binding case is easy at Lv 1 (9.8%, lo.boxMax), not nightmare at Lv 19. Box rates easy 5.8-9.8%, medium 6.5-6.9%, hard 7.9-8.5%, nightmare 9.4%. Loot deals 52.2 boxes a game (Status 55.7).
6. R66 rule text says Specific 4.24, Random 5, Generic 3.16; the written and derived scales are 3.3949 / 4.4095 / 2.4567 (its own Status gives them).
7. R72's first paragraph says the anchors are "3★ 20% at Lv 16, 5★ 45% at Lv 21"; they read RELIC_SHARE (derive.mjs:1325): 15% / 30%, star table 5 / 9 / 15 / 22 / 30%.
8. R94 "Lv 21 merc 95 to 168" doesn't follow from R93's +83.3%: 11 × 5 × 1.833 = 101, × 1.772 = 179. In R93, Bandages per-heal "+10% / +5%" should be +25% / +12.5% (P.items.bandages 0.25, point 1250).

## Stale Status lines (line: doc → paper)
- 514 R50: T1 49.4 / 14.1 a level / 122 purchases → 48.6 / 13.9 / 120; T2 75.9 / 15.2 / 174 → 74.1 / 14.8 / 170; T3 132.4 / 26.5 / 202 → 129.9 / 26.0 / 198; T4 204.5 / 40.9 / Lv 20 81.8 / 148 → 199.5 / 39.9 / 79.8 / 144; Lv 20 at week 380 → 372, Lv 21 at 462 → 452.
- 532 R53: T4 S 42.5 → 42.4.
- 552 R56 (likely; measure unnamed): gold half + the pull's gold over the reward's value: easy 86 / 85 / 85 / 85, medium 77 / 78 / 78 / 78, hard 64 / 65 / 66 / 67, nightmare 48 / 50 / 52 / 54.
- 576 R60: 0 / 0.2 / 0.4% → 0.4 / 0.7 / 0.6%.
- 668 R75: mean relic Lv 16 1,042 → 1,045; Lv 21 5,036 → 5,044.
- 702 R79: 80 / 20 / 11 goods → 82 / 19 / 12; the window goods now flowers, eggs, mushrooms, salt, leather, iron, armaments, steel, tea, charms, mana, magic scrolls (fertilizer and books out); thrall draws 0.53-1.74 → 0.50-1.63; toggles 0.74-35.6 → 0.87-13.19.
- 704, 708 R80: leather "0.2 hides + 0.30 WP" → 0.539 hides + 0.818 WP; boots "0.78 leather" → 0.289 leather + 0.944 WP; 111 goods → 113.
- 600 R64: its "today's paper" figures are D-1129's; now surplus at Lv 9 / 14 / 19 is 18.1 / 49.1 / 169.8 WP; T2-T4 prices 11.7 / 39.8 / 232.6 WP.
- 862 R106: "1.04 / 1.10 …" → on the curve 1.06 / 1.43 / 1.04 / 1.42 / 1.05 / 1.30.
- 866, 868 R107: budgets 68.4 / 185.3 / 656.9 → 84.5 / 232.1 / 879.2; quest favour 6.8 / 20.5, 18.5 / 55.6, 65.7 / 197 → 8.5 / 25.4, 23.2 / 69.6, 87.9 / 263.8; requests 0.6 / 1.1 / 2.0 → 0.60 / 1.58 / 5.51; a week 1.0 / 2.8 / 9.8 → 1.27 / 3.50 / 13.23.
- 880 R110: weeks 129 / 246 → 126 / 240.
- 886 R111: T4 net 1.80 → 1.81.
- Section 6 point 2 (open): 6,569 → 8,792; point 21 (open): 49.4 / 122 / 14.1 → 48.6 / 120 / 13.9; point 41: "155-rung" → 151; the "Settled 2026-11-22" paragraph's "easy 2" → easy 1 until the company has 5 manpower (point 925).

## Unsettled (designer)
- R114 purse: "Only count gold company has" read as the week's gold coming in from T2 on (the table spends gold as it comes), which makes the table short at every tier from T2, so a lost raid is always Raided −20 on paper; no ruling picks this over the gold held.
- R106: header says the two lanes take 1 to 1.1 workers; at the free steps 80 / 320 / 1000 the curve asks 1.43 / 1.42 / 1.30; no ruling says gifts sit outside the 1.1.
- R65: the Strong lean's 6 has no check.
