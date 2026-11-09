---
id: E-0112
title: "B2 dearer Tier 3 and 4 upgrades and Job slot copies (BT-008), with and without more late quest pay"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do Tier 3 and 4 upgrades at 1.5 x gold and steeper Job slot copies (BT-008) drain the late gold that remains after D-0444, and does more late quest pay (budgetPerLevel 0.05 -> 0.08) keep them in reach without making gold the lone wall?
verdict: "Rejected both: C1 (Tier 3/4 gold x1.5, slot copies +75%) halves idle-gold weeks (54 -> 27 of 480) but costs 5 rungs by week 120 (44 -> 39) and walls seed 3 on gold 76%; C2 (C1 + budgetPerLevel 0.08) lifts late quest pay to 5.2 weeks of wages but brings the idle gold back (54) and costs 4 rungs. Price and pay cancel; numbers left as shipped. The control exposed a Food-ration habit bug (7 mercs left on seed 3, weeks 64-70), fixed by D-0446."
decisions: [D-0446]
commit: 0770a92e
---

## Question

BT-008 (designer: "make a lot of upgrades much more epxnsieve, especiallyt he infinitely repeatable ones, as gold sinks"): the next purchase about 4-8 weeks of that tier's surplus (D-0302 rule 4), gentle growth, priced by ambition. Now (E-0107 / E-0110): a Tier 3 step is 500 gold against a late surplus of about 500-600 a week (under a week), a Tier 4 step 1600 (about 3 weeks), a slot copy +50% a copy (linear, 3% of spend). Late quest pay over wages falls to 2.3-2.9 (D-0426 item 6: rewards that do not excite). Only the gold part of Tier 3 and 4 moves (the opening and Tier 2 stay as they are, so weeks 1-12 and the first winter are untouched); Prestige costs stay.

- C1: Tier 3 / 4 gold x1.5 (tier step 750 / 2400, other node 300 / 900, slot 180 / 450), slot copies +75% a copy (was +50%).
- C2: C1 plus `quest.budgetPerLevel` 0.08 (a Lv 11 quest pays x1.80 over Lv 1 instead of x1.50; Lv 1 unchanged).
- Control: the same code and seeds, numbers as shipped.

Cross-check: price alone is no sink, the player buys less (E-0013 C, E-0014): read the spend mix, not only the gold on hand; an exponential price against slow income idles gold (E-0013 C2): the change is linear; E-0039 r2: more gold on costs made gold the wall in 50-85%: watch the currency line.

What would change my mind: C1 or C2 is kept only if idle-gold seed-weeks fall against the control, rungs by week 120 fall at most 3 on the median, no-progress and drought lines hold, and the mean gold-wall share rises under about 10 points. If gold walls rise past that while piles stay, the sink is not "wanted" but only dearer; if C2 fixes the walls but idle gold returns, pay and price cancel.

## Setup

`run.sh` (serial, from v5/, AI off, E-0107's diag-bench.ts, spread profile, seeds 1-4 x 120, commit 0770a92e): ctrl; C1 `--set base.cost.tierStep=[[0,0],[3,150],[15,750],[48,2400]],base.cost.other=[[1,15],[1.5,60],[6,300],[18,900]],base.cost.slot=[[1,10],[1,40],[4,180],[9,450]],base.slotCopyStep=0.75`; C2 = C1 plus `quest.budgetPerLevel=0.08`. Summary `node ../E-0110-…/econ.mjs raw/*.json`.

## Result

Spread profile, seeds 1-4 x 120 (`econ.mjs`):

| | control | C1 cost | C2 cost + pay |
|---|---|---|---|
| idle-gold seed-weeks (of 480) | 54 (11%) | 27 (6%) | 54 (11%) |
| peak gold by seed | 2078-5010 | 3004-4814 | 4083-6278 |
| median gold at week 60 / 120 | 1185 / 796 | 564 / 3062 | 1236 / 1848 |
| rungs by week 120 (median; by seed) | 44 (52 52 44 38) | 39 (50 46 39 38) | 40 (49 40 43 40) |
| income a week (quest pay) | 900 (836) | 839 (767) | 975 (917) |
| tier steps, gold a week (share) | 273 (31%) | 279 (34%) | 336 (35%) |
| quest pay / weekly wages, weeks 91-120 | 3.7 | 4.3 | 5.2 |
| mean paid easy / medium / hard | 349 / 649 / 1227 | 301 / 611 / 1095 | 391 / 747 / 1407 |
| currency line, top share by seed | yes: 40 56 59 57 | NO: 60 38 76 56 | NO: 43 69 57 46 |
| pile line (longest) | yes (3) | yes (3) | yes (4) |
| left over Food | 7 (seed 3, weeks 64-70) | 0 | 0 |
| first winter | 0 left, 0 hungry | same | same |

Every progress line (no-progress, drought, gap, fighters walled, Morale-walled, growth) holds in all three.

**The control's Food leaves.** `food-trace.ts` (this folder; `npx tsx food-trace.ts 3 75 58` from v5/) replays seed 3: from week 62 all 18 mercs were short every week with 46 vegetables in stock, because each kept 97% of its fruit share and 0% of gruel (`fedShare` 1 counts any part short). The Needs-access habit had counted last week's making as this week's supply, and the Farm and Kitchen made other goods that week. With D-0446 (a Food good rationed from the stock on hand) the same seed loses nobody to week 75; single hungry weeks remain (streak 1, weeks 63, 68, 73, 75), which the leave ladder forgives.

## Verdict

Leave the cost and pay numbers as shipped. Dearer upgrades did what E-0014 found: the player buys less (5 fewer rungs) and gold waits for the dearer step, so it is a wall, not a wanted sink; more pay on top brings the idle gold back. BT-008's "much dearer" needs a new wanted thing to buy (its own proposal is an endless Refinement track, D-0393), not higher prices on the existing tree: a designer question (NOW.md). D-0446 fixes the ration habit the control exposed.
