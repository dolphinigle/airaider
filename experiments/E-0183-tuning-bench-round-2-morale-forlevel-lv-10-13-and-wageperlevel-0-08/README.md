---
id: E-0183
title: Tuning bench round 2: Morale forLevel Lv 10-13 18/27/35/42 and wagePerLevel 0.08, then 0.06 (tuning seeds 1-8 x 120, 1-3 x 240)
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With Fable's two levers from E-0180 (P.morale.forLevel Lv 10-13 12/21/30/41 -> 18/27/35/42, P.roster.wagePerLevel 0.03 -> 0.08), do the Morale gate reach 25-40% in weeks 31-90, wages 25-30% of quest pay after week 120 and idle gold under 5% after week 120, with every pass and survival line still holding?
verdict: "forLevel Lv 10-13 18/27/35/42 with wagePerLevel 0.06 (kept; 0.08 overshot) puts the Morale gate at 32-41% from week 61 (still 20% in weeks 31-60) and wages at 23-25% of quest pay late, but idle gold after week 120 stays at 28% (53% in weeks 211-240): wages cannot sink the late pile, a late gold sink is a design question; two single whole-roster hungry weeks late (40 merc-weeks, no ladder, no leave); rungs within 10% on 4 of 8 seeds (85-113%, mean 96%), first rung 8/8, deaths 1.0, starters 21/24."
decisions: [D-0526]
commit: code/pressure 23bdc7f1 plus D-0526 (r2 at wagePerLevel 0.08 in params.ts; r2b the same with --set roster.wagePerLevel=0.06, then 0.06 written to params.ts)
---

## Question

E-0180 measured the current code against the tuning stage's five targets: the Morale gate sat at 15% and 20% in weeks 31-90 (aim 25-40% every band from week 30), wages at 16-18% of quest pay late (aim 25-30%), idle gold over 2000 in 28% of weeks after 120 (aim under 5%); goods needs held 72-78% of the hands; every pass and survival line held. The senior designer (Fable) advised two numbers, benched together in one run:

- `P.morale.forLevel` Lv 10-13: 12, 21, 30, 41 -> 18, 27, 35, 42 (Morale supports 3.2 levels over the mean level at week 60; anchors Lv 9 = 5 and Lv 14 = 44 untouched). Expected: weeks 31-90 lift from 15-20% toward 25%; weeks 91-180 move little.
- `P.roster.wagePerLevel` 0.03 -> 0.08 (wages x1.41-1.49 at Lv 12-15, x1.14 at Lv 4). Expected: wages about 24-25% of quest pay late; the opening barely moves.

Risks to watch: rungs at week 120 within 10% of E-0177 r3, first rung weeks 2-4, fighters walled under half. If rungs or first-rung weeks slip over 10%, the wage step goes back to 0.06. If idle gold after week 120 stays over 5% with wages near 25%, stop: a late gold sink is a design question for the designer, not a tuning number.

What would change our minds: the gate staying under 25% in weeks 31-90 means forLevel's Lv 10-13 step is not where the slack lives; wages under 22% late means the curve needs more than a slope.

## Setup

Code: `code/pressure` from 23bdc7f1 with D-0526's two numbers in `v5/src/engine/params.ts`. Run r2: forLevel Lv 10-13 18/27/35/42 and wagePerLevel 0.08, `sh run.sh r2`. Run r2b (the advice's step-back, taken because r2 put rungs at 83% and 86% of the baseline on seeds 5 and 6 and wages at 35% late, over the 30% bound): the same forLevel with `sh run.sh r2b "" "--set roster.wagePerLevel=0.06"`. Both: bench, AI off, the default spread profile, seeds 1-3 x 240 and 4-8 x 120 with `--dump`, serial under the heavy-process lock (about 34 + 15 min each); `node summarize.mjs <tag>` prints the targets table (E-0180's script; rungs compared with E-0177 r3: 40 43 42 36 46 44 38 49). Tables in `samples/r2-summary.txt`, `samples/r2b-summary.txt`.

## Result

Both runs: no STUCK, NaN or error line; every balance.md §2 pass line `yes` (no-progress, drought, gap<4 in 80% of weeks 1-120, fighters walled under half, gold wall depth, goal short of gold over 60%, Morale-walled 10-40% at 14-17%, no pile over 10 weeks, growth to the end). 0 leaves over Food or Drink.

**Targets by 30-week band, E-0180 base / r2 (0.08) / r2b (0.06, kept)** (seeds 1-8 to week 120, seeds 1-3 after):

| band | at gate (25-40 from wk 31) | fighters walled (<50) | need hands | hungry merc-wk (0) | wages / quest pay (25-30 late) | idle > 2000 (<5 late) | goal short of gold (>60) | deaths / 100 wk |
|---|---|---|---|---|---|---|---|---|
| 1-30 | 39 / 41 / 41% | 28 / 30 / 30% | 77 / 78 / 77% | 0 / 0 / 0 | 16 / 18 / 16% | 0 / 0 / 0% | 67 / 68 / 67% | 0.4 / 0.4 / 0.8 |
| 31-60 | 15 / **20** / **20%** | 12 / 12 / 13% | 78 / 77 / 77% | 0 / 0 / 0 | 15 / 21 / 20% | 3 / 1 / 0% | 73 / 72 / 78% | 0.8 / 3.8 / 0.8 |
| 61-90 | 20 / 38 / 32% | 14 / 14 / 17% | 74 / 71 / 75% | 0 / 0 / 0 | 18 / 26 / 24% | 3 / 5 / 3% | 88 / 85 / 80% | 3.3 / 0.8 / 2.1 |
| 91-120 | 29 / **49** / 38% | 14 / 22 / 16% | 72 / 69 / 71% | 59 / 0 / 0 | 19 / 34 / 25% | 8 / 5 / 8% | 86 / 90 / 86% | 1.7 / 0.8 / 0.4 |
| 121-150 | 34 / 37 / 37% | 9 / 18 / 7% | 75 / 72 / 70% | 0 / 0 / **20** | 18 / **36** / 24% | 9 / 9 / **17%** | 86 / 76 / 79% | 4.4 / 1.1 / 2.2 |
| 151-180 | 25 / **59** / 40% | 9 / 20 / 16% | 77 / 73 / 70% | 0 / 0 / **20** | 17 / **35** / 24% | 26 / 8 / **19%** | 66 / 78 / 71% | 1.1 / 2.2 / 2.2 |
| 181-210 | 32 / **60** / 41% | 14 / 11 / 17% | 76 / 72 / 72% | 0 / 0 / 0 | 18 / **37** / **21%** | 27 / 19 / **22%** | 67 / 60 / 74% | 1.1 / 0 / 1.1 |
| 211-240 | 26 / **53** / 34% | 10 / 13 / 18% | 75 / 72 / 71% | 0 / 0 / 0 | 16 / **35** / **23%** | 50 / 19 / **53%** | 46 / 73 / 36% | 3.3 / 0 / 0 |

After week 120 (seeds 1-3): wages / quest pay 17 / 35 / 23%; gold over 2000 in 68 / 41 / 64% of weeks; idle 28 / 14 / 28%; hungry merc-weeks 0 / 0 / 40.

**Per seed, weeks 1-120 (r2 / r2b):**

| seed | rungs at 120 (E-0177 r3) | first rung | starters at 120 | goal short of gold wk 13-120 | fighters walled | deaths / 100 wk |
|---|---|---|---|---|---|---|
| 1 | 40 (100%) / 45 (113%) | 2 / 2 | 2 / 3 | 81 / 78% | 19 / 15% | 1.3 / 0.4 (x240) |
| 2 | 40 (93%) / 38 (88%) | 2 / 2 | 1 / 2 | 85 / 80% | 16 / 20% | 2.1 / 2.1 (x240) |
| 3 | 38 (90%) / 41 (98%) | 3 / 3 | 2 / 2 | 86 / 86% | 19 / 26% | 0.4 / 0.8 (x240) |
| 4 | 33 (92%) / 38 (106%) | 3 / 3 | 3 / 3 | 76 / 87% | 23 / 25% | 0.8 / 0 |
| 5 | 38 (83%) / 39 (85%) | 4 / 4 | 3 / 3 | 93 / 83% | 29 / 18% | 0 / 0 |
| 6 | 38 (86%) / 38 (86%) | 3 / 3 | 1 / 3 | 67 / 69% | 17 / 17% | 3.3 / 2.5 |
| 7 | 38 (100%) / 37 (97%) | 4 / 4 | 2 / 3 | 80 / 67% | 16 / 14% | 0.8 / 2.5 |
| 8 | 49 (100%) / 48 (98%) | 3 / 3 | 2 / 2 | 75 / 81% | 17 / 17% | 1.7 / 0.8 |

Lines (r2 / r2b): rungs within 10% 6/8 / 4/8 (r2b mean 96% of the baseline, r2 93%) · first rung weeks 2-4 8/8 / 8/8 · starters alive at 120 16/24 / 21/24 · deaths weeks 1-120 1.5 / 1.0 per 100 weeks · goal short of gold over 60% 8/8 / 8/8.

Observations:
- **Wages and late Morale are coupled.** At 0.08 the wage bill ate the gold that bought Morale goods: median Morale at week 180 fell from 104 (base) to 56 and the gate rose to 53-60% late (over the 40% bound); fewer late levels too. At 0.06 Morale at week 180 is 97 and the gate 34-41%.
- **Morale slack mid-game:** at week 60 (seeds 1-3 medians) the mean level is 8.8 against Morale supporting 10.7 (base 8.6 against 11.8). Weeks 31-60 stay at 20%: the mean merc there is Lv 6-9, under the Lv 9 anchor (5 Morale, every need through tier 1), which this change leaves alone.
- **Idle gold late does not follow wages.** At 0.06 the late pile is back to E-0180's 28% (53% in weeks 211-240); even at 0.08 it was 14%. The goal is not short of gold in most of those weeks: what is left to buy late is goods- or Prestige-walled. Per the advice, this is the stop: a late gold sink is a design question, not a tuning number.
- **Hungry weeks:** r2b has two single whole-roster weeks (seed 2 week 136, seed 3 week 164; 20 mercs each), no ladder, no leave; r2 had none, E-0180 had three. They move with the seed's path, not the number.
- **Rungs:** the per-seed rung count moves 85-113% between runs that change only the wage slope (seed 1 100% at 0.08, 113% at 0.06; seed 4 92% / 106%): the seeds diverge more than the dial moves them (D-0522 saw the same), so the 10% line reads seed noise at this size.

## Verdict

Keep forLevel Lv 10-13 18 / 27 / 35 / 42 and wagePerLevel 0.06 (D-0526): the Morale gate holds 32-41% in every band from week 61 (target 1 passes there, weeks 31-60 still 20%), wages climb to 23-25% of quest pay from week 91 (just under the 25-30 aim), the pass and survival lines hold (first rung 8/8, deaths 1.0, starters 21/24), rungs at week 120 within 10% on 4 of 8 seeds at a mean of 96%. Idle gold after week 120 stays at 28%: no wage slope fixes it (0.08 still left 14% and broke late Morale), so what gold buys after week 120 goes to the designer. Weeks 31-60's gate sits under the Lv 9 anchor; moving it means the anchor (D-0300) or Lv 6-9, a next round.

## Next

The designer: a late gold sink (what gold buys after week 120). A tuning round 3, if wanted: the gate in weeks 31-60 (forLevel Lv 6-9 or the Lv 9 anchor, D-0300), and the two whole-roster hungry weeks traced.
