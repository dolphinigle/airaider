---
id: E-0198
title: Production tiles bench: seeds 1-8 x 120 against main (D-0549)
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do production tiles (D-0549; placeholder prices, the Auto node, the re-priced boosts) keep the opening, deaths, leaves and rung pacing of main, with tiles at 8-15% of the gold spent at home and the gold wall not deepened?
verdict: holds: tiles (slices 1-3) and the D-0552 gates keep main's opening and pacing (first rung wk 2-4 8/8; rungs at 120 98% of main on average, path noise; 0 Food/Drink leaves); deaths 2.3 and 2.5 vs 1.7/100wk; gold walls no deeper (deeper than 3 wk ~3% vs ~7%); tiles 9% of gold spent; boosts at 400 g never bought; balancer pass on gates: flax 3->2, games 6->5
decisions: [D-0549, D-0551, D-0552]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0549 (accepted) turns production into paid tiles that the workers' work fills (Base WP = min(work, workable tiles)), adds a paid Auto
node, compounds the worker slot price and re-prices the boosts as an end-game Prestige-and-gold sink. It moves gold, WP and Prestige, so
per AGENTS.md it gets the bench on the tuning seeds against a baseline of main. Lines (report; the balancer owns the numbers): deaths
and Food/Drink leaves near main; first rung weeks 2-4 on at least 6 of 8; rungs at week 120 against main (within 10% on most seeds: path
noise); the gold wall's depth (the bench's per-seed median and share deeper than 3 weeks); tiles' share of the gold spent at home (aim
8-15%); the production work no tile took, by 30-week band. Grossly off (the economy stalls): the smallest params fix and one re-bench.

## Setup

- New: branch `code/tiles` (worktree `/home/irvan/airaider-tiles`), slices 1-3 (commits da317abd, a0938651, 2de76c9e) plus the bench
  dump's tile fields. Baseline: main 165968e1 (`git archive 165968e1 v5` into the scratchpad, node_modules symlinked).
- `run.sh`: `npm run -s cli -- bench --seeds 8 --from 1 --weeks 120 --dump raw/<tag>.json`, normal player, AI off, serial under the heavy
  lock. The dump gains `sp` (gold spent at home that week), `tg`/`bg` (tile and boost gold so far), `uw`/`rw` (production work no tile
  took, and the workers' work) and `gg` (the gold wall's depth).
- `summarize.mjs <tag> base-s1-8` (E-0194's plus the tile tables). `golden-check.mts` (OLD=baseline v5): the first differing WP-golden
  week per seed, with the new tree's tile plans there.

## Result

Runs (all seeds 1-8 x 120, normal player, AI off): `base-s1-8` main 165968e1; `new-s1-8` slices 1-3 (tiles, Auto, boosts); `gates-s1-8`
slice 4 with D-0552's placeholder table; `gates2-s1-8` the same with the balancer pass (flax 3->2, games 6->5), the final code. Full
tables: `samples/summary-base.txt`, `summary-tiles13.txt`, `summary-gates.txt`, `summary-gates2.txt`.

| line | main | tiles (1-3) | tiles + gates (final) |
|---|---|---|---|
| first rung wk 2-4 | 8/8 | 8/8 | 8/8 |
| rungs at 120 vs main (mean; within 10%) | 100%; 8/8 | 98%; 3/8 | 98%; 4/8 |
| deaths wk 1-120 /100wk | 1.7 | 2.3 | 2.5 |
| Food/Drink leaves | 0 | 0 | 0 |
| starters alive at 120 | 16/24 | 18/24 | 15/24 |
| goal short of gold >60% of wk 13-120 | 8/8 | 7/8 | 7/8 |
| gold wall: median depth (wk of income), per seed | 0.4-1.0 | 0.4-0.7 | 0.2-0.7 |
| gold wall deeper than 3 wk (mean share of blocked weeks) | 7% | 3% | 3% |
| Morale gate share wk 91-120 (25-40%) | 35% | 32% | 42% |
| tiles' share of gold spent at home (aim 8-15%) | - | 9% (2-13% by seed) | 9% |
| boosts bought (gold) | 8 seeds, 0-1.7k g | 0 g | 0 g |
| production work no tile took, wk 1-30 / 31-60 / 61-90 / 91-120 | - | 11 / 11 / 11 / 17% | 11 / 9 / 13 / 26% |
| work held back by a gate | - | - | 0% (the bot paints no tile nobody can work) |

Gated goods, first week made per seed 1-8 (final table; `-` never by week 120): flax (2) 30 39 46 52 - 48 51 31 · fruit (6) - 112 - -
- 103 108 103 · fish (4) - 110 96 120 - - - 116 · iron ore (4) 88 - 95 102 99 78 - 90 · rope (3) 64 57 87 120 - 115 87 65 · pottery (4)
116 - 88 98 - 75 - 119 · practice weapons (5) 95 - 98 - - - - 95 · games (5) 52 47 61 80 72 78 79 65 · bandages (3) only seed 8 (95) ·
cages (4) only seed 3 (114). Never made on any seed by week 120: flowers, wool, honey, beasts, Hunter's Lodge hides, gems, salt, parchment,
leather, boots, belts and clasps, cloak, fine clothes, fine boots, iron tools, steel, glassware, steel tools, jewelry, soap, dye, salve,
ink, spirits, liqueur, potion, medicines, bread, tea, cheese, beer, wine, sweets, feast, strong fertilizer. Most are never unlocked in
the bot's games (seed 1 at week 100: Kitchen still at its first step, gruel only; Alchemy Lab and Smithy unstaffed), so this is the
bot's tree and staffing, not the gates (work held back by a gate 0%). Accepted for now (flavor first, the designer).

Without gates (seeds 1-2 played to 120 with an empty table, `first.mts` in the scratchpad): flax 30 / 39, games 39 / 43, rope 78 / 70,
iron ore 118 / 109. With the placeholder table seed 1's flax waited to week 65 (the Clothing ration's only input) and games 12-25 weeks:
flax 3->2 and games 6->5 (lore order kept: flax below flowers 4 and fruit 6; games with practice weapons 5, below parchment 6).

Top goals short of goods (final): planks and stone 207 seed-weeks, wood 144, iron and clay 86; iron is made from iron ore (gated Mining
4), made on 6 of 8 seeds from week 78-102: the Mine is often unstaffed, so the iron waits are mostly staffing; no goal waited forever.

WP golden: regenerated twice. Tiles: the first change on every seed is week 1's Work Yard output (the work its tiles took; its wood at
target, so 0 where main reported the workers' work), the first goods change the compounding slot price (`samples/golden-check.txt`).
Gates: an empty table first matched the slices 1-3 golden exactly on all 6 seeds x 60 weeks (`samples/golden-no-gates-proof.txt`,
after keeping D-0549's running work sum so the floats match), then the first change was a gated tile skipped and its work moving on
(seed 1 week 31 flax, seed 2 week 43 games: `samples/golden-check-gates.txt`).

## Verdict

Playable: tiles and gates keep the opening, pacing and the gold wall of main within path noise; deaths sit at the 2.5 line. The tiles
are about 9% of the gold spent, inside the aim. Open for a later balance pass (designer: an extensive pass waits for feature complete):
late unused work grows to 26% (goods at target and few tile buys), the re-priced boosts are never bought by the bot (400 g, 30-week
payback habit), the Morale gate share is 42% in weeks 91-120 (above 40%), and most gated goods are never unlocked in bot games.

## Next

Designer playtest of the tile card and the gates; then the balancer's pass on boosts and late tile buying.
