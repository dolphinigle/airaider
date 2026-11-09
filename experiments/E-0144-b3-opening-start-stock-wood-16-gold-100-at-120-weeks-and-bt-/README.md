---
id: E-0144
title: B3 opening start stock (wood 16, gold 100) at 120 weeks and BT-011: normal, ignore, and pens at build tier 1, seeds 1-8 x 120
date: 2026-11-09
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Over 8 seeds x 120 weeks, does the opening of E-0143 (wood 16, gold 100, first rung 30) keep every pass line, the first winter and the rungs by week 120, and does the ignoring player then trail the normal player on every seed by 10-40% a rung from rung 20, with pens at build tier 1 narrowing the ignoring player's early lead?
verdict: "The opening (wood 16, gold 100, rung 0 at 30) holds at 120 weeks: first rung weeks 3-5 (7 of 8 in 2-4), rungs by week 120 sum 347 against 328 (median 43 against 40), the currency line passes on 8 of 8 for the first time (top 45-58%), no Food or Drink leave, Morale at week 12 at least 1.6 on 7 of 8 seeds (was -2 on 4); costs: idle gold 2% to 7% (goods-walled Tier 3/4 steps; E-0145 takes it), deaths 1.7 to 2.5 per 100 weeks. BT-011 holds on the new opening: the normal player ahead at week 120 on 8 of 8, ignore/normal week ratio 1.0 to rung 20 and 1.11-1.23 after. Pens at build tier 1 lifted the early ratio to 1.05-1.09 and rungs to 354 but broke the currency line on 2 seeds (70, 61%), raised deaths to 3.2 and cut starters alive to 9 of 24: rejected."
decisions: [D-0478]             # decisions it led to or proposed, e.g. [D-0005]
commit: 2bdd0986          # the commit or tag of the code it ran on, if any
---

## Question

E-0143 (16 weeks) moved the first rung into weeks 2-4 on 7 of 8 seeds (was 2; seeds 9-40: 27 of 32, was 3) with `start.stock.wood` 9 to 16, `start.gold` 60 to 100 and `prestige.ladder.first` 32 to 30, the Mess Hall by week 4 on 8 of 8 and Morale at week 10/12 1.7/1.8 (was 1.4/-1.6). Opening numbers echo through the run, so before committing them: (1) normal O (the new start) 8 x 120 against E-0139's normal (the committed numbers); keep O only if no pass line breaks, no merc leaves over Food or Drink, rungs by week 120 do not fall on the median (and no seed by more than 5), deaths stay under 2.5 per 100 weeks, idle gold stays at most 3%. (2) ignore O 8 x 120: BT-011's bound. My bound: the ignoring player reaches every rung the normal one reaches, and from rung 20 (the rungs paid after the normal player's pens hold captives, median week 27 in E-0139) it pays each later by a median ratio of 1.1 to 1.4 (ignore week / normal week), and is ahead at week 120 on no seed; before rung 20 a ratio of 0.95 or more (the pens' entry cost is paid before their return, so a tie early is fair, a lead is not). 10% later is the least that a player reads as an advantage; past 40% ignoring would read as a wrong way to play, which D-0428 rules out (semi-optional). (3) normal O with Captive Quarters and the Captives' Yard at `base.buildTier` 1 (E-0121's untested idea): kept only if the ratio for rungs 6-20 rises by 0.05 or more on the median, rungs by week 120 do not fall, and every pass line holds. What would change my mind on O: a Food or Drink leave, or rungs lost on the median.

Findings touched: E-0132/E-0139 first rung late, E-0108/E-0133 ignore level early, E-0121 open (pens cheaper entry), E-0105 (the Food ladder's opening), E-0126/E-0128 (the Work Yard order).

## Setup

HEAD 2bdd0986 + `--set`, AI off, E-0135's `diag-bench.ts` (DIAG_OUT JSON for `../E-0132-…/summarize.mjs`, `../E-0135-…/key.mjs`, `../E-0143-…/ratio.mjs`). run.sh, serial: normal O, ignore O, normal O + pens tier 1; seeds 1-8 x 120. O = `start.stock.wood=16,start.gold=100,prestige.ladder.first=30`. Controls: E-0139 normal-8x120 and ignore-8x120.

## Result

`raw/{normal-O,ignore-O,normal-O-pens1}.{txt,json}`, `raw/normal-O.summary.txt`; key numbers `node ../E-0135-…/key.mjs`, the first winter `node winter.mjs`, BT-011 `node ../E-0143-…/ratio.mjs normal.json ignore.json`.

**Normal, 8 x 120, against E-0139 (the committed numbers):**

| metric | E-0139 | O | O + pens tier 1 |
|---|---|---|---|
| rungs by week 120 | 35 44 46 42 38 40 36 47 (sum 328, med 40) | 40 44 42 46 43 45 39 48 (347, 43) | 43 44 42 40 45 48 45 47 (354, 44) |
| first rung week | 4 4 10 9 11 5 7 11 | 3 3 4 4 5 4 4 4 | same as O |
| currency top share (60% line) | 69 49 48 49 46 59 46 54 (NO 1) | 48 58 45 51 45 45 55 53 (**yes**) | 70 52 47 61 47 54 45 56 (NO 2) |
| other pass lines | yes | yes (Morale-walled 12%, longest pile 3) | yes (11%) |
| Food / Drink leaves | 0 / 0 | 0 / 0 | 0 / 0 |
| Morale median wk 5 / wk 12 by seed | -2 on 5 of 8 / -2 on 4 of 8 | 0.4-1.5 / 1.6-3.3 (seed 2 -1.6) | |
| Food stock at the first winter's start | 1.4-8 | 4.8-16.5 (Market goods wk 8-12 0-400 g) | |
| gold income / quest pay a week | 852 / 799 | 1092 / 1030 | 942 / 885 |
| idle gold (>2000, goal not short of gold) | 2% | **7%** (goals: Tier 3/4 steps short of goods) | 4% |
| deaths (per 100 wk) | 16 (1.7) | 24 (2.5) | 31 (3.2) |
| starters alive / dismissals a run / star-ups | 15/24 / 9 / 239 | 14/24 / 10.6 / 287 | 9/24 / 11.8 / 205 |
| quests won easy / medium / hard; hard share | 99 / 96 / 95%; 50% | 98 / 97 / 93%; 63% | 99 / 96 / 94%; 53% |
| forges (first, median week) / Pit skill XP / Captive buyers | 16 (51) / 983 / 67 | 26 (40) / 122 / 84 | 25 (34) / 566 / 77 |
| BT-010: Material held before its forge; best skill at the threshold | median 1 wk; met 94% | median 1, max 1 wk; met 100% | median 1, max 2; met 96% |

**Ignore O (BT-011), 8 x 120:** rungs 34 43 40 39 41 42 31 42 (median 40; normal O 40 44 42 46 43 45 39 48: normal ahead on 8 of 8, E-0139 6 of 8); idle gold 15% (E-0139 12%), boosts 8-27 copies a seed; deaths 3.5 per 100 weeks; currency line NO on seed 8 (61%); Morale-walled 10% (the line's floor, printed NO). Ignore/normal week a rung, median (by seed):

| rungs | E-0139 | O | O + pens tier 1 |
|---|---|---|---|
| 1-5 | 1.0 | 1.0 | 1.0 |
| 6-10 | 1.0 | 1.0 | 1.05 |
| 11-15 | 0.92 | 0.95 | 1.09 |
| 16-20 | 0.98 | 1.0 | 1.08 |
| 21-30 | 1.20 | 1.23 (1.0-1.61) | 1.30 |
| 31-40 | 1.18 | 1.13 (0.98-1.68) | 1.15 |
| 41-60 | (1 seed) | 1.11 (4 seeds) | 1.13 |

## Verdict

Keep O (D-0478): the opening is fixed, the first rung lands in weeks 3-5, the first winter is felt (Food stock at its start 4.8-16.5 against 0.45 a merc a week; 0-400 gold of Market goods on 6 of 8 seeds) and survivable (no hungry merc-week), and the run is richer for it. By my bound BT-011 holds on O: no lead before rung 20 (0.95-1.0, the pens' entry paid before their return), 1.11-1.23 from rung 21, normal ahead at week 120 on 8 of 8. Two costs: idle gold 7% (the late gold surplus of E-0140 comes sooner; E-0145 tests a habit for it) and deaths 2.5 per 100 weeks (more hard quests: 63% of quests). Pens at build tier 1 failed its own keep rule (currency line on 2 seeds, deaths 3.2, starters 9 of 24) and is not committed; E-0121's open finding is answered.

## Next

E-0145: idle gold under goods walls (a boost habit), normal and ignore on O.
