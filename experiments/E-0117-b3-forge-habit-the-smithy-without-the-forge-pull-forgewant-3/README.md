---
id: E-0117
title: B3 forge habit: the Smithy without the forge pull (forgeWant 30 to 0), BT-011 early rungs
date: 2026-11-08
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: "Is the normal player's early rung deficit against the ignoring player (rungs 5-25 paid 0-20% sooner by ignore, E-0113) the forge pull on the Smithy, and does dropping it keep the forge used?"
verdict: "Rejected: without the forge pull the Smithy comes in weeks 15-76 (was 15-32), the first forge at week 78 median (was 41), 26 forges (was 30; one seed none), rungs by week 120 median 43 (was 45; seed 7 36 to 40, five seeds lose 1-5), the early ignore lead unchanged (rung 5 and 10 ratio 0.8), and the currency line fails (seed 2 gold 68%). The Smithy pull is not the early gap."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 58d23e64
---

## Question

E-0113: the ignoring player pays rungs 5-25 sooner (median ratio 0.8-1.0) and only falls behind from rung 30. The normal player's goal list adds `HABITS.forgeWant` 30 to the Smithy's research and build, so it researches and builds a T3 Smithy (12 WP of planks or stone and 400 gold) in weeks 15-32 (ignore: 17-64), and on seed 7 sat 6 weeks goods-walled on it with gold up to 2991 while the ignoring player bought Prestige (rung 20 at week 69 against 36). Materials drop only once the Smithy stands and are rare (first one median week 41). The habit test: `forgeWant` 0 (the Smithy comes when its goods are wanted). Kept if rungs 5-25 come at least as soon as the baseline on the median and rungs by week 120 do not fall, with forging still happening on most seeds (a first forge by week 120 on 6 of 8 seeds). Dropped if forges fall to under half the baseline's or rungs fall.

## Setup

From v5/, AI off, 58d23e64: `DIAG_OUT=../$E/raw/normal-8x120.json npx tsx ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3-bench.ts --seeds 8 --weeks 120 --habits forgeWant=0`; summary `node ../E-0115-b3-baseline-progression-ladder-cadence-morale-and-optional-c/b3.mjs`. Seeds 1-8; the ignoring player already has no forge pull (E-0113's ignore stands).

## Result

Against E-0115 (`b3.mjs`; same seeds, `forgeWant` 0, `keepCaptiveStar` still 2):

| | E-0115 | E-0117 |
|---|---|---|
| Smithy built, by seed | 15 25 23 32 30 19 21 24 | 15 20 40 76 45 49 20 46 |
| forges (first forge, median) | 6 4 5 2 2 2 3 6 = 30 (41) | 6 7 5 1 0 2 2 3 = 26 (78) |
| rungs by week 120 (median) | 52 47 45 41 46 48 36 40 (45) | 52 44 43 41 43 47 40 43 (43) |
| ignore/normal per rung 5/10/15/20/25/30/35/40 | 0.8 0.8 0.9 1.0 1.0 1.2 1.0 1.1 | 0.8 0.8 1.1 0.9 0.9 1.1 1.1 1.2 |
| currency line, top share by seed | yes, 39-52% | NO: 41 68 55 55 45 51 38 57 |
| pile line (longest) | NO: 11, 12 | yes: 6 |

Seed 7, the case that suggested the test, gains 4 rungs; seeds 2, 3, 5, 6 lose 1-3.

## Verdict

The forge pull costs little and keeps the forge in play from about week 40; without it forging halves in time-to-first and the gold wall rises on a seed. HABITS.forgeWant stays 30. The early rung gap is elsewhere.

## Next

E-0120: the captive drop weight (recruit dilution once the pens stand).