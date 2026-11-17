---
id: E-0367
title: Quick bench of the Inn's free notices (D-0939) and squad 3 by the War Room upgrade (D-0940)
date: 2026-11-17          # the day it started
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the Wanted notice a free Probably lean and squad 3 opened by the War Room's Squads of three upgrade, when does squad 3 open, what do the Inn's named-skill recruits hold, and do rungs, gold and quest wins stay near the base?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0946, D-0947]
commit:                   # the commit or tag of the code it ran on, if any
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

## Result

(pending)

## Verdict

(pending)
