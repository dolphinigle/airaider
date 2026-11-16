---
id: E-0361
title: Goods build: one tile per recipe, the new goods and need rows, thralls' basics
date: 2026-11-17
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the reworked goods table (D-0871 to D-0904: one tile per recipe, unit work per recipe, mushrooms, clay at the Work Yard, salt at tier 3, gloves, fragrance, roast, the new need and dread rows, thralls' five basics) built, does the game still feed its mercs, keep Morale reachable and run every new good, against E-0357 and E-0360?
verdict: The goods build plays (no hunger, every good made somewhere, recipe tiles run on their own inputs, the Lodge's meat at the tier-3 frame); for the re-budget, salt is never made by the default auto-player, the thrall company walls on Morale late (42% vs 17% at 120), wood runs out more with the thralls' ration, the default long game ends 5 rungs lower
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: code/goods-2026-11-17 77f7f0944 (bench, golden, suite); baseline b0 at 995225583
---

## Question

The designer reworked the goods table in `docs/production-chains.html` (D-0871 to D-0904). The goods build ports it and builds its rules: a good with several recipes at a building is several tile picks (D-0871), a tile's unit work is its tier frame less its own recipe's inputs (D-0894), thralls draw the five basics as an always-on ration (D-0903). Check level: rule + economy, one quick bench (seeds 1-2 x 60, seed 1 x 120), the default and the thrall company (`HABITS.thralls=many`), against E-0357 (h2 and the decay rounds) and E-0360 (w1). No tuning: a re-budget of the whole game comes next, by a separate balancer. What would change our minds: a hungry week or a merc leaving over Food or Drink; a good nobody makes or a recipe tile that never runs; Morale-walled share well above E-0357's 7-19%; salt drawn faster than it is made (a wall on bread, cheese and Hygiene's bath salts); Hygiene tier 2 never drawn before the Mine.

## Setup

Branch `code/goods-2026-11-17` (worktree `/home/irvan/airaider-goods`), from the Warden branch merged with main, then `git merge code/captive-warden` (995225583, D-0902's slope 6.25 and `HABITS.wardWeeks` 6) and `git merge main` (830baa936 and docs) before the checks. AI off. Every heavy step under the machine's lock, one at a time.

- **The build:** `npm run port-data` from the page (75 goods, 19 gathered; no data note but the two known BUILD_MATERIALS frames); `base/tiles.ts` tile keys (`tileKey`, `tileKeys`, `tileGood`, `tileRecipe`, `tileLabel`, `recipeCost`, `keysCheapFirst`), `planTiles` and `autoPaint` per recipe, `base/tree.ts` `unitWork(good, recipe)` and `goodValue` over every recipe's own work; `base/week.ts` thralls' basics; both UIs (the Building card's picker and crop cards, the text card's tile lines and recipe keys, `cli tile` help); player names and icons for the new goods and rows; skill gates for the four new goods.
- **Tests:** `test/goods.test.ts` (new: every good a need, dread, Prestige toggle, building toggle, recipe or build cost names has a maker; recipe tiles; paint refuses a bare good with several recipes; the Auto planner's pick; the Lodge's meat against the Pasture's; thralls' ration), fixtures moved to the new table (Mess Hall Meat -> Mushrooms, gruel tiles by key, bread with salt, Salon Perfumed Rooms, the Keep's four tier-1 goods), the office auto-player test's seed (documented churn). Full suite, then the WP golden re-based.
- **Bench:** `r.sh <label> <seeds> <weeks> [--set ...]` (E-0360's, `--jobs 2`): g1 = seeds 1-2 x 60 and seed 1 x 120, default company; g1many = the same with `--set HABITS.thralls=many`. `goods-sum.ts` (this folder) plays the same seeds for what the bench does not print (Hygiene tier 2 drawn, the Mine's week, salt made / drawn, meat by building and its value, decayed / made, recipe tiles run, tiles skipped for inputs). Raw in `raw/` (gitignored).
- **GUI:** `tiles-save.ts` + `tiles-gui.mjs` (Vite on 5199, `AI_PROXY_PORT=5198`, `/ai/` aborted, AI off): the Alchemy Lab's oil tiles and picker.

## Result

Baseline **b0** = the same bench and `goods-sum.ts` on the code just before the goods build (`code/captive-warden` 995225583: D-0902's slope, the Warden habits), run from a detached worktree, so the only difference is this change; `dump-sum.mjs` reads both runs' dumps. E-0360 w2 (the Warden round on that commit) and E-0357 h2 are given where they name the same figure.

**Default company** (per game; new, then b0 in brackets):

| | seed 1 x 60 | seed 2 x 60 | seed 1 x 120 |
|---|---|---|---|
| hungry merc-weeks / left over Food or Drink | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) |
| Morale-walled, all mercs (fighters) | 18% (18%) · 32% (33%) | 12% (14%) · 16% (17%) | 17% (15%) · 28% (27%) |
| Hygiene tier 2 drawn (weeks) · the Mine from | 24 wk (16) · wk 22 (18) | 24 wk (0) · wk 25 (19) | 83 wk (76) · wk 22 (18) |
| salt made / drawn | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) |
| meat made · its value | 0 · 4 WP (0 · 1 WP) | 0 · 4 WP (0 · 1 WP) | 0 · 4 WP (Lodge 9.1 units · 1 WP) |
| goods decayed / home WP made (E-0357's dw/hw) | 35% (26%) | 25% (22%) | wk 61-120 17% (19%) |
| thralls / masters at 60 | 2 / 1 (4 / 1; w2 4 / 1) | 3 / 1 (4 / 0; w2 4 / 0) | at 120: 6 / 2 (5 / 2) |
| rungs | 24 at 60 (25; w2 25; h2 27) | 26 at 60 (24; w2 24; h2 24) | 24 at 60, **35 at 120 (40)** |
| ration goods out (weeks): wood, linen | 4, 5 (3, 5) | **14**, 1 (1, 0) | **13**, 5 (4, 5) |

**Thrall company** (`HABITS.thralls=many`):

| | seed 1 x 60 | seed 2 x 60 | seed 1 x 120 |
|---|---|---|---|
| hungry / left over | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) |
| Morale-walled, all mercs (fighters) | 19% (17%) · 29% (26%) | 31% (28%) · 45% (33%) | **42% (17%) · 50% (26%)** |
| Hygiene tier 2 drawn · the Mine from | 18 wk (0) · wk 20 (18) | 0 wk (35) · wk 31 (none) | 77 wk (56) · wk 20 (18) |
| salt made / drawn | 0 / 0 (0 / 0) | 0 / 0 (0 / 0) | 1.3 / 0.6 (0 / 0) |
| meat made · value | 0 · 4 WP (Lodge 1.4 · 1 WP) | 0 · 4 WP (0 · 1 WP) | 0 · 4 WP (Lodge 24.3 · 1 WP) |
| decayed / made | 38% (64%) | 62% (102%) | wk 61-120 27% (84%) |
| thralls / masters at 60 | 4 / 1 (3 / 0; w2 3 / 0) | 7 / 2 (4 / 0; w2 4 / 0) | at 120: 5 / 1 (4 / 0) |
| rungs | 21 at 60 (19; w2 19; h2 26) | 19 at 60 (21; w2 21; h2 22) | 21 at 60, 29 at 120 (32) |
| ration goods out: wood, linen | 3, 7 (1, 7) | 0, 0 (0, 0) | 5, 7 (1, 7) |

- **No hunger, nobody leaves, and the recipe tiles run where their inputs are made:** `gruel/grain+water`, `gruel/mushrooms+water`, `milk/vegetables`, `oil/flowers`, `parchment/flax` all ran. The tiles skipped for inputs (238 of 2,370 painted tile-weeks on seed 1 x 120; b0 119 of 2,397) are on unstaffed buildings with none of the inputs made at all (a trace of seed 1, weeks 40-100: the Kitchen built at tier 1 with no Cook and no grain or mushrooms; the Alchemy Lab with no flowers or fish), not tiles that cannot run.
- **Salt is never made by the default company in 120 weeks** (nor was it before, at tier 4): the auto-player never buys the Workshop's salt yield, so bread, cheese (Food tier 3), bath salts (Hygiene tier 3), dye and the roast stay out of its reach; the thrall company made 1.3 by week 120. With raw meat out of Food, Food tier 3 rests on the meal, which needs two of meat, fish and mushrooms.
- **Meat** is worth 4 WP, the tier-3 frame (b0: 1 WP, from the Lodge's gathered meat at the Pasture's work). D-0893/D-0894 hold: a Pasture tile pays 3 WP a unit fed vegetables, 2 fed grain, the Lodge 4. No company made meat by week 120 (b0's Lodge made 9 and 24 units at tier 2).
- **The thrall company's late Morale wall:** 42% of its mercs walled over 120 weeks against 17% before; on seed 2 x 60 its fighters 45% against 33%. The default company is level (17% against 15%). Likely cause (not traced): the higher Morale tiers now wait on salt (bread, cheese, bath salts) and Pasture wool (towels, gloves), which the thrall company's base reaches late.
- **Wood runs out more often** on two default games (14 weeks against 1 on seed 2 x 60; 13 against 4 on seed 1 x 120) and the thrall company's long game (5 against 1): the thralls' Discipline ration (D-0903, wood at 2Q a thrall) on top of the Hygiene ration and the builds.
- **Rungs:** the default seed 1 x 120 ends 5 under b0 (35 against 40); the 60-week games move 1-2 either way (noise level on two seeds).
- **Decay against making:** the default company's weeks 1-60 read higher (35% and 25% against 26% and 22%) because the home WP made fell (seed 1 x 60: 261 against 350 WP), the decay itself level (91 against 90 WP); the thrall company's reads lower (its b0 base made less).
- **Unit work per recipe (D-0894), the goods whose recipes now differ:** milk 1 / 0.5 WP (Pasture fed vegetables / grain), wool 3 / 2, meat 3 / 2 / 4 (Pasture vegetables, grain; the Lodge), hides 1 / 0.5 / 2 (the same), parchment 2 / 3 (hides / flax). Every other good's recipes land on the same own work (the frame, or `P.base.minUnitWork` 0.5). Values that moved: meat 1 -> 4, hides 1 -> 2, parchment 1.5 -> 4; new goods: mushrooms 2, gloves 7, fragrance 16.5, roast 11.5; bread and cheese 6.5 (each at the 0.5 floor: its inputs alone pass its frame).
- **WP golden** re-based; first differing week against the Warden's golden: seed 1 week 9 (the Workshop paints rope where it painted games: games lost the parchment recipe), seed 2 week 4 (planks for rope, the same), 3 week 18, 4 week 14, 5 week 11, 6 week 10 (a squad pick; the Lodge idle that week, herbs from the quest); all the policy's picks under the new recipes and values, none stuck.
- **Text UI** (the save from `tiles-save.ts`): the Alchemy Lab's card lists `1 oil ← fish`, `2 oil ← flowers` and, under the production summary, one line a recipe with its key (`oil ← flowers [paint "oil/flowers"]: 1 tile (+2 a full tile) · 1 flowers → 1 oil (in stock: flowers 6)`); `cli tile "Alchemy Lab" 1 oil` is refused ("oil has 2 recipes at Alchemy Lab: paint one of oil/flowers, oil/fish."); `cli tile "Alchemy Lab" 1 oil/flowers` paints it.
- **GUI** (`tiles-gui.mjs`): the tiles' tips read "Oil ← fish tile"; the picker lists "Oil ← flowers" and "Oil ← fish" (`samples/t2-picker.png`, caught mid fade-in); a pick paints the tile; the oil crop card gives each recipe its ratio and tile count; no console errors. Seen on the way, not changed: an unstaffed building's tile reads "Needs : nobody here has it (best here 0)" (an empty skill gate; `planTiles` checks the gate before the hands; as before this build).

## Verdict

The goods build plays: nobody goes hungry or leaves, every good has a maker, recipe tiles run on their own inputs and the Lodge's meat now costs the tier-3 frame. Left for the re-budget: salt is never made by the default auto-player (bread, cheese, bath salts, dye and roast unreached), the thrall company walls on Morale late (42% against 17% over 120 weeks), wood runs out more with the thralls' ration, and the default long game ends 5 rungs lower.

## Next

The balancer's re-budget: the auto-player's path to the Workshop's salt yield (and the Mine before it), the thrall company's Morale tiers, the wood ration's weight, meat's place at 4 WP.
