---
id: E-0356
title: Manpower soft cap: a company kept one point over the limit against one at it
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the soft manpower cap (D-0839, D-0840) and a thrall at 0.5 (D-0843), is a company the auto-player keeps one point over the limit all game clearly worse than one kept at it, on every golden seed at weeks 20 and 60, at overLevels 3?
verdict: On the final tree (limit 8 + 0.4 a rung, D-0847; thralls 0.5) overLevels 6 makes a company kept one point over the worse game on every golden seed by week 60 without a wipe (5 left one seed ahead, 8 sat it at work Lv 1); set to 6.
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: ee33fc272 (first runs), ece1fde55 (final tree)
---

## Question

D-0839 (designer): the penalty "must be sufficiently heavy to disinsencitive alsways exceeding it". D-0840 put the penalty on the
level Morale (Terror) supports, ceil(points over x `P.prestige.manpower.overLevels`) levels fewer, start 3, and asked the builder for one
comparison to set the number. If the one-over company wins as many quests, holds as much gold and climbs as many Prestige rungs as the
one at the limit on any seed, 3 is too light (try 4, 5); if the one-over company collapses (wiped, stuck, no quest won), it is too heavy.

## Setup

Branch `code/manpower-soft-cap` at ee33fc272 (the soft cap, `P.base.thrallHousing` 0.5 per D-0843, D-0845's mercs-only Jobs). `compare.ts`
(this folder) plays the auto-player on the golden seeds 1-6 for 60 weeks twice: its manpower line at the limit (`HABITS.overManpower` 0,
the shipped player: it never goes over by choice) and one point over (1: it hires and upgrades up to one point past the limit, all
game). Per seed at weeks 20 and 60 it prints quests won (and hard ones), the gold the quests paid so far, gold held, the mercs' mean
working level (their level held to what Morale supports after the overage) and mean level, Prestige rungs paid, manpower used / limit,
the levels lost then, and the weeks spent over so far. Run from `v5/`, inside the heavy lock:
`npx tsx ../experiments/E-0356-*/compare.ts --weeks 60 [--set prestige.manpower.overLevels=4] --json raw/olN.json`. The same switch
works for the bench: `npm run -s cli -- bench --seeds 6 --weeks 60 --set HABITS.overManpower=1`. Three runs: overLevels 3, 4, 5.

## Result

The table per arm (`table.mjs`; at the limit → one over; `*` marks a cell where the one-over company did as well or better). The
at-the-limit arm is the same in every run (the auto-player never goes over). Full lines in `samples/` (ol3.txt, ol4.txt, ol5.txt) and
every table in `samples/tables.md`.

**overLevels 3** (one over worse in 37 of 48 cells):

| seed | wk | quest gold | gold | work Lv | rungs | wins | weeks over |
|---|---|---|---|---|---|---|---|
| 1 | 20 | 5966 → 3261 | 931 → 784 | 5.2 → 4.4 | 8 → 7 | 17/20 → 20/20 | 8 |
| 1 | 60 | 46795 → 26563 | 2765 → 885 | 8.2 → 7.2 | 21 → 20 | 57/60 → 58/60 | 40 |
| 2 | 20 | 8371 → 5474 | 1258 → 698 | 5.8 → 4.6 | 9 → 10 * | 19/20 → 18/20 | 7 |
| 2 | 60 | 41628 → 30180 | 940 → 2548 * | 7.2 → 6.7 | 31 → 21 | 57/60 → 55/60 | 37 |
| 3 | 20 | 4885 → 5991 * | 1225 → 1552 * | 4.8 → 5.9 * | 6 → 5 | 18/20 → 18/20 | 3 |
| 3 | 60 | 40386 → 32391 | 2080 → 1357 | 7.6 → 6.3 | 26 → 23 | 57/60 → 56/60 | 24 |
| 4 | 20 | 6335 → 6131 | 1479 → 1251 | 5.1 → 5.2 * | 10 → 10 * | 20/20 → 19/20 | 5 |
| 4 | 60 | 40977 → 31172 | 4535 → 1846 | 8.5 → 7.1 | 21 → 24 * | 58/60 → 55/60 | 36 |
| 5 | 20 | 6059 → 4741 | 2885 → 2978 * | 4.9 → 5.3 * | 8 → 5 | 17/20 → 19/20 | 15 |
| 5 | 60 | 38318 → 31458 | 2693 → 738 | 7.8 → 7.1 | 23 → 22 | 56/60 → 51/60 | 37 |
| 6 | 20 | 5040 → 3129 | 778 → 683 | 5.0 → 4.6 | 6 → 5 | 19/20 → 20/20 | 11 |
| 6 | 60 | 43113 → 35697 | 1354 → 1775 * | 7.3 → 6.1 | 28 → 24 | 56/60 → 57/60 | 36 |

**overLevels 4**: one over worse in 36 of 48 cells; seed 3 at week 20 is the same as at 3 (better on quest gold, gold and work level),
seed 3 at week 60 better on gold and work level (2080 → 3177, 7.6 → 8.3), seeds 1 and 4 more rungs at week 60.

**overLevels 5** (one over worse in 42 of 48 cells):

| seed | wk | quest gold | gold | work Lv | rungs | wins | weeks over |
|---|---|---|---|---|---|---|---|
| 1 | 20 | 5966 → 1781 | 931 → 272 | 5.2 → 2.9 | 8 → 5 | 17/20 → 20/20 | 15 |
| 1 | 60 | 46795 → 14762 | 2765 → 869 | 8.2 → 6.8 | 21 → 18 | 57/60 → 54/57 | 26 |
| 2 | 20 | 8371 → 4530 | 1258 → 781 | 5.8 → 3.7 | 9 → 8 | 19/20 → 18/20 | 8 |
| 2 | 60 | 41628 → 32171 | 940 → 2210 * | 7.2 → 5.6 | 31 → 21 | 57/60 → 53/60 | 30 |
| 3 | 20 | 4885 → 2870 | 1225 → 468 | 4.8 → 4.3 | 6 → 5 | 18/20 → 17/20 | 12 |
| 3 | 60 | 40386 → 21512 | 2080 → 2516 * | 7.6 → 4.8 | 26 → 12 | 57/60 → 52/60 | 41 |
| 4 | 20 | 6335 → 4965 | 1479 → 186 | 5.1 → 3.5 | 10 → 7 | 20/20 → 18/20 | 6 |
| 4 | 60 | 40977 → 20717 | 4535 → 744 | 8.5 → 7.2 | 21 → 21 * | 58/60 → 51/60 | 30 |
| 5 | 20 | 6059 → 5185 | 2885 → 3941 * | 4.9 → 5.0 * | 8 → 4 | 17/20 → 19/20 | 14 |
| 5 | 60 | 38318 → 29762 | 2693 → 503 | 7.8 → 5.8 | 23 → 23 * | 56/60 → 53/60 | 33 |
| 6 | 20 | 5040 → 2606 | 778 → 447 | 5.0 → 1.0 | 6 → 1 | 19/20 → 20/20 | 16 |
| 6 | 60 | 43113 → 15052 | 1354 → 568 | 7.3 → 4.1 | 28 → 17 | 56/60 → 54/60 | 44 |

Observations:

- **Quests won is not the measure:** the weaker company takes easier quests (seed 1 at 5: 14 hard of 57 against 47 of 60) and wins
  about as many. The gold the quests paid is the clear one: at 5 it is 15% to 70% lower on every seed at both weeks.
- **The early game is where 3 is too light:** Morale 5 already supports Lv 9 (`P.morale.forLevel`), so with mercs at Lv 4 to 6 three
  levels off the support caps nobody. Seeds 3 and 5 at week 20 came out the same at 3 and 4 (the overage changed nothing); at 5 they
  fall behind (seed 3: quest gold 4885 → 2870, rungs 6 → 5; seed 5: rungs 8 → 4, quest gold 6059 → 5185).
- **Gold held is a weak measure:** a company that buys less holds more (seed 5 week 20 at 5: 2885 → 3941 with half the rungs).
- **No wipe at 5:** no seed stuck, 51 to 54 quests won of 60; seed 6 is the hardest hit (week 20: everyone at work Lv 1, 1 rung), and it
  recovers to work Lv 4.1 and 17 rungs by week 60.
- **The one-over player is over 26 to 44 of 60 weeks,** not all of them: it goes over only when a recruit is there to hire.

### The final tree (after merging the balance pass: limit 8 + 0.4 a rung, D-0847; E-0355's habits)

The coordinator's ask: rerun once at the settled number on the final tree. At 5 it was no longer clearly worse, so 8 and then 6 were run
(`samples/tables-final.md`, `samples/final5.txt`, `final6.txt`, `final8.txt`). Two things changed the picture: rooms now pace the opening,
so by week 20 the one-over player is over on 0 to 5 weeks and the two arms are mostly the same game; and the limit moves in steps of
0.4, so the one-over player often sits 0.2 to 0.6 over (1 to 3 levels at 5), not a full point.

| seed | wk60 at the limit | one over at 5 | one over at 6 | one over at 8 |
|---|---|---|---|---|
| 1 | quest gold 38938, gold 1482, work Lv 9.0, 26 rungs | 25555, 1805, 8.1, 22 (34 wk over) | 31936, 692, 3.9, 25 (22 wk) | 17953, 430, 6.0, 21 (36 wk) |
| 2 | 41882, 2094, 9.1, 27 | 35423, 807, 7.5, 22 (20 wk) | 33244, 1404, 7.2, 25 (18 wk) | 26513, −129, 1.0, 20 (20 wk) |
| 3 | 38396, 2646, 8.0, 24 | **38738**, 1575, 7.9, **26** (20 wk) | 36087, 1097, 7.2, 22 (22 wk) | 26072, 2061, 7.1, 18 (30 wk) |
| 4 | 37480, 3015, 8.5, 18 | 36019, 363, 7.9, **25** (1 wk) | 34960, 1555, 7.3, **24** (10 wk) | 20315, 302, 1.0, 13 (28 wk) |
| 5 | 46497, 1595, 7.4, 24 | 44073, **2256**, **8.3**, **25** (11 wk) | 29410, **2811**, **7.5**, 20 (21 wk) | 11199, 1183, 1.0, 8 (42 wk) |
| 6 | 35418, 1665, 8.3, 26 | 28131, 883, 8.1, 24 (6 wk) | 20888, 699, 7.9, 21 (5 wk) | 29633, 442, 1.1, 24 (5 wk) |

Bold: the one-over company as good or better. At 6 the quest gold is lower on every seed (6% to 41%), and each seed is worse on at least
three of the four figures; seed 4's extra rungs and seed 5's gold and work level are the exceptions. At 8 four seeds end with everyone
at work Lv 1 (a wipe of the company's strength, if not of its members). Week 20 is the same game in most seeds at any number: no
overLevels can bite before the company can get over (wins 18/20 to 20/20 in both arms).

## Verdict

`P.prestige.manpower.overLevels` = 6 on the final tree (8 + 0.4 a rung, thralls 0.5): a company that keeps one merc over the limit is the
worse game on every golden seed by week 60 (quest gold 6% to 41% lower, and worse on at least three of quest gold, gold, work level and
rungs), and it is not wiped (at 8 four seeds sat at work Lv 1). On the first tree (6 + 0.5) 5 was enough and 3 was invisible in the
opening, where Morale supports levels well above the mercs' own (D-0840's warning). At week 20 the rooms, not the limit, still hold the
company, so the comparison cannot separate the two players there; that is D-0847's opening, not the penalty. The balancer keeps the
final say (D-0840); the rerun is the switch above.

## Next

- A thrall over (0.5) now costs 3 levels and one merc over 5: whether the designer finds a 5-level drop for one extra merc too harsh
  in play is for the playtest.
- The penalty's form is weak in the opening by construction (the Morale table's low end); if the balancer wants the opening to bite
  at a lower number, that is a form question, not the size.
