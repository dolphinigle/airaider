---
id: E-0110
title: "B2 premium tickets as the late gold sink: Trader habit and full-roster premium recruits"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does a player who staffs the Trader and buys premium tickets from gold its next goal does not need (rooms full or not) turn E-0107's idle late gold into wanted recruits, without making gold the wall or slowing the ladder?
verdict: "Kept (premiumWeeks 4): idle-gold seed-weeks 131 -> 54 of 960 (14% -> 6%), peak gold 8865 -> 5224, the pile line now passes (longest 7 weeks, was 18), premium tickets 0.8 -> 17 gold a week; rungs by week 120 median 42 -> 40; the currency line still fails, now on gold (3 seeds at 62-71%), which is seed path noise more than the habit (premiumWeeks 8 left seed 3 at 73% gold with no premium bought)."
decisions: [D-0444]
commit: 5a3f8df7
---

## Question

E-0107 found gold idle behind Prestige walls (131 of 960 seed-weeks over 2000 gold with the goal not short of gold; peaks 6318 to 8865 on seeds 1, 5, 7) while premium tickets, balance.md's designed late gold sink (D-0329, 4 x value, a Trader at work), sold 0.8 gold a week. Two auto-player habits keep it shut, not the numbers: the Trader ranks 55 (loses to every staffed slot once hands are scarce, idle mercs are about 0) unless gold passes 15 weeks of wages (3,300+ late) plus the goal's gold, and a premium recruit is bought only into a free room, while the roster sits at its room cap (20) from about week 60. A sensible player with 5,000 idle gold and a top-level 3-star recruit on the stall puts a Trader to work and buys it, replacing the weakest merc. This is a habit (player behaviour), so it goes in policy.ts.

Cross-check (findings.md): a premium merchant whose stock nobody needs is not a sink (E-0013 C2) and premium tickets went unbought by a bot whose gold never piled (E-0044); here the stock is the game's main want (recruits, D-0291; the designer: "getting a new merc is exciting", D-0426) and the gold does pile. Price alone is no sink (E-0013 C, E-0014): no price changes here.

What would change the plan: if idle-gold weeks stay above about 8% of seed-weeks, or the peaks stay above 5,000, the habit is not enough and the premium numbers (premiumPerTier, premiumMarkup) or a Prestige-free sink is the next lever; if the gold-walled share jumps above 60% on more seeds, or rungs by week 120 fall more than 3 on the median, the habit spends gold the base needed and premiumWeeks is too low.

## Setup

- Worktree `../airaider-night`, branch `code/night-2026-11-07`, from 5a3f8df7 plus the policy.ts change below; params untouched; AI off.
- policy.ts (habits): `premiumBuys` / `premiumWanted`: a premium ticket is bought from gold past the goal's own gold and `HABITS.premiumWeeks` (4) weeks of wages (was `pileWeeks` 15 plus the goal's); a premium recruit is housed by a free room or, rooms full, when its level and star beat the weakest non-squad merc's keep score (`1.5 x level + 3 x star > keepScore + replaceMargin`); captives a free pen, Materials under keepMaterials, neither for the ignoring player. The Market's Trader ranks 91 (as for a goods wall) while such a premium ticket is on the stall.
- Run (from v5/): `DIAG_OUT=../experiments/E-0110-…/raw/habit-8x120.json npx tsx ../experiments/E-0107-…/diag-bench.ts --seeds 8 --weeks 120 > raw/habit-8x120.txt`; `node econ.mjs raw/habit-8x120.json` (this folder) against E-0107's `raw/normal-8x120.json`.

## Result

8 seeds x 120, against E-0107 (`node econ.mjs`):

| | E-0107 baseline | habit, premiumWeeks 4 |
|---|---|---|
| idle-gold seed-weeks (over 2000, goal not short of gold) | 131 (14%); seeds 1 / 7 / 5: 44 / 43 / 18 | 54 (6%); seeds 1 / 5 / 6: 21 / 14 / 8 |
| longest idle run | 23 (seed 1) | 5 |
| peak gold by seed | 2166-8865 | 1984-5224 |
| median gold at week 60 / 120 | 995 / 1096 | 1060 / 1312 |
| premium tickets, gold a week | 0.8 | 17 (recruit 10, captive 4.9) |
| Market goods, gold a week | 112 | 75 |
| rungs by week 120, median (range) | 42 (34-52) | 40 (38-49) |
| currency line, top share by seed | 41 52 60 41 42 57 66 62 (fails on 3) | 44 71 62 66 44 49 47 54 (fails on 3, all gold) |
| mean wall shares Prestige / gold / goods | 24 / 44 / 33% | 19 / 51 / 30% |
| pile line (longest) | NO (18, seed 7 stock) | yes (7) |
| deaths | 17 | 12 |
| first winter | 0 left; hungry merc-weeks 0 on 7 of 8 | same |

Every other pass line holds on both. Quest pay over wages in weeks 91-120 2.3 -> 2.9; easy share late 61 -> 46% (path, not the habit).

Variant `premiumWeeks 8`, seeds 1-4 x 120 (`raw/habit8-4x120.*`): idle-gold seed-weeks 63 of 480 (13%; seed 1 56), so a later trigger leaves the pile; seed 3 gold-walled 73% while it bought no premium ticket, so the per-seed gold share moves by 10-30 points with the seed's path whatever the habit does.

## Verdict

Kept at `premiumWeeks` 4 (D-0444): the designed late sink now takes idle gold on the seeds that had it, and it buys the thing the game is about (better recruits; the reveal replaces the weakest merc). It is small (17 gold a week, 2% of spend), so it drains piles rather than setting the economy. The currency line still fails on 3 seeds, now all on gold: on poorer seeds the next Tier 4 step is 4 to 5 weeks of surplus (seed 2: about 330 surplus against 1600 gold), which is BT-008's own target band, so that line and BT-008 pull against each other (left for the designer, NOW.md).
