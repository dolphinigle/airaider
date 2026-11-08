---
id: E-0120
title: B3 captive drop weight 20 to 10 (BT-011: captive Unknowns dilute recruits once the pens stand)
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "With captive Unknowns at weight 10 (was 20, against recruit 30, Material 2), does the normal player keep up with the ignoring player on rungs 5-25 while the pens stay stocked?"
verdict: "Rejected: captive weight 10 leaves the early gap as it was (ignore/normal 0.8 at rungs 5 and 10, 0.9 at 15-25) and costs: rungs by week 120 median 43 to 41, Captive buyers filled 109 to 58, Pit XP 5247 to 1853, captive gold 30.7 to 11.6 a week, the currency line fails (seed 8 gold 62%) and the pile line fails (seed 8 stock 14 weeks). Mercs at week 20 are the same (dilution is not the early cost)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64 + D-0448 (keepCaptiveStar 0, working tree)
---

## Question

E-0116 (pens kept): the ignoring player still pays rungs 5-20 sooner (ratio 0.8-0.9) and the normal player has fewer mercs at week 20 on 3 of 8 seeds (10/12, 8/10, 11/12). Once the Yard stands (weeks 8-28) a captive Unknown takes 20 of every 52 Unknown draws (`P.quest.unknownKinds`, D-0426 item 4, D-0428 item 10: 'common once the pens exist'), so recruits fall from 30/32 to 30/52 of the draws; captives turn into workers only as fast as cells free up (thralls 0-6 at week 20). E-0108 flagged this dilution. With E-0116 the pens hold 0.6-10 captives on average, so there is stock to spare. The number test: captive 10 (1 Unknown in 4, still common). Kept if rungs 5-25 come sooner than in E-0116 on the median (ratio ignore/normal up by 0.05 or more), rungs by week 120 do not fall, and the pens still end most weeks with captives on 6 of 8 seeds with Captive buyers filled at least 75 times. Dropped otherwise. Touches findings E-0108 (dilution), E-0106 (rare Materials: their weight 2 now 1 in 42 instead of 1 in 52, slightly more Materials).

## Setup

From v5/, AI off, working tree with D-0448: `DIAG_OUT=../$E/raw/normal-8x120.json npx tsx ../E-0115-…/b3-bench.ts --seeds 8 --weeks 120 --set quest.unknownKinds={"recruit":30,"captive":10,"material":2}` (seeds 1-8). Control: E-0116. The ignoring player draws no captive Unknowns (no pens: the kind is skipped), so its draws do not change.

## Result

Against E-0116 (same working tree, captive 20):

| | E-0116 (captive 20) | E-0120 (captive 10) |
|---|---|---|
| mercs at week 20 by seed | 12 12 10 11 8 11 11 9 | 12 12 11 11 8 11 11 9 |
| thralls at week 30 by seed | 10 6 4 3 1 6 1 2 | 8 5 4 3 1 4 1 2 |
| ignore/normal per rung 5/10/15/20/25/30/35/40 | 0.8 0.8 0.9 0.9 1.0 1.2 1.2 1.2 | 0.8 0.8 0.9 0.9 0.9 1.1 1.1 1.1 |
| rungs by week 120 (median) | 43 | 41 (51 44 43 40 41 45 36 34) |
| weeks ending with captives in the pens, by seed | 108 87 70 86 26 99 67 91 | 100 17 103 38 38 82 89 90 |
| Pit XP / buyers filled / upgraded | 5247 / 109 / 110 | 1853 / 58 / 98 |
| gold from captives net, a week; office gold a week | 30.7; 66 | 11.6; 39 |
| quest pay over weekly wages, weeks 91-120 | 4.3 | 2.6 |
| currency line; pile line | yes (37-51%); yes (6) | NO (seed 8 62%); NO (seed 8 14) |
| deaths per 100 weeks | 2.6 | 1.3 |

## Verdict

Recruit dilution is not the early cost (mercs at week 20 unchanged), and halving captive drops starves the buyers and the Pit that D-0448 just fed. `P.quest.unknownKinds.captive` stays 20.

## Next

E-0121: the entry cost of the pens chain (Captive Quarters and the Yard at build tier 1).