---
id: E-0240
title: Contracts Office by tier, no tier-1 seed, quest fights 2 / 2 / 3: balance lines against main
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0644 built (the Contracts Office by tier, no seed for a tier-1 good's yield, quests 2 / 2 / 3 fights), do E-0220's balance lines (won by difficulty, hard's shown odds, fight seconds, rungs, gold, deaths) still hold, and which few numbers bring back the ones that miss?
verdict: Three enemy budgets refit the 2 / 2 / 3 fight quests (easy 1.9, medium 2.3, hard 2.8); every quest line holds, gold pressure runs lower than before
decisions: [D-0644, D-0660]
commit: code/contracts-water-quests
---

## Question

D-0644 (accepted, the designer's playtest notes) changes three things at once: the Contracts Office opens at the tier-1 price with one small Supply a week and grows by tier (`P.contracts.byTier`), a tier-1 good's yield takes no seed (`P.base.seedFromTier` 2), and quests are easy 2 fights + 1 check, medium 2 + 2, hard 3 + 1 (`P.quest.length`; was 3 + 1, 2 + 2, 2 + 1: medium already had two fights, so the change the designer asked for lands on easy and hard). D-0645: the numbers are starting points, the balancer has the final say. Targets are E-0220's: won easy / medium / hard 97-100 / 90-96 / 85-93%, hard's shown odds 50-62% (bench weeks 41-80), a normal fight 10-18 s and a boss fight 16-26 s, rungs about 25-30 by week 60 and 37-40 by 120, the first rung in week 2-3, no gold pile, every pass line. A miss is fixed with as few numbers as possible (the enemy budget by difficulty first).

## Setup

E-0220's scripts, copied here (`games.ts`, `summarise.mjs`, `round.sh` with its paths renamed). Baseline: the branch's base commit `6807ede28` exported with `git archive` to the scratchpad and run there with the same scripts; the change: worktree `code/contracts-water-quests`. A round is `bash ../experiments/E-0240-*/round.sh <label> all [--set k=v]` from `v5/` under the heavy lock: `games.ts` seeds 1-12 x 60 (g60), seeds 1-6 x 120 (g120), `bench --quick`, `bench --seeds 6 --weeks 120` with the summary (b120). AI off. Raw output in `raw/` (gitignored).

## Result

Rounds (`round.sh`; `base` is the base commit, the rest the branch; `--set` only where the numbers were not yet in `params.ts`). Columns: won easy / medium / hard % (takes), the shown board odds (easy / medium / hard, all weeks; hard in weeks 41-60), fight seconds (normal / boss, all), deaths a 100 weeks, and from the 6 x 120 bench the rungs and gold at 120 and the office's gold a week.

| round | numbers | won, 12 x 60 | won, 6 x 120 | shown odds e / m / h (h wk 41-60), 12 x 60; 6 x 120 | normal / boss s | deaths | rungs 120 | gold 120 | office g/wk |
|---|---|---|---|---|---|---|---|---|---|
| base | 3 / 2 / 2 fights, budget 2.7 / 2.4 / 2.4 | 99 / 92 / 91 (77 / 279 / 359) | 99 / 94 / 90 (119 / 275 / 319) | 94 / 84 / 56 (59); 94 / 82 / 52 (57) | 15.1 / 20.6 | 0.0; 0.1 | 39.3 | 1,501 | 39.5 |
| r0 | 2 / 2 / 3 fights, budgets as before | 93 / 93 / 95 (43 / 58 / 589) | 91 / 94 / 95 (45 / 83 / 569) | 85 / 79 / 78 (70); 85 / 79 / 77 | 14.9 / 19.5 | 0.1; 0.4 | 43.0 | 4,457 | 18.6 |
| r1 (g60) | easy 2.0, hard 3.0 | 96 / 93 / 92 (141 / 257 / 316) | | 93 / 77 / 48 (49) | 15.0 / 19.8 | 0.3 | | | |
| r2 | easy 1.9, hard 2.9; the office habit | 98 / 91 / 90 (142 / 246 / 325) | 98 / 90 / 91 (145 / 260 / 309) | 94 / 77 / 50 (50); 94 / 77 / 51 (43) | 14.2 / 19.0 | 0.1; 0.0 | 38.8 | 2,460 | 12.6 |
| **r3 (final)** | easy 1.9, medium 2.3, hard 2.8; Captive buyer at office T2 | **100 / 92 / 89** (99 / 238 / 381) | **97 / 94 / 89** (115 / 236 / 364) | 94 / 78 / 53 (54); 93 / 81 / 54 (59) | 14.3 / 18.5 | 0.7; 0.7 | 40.8 | 2,179 | 23.0 |

| **r4 (after merging main, E-0230)** | the r3 numbers on main's tree (tier steps +5%, toggles +25%, the auto-player's toggles) | 97 / 94 / 90 (108 / 220 / 389) | 98 / 92 / 91 (113 / 253 / 354) | 93 / 76 / 54 (53); 95 / 84 / 56 (62) | 13.6-14.8 / 18.0-19.6 | 0.4; 0.1 | 38.7 | 2,790 | 25.1 |

Hard's shown odds in bench weeks 41-80 (E-0220's measure, from the 6 x 120 dump): base 56.6%, r0 70.0%, r2 42.9%, r3 54.8%, r4 60.1%. Rungs at 60 / 120 (6 x 120): base 28.2 / 39.3, r3 29.8 / 40.8, r4 27.7 / 38.7; the first rung in week 2-3 on every seed in every round. Main after E-0230 read (its README): won 99 / 95 / 88%, hard odds 53.7%, rungs 26.5 / 38.0, gold at 120 1,857.

r4 pass lines (6 x 120): every line but two, each on one seed: "the goal short of gold in over 60% of weeks 13-120" (seed 5, 58%) and "no pile over 10 weeks" (seed 4, 12 weeks). Office (`office.ts`, r4 code, seeds 1-3 x 120): built in weeks 23-56, T2 in weeks 60-106, never T3; Captive buyers 5, 1, 0.

- **r0, the shape alone:** hard's three fights split the same budget three ways and each fight was two thirds of an old hard fight: hard's shown odds 52 → 77%, the auto-player took hard in 80% of quests, gold piled (4,457 at 120) and rungs ran over (43). Easy's two fights each held half again an old easy fight: easy's odds 94 → 85%, won 91-93% (under 97). Medium did not change shape, yet its shown odds fell 82-84 → 77-79% in every branch round (r0-r2), its won to the 90% floor: an indirect effect (the squads it meets), so its budget took 0.1 too.
- **The office under the auto-player** (`office.ts`, seeds 1-3 x 120): before the habit fix it built the office in weeks 16-71 and bought T2 in weeks 59-84 only (an unstaffed avenue building's tier step was scored at 0.3, but since D-0508 the board is dealt unstaffed); after it, built in weeks 12-52, T2 in weeks 44-95, T3 never; with the Captive buyer at T2 (r3) built in weeks 21-38, T2 in weeks 58-87 on two seeds, T3 at week 119 on one, Captive buyers 16 and 4 on those seeds.
- **Pass lines (r3):** every line on 6 x 120 but "the goal short of gold in over 60% of weeks 13-120" on seed 2 (58%; the base failed it on seeds 4 and 6, 55 and 56%); the quick bench's 2 x 60 fails the same line (48, 42%; the base passed, 65, 67%). No pile line fails (piles 1-5 weeks). The first rung in week 2 or 3 on every seed (the base 2-3); rungs by week 60 28 and 31 on the quick bench (the base 31, 29).
- **Gold** at the end runs higher than the base (2,179 against 1,501; seeds 524 to 4,096) while the office pays less (23 against 39.5 gold a week: one small Supply a week for the first T2 weeks, Captive buyers 27 against 65): the quests pay more (about 860 against 744 gold a week, mean of seeds). Why was not traced (a likely part: more of the medium and hard cards won).

## Verdict

D-0644 holds with three numbers moved: the enemy budget easy 2.7 → 1.9, medium 2.4 → 2.3, hard 2.4 → 2.8 (for the 2 / 2 / 3 fight shape). Won 97-100 / 92-94 / 89%, hard's shown odds 53-54% (target 50-62), fights 14.3-14.7 s and 18.4-18.5 s, deaths 0.7 a 100 weeks (up from 0-0.1, nearer E-0220's 0.8-2.5), rungs 40.8 at 120 (a rung over 37-40). Gold pressure is lower than the base (gold at 120 2,179 against 1,501; the quick bench's gold-short line fails): left for the whole-game pass. The office's table moved one entry (the Captive buyer from T3 to T2) and the auto-player now upgrades an unstaffed office.

**After the merge (r4):** every quest line still holds (won 97-98 / 92-94 / 90-91%, hard's odds 60.1% in weeks 41-80, inside 50-62 near its top; fights 13.6-14.8 / 18.0-19.6 s; rungs 27.7 / 38.7, first rung week 2-3). Gold runs higher than main's (2,790 against 1,857 at 120) and two pass lines fail on one seed each (gold-short 58%, a 12-week pile): the gold pressure is the open item for the whole-game pass.

## Next

The whole-game balance pass (after both builders merge): gold pressure (the gold-short line), the office's pace (T3 is rarely reached in 120 weeks by the auto-player), rungs at 120 a little over.
