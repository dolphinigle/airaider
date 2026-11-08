---
id: E-0118
title: B3 XP pace: home work XP 15 to 20 so levels meet the Morale gate (BT-002, BT-007)
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "With home work XP 20 a week (was 15), does the Morale-walled share of mercs reach the 10-40% band in weeks 9-60 while the opening, the first winter, the gold line and the ladder hold?"
verdict: "Rejected: workXp 20 lifts the Morale-walled share only from 7% to 9% in weeks 9-60 (still under 10%) and from 10% to 13% after; mean level at week 120 11.0 to 12.3; wages up 14%, so quest pay over weekly wages in weeks 91-120 falls from 4.3 to 2.9 and the easy share rises from 33% to 46%; median gold at week 120 2289 to 788, seed 8 at the 60% gold line. Deaths halve (2.6 to 1.3 per 100 weeks) and rungs hold (44 against 43). Early Morale stays ahead of levels whatever the XP."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64 + D-0448 (keepCaptiveStar 0, working tree)
---

## Question

E-0115: Morale runs ahead of levels (week 12: mean level 3.6 against Morale level 5.1; walled 6% weeks 9-24, 7% after), so BT-002's 'the morale -> level cap needs to happen sooner' does not bite: XP paces levels and Morale gates almost nobody. The Morale table's anchors (Lv 9 at 5, D-0300) leave Lv 3-8 (1.5-4.5) little room, so the lever is XP. E-0101 found XP x1.3 moved nothing while Morale walled (the D-0390 bar cap); now Morale is not the wall, so XP should move levels. Kept if, on seeds 1-8 x 120: the Morale-walled share weeks 9-60 is 10-40% (median of seeds), no Food leave, every pass line holds, the currency line holds (wages rise with level), and rungs by week 120 do not fall by more than 2 on the median. Dropped if the gold line breaks or rungs fall.

## Setup

From v5/, AI off, 58d23e64: `DIAG_OUT=../$E/raw/normal-8x120.json npx tsx ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3-bench.ts --seeds 8 --weeks 120 --set roster.workXp=20` (seeds 1-8). If kept, the ignoring player re-runs in the B3 confirm (XP touches both players).

## Result

Control E-0116 (the same working tree, workXp 15). `b3.mjs` and `../E-0115-…/qpay.mjs`:

| | E-0116 (workXp 15) | E-0118 (workXp 20) |
|---|---|---|
| Morale-walled share of mercs, weeks 9-24 / 9-60 / 25-120 (median of seeds) | 7% / 7% / 10% | 9% / 9% / 13% |
| mean level / Morale level at week 12 (seed range) | 2.5-4.0 / 2-8.2 | 2.6-4.7 / 2-8.5 |
| mean level at week 30 / 60 / 120 (median) | 6.1 / 8.1 / 11.0 | 6.3 / 8.8 / 12.3 |
| wages a week at week 60 / 120 (median) | 140 / 228 | 159 / 260 |
| quest pay over weekly wages, weeks 1-30 / 31-60 / 61-90 / 91-120 | 7.1 / 6.3 / 4.6 / 4.3 | 6.1 / 6.3 / 3.8 / 2.9 |
| quests weeks 91-120: easy / medium / hard share | 33 / 26 / 41% | 46 / 28 / 26% |
| gold on hand at week 120 (median) | 2289 | 788 |
| currency line, top share by seed | 37-51% | 38-60% |
| rungs by week 120 (median) | 50 48 42 40 43 43 44 46 (43) | 51 49 43 43 44 44 44 45 (44) |
| ignore/normal per rung 5/10/20/30/40 | 0.8 0.8 0.9 1.2 1.2 | 0.8 0.8 1.1 1.3 1.1 |
| deaths per 100 weeks | 2.6 | 1.3 |

No Food leave; every pass line holds.

## Verdict

Faster XP does not make Morale gate the opening (new Lv 1 recruits keep the mean low while Morale climbs with the need buildings), and late it raises wages faster than quest pay, undoing B2's late quest pay. workXp stays 15. Early Morale running ahead of levels is the state of the opening, not a number to chase; BT-002's ask (the Morale cap biting sooner) would need the anchors (D-0300) or the gate table moved, which is the designer's.

