---
id: E-0250
title: Treatment fee for healing injuries: the two numbers by bench
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With healing an injury costing a treatment fee (D-0662, base + perLevel × level), which two numbers keep a starter's first injury affordable, sink late gold toward 1,500-2,000 at week 120 with no pile, and hold E-0220 / E-0241's lines?
verdict: 15 + 8 × level (Lv 3 39 gold, Lv 12 111), the auto-player keeping only the bedded Patients' fees; about 100 gold a week late (9% of quest pay), gold at 120 2,641 -> 1,560, no pile, rungs 27.5 / 38.0, hard's odds 51.2%, won 99 / 95 / 90%; the opening untouched; injuries 87 and deaths 0.6 a 100 weeks; one merc left over Food on one seed (to watch)
decisions: [D-0662, D-0670]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/heal-fee
---

## Question

The designer, 2026-11-15, verbatim: "healing injury should cost gold like in darkest dungeon, yea?" (D-0662, accepted; D-0645: the balancer sets the numbers). Built here: when the Infirmary would heal an injury, the company pays `P.roster.healFee.base + perLevel × level` gold; short of it, the injury waits filled one step from healed, the merc keeps the bed, and it heals the first week the fee is paid. The auto-player keeps the fee of each injured merc's next heal in its gold reserve (it still beds them).

Targets: (a) a starter's first injury (weeks 3-10) affordable without stalling the opening (against gold on hand then and a merc's wage, Lv 3 about 4 gold a week); (b) a real sink late: gold at week 120 toward 1,500-2,000 (E-0241 final 2,641), no pile over 10 weeks on any seed; (c) E-0220 / E-0241's lines hold: won 97-100 / 90-96 / 85-93%, hard's shown odds 50-62% (bench wk 41-80), rungs 25-30 by 60 and 37-40 by 120, no merc leaves. Reported: injuries and deaths per 100 weeks (`P.roster.maxInjuries` not touched; the deaths question is open with the designer), the fees paid a week by band.

## Setup

Worktree `code/heal-fee`, AI off, every run under the machine's heavy lock, from `v5/`. Copied from E-0241: `games.ts` (injuries now exclude a heal short of its fee), `round.sh` (labels and the `--set`), `lines.mjs`, `summarise.mjs`; new `fees.mjs` (fees a week by band from a bench dump's new `tr` field, gold held, the opening wk 3-10). A round is `round.sh <label> g120` (games 6 x 120: injuries, deaths, won, odds) and `round.sh <label> b120` (bench 6 x 120 --dump: lines, pass lines, gold), then `lines.mjs`, `summarise.mjs`, `fees.mjs`. The base is the same build with `--set roster.healFee={"base":0,"perLevel":0}` (no fee and no fee reserve: main's play). Time-boxed (the designer is playing): no 12 x 60 games and no `--quick` this pass.

## Result

### Round 1 (6 seeds x 120: games for injuries, deaths, odds; bench for the lines)

`base` is this build with no fee (`roster.healFee` 0 / 0), which plays as main: every line equals E-0241's final r0 (gold at 120 2,641, hard's odds 55.5%, rungs 27.5 / 39.7). r1's auto-player kept every injured merc's next fee in its gold reserve.

| line | target | base (no fee) | f20x10 (20 + 10 × level) | f10x6 (10 + 6 × level) |
|---|---|---|---|---|
| fee at Lv 3 / 12 / 15 | | 0 | 50 / 140 / 170 | 28 / 82 / 100 |
| fees paid a week, wk 1-20 / 21-40 / 41-80 / 81-120 | | 0 | 14 / 58 / 105 / 131 | 11 / 29 / 59 / 67 |
| fees a seed over 120 wk | | 0 | 7,430-13,310 | 4,222-7,274 |
| wk 3-10: gold held (min), weeks with a fee, the mean fee | (a) affordable | 518 (77) | 476 (77); 2 of 48, 55 | 483 (75); 1 of 48, 34 |
| quest gold / wages a week, wk 81-120 | | 1,178 / 281 | 974 / 253 | 806 / 238 |
| gold held, mean wk 81-120 | | 1,790 | 2,453 | 1,809 |
| gold at 120 (seeds) | (b) 1,500-2,000 | 2,641 (1,531-3,955) | 2,561 (1,318-3,392) | 2,587 (1,121-4,549) |
| no pile over 10 wk | every seed | yes (longest 7) | yes (10) | **no** (19) |
| goal short of gold over 60% of wk 13-120 | every seed | no (44, 53 on two) | no (49-59 on three) | no (21-55 on four) |
| won easy / medium / hard (bench) | 97-100 / 90-96 / 85-93 | 98 / 95 / 93 | 97 / 95 / 90 | 97 / 93 / **86** (2nd half 84) |
| hard's shown odds, bench wk 41-80 | 50-62% | 55.5 | **49.9** | **45.8** |
| rungs 60 / 120 | 25-30 / 37-40 | 27.5 / 39.7 | 26.8 / **35.2** | **23.2** / **35.5** |
| Morale-walled (bench) | 10-40% | 14% | 21% | 18% |
| injuries / deaths per 100 wk (games) | reported | 84.6 / 0.8 | 84.2 / 0.6 | 84.2 / 1.1 |
| left (Food, Drink) | none | 0 | 0 | 0 |

Reads:
- **The opening is untouched** (a): a starter's first heal comes rarely before week 10 (2 of 48 seed-weeks at 20 + 10), against 476 gold held then (the low 77 is week 3's, before any heal) and a weekly wage of 2-4 gold a starter; the fee there is 40-60 gold, about a quarter of a week's quest pay.
- **The fee is a big sink, but gold at 120 does not fall** (b): 20 + 10 takes 7-13k gold a seed (11% of quest pay late), and the end gold stays at 2,561. The gold the auto-player cannot spend at week 120 is what waits on goods (E-0241: the goal-short line fails on goods-walled seeds); the fee takes its gold from what it would have bought, so the cost shows as fewer rungs (39.7 -> 35.2 at 120), lower hard odds (a poorer base buys less gear) and more Morale walls (14 -> 21%). Holding every injured merc's fee also kept gold idle (gold held late 1,790 -> 2,453).
- f10x6 is noisier, not better: one seed (4) sat 19 weeks on a pile and reached only 13 rungs by week 60; hard's odds fell further. Seed to seed noise is as large as the fee's own effect at these sizes.
- Injuries do not change with the fee (84 a 100 weeks, about one a week company-wide); deaths stay 0.6-1.1 a 100 weeks.

### Round 2: the reserve narrowed, 15 + 8 × level

The auto-player now keeps only the fees of the mercs in an Infirmary bed (a heal due soon; it still beds the injured as before).

| line | target | base (no fee) | **f15x8 (final)** |
|---|---|---|---|
| fee at Lv 3 / 12 / 15 | | 0 | 39 / 111 / 135 |
| fees paid a week, wk 1-20 / 21-40 / 41-80 / 81-120 | | 0 | 13 / 45 / 89 / 104 (5 / 8 / 11 / 12% of quest pay) |
| fees a seed over 120 wk | | 0 | 6,099-11,737 |
| wk 3-10: gold held (min), weeks with a fee | (a) affordable | 518 (77) | 523 (77); none |
| quest gold / wages a week, wk 81-120 | | 1,178 / 281 | 861 / 254 |
| gold held, mean wk 81-120 | | 1,790 | 1,423 |
| gold at 60; at 120 (seeds) | (b) 1,500-2,000 | 1,249; 2,641 (1,531-3,955) | 974; **1,560** (485-3,390) |
| no pile over 10 wk | every seed | yes (7) | yes (8) |
| goal short of gold over 60% of wk 13-120 | every seed | no (44, 53) | no (52, 35 on two) |
| gold wall deeper than 3 wk in at most 20% | | yes | yes |
| won easy / medium / hard (bench) | 97-100 / 90-96 / 85-93 | 98 / 95 / 93 | 99 / 95 / 90 (2nd half 99 / 95 / 90) |
| hard's shown odds, bench wk 41-80 | 50-62% | 55.5 | 51.2 |
| rungs 60 / 120; first rung | 25-30 / 37-40; wk 2-3 | 27.5 / 39.7; 2 | 27.5 / 38.0; 2 |
| Morale-walled (bench) | 10-40% | 14% | 17% |
| injuries / deaths per 100 wk (games) | reported | 84.6 / 0.8 | 87.2 / 0.6 |
| left over Food / Drink | none | 0 | **1** (seed 4, week 23) |

Reads:
- **Every E-0220 / E-0241 line holds** and gold at 120 falls into the target (1,560): with the reserve narrowed the fee's gold comes off the late pile (gold held late 1,790 -> 1,423) as well as off purchases; the ladder loses 1.7 rungs by 120 and hard's odds 4 points, both inside their windows (hard's odds near the floor).
- The opening is untouched: no heal fell in weeks 3-10 on any seed this round; the first fees (weeks 11-20) average 59 gold against 761 gold held.
- **One merc left over Food** (seed 4, week 23: 8-9 mercs hungry in weeks 21-23 with 1,343-1,855 gold on hand): the base was short of food, not gold, so the fee is not its direct cause, but E-0241 lost none; next round.
- The games' shown hard odds in weeks 61+ read 42% (base 53%): the late band of the same drop; the bench window (41-80) is the line.

## Verdict

**15 + 8 × level** (D-0670): a starter's first heal costs about 40 gold (a quarter of a week's quest pay, against 500-750 gold held), a Lv 12 fighter's 111; the company pays about 100 gold a week late, 6-12k a seed over 120 weeks. Gold at week 120 comes down to 1,560 (from 2,641) with no pile, and every E-0220 / E-0241 line holds (won 99 / 95 / 90%, hard's odds 51.2%, rungs 27.5 / 38.0). The auto-player keeps only the bedded Patients' fees (keeping every injured merc's fee held gold idle and did not lower the end gold). 20 + 10 cost the ladder (35 rungs at 120) and hard's odds (49.9%). Injuries 84-87 and deaths 0.6-1.1 a 100 weeks, unchanged by the fee.

## Next

- One merc left over Food on seed 4 (week 23, food-short with gold on hand): watch it in the next bench; E-0241 had none.
- Hard's shown odds sit near the window's floor (51.2%); a later pass may give a little back (the fee's base) if play reads hard too hard.
- Not run this pass (time-boxed): games 12 x 60, `bench --quick`, fight seconds.
