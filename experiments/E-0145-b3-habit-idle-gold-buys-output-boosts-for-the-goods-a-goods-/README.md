---
id: E-0145
title: B3 habit: idle gold buys output boosts for the goods a goods-walled goal lacks (boostWallWeeks 120), normal and ignore, seeds 1-8 x 120
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: When the goal waits on goods alone and gold sits idle, does a player habit of buying an output boost on a maker of the missing goods (payback within 120 weeks, gold past the goal's kept) cut idle gold (normal 7%, ignore 15% after E-0144's opening) without costing rungs?
verdict: "No: the habit fired on 2 of 8 seeds only (seeds 1-5 and 7 played identically to E-0144), idle gold stayed 7% (65 against 63 seed-weeks), rungs 354 against 347 (seed 6 +5, seed 8 -3); the walled goods are the Tier 3/4 cost-rung materials whose makers are not boostable at a 120-week payback or made nothing last week. Reverted; the ignoring run was stopped. Who left (new log): 82 dismissals, all but one Lv 1-5 recruits within 0-15 weeks of hire; the 10 starters lost were 6 deaths of Lv 10-14 veterans on hard quests and 4 early dismissals (E-0146)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0144's opening lifted the normal player's rungs (sum 347 against 328) and quest pay (1,030 against 799 a week) but idle gold (over 2000, goal not short of gold) rose from 2% to 7% of seed-weeks (ignore 15%), almost all while the goal (Tier 3/4 steps) waits on cost-rung goods the Market does not stock. The boost habit buys only what pays back in gold within 30 weeks, so it never boosts the good the goal is waiting on unless that good is cheap to boost. A sensible player who waits on iron and holds 3,000 idle gold buys more iron output. This is a habit (policy.ts `HABITS.boostWallWeeks`, default 0 = off), not a number: the boost curve (D-0476) is unchanged. Keep it if idle gold falls to 4% or less (normal) and falls on the ignoring player too, rungs by week 120 do not fall on the median (and no seed by more than 4), every pass line the control passed still passes, and BT-011's bound (E-0144) still holds. Drop it if it costs rungs (E-0137: boosts bought from the goal's gold cost rungs). Findings touched: E-0132/E-0137 (boosts as the leftover sink; buying them from the goal's gold costs rungs), E-0140-E-0142 (late gold, cheaper boosts did not fix it).

## Setup

HEAD 2bdd0986 + the default-off habit in v5/src/cli/policy.ts (`boostWallWeeks`), AI off, `../E-0144-…/diag-bench2.ts` (E-0135's diag bench plus who left: level, starter, weeks on the roster, unit star). `HABITS_SET='{"boostWallWeeks":120}'`, `--set start.stock.wood=16,start.gold=100,prestige.ladder.first=30` (E-0144's O), normal and `--ignore`, seeds 1-8 x 120 (run.sh, serial). Controls: E-0144 normal-O and ignore-O.

## Result

`raw/normal-O-wall.{txt,json,summary.txt}` (the ignoring run was stopped after the normal one read flat).

| metric | E-0144 normal-O | wall habit 120 |
|---|---|---|
| rungs by week 120 | 40 44 42 46 43 45 39 48 (347) | 40 44 42 46 43 50 39 45 (349) |
| idle gold (>2000, goal not short of gold) | 63 of 960 (7%) | 65 (7%) |
| boosts copies by seed | 2 0 1 8 4 8 8 11 | 2 0 1 8 4 20 8 9 |
| currency top share | 48-58% | 44-58% |
| deaths | 24 | 27 |

Seeds 1-5 and 7 are identical to E-0144 week by week (the habit never fired there). The idle weeks wait on Tier 3/4 steps short of planks, stone, iron or clay (`P.base.costMaterials`).

Who left (diag-bench2's new log, this run): dismissals 82 (9 10 13 9 11 11 12 7 by seed), all but one a Lv 1-5 recruit 0-15 weeks after hire, one Lv 8 after 38 weeks; deaths 27, every one a Lv 7-16 merc; the starting roster lost 10 of 24: 6 deaths (Lv 10-14) and 4 dismissals.

## Verdict

Rejected and reverted (no habit kept): idle gold behind goods walls is not a boost-pricing habit; it stays the late-gold-sink designer question (NOW.md), now reached before week 120 because D-0478's opening runs richer. BT-012's real loss is deaths of veterans on hard quests, not dismissals: E-0146 tests a death-aware chooser.

## Next

E-0146: deathCost 3 (a chooser that prices a shown death).
