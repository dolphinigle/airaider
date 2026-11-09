---
id: E-0128
title: W1 auto-player Work Yard stall fix: the water yield's wood and gold kept, 50 seeds x 40 weeks before and after
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a policy-only fix (keep the water yield's wood and gold, a buyable maker before a stall bundle) end the opening's Work Yard stall, so no merc leaves over Drink or Food, without moving the win rate?
verdict: Yes. On seeds 1 to 50 x 40 weeks (the W1 review-3 tree, D-0471) the water yield after week 6 falls from 7 seeds to 0, Drink leaves from 18 (5 seeds) to 0, Food leaves from 21 (2 seeds) to 0 (D-0470's tree lost 1 on seed 10: its round-2 habit change moved seed 10, and the pinch's next source was unprotected); bench seeds 1 to 4 win 93% (149/160). The cost is Morale: the Mess Hall's median week moves from 4 to 8. The original policy-winter bound is back.
decisions: [D-0469, D-0470, D-0471]
commit: 1363718b (before); 8797729e (first after, samples/after-8797729e.jsonl); c663779e (D-0470, samples/after-c663779e.jsonl); after = the W1 review-3 fix (D-0471), the commit that last changed samples/after.jsonl
---

## Question

E-0126 found the auto-player's opening stall (the Work Yard left with no Laborer, wood at 0, the water yield's 1 WP of wood unpaid, Water out, mercs leaving on the Thirsty ladder) and relaxed `test/policy-winter.test.ts`. A sensible player always buys the yield (or water) before the starting Water runs out, and players hate replacing units (D-0468), so the auto-player should never lose a merc this way. If the original bound (every seed 1 to 6 by week 6, at most 4 Drink leaves) still failed with a sensible policy, the bound would be the thing to change.

## Setup

- Policy only (`v5/src/cli/policy.ts`, D-0469); no `params.ts` or engine change.
- `sweep.mts <v5 root> 1 50 40` (this folder): AI off, in memory (no save files), one process at a time: `newGame({ seed })` then `autoPick` to week 41; per seed the water yield's week, wood under 0.05 at a week's start through week 8, wood under the yield's 1 unit before the yield is bought (through week 8), Drink and Food leaves by week 12 and 40, final gold and mercs. `sum.py` tallies. Before: `git archive` of HEAD 1363718b's `v5/src` in the scratchpad; after: the W1 review-3 tree (D-0471). Rows in `samples/` (`after-8797729e.jsonl`: D-0469's first measurement, before the review fixes; `after-c663779e.jsonl`: D-0470's tree).
- `cli bench --seeds 4 --weeks 40` on the W1 tree (E-0126's comparison).
- The regression tests run against the old policy (HEAD's `policy.ts` copied in for one vitest run, then restored).

## Result

| seeds 1 to 50, 40 weeks | before (1363718b) | D-0470 (c663779e) | after (review 3, D-0471) |
|---|---|---|---|
| water yield after week 6 | 7 seeds: 3 (wk 8), 5 (12), 9 (11), 13 (12), 22 (8), 49 (7), 50 (8) | 0 | 0 |
| seeds 1 to 6: water yield's week | 2, 6, 8, 2, 12, 3 | 2, 3, 4, 2, 6, 3 | 2, 3, 4, 2, 6, 3 |
| Drink leaves (all by week 12) | 18 on 5 seeds: 3 (2), 5 (6), 13 (6), 36 (3), 50 (1) | 0 | 0 |
| Food leaves by week 40 | 21 on 2 seeds: 10 (3), 19 (18) | 1: seed 10 (week 11) | 0 |
| wood under 1 unit before the yield (wk 1 to 8) | 9 seeds: 2, 3, 5, 9, 14, 22, 45, 49, 50 | 0 | 0 |
| wood at 0 at a week's start, wk 1 to 8 (any time) | 17 seeds | 9 seeds (4, 14, 16, 21, 26, 31, 40, 44, 46), all after the yield | 7 seeds (11, 14, 16, 17, 40, 44, 46), all after the yield |
| week 41 medians: gold, mercs | 1040, 13 | 1076.5, 13 | 990, 13 |
| Mess Hall built (seeds 1 to 50, to week 16): median week; after week 8; unbuilt at 16 | | 4; 7 seeds; 1 | 8; 24 seeds; 3 |
| Market built by week 16 | | 40 seeds | 38 seeds |

Bench, seeds 1 to 4 x 40 weeks (D-0470's tree, c663779e): quests won 36/40, 37/40, 36/40, 34/38 = 91% (143/158; E-0126 after: 91%, 139/153); easy / medium / hard 95% / 87% / 91%; left over Food 0, over Drink 0; week 40 medians mercs 13, gold 720, upgrades 57, rungs 14 (E-0126 after: 13, 720, 35, 12). After (review 3, D-0471): quests won 37/40, 39/40, 37/40, 36/40 = 93% (149/160); easy / medium / hard 100% / 92% / 92%; left over Food 0, over Drink 0; week 40 medians mercs 12, gold 1190, upgrades 63, rungs 13.

The first measurement (8797729e, D-0469) read 0 Food leaves, wood at 0 on 11 seeds and the bench at 91% (144/159). The two review fixes after it (the slot copy keeps no Drink gold for itself; one gold rule for `buyAct` and `rationAct`, D-0470) moved seed 10's opening: the slot copy came in week 5 with the Farm and the Mess Hall, the gold ran to 9, and then wood (1 to 2 units, two Laborers splitting wood and water) held back the Market, the Hunter's Lodge and the Farm's slot copy through the halt while gold piled to 600; vegetables stayed near 0 and one merc left over Food in week 11. The review-2 fix alone changes nothing on seed 10 (the same row at 6b157384). D-0470 called this a gap in the opening's wood economy. The third W1 review showed it was in the habits: the round-2 change moved seed 10, and once the Farm and the water yield stood, nothing kept the gold and goods of the source D-0426's pinch puts first (the Market, or a pinched good's maker's slot copy). On D-0470's tree, a week-8 room took 1.25 of the 1.98 wood when the Market lacked 0.02.

Review 3 (D-0471 item 4): while a Food or Drink good is in a pinch, the pinch's cheapest next source keeps its goods from every buy but leave sources and rooms, and its gold while it lacks no goods. Seed 10 then loses no merc through week 40. Two variants lost. Goods only, no gold: 0 Food leaves and the Mess Hall's median week still 4 (12 seeds after week 8), but 4 Drink leaves after week 12 (seeds 26 and 30; on seed 26 one Laborer, wood at 0 from week 19, the slot copy unpaid). Rooms held back too: 7 Drink leaves (seeds 5 and 17; short of hands, the Library empty, Prestige fell and dimmed the water yield). The Mess Hall and Market rows come from a separate run of seeds 1 to 50 to week 16 (`mh.mts`, this folder): HEAD c663779e against the review-3 tree.

What each seed showed (traces, scratch): seed 5's Work Yard ranked 75 (wood) or 90 (the goal's maker) under the Mess Hall's Server 97 and the Library 98 with three home hands, so it stood empty weeks 3 to 9; seed 3's Mess Hall build and the Market (tagged as linen's maker) spent the yield's gold, then the wood; seed 13 paid 100 gold for 5 vegetables in week 3 with the Farm's research free, and the 60-gold yield waited to week 8; seed 10 bought the Work Yard's slot copy with the Farm's gold. Each matches one habit of D-0469.

The old policy fails the restored Drink test (seed 3: yield week 8) and both regression tests (weeks ended with no Laborer before the yield: seed 3 [2, 3, 7], seed 5 [3, 4, 5, 6, 7, 8]); the final W1 policy passes the full suite (36 files, 577 tests). The review-3 policy passes the full suite (36 files, 578 tests); its new seed-10 test fails on D-0470's policy (one hunger leave).

## Verdict

The stall was the auto-player's order, not the game: keep the wood the first Drink maker costs coming, keep the leave makers' gold from Morale-only buys, and buy a maker before a stall bundle. The original bound holds with room (seeds 1 to 6 by week 6, 0 Drink leaves). With review 3's habit (the pinch's next source keeps its gold and goods, D-0471), no merc leaves over Drink or Food on 50 seeds. The price is Morale: the Mess Hall waits behind the pinch's source more often, with its median week moving from 4 to 8.

## Next

Wood still runs to 0 in the opening on 7 of 50 seeds once the yield is bought (the Laborers split wood and water while the builds take wood), and it slows builds. The Market still waits on wood on several seeds: 38 of 50 have it by week 16, against 40 before. A single Laborer can stall wood at 0 when the Work Yard's slot copy costs wood (seed 26 in the goods-only variant). The Mess Hall's later week (Morale) is the habit's cost, for the balance pass to weigh.
