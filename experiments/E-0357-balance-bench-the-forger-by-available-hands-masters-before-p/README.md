---
id: E-0357
title: Balance bench: the Forger by available hands, masters before Prestige holds, the soft cap's slow seeds
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the soft cap on main (8 + 0.4 a rung, overLevels 6), does ranking the forge's Type by the Forgers actually free let P.forge.need be judged, can a thrall company grow past 4-12 thralls with masters ahead of the Prestige holds, and are seed 2's gold wall, the rare Market tickets and the slow seeds habits, numbers or noise?
verdict: D-0850's decay plays (no food shortfall, hard into its window, Vaults bought once the Market's step is wanted); the Forger by free hands meets 74% of forges so P.forge.need stays; masters first, then rooms and cells at 5/10/15/20/25 free of Prestige, make the manpower limit the gate for both playstyles; Material tickets were a skipped good buy
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: code/balance-2026-11-16e (from main 42ce82389; merged main)
---

## Question

E-0355 left the Forger at skill level 0 to week 120 (the forge ordered the Type whose best crafter on the base was highest, and that crafter stayed on a Prestige or need Job), so `P.forge.need` (1.7 / 2.7 / 4.3 / 6.9 / 11) could not be judged; a thrall company stuck at 4-12 thralls with too few masters; seed 2 of 3 x 240 sat at 23% on the gold-wall line (20%); the Market's tickets were rarely bought (plain 8 of 74, premium 0 of 7); seeds 9-11 failed the gap line at 60. The soft manpower cap (D-0839, D-0840, D-0843, D-0845, D-0847, D-0848) landed on main since. Economy check level: seeds 1-2 x 60, seed 1 x 120, single-seed diagnostics, paper budgets. What would change our minds: a Forger who is free and skilled still short of the need on most forges after week 60 (then the need table moves, not the habit); a thrall company with masters first that loses the Prestige ladder (then masters stay below the holds).

## Setup

An Opus balancer on `code/balance-2026-11-16e` (worktree `/home/irvan/airaider-bal3`), from main 42ce82389 (the soft cap: limit 8 + 0.4 a rung, a thrall 0.5, `overLevels` 6). Every heavy job under the machine's lock, one at a time, `--jobs 2`; AI off.

- **Rounds** (`r.sh <label> <seeds> <weeks> [from] [--set ...]`; raw in `raw/`, gitignored): seeds 1-2 x 60 and seed 1 x 120 for each step, the thrall company with `--set HABITS.thralls=many`; item 5 seeds 3 and 9-11 x 60. Labels: b0 main as it landed; b1 the forge's Type by free Forgers; b2-b4 the master habits (b2 every master place above the Prestige holds, b3 the first only, b4 the first only plus the pens counting real masters and the thrall company's every place first); b5 a no-effect seek change (reverted); b6 the final habits (the Forger exempt from the sole-hand rule, the Material ticket before the goal, the Prestige re-enable cut).
- **Diagnostics** (single seeds, this folder): `forger.ts` (E-0355's, now with the Forge's tier and base work), `masters.ts` (E-0355's), `tickets.ts` (new: every Unknown the stall shows, with what `premiumBuys` reads for it and whether it was bought), `cands.ts` (new: the goal list's top and every Torture Chamber candidate at chosen weeks), `stuck.ts` (E-0355's). Copied from E-0355: `round.sh`, `summarise.mjs`, `opening.ts`, `manpower-sum.mjs` (not run here).
- **Decay rounds** (D-0850, item 0): d0 / d1 / f1 / f1s9 / f1s3 / f1s2 on the final habits at the new rates (f1 before the Market's tier-4 step habit; f2s2 with it, identical to f1s2 through week 120), o0 / o1 the same at the old rates by `--set base.decay=...`; `decay-sum.mjs` and `decayby.ts` (new) read them. The bench dump gained `hw` (home WP made a week).
- **Rooms and cells rounds** (D-0851, D-0852, D-0854): c0 (both 4/8/12/15/17), h0 (4/8/12/16/20), h1 (+ rooms hold no Prestige), h2 (5/10/15/20/25 + no Prestige, kept), each seeds 1-2 x 60 for the default and the thrall company and seed 1 x 120 default; every earlier round (items 0-5) ran on main's rooms 4/8/12/15/17 and cells 2/2/4/8/10. (A `--set base.cells` does not reach the tree's `HOUSING`, which holds the arrays from load: cm0many is not a valid old-cells run.)
- Finish: `git merge main` (last at the rooms round), typecheck clean, the WP golden re-based twice: after the decay (first differing week against main's: week 1's resolution on seeds 1-3 shown, the decay rates) and after the rooms (against the decay golden: weeks 2 / 2 / 3 / 3 / 2 / 2 on seeds 1-6). Full suite under the lock: 906 of 909 then 3 test fixes (the decay test's small purse under 1 / rate; the Merc loan's gold net of the week's gold decay; the office auto-player test's seed 2 -> 7, its comment's documented seed churn), then the whole suite again: 909 of 909 (`raw/suite2.txt`).
- Test edits for the tables: rooms and cells counts (`playtest.test.ts`, `manpower.test.ts`), a room's flat Prestige (`base.test.ts` P13).
- **Paper:** the gold wall from E-0355's 3 x 240 dump (`n1-b240.json`, per-week `gl`/`gg`), the ticket prices against income, `levelsLostAt`'s rounding.

## Result

### Item 0 (the coordinator's, first): decay at D-0850's rates (2% gold, 0.5% goods, 3% perishable)

6 x 60 on the final habits, D-0850 (d1) against the old 0.75% / 0.25% / 1% (o1, `--set base.decay=...`); `decay-sum.mjs` (goods decayed over goods made, both in WP, from the dump's `dw` and the new `hw`):

| seed | decayed / made wk 1-30 | wk 31-60 | hard's shown odds wk 41-60 | gold at 60 | rungs at 60 | Morale-walled | hungry weeks |
|---|---|---|---|---|---|---|---|
| 1 | 12% (old 6%) | 20% (41%) | 64.3% (64.4%) | 2,830 (3,461) | 21 (24) | 17% (20%) | 0 (0) |
| 2 | 29% (9%) | 31% (11%) | 88.8% (71.7%) | 1,970 (1,372) | 26 (27) | 13% (7%) | 0 (0) |
| 3 | 28% (12%) | 36% (37%) | 63.7% (91.2%) | 813 (2,899) | 24 (21) | 7% (15%) | 0 (0) |
| 4 | 21% (13%) | 41% (37%) | 51.1% (75.7%) | 2,050 (2,339) | 24 (24) | 14% (14%) | 0 (0) |
| 5 | 10% (6%) | 34% (22%) | 28.9% (87.8%) | 1,487 (971) | 13 (24) | 19% (17%) | 0 (0) |
| 6 | 16% (5%) | 36% (13%) | 66.3% (38.0%) | 1,995 (1,793) | 27 (26) | 12% (15%) | 0 (0) |
| mean | 19% (8.5%) | 33% (27%) | 60.5% (71.6%) | 1,858 (2,139) | 22.5 (24.3) | 13.7% (14.7%) | 0 (0) |

- No merc left over Food or Drink and no hungry week on any seed at either rate; food stock at each winter's start stays 6-30 units in weeks 1-60.
- The goods made swing week to week (a building's batch), so the per-band share is noisy (old-rate seed 1 reads 41% in weeks 31-60); the mean doubles in weeks 1-30. What decays (`decayby.ts`, seed 1): the winter's vegetables (2.0 WP of 5.3 at week 90, stock 65), water, wood, planks, sweets; perishable stock is most of it.
- Hard's shown odds fall about 11 points on the mean and land in the 50-62% window (old 71.6% on this tree), but seed 5 drops to 28.9% with 13 rungs at 60 (old 24): a slow seed where decay compounds (Prestige 260/258, its Forge from week 32). One seed in six; no number moved for it.
- The Guild Vaults sit behind the Market's tier 4 (600 gold, 18 WP of iron and clay, 6 Prestige, x1.5 a level); the Market stood at tier 3 to week 90 on seed 1, so no Vault level was possible before week 120 there. The habit (new, `vaultSaving`): a level is wanted at 70 while a tenth of the base decay of the gold held and the stock pays its gold and goods back in 60 weeks (seed 1 at week 120: about 15 gold a week saved at 7,000 gold held, a 52-week payback).

### Item 1: the Forger works at the Type the free Forgers can do

Seed 1 x 120 (old decay rates; `forger.ts` and the bench's forge lines):

| run | forges | work at a forge, median | met (wk 1-60 / 61-120) | work vs need wk 61-120 | Materials (per 100 wk after the Forge) |
|---|---|---|---|---|---|
| b0 main | 21 | 1.0 | 24% (0% / 36%) | 1.0 vs 2.2 | 21 (22) |
| b1 Type ranked by free Forgers | 24 | 1.4 | 46% (9% / 77%) | 2.8 vs 2.2 | 25 (26) |
| b5 + the master habits | 22 | 1.3 | 27% (25% / 30%) | 1.2 vs 2.2 | 23 (24) |
| b6 + the Forger exempt from the sole-hand keep, Material tickets first (and the dropped re-enable cut) | 38 | 2.6 | 66% (38% / 86%) | 3.2 vs 2.2 | 39 (41) |
| **f1 final habits at D-0850's rates** | 27 | 2.9 | 74% (80% / 73%) | 3.0 vs 2.2 | 28 (38; the Forge from week 46) |

- b0: Literature ordered for the Library's Scribe (Lore 4.7-8.5), the Forger at Lore 0 on 9 of 21 forges.
- b5's drop: the Type was ranked by a Crafting 8.5 hand on the Workshop (ranked under the Forger's 92, so counted free), but the staffing's sole-hand rule kept it on the Workshop it alone could work and gave the Forge a Crafting 0.9 thrall. Exempting the Forge's place from that rule (a Forger works one week a Material) fixed it: b6's Forgers are the Type's best hand (Tailoring 6-8, Artistry 7-8) from week 41 on.
- The Forge stayed at tier 1 to week 86, tier 2 after (work 4.2-4.7 at Artistry/Tailoring 7-8 with tier 2).
- 6 x 60 at D-0850's rates, weeks 1-60 (d1): 68 forges, work median 1.1 against a need of 2.2, met 24% (old rates 1.4, 27%); Forge built weeks 15-46; Materials 29-39 per 100 weeks after the Forge (5 / 14 / 15 / 17 / 8 / 15 found).
- **Need table judged:** 1.7 / 2.7 / 4.3 / 6.9 / 11 stays. Early forges (weeks 15-60, Forgers at skill 1-4, a bare Forge) run a third short on most (the cost +10%, a wider spread); by weeks 61-120 a skill 6-8 Forger meets 1-2★ Materials on 77-86% of forges; 3★+ still needs the Forge's tiers (only tier 2 bought by 120). That is the curve forge.md asks for.

### Item 2: the thrall company and masters

Seeds 1-2 x 60, old rates; `HABITS.thralls=many` is the thrall company, the default plays some thralls:

| run | default: thralls/masters at 60, weeks unhandled, rungs | thrall company: thralls/masters at 60, weeks unhandled, rungs |
|---|---|---|
| b1 (main habits) | s1 4/0 (26 wk, 27) · s2 8/2 (1, 26) | s1 4/1 (3, 19) · s2 4/0 (46, 25) |
| b2 every master place above the Prestige holds (101.5), the place bought at 85 | s1 5/2 (9, 22) · s2 4/1 (0, 27) | s1 8/2 (6, 22) · s2 4/1 (36, 21) |
| b3 the first place only above the holds | s1 7/1 handled 57% (10, 26) · s2 4/1 (0, 27) | s1 8/1 handled 50% (15, 20) · s2 4/1 (36, 21) |
| b4 the first place above; a thrall company every place; the pens count only masters the Jobs give | s1 4/1 (3, 26) · s2 4/1 (0, 27) | s1 8/2 (6, 22) · s2 4/1 (36, 21) |

- The wall on this tree was the master *place*, not the Prestige holds: the Prestige-short thrall company scored every tier step above the second Thrall master place (70) and held 4 thralls on one place to week 60 (`cands.ts`: the place at 59-69 behind Tier 3 steps at 64-75).
- b2's every-place rule cost the default company 5 rungs on seed 1 (the second master came off the Library); b3 upgraded thralls the second Intimidation hand never mastered (the pens counted every Intimidation hand). b4 is kept.
- Thrall company seed 2 had no Intimidation hand until week 50 (recruit luck; naming Intimidation at the Inn before the Torture Chamber stands changed nothing, reverted).
- Cells: the default seed 1 reached 10 thralls (cells' top tier 10) by week 120 with 2 masters (80% handled); past 10 each cell costs x2 (`extraRoomGrowth`). At a thrall 0.5, 10 thralls take 5 of a limit of about 21-24: "mostly thralls" is not reachable while cells stop at 10. Masters are no longer the wall; cells are, as the designer set them (D-0300: "tier 4: 10").

### Item 3: seed 2's gold wall (paper, E-0355's 3 x 240 dump)

Gold-walled weeks deeper than 3 weeks of income, by 30-week band (deep / walled): seed 2 1-30 0/5, 31-60 0/22, 61-90 2/22, 91-120 0/15, 121-150 6/25, 151-180 7/25, 181-210 9/17, 211-240 10/20 (34 of 151, 23%); seed 1 28 of 172 (16%), 21 after week 150; seed 3 19 of 151 (13%). In weeks 1-120 seed 2 has 2 deep weeks of 64 (3%). The deep walls are the late goals (3-11 weeks of income) after week 120: the late-game chase (D-0796 point 3), not a stuck economy. One seed's noise on a line that measures the late chase; no change. (Not re-run at 240 on this tree beyond `f1s2`, below.)

### Item 4: Market tickets

`tickets.ts` (seeds 1 and 2 x 120, before the habit): 18 plain Unknowns shown, every one 1★ (no leans), at 2x its sale value (64-124 gold); 2 bought. Recruits (9): no free room or the manpower line full in 8 of 9 sightings, and a plain 1★ recruit joins at Lv 1 beside Lv 8-12 mercs: skipping is right. Captives (5): the pens hold quest captives the masters cannot take (pens 8-12 waiting in a thrall company): skipping is right. Materials (5, 1 bought): at the week's end the goal's gold and four weeks of wages had taken the week's gold (seed 1 week 32: 1,626 gold at the stall's restock, 501 at End week), so a 76-gold Material went unbought against 600-1,100 gold of income a week while Materials sit at D-0808's floor: a habit. With `materialTicketAct` (a plain Material bought before the goal spends, Forge standing, under keepMaterials, two reserves left): 8 of 9 plain Materials seen bought on seed 1 x 120. Premium Materials (592-996 gold, 2-2.5★) and premium recruits stay with `premiumBuys` (the late gold sink): 0 of 7 bought, unchanged.

### Item 5: the E-0355 leftovers

- **Seeds 9-11 x 60 (final habits, D-0850's rates; f1s9):** rungs at 60 21 / 20 / 23 (E-0355 at 6 + 0.5: 12-18); gap<4wk 82% / 73% / 82% of weeks, so the gap line still fails, on seed 10 alone, which waits on goods (build the Market 13 weeks, the Hunter's Lodge 7; goods walls 64-79% of its blocked weeks), not on manpower (the limit binds no hire on any of the three). The soft cap at 8 + 0.4 cured the Prestige trap; what is left is one goods-walled seed.
- **Seed 3's Prestige research flip:** the habit asked for (a Prestige research's re-enable cut by `noHandsCut` while no hand is spare) was tried in b6 and dropped: with it seeds 1 and 2 never built the Captive Quarters (0 thralls at 60 and 120) and seed 2 never built the Forge by week 60; bisected on 2 x 60 against the other two b6 habits (without it: thralls 4 / 4, the Forge on both). Seed 3 x 60 on the final habits (f1s3): 24 rungs, 8 thralls, its waits are the Forge's goods and a Bathhouse step, no re-enable in its top three waits. Left as it is.
- **Seed 2's week-159 loop:** not reproduced: seed 2 x 240 on the final habits ran to the end twice (f1s2, f2s2), no week without progress.

### Seed 2 x 240 at D-0850's rates (items 0 and 3)

| run | rungs at 240 | gold at 120 / 240 | gold wall deeper than 3 wk | decay a week wk 211-240 | Vault levels (first week, gold) |
|---|---|---|---|---|---|
| f1s2 (Vaults habit, Market step unwanted) | 55 | 6,001 / 9,775 | 9% (line passes; E-0355 23%) | 240 g + 52 WP | 0 (the Market stood at tier 3) |
| f2s2 (+ the Market's tier-4 step wanted while a level pays) | 53 | 6,001 / 2,419 | 17% (passes) | 112 g + 25 WP | 5 (week 168, 7,913 gold) |

Both: no hungry week, hard's shown odds weeks 41-80 86.1%, Morale-walled 11%.

### Rooms and cells (D-0851, then D-0852 and D-0854: the manpower limit is the gate, not the rooms)

At D-0850's rates, final habits; the by-band line now has "cells full" (a captive waiting, the limit with room for a thrall) and the bands 1-10 / 11-20 / 21-60 / 61-120. "Rooms full" = no free room while the limit would take one more merc.

| table (rooms = cells) | run | at limit wk 1-10 / 11-20 / 21-60 / 61-120 | rooms full (limit free) | cells full | per game at 60 (120): used/limit, masters/thralls, weeks unhandled, rungs |
|---|---|---|---|---|---|
| 4/8/12/15/17, cells 2/2/4/8/10 (main) | d1 seeds 1-2 | (seed 1: 16/16.4, 0/0; seed 2: 18/18.8, 1/6) | | | rungs 21 / 26 |
| 4/8/12/15/17 both (D-0851) | c0 default 2 x 60 | 30 / 25 / 60% | 50 / 70 / 26% | 0 / 0 / 1% | s1 15/16.4, 0/0, 0 wk, 21 · s2 18/18.8, 1/6, 17 wk, 27 |
| 4/8/12/16/20 (D-0852) | h0 default 2 x 60 | 30 / 25 / 60% | 50 / 70 / 26% | 0 / 0 / 1% | s1 16/16.4, 0/0, 0, 21 · s2 18/18.8, 1/6, 17, 27 |
| | h0 thrall company 2 x 60 | 30 / 0 / 44% | 50 / 100 / 55% | 0% | s1 10/10.8, 1/4, 1, **7** · s2 10/16.8, 1/4, 20, 22 |
| | h0 default seed 1 x 120 | 60 / 50 / 70 / 78% | 30 / 40 / 25 / 22% | 0 / 0 / 0 / 7% | 16/16.4 (23/23.6), 0/0 (1/8), 20 wk, 21 (39) |
| + a room or cell holds no Prestige | h1 default 2 x 60 | 35 / 40 / 75% | 50 / 55 / 19% | 0 / 0 / 14% | s1 18/18, 2/8, 4, 25 · s2 16/17.2, 1/4, 15, 23 |
| | h1 thrall company | 40 / 0 / 0% | 45 / 100 / 98% | 0% | s1 10/15.2, 1/4, 6, 18 · s2 10/17.2, 1/4, 34, 23 |
| | h1 default seed 1 x 120 | 40 / 30 / 88 / 77% | 50 / 60 / 8 / 17% | 0 / 0 / 15 / 5% | 18/18 (22/22.8), 2/8 (2/10), 37 wk, 25 (37) |
| **5/10/15/20/25 + no Prestige (kept)** | h2 default 2 x 60 | **55 / 75 / 75%** | **30 / 25 / 15%** | 0 / 0 / 4% | s1 18/18.8, 2/8, 3, 27 · s2 17/17.6, 1/4, 7, 24 |
| | h2 thrall company | 45 / 20 / 16% | 40 / 80 / 73% | 0 / 0 / 8% | s1 16/18.4, **3/12**, 11, **26** · s2 13.5/16.8, 1/7, 38, 22 |
| | h2 default seed 1 x 120 | 60 / 90 / 83 / 78% | 30 / 10 / 13 / 10% | 0 / 0 / 8 / 13% | 18/18.8 (22/22.4), 2/8 (3/12), 8 wk, 27 (36) |

- At D-0852's 4/8/12/16/20 the rooms, not the limit, stood full in half the weeks 1-10 and 70% of 11-20 (2 x 60): rooms waited on Prestige (a room held 1 + copies Prestige, the rungs' own currency; seed 1 x 120 waited 13 weeks on "Dormitory: Room (Prestige+gold+goods)"). The table itself barely mattered past week 20 (D-0851's and D-0852's runs are identical to week 60).
- A room or cell holding no Prestige took rooms-full in weeks 21-60 to 8-19%; 5/10/15/20/25 (the designer's "e.g., 5 10 15") took the opening's to 25-30% with the limit binding first in every band (55-90% of weeks at the limit). The opening's remaining rooms-full weeks are the just-in-time buy (a room is bought when the rooms fill; 3 starters, 5 rooms, a limit of 8).
- The thrall company's rooms-full weeks are its own choice (mercs held at `manyMercs` 8), not a gate. With cells at 5/10/15 it reaches 12 thralls on 3 masters by week 60 on seed 1 (26 rungs; at 4/8/12/16/20 that seed sat in a Prestige trap at 7 rungs from week 15, 140 Prestige held with 8 mercs and 4 thralls). It does not win by headcount (rungs at 60: 26 / 22 against the default's 27 / 24), so `P.prestige.manpower` (8 + 0.4) and `P.base.thrallHousing` (0.5) stay. Cells full 4-15% of weeks 21-120 with captives waiting: the pens hold more captives than cells, a mild wall, not over-filling (thralls stay within the masters: handled 100% at week 60 and 120 on the default seed 1).
- No line moved: gold walls pass, no hungry week, hard's shown odds wk 41-80 58-72% on 2 x 60 (seed 1 x 120 49.6%).

### Item 6: the soft-cap leftovers (D-0848)

- **Rounding:** usage moves in 0.5 and the limit in 0.4, so the overage is a multiple of 0.1; ceil(over x 6) costs 1 / 2 / 2 / 3 / 3 / 6 levels at 0.1 / 0.2 / 0.3 / 0.4 / 0.5 / 1.0 over (round: 1 / 1 / 2 / 2 / 3 / 6). Ceil keeps any overage felt (at least one level), which D-0839's "heavy" asks; keep it.
- **The Pens warning:** a thrall's warning now names both ways back ("or dismiss a merc (its card) or sell a thrall (Market)"); `wayBack` lost its thrall-only branch (`manpower.ts`, one test line).
- **Max HP while over:** HP comes from the working level (D-0390), the one rule Morale already uses; going over lowers it with the level and restores it when back within. Fine: one rule, and part of what makes going over heavy. A carried wound is absolute, so a merc over the limit is relatively more wounded; no change.
- **The Morale list behind the unit-card popup:** fixed in one line, `.k-pop-layer` z-index from `--z-drawer` (800) to `calc(var(--z-modal) + 20)` (870, under toasts 900 and tips 1000). Not seen in a browser.

## Verdict

1. **Decay at D-0850's rates plays:** no food or drink shortfall on 6 x 60, 1 x 120 or 1 x 240; hard's shown odds fall from 71.6% to 60.5% (into the 50-62% window) so hard's budget stays 2.8; Morale-walled 13.7% (old 14.7%); the gold lines pass (seed 2's gold wall 9-17% at 240). Goods decayed run about a fifth of goods made in weeks 1-30 (8.5% at the old rates) and a third after, mostly the winter's perishable stock. Rungs at 60: 22.5 against 24.3, all of it seed 5 (13 against 24); the other five match. No number moved; the Guild Vaults now get bought (5 levels from week 168 on seed 2 x 240) once the Market's tier-4 step is wanted.
2. **The Forger:** ranking the Type by the Forgers the Jobs leave free and letting the Forger's place take a sole-hand crafter moved the work at a forge from 1.0 to 2.9 (seed 1 x 120) and met forges from 24% to 74%; `P.forge.need` 1.7 / 2.7 / 4.3 / 6.9 / 11 is judged right and stays. Materials 28-39 per 100 weeks after the Forge with the Material ticket habit, inside D-0808's 25-50; `P.quest.unknownKinds.material` stays 20.
3. **Thralls:** masters are no longer the wall (the thrall company reaches 8 thralls on 2 masters by week 60 where it held 4 on one, 12 on 3 with the cells at 5 / 10 / 15). The cells' old top tier of 10 was the next wall; D-0851 / D-0852 lifted it, and at 5 / 10 / 15 / 20 / 25 with no Prestige on a room the manpower limit binds first for both playstyles (rooms full with the limit free 25-30% of weeks 1-20, from 50-70%).
4. **Seed 2's gold wall** was the late chase after week 120 (2 deep weeks of 64 before it) and passes on this tree; noise, no change. **Tickets:** plain recruits and captives are rightly skipped; a plain Material was a good buy skipped by the order of the week's spending, now bought first. **Gap line:** seeds 9-11 reach 20-23 rungs at 60; seed 10 alone fails, goods-walled. **Seed 3's flip:** the asked habit broke two seeds and was dropped. **Soft-cap leftovers:** ceil stays, the warning fixed, HP while over fine, the popover layer fixed.

Decisions to record (for the coordinator; Claude's, habits and engine):
- (a) The forge orders the Type ranked by the Forgers the wanted Jobs leave free (a unit held above the Forger's place, 92, does not count), and the Forger's place is exempt from the staffing's sole-hand keep (the Forger works one week a Material): met forges 24% -> 74%, work 1.0 -> 2.9 (seed 1 x 120).
- (b) `HABITS.masterSlot` 90 -> 101.5 for the first Thrall master place (above `prestigeHoldSlot` 101), `masterSlotMore` 90 for further places except in a thrall company (101.5 for every place); the pens upgrade a thrall only while the masters the wanted Jobs give can handle it; a master place is bought at `masterPlaceWant` 85 (was 70) once the places are full with captives waiting and an Intimidation hand is free for it.
- (c) A plain Material on the Market is bought before the goal spends the week's gold (Forge standing, under keepMaterials, two reserves left): 1 of 5 -> 8 of 9 seen.
- (d) The Guild Vaults: a level, and the Market's step to tier 4, are wanted at `vaultWant` 70 while a tenth of the base decay of the gold held and the stock pays the cost back within `vaultPaybackWeeks` 60: 0 -> 5 levels on seed 2 x 240 (first week 168).
- (e) The manpower warning for a thrall names both ways back (dismiss a merc or sell a thrall); the popover layer sits above modals (z-index 870).
- (g) Rooms and cells `P.base.dormRooms` = `P.base.cells` = 5 / 10 / 15 / 20 / 25 (D-0852's 4 / 8 / 12 / 16 / 20 left the rooms full with the limit free 50-70% of weeks 1-20; now 25-30%, the limit binding first in every band), and a room or cell holds no Prestige: `P.prestige.roomPrestige` 0 (was 1 + copies past the start; rooms waited on the rungs' own currency). Under D-0854; no limit change (`P.prestige.manpower` 8 + 0.4, `thrallHousing` 0.5): the thrall company does not win by headcount.
- (f) Kept, with reasons: `P.forge.need`, `P.quest.unknownKinds.material` 20, `P.quest.enemyBudget.hard` 2.8, the overage's ceil, the decay rates (D-0850).

For the designer (core design, none blocks):
- Decay at D-0850's rates takes about a fifth of the goods made in weeks 1-30 and a third after (old rates 8.5%), mostly the winter's perishables; one seed in six (seed 5) fell to 13 rungs at 60 (24 at the old rates). It plays; if the designer wants less of the harvest lost, the perishable rate is the lever.
- Rooms and cells at 5 / 10 / 15 / 20 / 25 instead of D-0852's 4 / 8 / 12 / 16 / 20, and rooms free of Prestige: inside D-0854's principle (the designer's own "e.g., 5 10 15"), but it replaces their table, so they may want to see it.
- The thrall company at D-0850's rates fell into a Prestige trap on seed 1 at the 4 / 8 / 12 / 16 / 20 table (7 rungs at 60); at 5 / 10 / 15 it reaches 26. One seed; worth a look in play.

## Next

1. A wider check of D-0850 (seed 5 and one or two slow seeds at 120) once the designer has played the rates.
2. Premium tickets (0 of 7 bought; a 2★ premium Material at 592-996 gold) as the late sink, now that gold decays at 2%.
3. Early forges (weeks 15-60) run a third short on most: the Forge's tier steps are bought late (tier 2 at week 86); `forgeUpgrade` 60 may be low.
