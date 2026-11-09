---
id: E-0125
title: T2 review fix re-bench: 60-week auto-runs, seeds 1 to 6, Hygiene and Clothing bought once built, the Hunter's herbs above the goal's makers
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the review's ration fixes (D-0459), does the Medicine shortage stop sticking on seed 3, and what does it cost the rest of the run?
verdict: Yes at a small cost: no-medicine weeks over the six seeds fall from 19 to 8 (seed 3 15 to 4, unhealed 12 to 2) and quests won stay 93%; seed 3 ends smaller (15 mercs, top Lv 9, 20 rungs against 19, 11, 21). Ranking the herbs above the goal's makers always fixed Medicine but starved seed 3's wood (12 rungs), so the rank applies only while Medicine runs short.
decisions: [D-0459]
commit:
---

## Question

Review of stage T2 (D-0458): the auto-player never bought the Hygiene and Clothing rations, and on seed 3 the Medicine stock ran out for 15 weeks (E-0124). Diagnosis on seed 3 (a scratch per-week trace, not kept): the Hunter's Lodge was built in week 3, but its only possible Hunter was moved to the Work Yard in week 4. The goal's makers rank 90 and the herbs maker 89.5 (`rationSlot` Medicine 90), so the herbs ran out in week 11 and nobody bought any until a stall stood in week 18. With no Market built and no stall that week, a sooner buy could not help. Seed 4's herbs were out 11 weeks because the Market and the Lodge both waited on wood (the D-0452 wood risk, T3's).

## Setup

Night worktree, branch `code/night-2026-11-07`, T2 head 91c44edc plus the D-0459 policy change (before its commit). AI off, offline.

```
cd v5 && npm run -s cli -- bench --seeds 6 --weeks 60
```

A seed-3 variant checked the herbs rank: `HABITS.rationSlot.Medicine` at 92 at all times, against 92 only while Medicine holds under twice its buy weeks (`rationShortSlot`, kept).

## Result

| seed | herbs out (wk) before → after | no medicine | unhealed | linen out | quests won | Drink leaves |
|---|---|---|---|---|---|---|
| 1 | 1 → 1 | 0 → 0 | 0 → 0 | 9 → 9 | 57 → 57 /60 | 0 → 0 |
| 2 | 4 → 4 | 4 → 4 | 2 → 2 | 25 → 20 | 54 → 56 /60 | 0 → 0 |
| 3 | 19 → 12 | 15 → 4 | 12 → 2 | 27 → 41 | 50/60 → 55/59 | 0 → 0 |
| 4 | 11 → 11 | 0 → 0 | 0 → 0 | 18 → 17 | 57 → 57 /59 | 0 → 0 |
| 5 | 0 → 0 | 0 → 0 | 0 → 0 | 24 → 13 | 57 → 54 /59 | 2 → 2 |
| 6 | 0 → 0 | 0 → 0 | 0 → 0 | 20 → 9 | 57 → 53 /60 | 1 → 1 |

Over seeds: quests won 93% (332 of 357), Food leaves 0, Drink leaves 3 (opening, as before), deaths 5 (7 before). Linen out before the Laundry costs nothing and is still not bought; once the Laundry stands the stall's linen is bought (the new test). Pass lines: every currency wall now under 60% (seed 3 was 63%), but "fighters walled under half the game" fails on seed 3 (51%). Speed 45 s per 100 weeks.

Seed 3 at the end: 15 mercs, top Lv 9, Prestige 443, 20 rungs (E-0124: 19, 11, 482, 21).

Herbs above the goal's makers at all times (`rationSlot` Medicine 92): seed 3 had no week without medicine, but the only Hunter left the wood: goods were the wall 82% of blocked weeks and the run ended with 12 mercs, top Lv 8, Prestige 208 and 12 rungs. Rejected.

## Verdict

The Medicine fix is to rank the herbs maker above the goal's makers only while Medicine runs short, not to buy sooner: the stall was missing, not late. Hygiene and Clothing are bought once their building makes a short ration cost Morale. Left to T3: the herbs and Market timing when wood is the wall (seed 4), and the fighters' Morale wall on seed 3.
