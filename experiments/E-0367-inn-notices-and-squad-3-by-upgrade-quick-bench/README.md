---
id: E-0367
title: Quick bench of the Inn's free notices (D-0939) and squad 3 by the War Room upgrade (D-0940)
date: 2026-11-17          # the day it started
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the Wanted notice a free Probably lean and squad 3 opened by the War Room's Squads of three upgrade, when does squad 3 open, what do the Inn's named-skill recruits hold, and do rungs, gold and quest wins stay near the base?
verdict: Squad 3 opens weeks 14-19 by the upgrade (base 14-23 by Lv 6) once the auto-player buys the War Room's tier-2 step for it; quest wins hold (329 against 338 of 360); rungs at week 120 are 3-5 lower (34/32/34 against 38/37/37), the balancer's to re-read; a named skill is now held 77-81% at a mean of +0.15-0.35★ when held.
decisions: [D-0946, D-0947]
commit: code/inn-leans-squad3 (5f0b3be99 + the War Room tier-2 habit), base f45b62789
---

## Question

D-0939 drops the Wanted notice's price (2 rows lower, the skill at exactly its lowest star, no 3★-minimum skills) and makes the skill a Probably lean. D-0940 moves squad 3 from "the 3rd fighter at Lv 6" to a War Room tier-2 upgrade. Both move the economy: recruits are better and more of the board is squad 3 (or less, if the upgrade comes late). The builder check level is one quick bench. A big drop in rungs or quest wins, or squad 3 opening far later than before, would send it to the balancer before merging.

## Setup

`play.mts` (this folder) plays the CLI auto-player (AI off, default habits) on seeds 1-3 for 120 weeks. It runs once on the branch `code/inn-leans-squad3` and once on its base (`f45b62789`, from `git archive` with node_modules linked). Per seed it prints:
- the week squad 3 opened, the week the Wanted notice was bought and the week Squads of three was bought;
- the Inn recruits made while a skill was named: how many held it, its mean star (a miss counts as 1★) and its mean star when held;
- rungs paid and gold at weeks 60 and 120;
- quests won out of quests run.

Run: `cd v5 && npx tsx ../experiments/E-0367-.../play.mts <v5 root> 3 120 > raw/<name>.txt`, inside the heavy lock.

The auto-player barely uses the Wanted notice (bought weeks 44-84, a skill rarely named), so the Inn's effect is also sampled straight from the engine. `sample.mts` makes 2,000 Inn recruits on one rng stream at Inn output 3, 5 and 7, naming Cooking, Doctor or nothing, on both trees.

## Result

**Auto-player, seeds 1-3 x 120 weeks.** Run 1 (`raw/branch-r1.txt`) used `squad3Want` 84 on the upgrade alone. The War Room's tier-2 step stayed at the 70 of the way-to-Nightmare rule. Seed 3 had 8-9 fighters and gold piling from week 15, but the step waited to week 85. Squad 3 opened in weeks 33 / 24 / 85 and rungs at week 120 were 25 / 39 / 23. Run 2 (`raw/branch.txt`) also scores the step to the upgrade at `squad3Want` while three fighters are fit and the upgrade is not bought.

| | squad 3 opens (wk) | Squads of three (wk) | rungs wk 60 | rungs wk 120 | gold wk 60 / 120 | quests won |
|---|---|---|---|---|---|---|
| base seed 1 | 19 (3rd fighter Lv 6) | - | 23 | 38 | 2837 / 1669 | 111/120 |
| base seed 2 | 23 | - | 24 | 37 | 1505 / 3844 | 113/120 |
| base seed 3 | 14 | - | 25 | 37 | 1085 / 2124 | 114/120 |
| branch seed 1 | 14 | 14 | 21 | 34 | 1258 / 5415 | 115/120 |
| branch seed 2 | 18 | 18 | 22 | 32 | 3546 / 2176 | 110/120 |
| branch seed 3 | 19 | 19 | 20 | 34 | 902 / 1087 | 104/120 |

The Wanted notice was bought in weeks 84 / - / 61 on the branch and 67 / 44 / 70 on the base. The auto-player named a skill for 0-2 recruits a run, too few to read.

**Inn sample** (2,000 recruits each; branch / base):

| Inn output · named | held | mean star (a miss as 1★) | mean when held | best work star |
|---|---|---|---|---|
| 3 · Cooking | 80.2% / 100% | 1.65 / 1.50 | 1.81 / 1.50 | 2.33 / 2.13 |
| 3 · Doctor | 78.1% / 100% | 2.04 / 2.00 | 2.34 / 2.00 | 2.50 / 2.27 |
| 5 · Cooking | 80.7% / 100% | 1.68 / 1.50 | 1.84 / 1.50 | 2.35 / 2.17 |
| 5 · Doctor | 77.7% / 100% | 2.04 / 2.00 | 2.34 / 2.00 | 2.54 / 2.29 |
| 7 · Doctor | 77.3% / 100% | 2.05 / 2.00 | 2.35 / 2.00 | 2.57 / 2.36 |
| 5 · none | - | - | - | 2.38 / 2.38 |

"Held" is above 75% because the deal sometimes brings the skill anyway. With nothing named, the two trees deal the same recruits.

## Verdict

D-0939 works as ruled. A named skill misses about 1 time in 5. When held it is about a third of a star better than D-0712's lowest star, and the recruit's best work skill is about 0.2★ better (no row penalty). D-0940 opens squad 3 as early as the Lv 6 rule did, once the auto-player wants the War Room's tier-2 step. Quest wins hold. Rungs at week 120 are 3-5 lower on all three seeds (rungs at week 60 are 1-5 lower). This is the balancer's to re-read with quest pay and the world level, as D-0940 says.
