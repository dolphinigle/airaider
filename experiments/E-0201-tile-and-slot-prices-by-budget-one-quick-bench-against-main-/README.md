---
id: E-0201
title: Tile and slot prices by budget: one quick bench against main (D-0554)
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do D-0554's budgeted tile and slot prices plus D-0555's 2 starting tiles keep the opening and pacing of main, with no gold wall?
verdict: holds: first rung wk 2-3 as main, rungs at 120 97% of main over seeds 1-3 (path noise), no gold wall (deeper than 3 wk 0-12% of gold-walled weeks, line 20%), deaths 1.9 vs 1.7/100wk, first tile bought wk 9 as main; tiles 5-8% of the gold spent (main 6-13%); to the designer's playtest
decisions: [D-0554, D-0555]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0549's tile and slot prices were placeholders (a tile 20 g x 1.25 at every tier, a slot copy x1.5). D-0554 prices them by a paper
budget against the median gold income by week band (the last bench: weeks 1-10 94 g a week, 11-30 283, 31-60 691, 61-90 1044, 91-120
948): tile gold by the building's Build tier (25 / 80 / 200 / 400 g), x1.2 a tile bought; a slot copy x1.8. D-0555 (the designer) starts
every tiled building with 2 tiles instead of 3, so the opening buys its third tile. The bench only catches stalls and walls: would a
later first rung, a deep gold wall in the opening, or tiles and slots eating most of the gold change our minds?

## Setup

Worktree `code/tile-price` on main 3c5806c5 (main's v5 tree unchanged at e23d058d, the baseline commit). Normal player, AI off, inside
the heavy lock.
- The quick bench: `cd v5 && npm run -s cli -- bench --quick --dump raw/new.json > raw/new.txt` and `bench --quick --baseline main >
  raw/base.txt` (seeds 1-2 x 60, then seed 1 x 120).
- Because seed 1 x 120 came out well below main, seeds 2-3 x 120 for both (`bench --seeds 2 --from 2 --weeks 120`, main's numbers by
  `--set base.tile.start=3,base.tile.gold=[20,20,20,20],base.tile.growth=1.25,base.slotCopyGrowth=1.5`, which replays main exactly:
  seeds 1-2 x 60 byte for byte the baseline's lines): `raw/new-s2-3x120.txt`, `raw/old-s2-3x120.txt`.
- One-change variants on seeds 1-2 x 60 (`raw/var-*.txt`) to see which change moves the rungs.
- `spend.ts` (this folder): the gold the auto-player put into builds, upgrades, slot copies and tiles, seed 1 x 120, new and main.
- WP golden: `golden-first-diff.ts` replays seeds 1-6 x 60 with main's numbers (reproduces the golden on every seed) and the new ones and
  prints the first differing week (`samples/golden-check.txt`).

## Result

| line | main | new (D-0554 + D-0555) |
|---|---|---|
| first rung (seeds 1, 2, 3) | wk 2, 2, 3 | wk 2, 2, 3 |
| rungs at 60, seeds 1-2 | 26, 32 | 24, 26 |
| rungs at 120, seeds 1, 2, 3 | 38, 39, 39 (116) | 36, 41, 36 (113: 97%) |
| deaths /100 wk, wk 1-120 seeds 1-3 | 1.7 (6) | 1.9 (7) |
| gold wall deeper than 3 wk (share of gold-walled weeks), 120 wk seeds 1-3; line 20% | 0, 10, 0% | 12, 0, 11% |
| gold wall median depth (wk of income) | 0.4-0.6 | 0.5-0.7 |
| goal short of gold, wk 13-120 (line over 60%) | 68, 86, 78% | 67, 71, 70% |
| first tile bought (bot) | wk 9-11 | wk 9 on every seed |
| tiles' share of gold spent at home, 120 wk seeds 1-3 | 5.8, 10.7, 13.4% | 4.8, 7.3, 8.2% |
| seed 1 x 120 base gold: slots / tiles / both share | 4169 g (41 copies) / 4860 g (43) / 14% | 670 g (15) / 1683 g (23) / 9% |
| pass lines, 120 wk | all yes | all yes |

- No opening wall: with 2 starting tiles the opening workers' work does not overflow 2 tiles by the bot's 0.5 WP line until week 9,
  when it buys tile 3 at 25 g, as main bought tile 4 at 20 g.
- Seed 1 x 120 went down a poorer path: quest gold weeks 61-120 about 450-500 g a week (main 1044-1326), 5 hard quests (main 41), 16
  mercs at 2.6 star (main 20 at 3.1), so it bought far less of everything (base gold 25.9k against 63.8k). Seeds 2-3 do not show it
  (seed 2 new 41 rungs and 88k spent against 39 and 57k), so it reads as a path, not a price wall: no gold wall deepened there (median
  0.7 wk) and its slots and tiles were 9% of its base gold.
- Path noise: every one-number change from main on seeds 1-2 x 60 landed below main's 26/32 rungs: new 24/26; the new prices with 3
  starting tiles 20/23; 2 tiles and the new tile prices with slots x1.5 21/18; 2 tiles and slots x1.8 with main's tile prices 17/22. No
  one change carries it; the 60-week rung count swings about a quarter with any nudge.
- WP golden: the first change on seeds 3, 4, 6 (weeks 4-5) is a Farm capped at its 2 tiles (output 2.07 -> 2 WP); on seeds 1, 2, 5
  (weeks 2-6) a Laborer slot copy no longer bought that week at the dearer price (15 g + 1.5 wood -> 18 g + 1.8 wood). Both intended;
  regenerated.

## Verdict

Holds for playtesting: the opening, first rung, deaths and gold-wall depth match main, rungs at 120 are 97% of main over three seeds
inside path noise, and no stage shows a price wall. Tiles are now a smaller share of the gold (5-8%); that is the budget's intent (a
choice a quarter to half a week of income), not a sink. D-0554 and D-0555 go to the designer's playtest.

## Next

The designer's playtest of 2 starting tiles and the new prices. If late-game gold piles again, the tile growth (x1.2) is the knob, not a
new rule.
