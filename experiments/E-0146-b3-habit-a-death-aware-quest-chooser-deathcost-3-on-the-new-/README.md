---
id: E-0146
title: B3 habit: a death-aware quest chooser (deathCost 3) on the new opening, normal and ignore, seeds 1-8 x 120 (BT-012: starters die on hard quests)
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the new opening (D-0478), where gold now idles (7%) and deaths reach 2.5-2.8 per 100 weeks, does a quest chooser that prices a shown death at 3 easy budgets (HABITS.deathCost 3) keep the starting roster alive (BT-012) and cut idle gold without losing rungs?
verdict: "No: deathCost 3 cuts deaths 24 to 16 (2.5 to 1.7 per 100 weeks) and idle gold 7% to 4%, but the starting roster alive stays 14 of 24 (starter deaths 6 to 5), rungs fall 347 to 339 (seed 4 -7, median 43 to 42), quest pay 1,030 to 890 a week and seed 7 walls on gold 62%; not kept (deathCost stays 0), the ignoring run was stopped. Deaths are still the price of hard quests on the new baseline (E-0119 holds)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0145's who-left log (diag-bench2) shows that units are not replaced by dismissal on this baseline: 82 dismissals over 8 seeds x 120, all but one a Lv 1-5 recruit within 0-15 weeks of hire (rookie churn), one Lv 8 veteran; the starting roster is lost to deaths: 27 deaths, every one a Lv 7-16 veteran on a won or wiped hard quest, 6 of them starters (plus 4 starters dismissed early). The auto-player prices a death at 0 (`HABITS.deathCost`); a player who hates replacing units (D-0468) does not. E-0119 (old baseline) found deathCost 3 cut deaths 2.6 to 0.4-0.5 per 100 weeks but cut late quest pay 40% and walled a seed on gold, at a time when gold was the scarce currency; E-0144 now has gold to spare (idle 7%, quest pay 1,030 a week). Keep deathCost 3 if, against E-0144 normal-O: deaths fall by a third or more, starters alive rise, rungs by week 120 do not fall on the median (no seed by more than 4), every pass line holds (the currency line included), and BT-011's bound still holds against the ignoring player with the same habit. Drop if rungs fall or gold walls a seed over 60%. Findings touched: E-0119 (deaths are the price of hard quests, recheck flagged), E-0132 (units replaced), E-0102/E-0107 (bimodal cards, taken win 93-98%).

## Setup

Working tree with D-0478's numbers as defaults (params.ts), AI off, `../E-0144-…/diag-bench2.ts`, `HABITS_SET='{"deathCost":3}'`, normal and `--ignore`, seeds 1-8 x 120 (run.sh, serial). Controls: E-0144 normal-O and ignore-O (the same numbers by --set).

## Result

`raw/normal-d3.{txt,json}` (the ignoring run stopped once the normal one failed its keep rule).

| metric | E-0144 normal-O | deathCost 3 |
|---|---|---|
| rungs by week 120 | 40 44 42 46 43 45 39 48 (347, med 43) | 37 44 42 39 43 47 41 46 (339, med 42) |
| deaths (per 100 wk); of them starters | 24 (2.5); 6 | 16 (1.7); 5 |
| starters alive / dismissals a run | 14/24 / 10.6 | 14/24 / 8.9 |
| quest pay a week; hard share | 1030; 63% | 890; 54% |
| idle gold | 7% | 4% |
| currency top share | 45-58% (yes) | 39-62% (NO: seed 7 62%) |
| quests won easy / medium / hard | 98 / 97 / 93% | 99 / 94 / 94% |

## Verdict

Not kept. A death-aware chooser trades quest pay for lives one for one; it neither keeps more starters (the starters who die are the strongest fighters, sent on the quests that still look safe: cards shown 85-92% won 93-95%) nor holds the ladder. The bench's deaths cluster on hard cards the board reads as near-sure (E-0107, E-0102 bimodal); that is BT-003's open calibration (the bench records the board squad's odds, not the sent squad's), not a habit number.

## Next

None in B3; the B4 held-out re-bench reads deaths and starters alive.
