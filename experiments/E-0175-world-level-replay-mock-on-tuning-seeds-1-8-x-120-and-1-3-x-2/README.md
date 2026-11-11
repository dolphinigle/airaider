---
id: E-0175
title: World level replay mock on tuning seeds 1-8 x 120 and 1-3 x 240
date: 2026-11-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: If the quest board's level followed a world level (Prestige rungs paid / 2.5, clamped to the squad's fighting level +-4; cards at world -1 / world / world +1) instead of the squad's fighting level, what would the competent auto-player's quest odds look like by 30-week band (taken odds, the easy card's odds, weeks with no card at 40%, hard share, squad minus world), and how do rungs / 2 and weeks / 8 compare?
verdict: "Fable's rungs / 2.5 clamped +-4 spirals in the replay: the world outruns the competent squad by 2-4 levels from week 61 (a card worth taking in 56% / 43% of weeks 61-120 and 19-40% after, the best card under 40% for up to 109 weeks running, quest pay 33-55% of today's); rungs / 2 spirals from week 31 and weeks / 8 from week 91. A quest level is a cliff (one level over the squad costs 50-90 points of played-out odds), so taken odds stay 84-97% under every model and the felt change is how many cards are takeable and what they pay. The size that holds: world = round(4 + rungs / 5) clamped to the squad's level +-2 (pay 87-106% of today's, the best card under 40% at most 2 weeks running, the hard share 17-61%), D-0520."
decisions: [D-0520]
commit: feb23918 (code/pressure), no engine change
---

## Question

D-0507 item 1 (the designer: "world level sounds good") replaces "the quest level follows the strongest squad's fighting level" with a world level the squad does not set. Before the engine changes, the pressure design (scratchpad full text, section C "B1 world level") asks for a replay mock: take the bench's weekly boards, re-level each card to the world level and shift its odds, and see whether the odds stop being flat at 84 to 93% across the game without a death spiral. Fable's pass line: taken odds vary over 20 points between bands within a seed, the easy card never under 70%; fail if a band's best card is under 40% for over 4 weeks running.

What would change our minds: if the world level sits at the squad's level most weeks (no felt difference), or if it outruns the squad so far that the best card falls under 40% for long runs (a spiral), the formula's size is wrong, whatever the rule.

## Setup

Code: `code/pressure` at feb23918 (D-0518 on top of D-0512), no engine change. The auto-player (the bench's policy, normal profile, AI off) plays tuning seeds 1-3 x 240 and 4-8 x 120; seeds 1-3's first 120 weeks are the 8 x 120 run's (the recorder only reads: seed 1 x 25 ended with the same gold, rungs and quest outcomes as a plain run). Rungs paid at week 120 on 4-8 (37 38 40 42 48) match the bench (E-0166 at 70a54ae3 read 37 38 40 42 50).

- `board-diag.ts` (run by `run.sh`, about 95 min serial under the heavy lock) records each week's board as the plan opens: every card's difficulty, level, star, size, budget, its shown odds and downs (`boardOdds`, the safe squad a player would send), the board's base (the squad's fighting level, medium's level - 1), the rungs paid, the card the auto-player took and its outcome. For each model in `models.mjs` it also plays each card out at the level that model would give it (`estimateQuest`, 64 runs, the safe squad from `bestSquad` at the card's own level).
- `models.mjs`: world = round(f(rungs, week)), clamped to the squad's level +-4 (or +-2, the ` c2` suffix) and to 1..25; the cards at world -1 / world / world +1 (today: squad -1 / +1 / +1).
- `replay.ts` replays every week under each model and two odds readings: **eng**, the engine's played-out odds at the new level (interpolated between recorded levels for the fitted models, about 68% exact; 100% for the three spec models); **lin**, the spec's shift, the shown odds minus 20 points a level moved (2..98%). A competent chooser takes the card with the best odds x budget less (1 - odds) x 0.5 x the easy budget among cards at 60%+ (HABITS.minWin, injuryCost); the budget follows `questBudget` at the new level. It prints, by 30-week band, pooled (weeks 1-120 over 8 seeds, 121-240 over 3) and per seed: taken odds, took (weeks with a card at 60%+), the easy card's odds and the share of weeks it is under 70%, the share of weeks the best card is under 40%, the hard share of takes, squad level - world level, and quest pay a week against today's board through the same chooser. `npx tsx replay.ts raw/s1-3x240.json raw/s4-8x120.json [--per-seed] [--eng-only] [--models 'a;b']`.
- Outputs: `samples/replay.txt` (pooled, both readings, seven models) and `samples/replay-per-seed.txt` (per seed, the three spec models and 4 + rungs / 5 c2). Raw JSON in `raw/` (gitignored).

## Result

The rungs paid and the squad's fighting level by band (seeds 1-3, mean): rungs 6-7 / 16-19 / 25-35 / 29-42 / 32-48 / 39-52 / 47-54 / 50-57; squad level 3.5-4.5 / 8.2-8.9 / 9.1-11.3 / 10.7-12.7 / 11.8-14.2 / 13-14.8 / 13.6-15.2 / 14.1-15.2. Rungs grow almost linearly (about 0.24 a week), the squad's level flattens after week 60. A level above the squad is a cliff in the played-out odds: seed 1 week 21 (squad level 5), the medium plays out 98% at level 3, 88% at 5 and 15% at 6; week 20 the easy card 95% at level 4 and 36% at 5; week 13 the hard 76% at level 4 and 10% at 5 (board-diag's 25-week test run).

**Engine odds, pooled** (taken odds · took · easy card · easy <70 · best <40 · hard share · squad - world · pay vs today):

| band | today (squad, -1/+1/+1) | world = rungs / 2.5, +-4 | rungs / 2, +-4 | weeks / 8, +-4 | 4 + rungs / 5, +-2 |
|---|---|---|---|---|---|
| 1-30 | 93 · 99 · 97 · 1 · 1 · 59 · 0 · 100 | 96 · 99 · 97 · 1 · 0 · 83 · +1.6 · 86 | 95 · 98 · 96 · 2 · 2 · 72 · +0.9 · 92 | 97 · 100 · 98 · 0 · 0 · 86 · +2.0 · 81 | 84 · 95 · 81 · 22 · 2 · 35 · -0.9 · 87 |
| 31-60 | 93 · 94 · 93 · 6 · 4 · 52 · 0 · 100 | 95 · 95 · 93 · 7 · 3 · 66 · +0.8 · 97 | 91 · 72 · 72 · 33 · 24 · 47 · -1.2 · 73 | 97 · 100 · 98 · 0 · 0 · 87 · +2.7 · 98 | 93 · 98 · 94 · 5 · 2 · 61 · +0.6 · 102 |
| 61-90 | 92 · 99 · 96 · 3 · 1 · 42 · 0 · 100 | 91 · **56** · 59 · 50 · **34** · 26 · -1.9 · 55 | 87 · **26** · 31 · 78 · **67** · 2 · -3.5 · 19 | 96 · 100 · 97 · 2 · 0 · 64 · +1.1 · 113 | 89 · 98 · 91 · 8 · 0 · 48 · +0.2 · 102 |
| 91-120 | 92 · 98 · 95 · 5 · 2 · 44 · 0 · 100 | 88 · **43** · 47 · 61 · **47** · 17 · -2.8 · 33 | 84 · **23** · 27 · 83 · **70** · 0 · -3.7 · 13 | 92 · 74 · 73 · 31 · 18 · 18 · -1.2 · 66 | 89 · 94 · 89 · 13 · 2 · 34 · +0.3 · 88 |
| 121-150 | 93 · 99 · 96 · 2 · 0 · 42 · 0 · 100 | 92 · 40 · 44 · 61 · 57 · 50 · -2.2 · 44 | 86 · 22 · 28 · 82 · 70 · 0 · -3.3 · 12 | 79 · **17** · 25 · 88 · **71** · 0 · -3.4 · 8 | 87 · 98 · 88 · 18 · 0 · 38 · +0.2 · 101 |
| 151-180 | 93 · 98 · 96 · 3 · 2 · 36 · 0 · 100 | 87 · 36 · 37 · 71 · 62 · 22 · -3.0 · 26 | 82 · 19 · 24 · 86 · 74 · 0 · -3.8 · 9 | 83 · 17 · 20 · 87 · 81 · 0 · -4.0 · 8 | 88 · 100 · 93 · 2 · 0 · 43 · +0.4 · 106 |
| 181-210 | 94 · 99 · 96 · 2 · 0 · 37 · 0 · 100 | 85 · 19 · 23 · 84 · 79 · 0 · -3.9 · 10 | 87 · 17 · 20 · 86 · 81 · 0 · -4.0 · 9 | 87 · 17 · 20 · 86 · 81 · 0 · -4.0 · 9 | 86 · 100 · 91 · 7 · 0 · 30 · +0.5 · 92 |
| 211-240 | 95 · 98 · 97 · 2 · 1 · 32 · 0 · 100 | 90 · 22 · 25 · 80 · 77 · 0 · -4.0 · 13 | 90 · 22 · 25 · 80 · 77 · 0 · -4.0 · 13 | 90 · 22 · 25 · 80 · 77 · 0 · -4.0 · 13 | 91 · 98 · 94 · 6 · 0 · 17 · +0.1 · 90 |

Per seed 1-8 (engine odds): taken-odds spread across bands, longest run with the best card under 40%:
- today: 5 9 6 3 3 7 2 1 pts; 1 1 4 1 1 2 2 0 wk.
- rungs / 2.5: 27 9 27 11 21 9 20 14 pts; **14 109 48** 2 **6 13 16** 1 wk (Fable's fail line, over 4 weeks: 6 of 8 seeds).
- rungs / 2: 26 22 23 13 1 9 21 15 pts; 14 109 48 46 63 29 16 3 wk (7 of 8).
- weeks / 8: 14 23 22 6 6 7 5 0 pts; 12 96 48 2 3 2 2 0 wk (3 of 3 long seeds, from week 91).
- 4 + rungs / 5, +-2: 22 12 12 9 8 13 8 12 pts; 2 1 0 0 0 2 2 0 wk (0 of 8).

The per-seed world under rungs / 2.5 (samples/replay-per-seed.txt) shows both faces Fable wanted, too strongly: seed 3 (a strong squad, few rungs) has an easy board that pays 145-204% of today's in weeks 31-150, then falls 4 levels behind from week 181 and takes nothing in weeks 211-240; seed 2 takes no quest at all in weeks 121-210.

The fitted family (eng, pooled): 3 + rungs / 5 sits 0.8-1.6 levels under the squad (an easier board than today: hard share 44-75%, pay 93-115%); 4 + rungs / 5 tracks the squad (squad - world -0.9..+0.6) and the +-2 clamp only trims the opening (easy <70 in 22% of weeks 1-30 against 35% at +-4); 5 + rungs / 5 sits half a level over the squad (pay 74-95%, easy <70 in 12-45% of weeks, best <40 at most 3 weeks running). The linear 20-point reading (lin) agrees in shape and is harsher once the world is over the squad (rungs / 2.5 takes nothing in weeks 181-240), since the shown odds are capped at 96%.

## Verdict

Reading: Fable's world = rungs / 2.5 (+-4) fails its own spiral line on 6 of 8 seeds. Rungs paid grow about linearly while the competent squad's fighting level flattens after week 60, so a linear map of rungs either sits under the squad early or over it late; and because a quest level is a cliff in the played-out odds (one level over the squad's costs 50-90 points), a world over the squad does not make the odds tense, it makes the board untakeable (a card worth taking in 19-56% of weeks after week 60, quest pay down to 10-55%). Taken odds stay 84-97% under every model, since a competent chooser only takes what it wins; the felt change is how many cards are takeable and what they pay, so Fable's "taken odds vary over 20 points between bands" is the wrong line (findings: the odds are bimodal, E-0102). rungs / 2 and weeks / 8 are worse. The size that keeps the rule's point without a spiral is world = round(4 + rungs paid / 5), clamped to the squad's level +-2: it follows the competent squad on average, so a seed ahead on Prestige meets a board a level up (fewer sure hards) and a seed whose squad outgrew its base meets an easier, poorer one; pay stays 87-106% of today's and the best card is under 40% at most 2 weeks running. D-0520 records it for the engine stage.

Limits: a static replay. The squad, its XP and gold, and the rungs do not answer the new board (a real player behind the world earns less and falls further, ahead of it banks more); the fitted models' odds are 31% interpolated; the safe squad is the one chosen at the card's own level. The engine stage's bench (deaths, rungs within 10% of today, the take share by band) settles it.

## Next

The engine stage: build D-0520 (`quest.levelOffset` to -1 / 0 / +1 on the world level, the world from rungs paid), bench 8 x 120 on 1-8 against E-0166 and read took, pay and deaths by band; regenerate the WP golden for it.
