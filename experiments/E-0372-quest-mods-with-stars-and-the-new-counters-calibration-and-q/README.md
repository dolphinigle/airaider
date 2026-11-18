---
id: E-0372
title: Quest mods with stars and the new counters: calibration and quick bench
date: 2026-11-18
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the starred mods (D-1000, D-1001), the Melee poisons and Spirit blessings (D-1003) and the War Room ladder (D-1006), do the quest odds land near the artifact v18 section 8 targets as a first fit, and does the economy hold against main?
verdict: The shape holds for medium and for the packed columns on hard (68 / 88) and nightmare (48, 39 without the softener); hard empty sits at 34% (target ~10) and the counters lift about half what the targets ask; the economy holds against main (no stall, rungs 28-31)
decisions: [D-1000, D-1001, D-1002, D-1003, D-1005, D-1006]
commit: a898dc54b
---

## Question

The build of the mod and counter redesign (D-1000 to D-1006) on top of the quest rework (D-0991, D-0997, D-0998). The targets
(artifact v18 section 8, won: empty / basics / wrong counters / right counters / right + matched squad): easy ~95 / 97; medium
~50 / 80 / 80 / 85 / 92 with about 2 mercs in 3 injured empty and 1 in 4 with basics; hard ~10 / 20 / 30 / 70 / 85; nightmare
~0 / 5 / 15 / 45 / 75 (~20 right without the softener). This is the shape, a first fit: the full rebalance is the next agent's. What
would change our minds: if the right counters lift no more than the basics (the counters would not be the hard quest's answer), or if
the quick bench stalls.

## Setup

Branch `code/quest-mods` from main e3158c0a1, worktree `/home/irvan/airaider-mods`. Heavy steps under the shared heavy lock, `--jobs 2`.

- **Instrument:** `v5/scripts/item-calib.ts` (extended): every Arsenal unlock and every item good stocked, the War Room at tier 4;
  the five columns on the auto-player's squad (empty; basics = its best T1/T2 pack; wrong = each merc a T3 item that counters and
  helps nothing on the card; right = its full pack, price gate off, and right without the T4 softener; matched = the best of the top
  five fighters' squads, each with its own pack), and the share of the squad injured a run (empty, basics).
- **States:** seeds 1-4 at weeks 30, 60, 100, auto-played on main for E-0371 (scratchpad `s?-w*.json`), 6 boards a state.
- **Bench:** `bench --seeds 2 --weeks 120 --jobs 2` on this tree and `--baseline e3158c0a1`.

## Result

**1. The five columns (item-calib.ts, 12 states x 4 boards; won: empty / basics / wrong / right / matched; injured share of the squad empty / basics).**

| setting | medium | hard | nightmare (no softener) |
|---|---|---|---|
| main's numbers (hard 3.3, nightmare 2.9), no finalist swap | 52 / 76 / 65 / 78 / 86 · inj 70% / 44% | 21 / 31 / 23 / 39 / 63 | 2 / 5 / 3 / 13 / 47 |
| the same, the auto-player's finalist swap | 52 / 76 / 65 / 80 | 21 / 31 / 23 / 46 | 2 / 5 / 3 / 31 (18) |
| hard 2.6, nightmare 2.3 | 52 / 76 / 65 / 80 | 37 / 43 / 40 / 66 | 27 / 34 / 29 / 64 (59) |
| + modThreat Volatile 0.6, Venomous 0.75, Mirrored 0.8, Regenerating 0.8 | 57 / 79 / 68 / 85 | 56 / 66 / 61 / 86 | 33 / 38 / 36 / 72 (64) |
| hard 2.2, nightmare 2.0, the same threats | 57 / 79 / 68 / 85 | 69 / 77 / 73 / 92 | 39 / 45 / 43 / 79 (68) |
| **kept: hard 2.9, nightmare 2.6, Volatile 0.6, Venomous 0.75** | **56 / 78 / 68 / 83 / 90 · inj 65% / 40%** | **34 / 45 / 40 / 68 / 88** | **11 / 18 / 17 / 48 (39) / 55** |
| target (artifact v18 s8) | ~50 / 80 / 80 / 85 / 92 · inj ~67% / ~25% | ~10 / 20 / 30 / 70 / 85 | ~0 / 5 / 15 / 45 (20) / 75 |

Easy: 98% in every column (target ~95 / 97). Per mod on hard (kept setting, empty / right / matched): Ambush 45 / 84 / 98, Ethereal
56 / 72 / 96, Evasive 43 / 68 / 82, Mirrored 2 / 48 / 87, Regenerating 22 / 51 / 80, Single target 81 / 92 / 97, Swarm 21 / 71 / 94,
Thorns 24 / 46 / 76, Vampiric 47 / 64 / 81, Venomous 21 / 85 / 94, Volatile 6 / 79 / 97. The empty odds are bimodal (61% of hard cards
under 20%, 30% over 80%): a squad whose classes the card's mods do not touch wins empty (Ranged on Evasive, Magic on Thorns or Ethereal).

**2. Lowering foe strength lifts every column together.** Each step of the sweep moved empty and right alike: the right pack's lift on
hard stays about 25 to 35 points (target 60). The same finding as E-0371's BT-014, now from the class match: the mods bite by class, so
the cards' spread for one squad is wide, and a squad that cannot carry a mod's counter (four of the eleven are Spirit blessings) stays at 2%.

**3. Quick bench, seeds 1-2 x 120, this tree (round 1) / main e3158c0a1:**

| | this tree | main |
|---|---|---|
| rungs at 120 | 28, 31 | 28, 26 |
| quest gold a week, wk 1-30 / 31-60 / 61-90 / 91-120 | 171 / 444 / 936 / 1,429 | 153 / 427 / 914 / 1,390 |
| quests taken easy / medium / hard / nightmare | 55 / 146 / 39 / 0 | 124 / 53 / 62 / 1 |
| won medium / hard | 95% / 97% | 92% / 92% |
| medium packed / hard packed (items answering a mod) | 22 of 146 / 11 of 39 (0) | 22 of 53 / 30 of 62 (3 / 8) |
| Hard quests bought (weeks), Nightmare | 87, 73; never | 57, 48; 93, never |
| deaths a run · starters alive | 0.5 · 6/6 | 0 · 6/6 |
| stall lines | none; gap<4 72% / 83% (NO, as main) | none; gap<4 NO |
| speed, s per 100 weeks a seed | 386 | 407 |

The auto-player took the medium card at tier 1 as D-1006 means, and hard came 20-30 weeks later (tier 3). It took hard cards only
when its squad matched them (28 of 39 unpacked, won 100%) and packed no counter: a probe (seed 3, week 96) showed the Arsenal still at
tier 2, its T3 groups never bought. Fix: `HABITS.counterWantBonus` 14 on the T3 unlocks and their tier step once Hard quests stand
(D-1008 item 13). **Round 2 (raw/bench2.txt), with the fix:** the probe's Arsenal reaches tier 3 by week 96 with Bombs, Scrolls and Poisons
(Blessings wait on belts and clasps, which nothing makes there). Bench: rungs 29, 31; quest gold a week 171 / 444 / 939 / 1,582 (main
1,390 late); taken easy / medium / hard 60 / 138 / 42, won 100 / 95 / 98%; still no counter packed in a run (the T3 groups come too late
for most hard takes, and the auto-player takes hard cards its squad matches); every pass line yes; starters alive 5 of 6, deaths 0.5 a
run (main 6/6, 0); 511 s per 100 weeks (the pack search tries the T3 items now; main 407).

## Verdict

The shape holds for medium (empty ~50, basics ~80, injuries 2 in 3 empty) and for the right and matched columns on hard and nightmare.
The hard empty column sits high (34% against ~10%) and the right pack's lift is about half the targets' (the cards' class spread),
and the nightmare's matched column is low (55 against 75). Both go to the balancer with the levers named: the counter-carrying classes
(4 of 11 counters are Spirit's), the star tables (Volatile and Venomous are the outliers), the poisons' reach (one foe at a time).
