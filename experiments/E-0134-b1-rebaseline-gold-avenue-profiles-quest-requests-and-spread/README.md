---
id: E-0134
title: B1 rebaseline: gold avenue profiles quest, requests and spread, seeds 1 to 4 x 120 weeks
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the new baseline, do the all-in quest, all-in requests and spread players (BT-009) all pass balance.md's lines, and what share of gold does each avenue pay?
verdict: "Every profile passes the progress lines; all three fail the currency line on gold (quest 68% on 1 seed, requests 61-73% on 3, spread 60-62% on 1). Speccing into quests pays less than spreading (quest pay 680 against 720 a week, rungs 36-42 against 38-40) since War Room stars harden the foes more than they raise the pay; the requests player earns 58.5 a week at the office (8%) and is level or ahead on rungs."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 1a27da1a
---

## Question

BT-009: speccing into quests or requests, or a little of each, should all work. On the old baseline (E-0109, E-0113) every profile passed the progress lines but quest and requests failed the currency line on gold (62-64%) on 1-2 of 4 seeds, and the office paid 16-66 gold a week (3-7%). What would change the plan: if the requests profile now loses rungs or fails a progress line, the office needs numbers; if every profile passes and the office is still a side income, the avenue question stays the designer's (NOW.md).

## Setup

HEAD 1a27da1a, params untouched, AI off. E-0132's `diag-bench.ts` with `--profile quest|requests|spread`, `--seeds 4 --weeks 120`, run by E-0132's `run.sh`. The spread profile is the default habit set, so its seeds 1-4 should equal E-0132's normal seeds 1-4 (a determinism check).

## Result

HEAD 1a27da1a, seeds 1-4 x 120 weeks per profile, AI off. Printed bench `raw/<profile>-4x120.txt`, summaries `raw/<profile>-4x120.summary.txt`. The spread run equals E-0132's normal seeds 1-4 week for week (gold and rungs identical): the bench is deterministic.

| | quest (War Room 1.25, office 0) | requests (War Room 0, office 1.25) | spread (0.75 / 0.75) |
|---|---|---|---|
| rungs by week 120 (seeds 1-4) | 36 / 39 / 42 / 39 | 42 / 39 / 40 / 40 | 40 / 38 / 38 / 40 |
| gold in a week | 725 (quest pay 680, 94%) | 728 (quest pay 645, 89%; office 58.5, 8%) | 764 (quest pay 720, 94%; office 20.1, 3%) |
| quests by difficulty (taken, won) | easy 137 99%, medium 153 97%, hard 187 97% | easy 116 96%, medium 136 93%, hard 223 94% | easy 109 100%, medium 122 92%, hard 248 93% |
| quest stars (1★ / 2★ / 3★) | 382 / 68 / 27 | 474 / 1 / 0 | 432 / 38 / 9 |
| late (weeks 61-120) mix easy / medium / hard | 104 / 73 / 61 | 89 / 67 / 81 | 85 / 52 / 102 |
| Contracts Office | 23.8 a week | 59.4 a week (supply 92, loan 25, captive 77, relic 0) | 20.5 a week (supply 39, loan 11, captive 26) |
| currency line (top share by seed) | NO: 68 48 52 50% (seed 1 gold) | NO: 73 44 63 61% (gold, 3 seeds) | NO: 60 46 62 48% |
| other pass lines | all yes | all yes | all yes |
| Drink leaves | 27 (seed 4: 21 in weeks 100-120, the whole veteran roster: top level 14 at week 90, 6 at week 120) | 34 | 63 |
| idle gold (over 2000, goal not short of gold) | 7 of 480 seed-weeks | 2 of 480 | 12 of 480 |
| star-ups / boosts | 110 / 22 | 46 / 15 | 58 / 21 |

The all-in quest player buys War Room stars (20% of its quests at 2★ or 3★), takes easier cards because the stars make the foes harder (×1.1 a star) for 15% more budget a star, and earns less quest gold than the spread player (680 against 720 a week) for no more rungs. The requests player earns 3x the spread player's office gold (58.5 a week, 8% of income) and is level or ahead on rungs.

## Verdict

BT-009 half holds: requests is a working spec (a side income that costs no rungs), quests is not (the stars it buys make quests riskier for too little pay, so the player retreats to easy). The lever is the star's pay against its threat (E-0132 plan P8). The currency line fails on gold in every profile; the Drink-leave bug (E-0132 plan P1) is in every profile too, so recheck after it. No decision.

## Next

Re-run the three profiles after P1 (the Drink habit) and P8 (quest star pay).
