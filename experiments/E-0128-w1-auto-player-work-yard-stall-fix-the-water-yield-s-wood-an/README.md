---
id: E-0128
title: W1 auto-player Work Yard stall fix: the water yield's wood and gold kept, 50 seeds x 40 weeks before and after
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a policy-only fix (keep the water yield's wood and gold, a buyable maker before a stall bundle) end the opening's Work Yard stall, so no merc leaves over Drink or Food, without moving the win rate?
verdict: Yes for Drink, nearly for Food. On seeds 1 to 50 x 40 weeks (the final W1 tree) the water yield after week 6 falls from 7 seeds to 0, Drink leaves from 18 (5 seeds) to 0, Food leaves from 21 (2 seeds) to 1 (seed 10, week 11, a wood-starved opening); bench seeds 1 to 4 win 91% (143/158) as before. The original policy-winter bound is back.
decisions: [D-0469, D-0470]
commit: 1363718b (before); 8797729e (first after, samples/after-8797729e.jsonl); after = 6b157384 + the W1 review-2 fix, the commit that last changed samples/after.jsonl
---

## Question

E-0126 found the auto-player's opening stall (the Work Yard left with no Laborer, wood at 0, the water yield's 1 WP of wood unpaid, Water out, mercs leaving on the Thirsty ladder) and relaxed `test/policy-winter.test.ts`. A sensible player always buys the yield (or water) before the starting Water runs out, and players hate replacing units (D-0468), so the auto-player should never lose a merc this way. If the original bound (every seed 1 to 6 by week 6, at most 4 Drink leaves) still failed with a sensible policy, the bound would be the thing to change.

## Setup

- Policy only (`v5/src/cli/policy.ts`, D-0469); no `params.ts` or engine change.
- `sweep.mts <v5 root> 1 50 40` (this folder): AI off, in memory (no save files), one process at a time: `newGame({ seed })` then `autoPick` to week 41; per seed the water yield's week, wood under 0.05 at a week's start through week 8, wood under the yield's 1 unit before the yield is bought (through week 8), Drink and Food leaves by week 12 and 40, final gold and mercs. `sum.py` tallies. Before: `git archive` of HEAD 1363718b's `v5/src` in the scratchpad; after: the final W1 tree (D-0470). Rows in `samples/` (`after-8797729e.jsonl`: D-0469's first measurement, before the two review fixes).
- `cli bench --seeds 4 --weeks 40` on the W1 tree (E-0126's comparison).
- The regression tests run against the old policy (HEAD's `policy.ts` copied in for one vitest run, then restored).

## Result

| seeds 1 to 50, 40 weeks | before (1363718b) | after (final W1, D-0470) |
|---|---|---|
| water yield after week 6 | 7 seeds: 3 (wk 8), 5 (12), 9 (11), 13 (12), 22 (8), 49 (7), 50 (8) | 0 |
| seeds 1 to 6: water yield's week | 2, 6, 8, 2, 12, 3 | 2, 3, 4, 2, 6, 3 |
| Drink leaves (all by week 12) | 18 on 5 seeds: 3 (2), 5 (6), 13 (6), 36 (3), 50 (1) | 0 |
| Food leaves by week 40 | 21 on 2 seeds: 10 (3), 19 (18) | 1: seed 10 (week 11) |
| wood under 1 unit before the yield (wk 1 to 8) | 9 seeds: 2, 3, 5, 9, 14, 22, 45, 49, 50 | 0 |
| wood at 0 at a week's start, wk 1 to 8 (any time) | 17 seeds | 9 seeds (4, 14, 16, 21, 26, 31, 40, 44, 46), all after the yield |
| week 41 medians: gold, mercs | 1040, 13 | 1076.5, 13 |

Bench, seeds 1 to 4 x 40 weeks (after, final W1): quests won 36/40, 37/40, 36/40, 34/38 = 91% (143/158; E-0126 after: 91%, 139/153); easy / medium / hard 95% / 87% / 91%; left over Food 0, over Drink 0; week 40 medians mercs 13, gold 720, upgrades 57, rungs 14 (E-0126 after: 13, 720, 35, 12).

The first measurement (8797729e, D-0469) read 0 Food leaves, wood at 0 on 11 seeds and the bench at 91% (144/159). The two review fixes after it (the slot copy keeps no Drink gold for itself; one gold rule for `buyAct` and `rationAct`, D-0470) moved seed 10's opening: the slot copy came in week 5 with the Farm and the Mess Hall, the gold ran to 9, and then wood (1 to 2 units, two Laborers splitting wood and water) held back the Market, the Hunter's Lodge and the Farm's slot copy through the halt while gold piled to 600; vegetables stayed near 0 and one merc left over Food in week 11. The review-2 fix alone changes nothing on seed 10 (the same row at 6b157384).

What each seed showed (traces, scratch): seed 5's Work Yard ranked 75 (wood) or 90 (the goal's maker) under the Mess Hall's Server 97 and the Library 98 with three home hands, so it stood empty weeks 3 to 9; seed 3's Mess Hall build and the Market (tagged as linen's maker) spent the yield's gold, then the wood; seed 13 paid 100 gold for 5 vegetables in week 3 with the Farm's research free, and the 60-gold yield waited to week 8; seed 10 bought the Work Yard's slot copy with the Farm's gold. Each matches one habit of D-0469.

The old policy fails the restored Drink test (seed 3: yield week 8) and both regression tests (weeks ended with no Laborer before the yield: seed 3 [2, 3, 7], seed 5 [3, 4, 5, 6, 7, 8]); the final W1 policy passes the full suite (36 files, 577 tests).

## Verdict

The stall was the auto-player's order, not the game: keep the wood the first Drink maker costs coming, keep the leave makers' gold from Morale-only buys, and buy a maker before a stall bundle. The original bound holds with room (seeds 1 to 6 by week 6, 0 Drink leaves); no merc left over Drink on 50 seeds, and one over Food (seed 10, the opening's wood).

## Next

Wood still runs to 0 in the opening on 9 of 50 seeds once the yield is bought (the Laborers split wood and water while the builds take wood); it slows builds, and on seed 10 it held back every Food source (the Market, the Hunter's Lodge, the Farm's slot copy) long enough for one merc to leave over Food in week 11. For the balance pass or a follow-up policy stage: wood for the Food ration's next source while Food runs short.
