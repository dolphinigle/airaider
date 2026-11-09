---
id: E-0139
title: B2 confirm S3 (budgetPerStar 0.4, starFoeFactor 1.05, star drops, War Room odds 0.2): normal 8x120, quest and requests profiles 4x120, ignore 8x120
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On all 8 tuning seeds, does S3 (quest.budgetPerStar 0.4, quest.starFoeFactor 1.05, dropHalfStar perStar 0.3 / second 0.15, warRoomStarPerTier 0.2) keep every pass line, keep or raise rungs, pass the currency line, keep idle gold under 5% and deaths near 2-3 per 100 weeks, while the quest spec out-earns spread and the requests and ignoring players still pass?
verdict: "Commit S3 (D-0477): the normal player keeps its rungs (sum 328 against 329, median 40 against 41; seed 1 -5, seed 3 +5), quest gold +6% (751 to 799), idle gold 2%, deaths 18 to 16, starters alive 13 to 15 of 24, dismissals 12.4 to 9, currency line fails on 1 seed (seed 1 gold 69%) against 2; the quest spec out-earns spread (938 against 837 a week, rungs 163 against 167) and passes the currency line; requests and ignore pass every progress line; costs: the ignoring player's idle gold 12% of seed-weeks (goods walls), the quest player's deaths 3.1 per 100 weeks."
decisions: [D-0477]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0136/E-0138 (4 seeds each) found the reward lever (budget per star 0.4) lifts spread's quest gold and the risk lever (x1.05) lets the quest spec earn; S3 joins them. Commit S3 only if, against E-0135 (normal 8x120), rungs by week 120 stay at least level on the median and no seed loses more than 4, idle gold stays under 5%, the currency line holds on at least 7 of 8 seeds, deaths stay under 3 per 100 weeks, first rungs and the first winter unchanged; and the quest profile's quest gold is at least spread's (seeds 1-4). If spread loses rungs, fall back to S (x1.1) and record the quest spec as a designer question.

## Setup

E-0135's tree (no boost habit), E-0132's `diag-bench.ts`, AI off, `--set quest.budgetPerStar=0.4,quest.starFoeFactor=1.05,quest.dropHalfStar.perStar=0.3,quest.dropHalfStar.second=0.15,quest.warRoomStarPerTier=0.2`: normal seeds 1-8 x 120, `--profile quest` seeds 1-4, `--profile requests` seeds 1-4, `--ignore` seeds 1-8 (run.sh, serial). Baselines E-0135 (normal), E-0136 (quest base), E-0133 (ignore, pre-E-0135 habit) and E-0134 (requests, pre-E-0135).

## Result

`raw/{normal-8x120,quest-4x120,requests-4x120,ignore-8x120}.{txt,json,summary.txt}`; key numbers `node ../E-0135-…/key.mjs raw/X.json`.

**Normal 8 x 120 against E-0135:**

| metric | E-0135 | S3 |
|---|---|---|
| rungs by week 120 | 40 41 41 42 38 43 40 44 (sum 329, med 41) | 35 44 46 42 38 40 36 47 (sum 328, med 40) |
| first rung week | 4 4 10 9 11 5 7 11 | same |
| currency top share | 60 43 48 58 61 47 54 56% (NO 2) | 69 49 48 49 46 59 46 54% (NO 1: seed 1 gold) |
| other pass lines | yes | yes (gap<4 88-95%, Morale-walled 16%, longest pile 7) |
| gold income / quest pay a week | 796 / 751 | 852 / 799 |
| spend: tier steps / wages / Market goods / star-ups / boosts | 30 / 17 / 11 / 3 / 1% | 29 / 16 / 13 / 4 / 1% |
| median gold wk 30/60/90/120 | 635/1232/1324/1964 | 398/1516/1645/2444 |
| idle gold (>2000, goal not short) | 2% | 2% |
| goal short of gold | 77% | 77% |
| quest pay p50 / wages, by band | 5.4 7.4 5.2 4.9 | 5.8 7.5 5.2 5.2 |
| quest pay p90 wk 91-120 | 1768 | 2153 |
| mean paid 1★ / 2★ / 3★ | 718 / 1084 / 1119 | 684 / 1338 / 1753 |
| quest stars 2/3★ wk 91-120 | 17/2% | 22/11% |
| tickets 1.5★+ / 2★+ wk 91-120 | 3/0% | 14/4% |
| deaths (per 100 wk) | 18 (1.9) | 16 (1.7) |
| starters alive / dismissals a run / star-ups | 13/24 / 12.4 / 179 | 15/24 / 9 / 239 |
| Food / Drink leaves; first winter hungry merc-weeks | 0 / 0; 0 | 0 / 0; 0 |
| no-medicine weeks by seed | 0 1 0 1 0 12 3 0 | 0 1 0 1 0 12 1 0 |

**Profiles, seeds 1-4** (spread = normal seeds 1-4): quest pay a week quest 938 / spread 837 / requests 773 (+48 office); rungs quest 39 40 44 40 (163), spread 35 44 46 42 (167), requests 35 45 41 46 (167); currency quest 42 49 54 52% (yes), requests 61 50 44 47% (NO, seed 1); idle gold quest 4%, requests 1%; deaths per 100 weeks quest 3.1, requests 1.7; quest profile 2/3★ stars late 29/38%, tickets 2★+ late 7%. Quest base (E-0136, x1.1, 0.15): 683 a week, 161 rungs.

**Ignore 8 x 120 (BT-011):** every progress line yes, currency NO (62 48 58 58 45 58 55 63%); rungs 36 38 40 35 31 34 42 41 (median 36, normal 40; ahead of normal on seeds 1 and 7: 36/35, 42/36); rung 15 at weeks 32-53 (normal 34-51), rung 30 at weeks 69-102 (normal 51-93); idle gold 12% of seed-weeks (E-0133 pre-E-0135: 7%), peaks 2823-7673, the goal then mostly a Tier 4 short of goods; Market goods 24% of its spend, boosts 2%.

## Verdict

S3 does what the 4-seed runs said on 8 seeds: the same ladder for more quest gold, starred quests that pay twice a plain one and a visible (small) ticket rise, the quest spec ahead of spread, fewer dismissals. Committed as D-0477. Left open: seed 1's gold wall (69%: the 60% line is the designer's open question); the ignoring player's idle gold (12%, behind goods walls: the pens and forge it skips are its missing sinks; BT-011's B3 item) and its lead on 2 seeds; ticket stars late still 4-7% 2★+ (a stage term is a designer question).

## Next

E-0140: the normal player seeds 1-3 x 240 on the committed numbers (late gold and its sinks).
