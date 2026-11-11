---
id: E-0177
title: World level engine bench on tuning seeds 1-8 x 120 and 1-3 x 240
date: 2026-11-11
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the world level built in the engine (D-0521, D-0520's size with the up-clamp at +1), does the competent auto-player's board meet Fable's acceptance bounds on tuning seeds 1-8 x 120 and 1-3 x 240 against today's board (taken-odds spread, the easy card, the best card under 40%, took, hard share, quest pay, deaths, rungs)?
verdict: "Fable's round(4 + rungs / 5) clamped -2..+1 is too easy in play (the squad outgrows it in weeks 31-120: the hard sure, pay 123-127% of today's); round(5 + rungs / 5) with medium's part level 0.97 (r3) meets the spread (8 of 8 seeds), best-under-40% (max 2 weeks), took (94%+), hard share (31-48%) and deaths (1.6 per 100 weeks) lines and pay 102-107% in weeks 31-120; still off: pay 76% in weeks 1-30 and 105-130% late, the easy card under 70% in 8% of weeks 91-120, rungs off by over 10% on seeds 1, 3, 5. D-0522."
decisions: [D-0521, D-0522]
commit: code/pressure, the world level stage (D-0521, D-0522); base at 3451ced0
---

## Question

D-0507 item 1 (the designer: "world level sounds good") puts the quest board on a world level the squad does not set. E-0175's replay sized it (D-0520), but a replay does not let the squad, its gold and its rungs answer the new board. This bench plays it. Fable's acceptance bounds (by 30-week band, seeds 1-8 x 120; the 3 x 240 run reads the late bands):

- taken odds: per-seed spread across bands at least 8 points on at least 6 of 8 seeds;
- the easy card: mean at least 80% every band, under 70% in at most 5% of weeks per band;
- the best card under 40%: no run over 4 weeks on any seed;
- took (a card at 60%+): at least 90% of weeks every band;
- the hard share of takes: 15-65% every band;
- quest pay: 85-110% of today's by band;
- deaths: at most 2.5 per 100 weeks pooled;
- rungs paid at week 120: within 10% of today's per seed.

What would change our minds: a band with the best card under 40% for long runs or pay under 85% (a spiral), or no change from today's flat odds (the rule does nothing).

## Setup

Code: `code/pressure`. `run.sh <tag> [v5 dir] [--set ...]` runs the bench (`npm run -s cli -- bench`, AI off, normal profile) on seeds 1-3 x 240 and 4-8 x 120 with `--dump` (D-0521: each week's board odds for the safe squad, the medium card's level, the board squad's fighting level, the quest taken and its pay, rungs; death weeks), serial under the heavy-process lock. The auto-player is deterministic, so seeds 1-3's first 120 weeks are the 8 x 120 run's. `base` is today's board (a detached worktree at 3451ced0 with only the dump patch); the build's rounds follow. `summarize.mjs <tag> [base]` prints the acceptance lines by band and per seed. Raw output in `raw/` (gitignored).

## Result

All runs: 8 of 8 seeds ran (1-3 x 240, 4-8 x 120), no STUCK, NaN or error line, every balance.md pass line yes. About 67 min a round (36 min for 3 x 240, 30 for 5 x 120). Odds are the shown odds for the safe squad (boardOdds) when the week began. "band-world" is the board squad's fighting level minus the world level (today: the squad's level by construction). Summaries in `samples/`.

**Pooled by band** (taken odds · took · easy card mean · easy <70 · best <40 · hard share · band-world · pay vs base):

| band | base (today, squad-set) | r1: Fable's 4 | r2: base 5 | **r3: base 5, medium 0.97** |
|---|---|---|---|---|
| 1-30 | 84 · 99 · 95 · 1 · 1 · 60 · 0 · 323 g | 88 · 99 · 93 · 3 · 1 · 43 · -0.6 · 99% | 88 · 98 · 92 · 5 · 2 · 31 · -0.9 · 83% | 83 · 98 · 93 · 4 · 2 · 31 · -1.0 · **76%** |
| 31-60 | 84 · 94 · 92 · 6 · 4 · 46 · 0 · 766 g | 94 · 99 · 95 · 1 · 0 · **70** · +0.4 · **123%** | 91 · 98 · 93 · 4 · 2 · 40 · -0.4 · 106% | 88 · 98 · 94 · 3 · 1 · 46 · -0.3 · 102% |
| 61-90 | 89 · 99 · 94 · 3 · 1 · 38 · 0 · 972 g | 94 · 100 · 95 · 2 · 0 · 63 · +0.3 · **127%** | 89 · 99 · 94 · 1 · 0 · 42 · -0.1 · 113% | 91 · 97 · 93 · 4 · 2 · 42 · -0.4 · 103% |
| 91-120 | 94 · 98 · 93 · 4 · 2 · 38 · 0 · 1139 g | 93 · 99 · 94 · 2 · 0 · 50 · -0.2 · **126%** | 84 · 94 · 89 · **10** · 4 · 38 · -0.4 · 112% | 86 · 94 · 90 · **8** · 4 · 40 · -0.8 · 107% |
| 121-150 (1-3) | 94 · 99 · 95 · 2 · 0 · 35 · 0 · 1205 g | 89 · 100 · 94 · 2 · 0 · 40 · -0.3 · 152% | 92 · 99 · 94 · 3 · 0 · 48 · -0.6 · 134% | 94 · 100 · 94 · 2 · 0 · 38 · -1.0 · **125%** |
| 151-180 | 94 · 98 · 94 · 2 · 1 · 30 · 0 · 1656 g | 94 · 100 · 94 · 2 · 0 · **66** · -0.7 · 140% | 91 · 98 · 93 · 3 · 1 · 58 · -1.0 · 117% | 91 · 100 · 95 · 1 · 0 · 41 · -1.0 · 105% |
| 181-210 | 94 · 99 · 94 · 2 · 0 · 31 · 0 · 1770 g | 94 · 99 · 94 · 2 · 1 · 42 · -0.7 · 120% | 95 · 100 · 95 · 1 · 0 · 58 · -1.0 · 119% | 92 · 100 · 93 · 4 · 0 · 48 · -1.0 · 110% |
| 211-240 | 95 · 98 · 95 · 2 · 0 · 33 · 0 · 1722 g | 94 · 99 · 90 · **7** · 1 · 35 · -0.7 · 120% | 88 · 99 · 93 · 3 · 1 · 60 · -0.9 · 135% | 93 · 100 · 94 · 2 · 0 · 44 · -1.0 · **130%** |

**Per seed (1-8, weeks 1-120):**

| | base | r1 | r2 | r3 |
|---|---|---|---|---|
| taken-odds spread across bands (pts; line >= 8 on 6 of 8) | 15 23 15 12 21 47 10 1 (7/8) | 4 9 6 11 11 14 7 0 (**4/8**) | 4 4 5 12 9 12 13 55 (**5/8**) | 13 8 17 22 19 19 31 24 (8/8) |
| longest run best <40% (wk; line <= 4) | 1 1 4 1 1 2 2 0 | 0 2 1 0 1 0 0 0 | 1 0 1 3 1 0 3 3 | 1 0 0 2 0 2 2 2 |
| rungs at week 120 | 47 44 31 37 38 40 42 48 | 49 42 42 37 40 46 37 49 | 42 44 38 39 39 48 37 49 | 40 43 42 36 46 44 38 49 |
| rungs vs base (line +-10%) | | 104 95 **135** 100 105 **115** **88** 102 | **89** 100 **123** 105 103 **120** **88** 102 | **85** 98 **135** 97 **121** 110 90 102 |
| deaths per 100 wk (8 x 120 · 3 x 240; line <= 2.5) | 2.3 · 1.8 | 1.8 · 1.3 | 1.0 · 1.5 | 1.6 · 1.7 |

Round notes:
- **r1** (Fable's numbers): the opening world is held at the band + 1 (51% of weeks 1-30 clamped), then rungs / 5 falls behind the squad in weeks 31-120 (clamped 10%): cards at band - 2 .. band, the hard sure (seed 3 took the hard in 100% of weeks 61-90), pay 123-127%. Fable's fallback (lower the base to 3) would make it easier still, so r2 raised it.
- **r2** (`--set quest.worldBase=5`): pay and hard share back in range mid-game; the world sits at the + 1 clamp 33-43% of weeks 61-120 and 69-100% after week 120. Seed 8 weeks 74-109: the top fighter carried injuries, the safe squad read the hard 4% while the auto-player sent the hurt merc and won (taken odds 41-53%: a reading artifact of the safe-squad odds, also in base seed 6).
- **r3** (`--set quest.worldBase=5,quest.difficultyThreat={"easy":1,"medium":0.97,"hard":0.92}`): the medium card's foes take back the part level it lost (world + 0 against the old squad + 1). Spread 8 of 8, pay 102-107% in weeks 31-120. The easy card's weeks under 70% in 91-120 come from seeds 4, 6, 7 (10-23% each), weeks the safe squad is weaker than the band (a hurt top fighter).

**Golden check:** before regenerating, every seed's first difference is its first board (seeds 1-4 and 6: week 1 done, gold 179 -> 156 on seed 1 with 2 wood more from a goods drop; seed 5: week 2 done), the board's cards moved from 1 / 2 / 2 to 1 / 2 / 3.

## Verdict

Fable's rule holds in play without a spiral, but its base is a level low: the replay (E-0175) held the squad fixed, and in play an easier board feeds the squad (sure hards, more gold and XP), so the squad outran round(4 + rungs / 5) and the board turned easy and rich. round(5 + rungs / 5), clamped -2..+1, with medium's part level 0.97 meets five of Fable's eight lines outright (spread, best under 40%, took, hard share, deaths), pay in weeks 31-120 (102-107%), and misses: pay in weeks 1-30 (76%: the opening world is held at the band + 1, a level harder than the old opening board), late pay on seeds 1-3 (105-130%), the easy card under 70% in 8% of weeks 91-120 (hurt top fighters), and rungs at week 120 within 10% on 5 of 8 seeds (seed 3 runs 23-35% over in every round and seed 6 10-20%, so the seeds diverge rather than the dial setting them). D-0522 takes r3. Three rounds of two numbers used; the rest is reported, not tuned.

## Next

The opening's pay (weeks 1-30, the world held at the band + 1) is the line most likely to be felt; a playtest decides whether a harder opening board is the pressure the designer wants or a chore.
