---
id: E-0138
title: B2 a star's risk: starFoeFactor 1.05 with budgetPerStar 0.3 and richer star drops (quest and spread profiles, seeds 1-4 x 120)
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With a War Room star costing a quarter level of foe strength (starFoeFactor 1.1 to 1.05) and paying +30% budget (0.3) plus richer drops (half-star odds +0.3 a quest star, second +0.15 a star) and star odds 0.2 a tier step, does the all-in quest player earn at least the spread player's quest gold for no fewer rungs, and do 2-star+ tickets reach a visible late share?
verdict: "Yes for the spec, not for spread: with a star at x1.05 the all-in quest player earns 803 quest gold a week (base 683) against spread's 737 and pays 167 rungs over 4 seeds (base 161), easy cards late 29% (was 52%), 2-star+ tickets late 6%; but spread falls to 157 rungs (base 164; seed 1 40 to 34) and pays less than with S (737 against 841, budget 0.3 against 0.4); deaths 17 per 4 seeds (base 10). Confirm the hybrid S3 (budget 0.4 with x1.05) on 8 seeds."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0136: a richer star alone (budget 0.4) pays both players more but the quest spec stays under spread (730 against 841 a week), because each star still hardens every card by about half a level and the all-in player's hard cards fall under its take line. quests.md's star is "about x1.1 (v4)"; balance.md writes g(L) x 1.1^(star-1): a number. If the quest player still earns under spread's quest gold, or loses rungs, the War Room spec is a design question (what a star should be: risk or reward) for the designer. If spread's idle gold rises over 5% of seed-weeks or deaths per 100 weeks pass 3, the reward is too rich.

## Setup

E-0135's tree (boostFreePayback 0), E-0132's `diag-bench.ts`, AI off, seeds 1-4 x 120, `--profile quest` and `--profile spread`, `--set quest.starFoeFactor=1.05,quest.budgetPerStar=0.3,quest.dropHalfStar.perStar=0.3,quest.dropHalfStar.second=0.15,quest.warRoomStarPerTier=0.2` (S'). Baselines: E-0136 (quest base, quest S, spread S) and E-0135 seeds 1-4.

## Result

Seeds 1-4 x 120 (`raw/quest-S2.*`, `raw/spread-S2.*`); S = E-0136's package (budget 0.4, x1.1).

| metric | quest base | quest S | quest S2 | spread base | spread S | spread S2 |
|---|---|---|---|---|---|---|
| quest pay a week | 683 | 730 | 803 | 728 | 841 | 737 |
| rungs by week 120 (sum) | 36 38 42 45 (161) | 36 40 44 37 (157) | 39 38 47 43 (167) | 40 41 41 42 (164) | 38 39 43 43 (163) | 34 40 40 43 (157) |
| currency top share | 68 47 55 44% | 57 50 51 58% | 63 47 54 49% (NO) | 60 43 48 58% (NO) | 60 53 50 50% (NO) | 55 54 47 45% (yes) |
| quest stars 2/3★, wk 91-120 | 22/8% | 26/24% | 23/34% | 15/3% | 24/7% | 23/8% |
| easy share, wk 61-90 / 91-120 | 41/52% | 24/47% | 29/29% | 35/26% | 15/26% | 45/28% |
| tickets 1.5★+ / 2★+, wk 91-120 | 6/1% | 10/4% | 15/6% | 4/0% | 7/2% | 11/6% |
| paid by quest star 1/2/3★ | 625/893/1025 | 558/1062/1193 | 593/1132/1386 | 710/929/926 | 756/1294/1427 | 673/1050/1370 |
| idle gold | 2% | 1% | 2% | 1% | 2% | 2% |
| deaths (4 seeds) | 6 | 11 | 14 | 10 | 14 | 17 |

Quest S2's seed 1 walls on gold 63% (Mess Hall Tier 4 13 weeks). Spread S2 boosts 2/5/22/9 copies (seed 3 3,685 g).

## Verdict

The star's risk was what kept the quest spec under spread: at x1.05 the War Room's stars no longer push the hard card out of reach, so speccing into quests out-earns spreading and its tickets rise (2★+ 1% to 6% late, 1.5★+ 6% to 15%). The smaller budget step (0.3) and richer drops (the ticket's value comes out of the gold) took spread's gold back below S. Four seeds are noisy (a seed moves ±6 rungs between runs of nearby numbers); the candidate S3 = budget 0.4 + x1.05 + S2's drops and War Room odds goes to the 8-seed confirm (E-0139).

## Next

E-0139: S3 on the normal player seeds 1-8 x 120 and the quest profile seeds 1-4.
