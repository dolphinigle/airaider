---
id: E-0241
title: The three paces (XP against Morale against Prestige) and gold pressure after D-0644
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: In the auto-player's games (a sensible player's proxy), how often is a merc with a full XP bar held by Morale, for how long, and against which level; do XP, Morale and Prestige grow together; and which few numbers fit the three paces and bring gold pressure back after D-0644, with E-0220's lines held?
verdict: The auto-player is held by Morale often only in the opening (43% of mercs in weeks 1-20), a habit (need buildings cut for want of a hand), fixed in the policy (10%); after week 20 10-15% are held, the squad at D-0300's Morale cap, 83-94% of level-ups come the week the bar fills; no XP, Morale or gold number moved (each tried cost hard's odds, the ladder or Morale)
decisions: [D-0645]
commit: code/balance-pace
---

## Question

The designer's playtest notes, 2026-11-15, verbatim: "balancer should in particular note the speed of xp vs morale vs prestige gain" / "in my playthrough for example many merc want to level but morale was the main gate meaning xp gain was too high. although unsure if its because im not playing well" / "btw dont LOCK any of these decisions. balancer should still have the final say for these." (D-0645) / "after you fix all these do a balancing pass. ill be away for a few hours."

1. **Is XP too fast against Morale for a sensible player?** Measured on main as it is (5b27b6558): the share of mercs with a full XP bar held by Morale each week (and those frozen: earned level above support), how many weeks a held merc stays held, which level the held wait for, by week band 1-20, 21-40, 41-80, 81-120; the mercs' mean and top level, the level their Morale supports, levels gained a merc a week, XP a week against the bar; Prestige rungs paid and Prestige held and in use. If the auto-player is held often, XP outruns Morale (a pace fault); if rarely, what it does for Morale that a new player may miss is play advice.
2. **Target:** a merc with a full bar usually levels within a week or two in a sensibly run base; being held is an occasional pressure, not the normal state. Prestige is the ladder the other two are compared with (rungs 25-30 by week 60, 37-40 by 120), kept there.
3. **Gold pressure after D-0644** (E-0240 r4: gold 2,790 at week 120, quest gold about 15% up; pass lines "goal short of gold" and "no pile over 10 weeks" fail on one seed each); E-0230's late Morale (median 36-41 at week 120 against 49) and herbs out (42 seed-weeks against 5).
4. **Hold E-0220's lines:** won easy / medium / hard 97-100 / 90-96 / 85-93%, hard's shown odds 50-62% (bench weeks 41-80), fights 10-18 / 16-26 s, the first rung week 2-3. Deaths are reported only (open with the designer; `P.roster.maxInjuries` not touched).

Numbers only (the PROTOTYPE banner): one number over a rule, no new rule; a habit in the auto-player that a sensible player would not have is fixed in `policy.ts`.

## Setup

Worktree `code/balance-pace` (from main `5b27b6558`), AI off, every run under the machine's heavy lock. Scripts in this folder, run from `v5/`:

- `games.ts` (E-0220's, through E-0240): real auto-played games (won by difficulty, the shown board odds, fight seconds, deaths); added here: one `pace` row at each week's end (rungs paid, Prestige held and in use, gold, and per merc its level, a full bar, held (full and Morale short of the next level's need), frozen (level above what Morale supports), Morale, the next level's need, the support level, a fighter or not, XP gained that week, the bar's size).
- `paces.mjs`: the three paces by week band from `games.ts` dumps; held runs (consecutive week-ends a merc ends held), the level waited for.
- `round.sh <label> <g60|g120|quick|b120|all> [--set k=v]`: E-0240's round (`games.ts` 12 x 60 and 6 x 120 in three processes each, `bench --quick`, `bench --seeds 6 --weeks 120 --jobs 3 --dump` with E-0219's `summarise.mjs`).
- Raw output in `raw/` (gitignored), `<label>-<what>`.

The auto-player is deterministic: seeds 1-6 x 60 are the first halves of the 6 x 120 games; the pace table reads seeds 1-6 x 120 (all bands) and seeds 1-12 x 60 (bands to 60).

Also here: `timeline.mjs` (per seed, per block of weeks: median Morale, mean level, support, held share), `early.ts` (one seed's opening: the need buildings standing, need scores, unmet needs, gold, Prestige, what was bought), `goals.ts` (at chosen weeks: each merc's unmet needs and Morale, the auto-player's top candidates and what each lacks), `lines.mjs` (from a bench dump: hard's shown odds in weeks 41-80, rungs at 60 / 120, the first rung, gold, quest gold and wages a week by band), `probe.sh <label> [k=v]` (a 6 x 120 `games.ts` run with the pace tables).

## Result

### 1. The three paces on main (5b27b6558), before any change

6 seeds x 120 weeks (`raw/base-*`). A week-end row per merc; "held" = the XP bar is full and Morale is short of the next level's need (at the week's end, after the automatic level-ups, so every full bar is a held one); "frozen" = the level is above what Morale now supports (no XP at all). Runs: consecutive week-ends a merc ends held.

| band | mean / top level | level Morale supports | levels a merc a week | weeks to fill a bar (XP flowing) | mean Morale / next level needs | **held** (fighters / home) | frozen | held runs: median / mean wk, share 2 wk or less | rungs at band end (a week) | Prestige held / in use | gold at band end |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1-20 | 2.9 / 4.0 | 3.6 | 0.22 | 3.0 | 2.2 / 2.1 | **43%** (43 / 42) | 10% | 4 / 5.9, 33% | 9.5 (0.48) | 97 / 66 | 807 |
| 21-40 | 5.6 / 8.1 | 8.1 | 0.21 | 4.8 | 10.7 / 5.6 | **11%** (14 / 4) | 4% | 3 / 4.9, 41% | 18.7 (0.46) | 275 / 229 | 903 |
| 41-80 | 8.2 / 10.8 | 10.5 | 0.12 | 9.1 | 26.1 / 16.4 | **14%** (20 / 1) | 5% | 10 / 11.9, 11% | 33.0 (0.36) | 684 / 581 | 1,527 |
| 81-120 | 10.6 / 12.7 | 12.1 | 0.08 | 12.7 | 38.3 / 31.7 | **14%** (20 / 4) | 14% | 6 / 9.0, 32% | 38.7 (0.14) | 1,032 / 898 | 2,790 |

12 seeds x 60 (`raw/base-g60*`): held 32% (weeks 1-20), 14% (21-40), 16% (41-60); fighters 32 / 17 / 23%, home 31 / 8 / 4%; held runs median 4 weeks, 80% of held weeks in runs of 6 weeks or more.

The held merc-weeks by the level they wait for (6 x 120): Lv 2-4 26% (the opening), Lv 10-11 14%, **Lv 12-13 51%**, Lv 15 5%. All held runs: median 6 weeks, 50% of runs 6 weeks or more, 84% of held weeks in such runs.

By seed (`timeline.mjs`, 10-week blocks): on seeds 2, 3, 4 and 6 the median Morale sits at 0.4 to 2.4 for weeks 1-30 (held 33-83% of mercs); on seeds 1 and 5 it reaches 8-12 by weeks 11-20 (held 7-30%). Seed 1 shows the Lv 9 → 10 step (Morale 5 → 18): mercs reach Lv 9 by week 23 and wait to week 38.

Reads:
- **The opening is a habit, not the pace** (`early.ts`, `goals.ts` seeds 2, 3, 4): with no spare hand, the auto-player cut every building with a Job by 40 points (`HABITS.noHandsCut`), need buildings too (only the Mess Hall was exempt), so the second need building waited 20-30 weeks behind Prestige buildings, Dormitory steps and Mess Hall tiers: seed 2 at week 15 had only the Mess Hall (the built-for Infirmary scored 52 against a Dormitory room's 86), seed 4 ran 30 weeks at Morale 1.4-2.5 with linen out (Clothing unmet on every merc) while its gold rose to 4,674 (the 12-week gold pile of E-0240's pass line). A player who sees most of the roster "wanted to level up but Morale is too low" moves a hand to a Tavern or a Bathhouse.
- **After week 20 the home workers are rarely held (1-4%); the fighters are (14-20%)**: the squad earns quest XP every week (a hard quest at Lv 12 about 150 XP, a bar 372) and reaches the level Morale supports within 2-3 weeks of each level, while Morale lifts a level about every 15-25 weeks late. Held runs are long (median 6-10 weeks in weeks 41-120).
- Prestige keeps its ladder: rungs 27.7 by week 60 and 38.7 by 120 (bench), first rung week 2-3.

### 2. Bench lines on main (the E-0220 targets)

| line | target | main (games 12 x 60; 6 x 120; bench 6 x 120) |
|---|---|---|
| won easy / medium / hard | 97-100 / 90-96 / 85-93% | 97 / 94 / 90%; 98 / 92 / 91%; bench 98 / 92 / 91% |
| hard's shown odds, bench wk 41-80 | 50-62% | 60.1% |
| normal / boss fight s | 10-18 / 16-26 | 14.8 / 19.6; 13.6 / 18.0 |
| deaths per 100 weeks | (0.8-2.5, open) | 0.4; 0.1 |
| first rung; rungs 60 / 120 | wk 2-3; 25-30 / 37-40 | wk 2-3; 27.7 / 38.7 |
| gold at 60; at 120 | no pile | 1,411; 2,790 (4,631, 1,583, 2,004, 2,099, 5,781, 640) |
| quest gold / wages a week (wk 1-20, 21-40, 41-80, 81-120) | | 215 / 32 · 569 / 83 · 935 / 173 · 1,167 / 272 |
| pass lines | all | all but "goal short of gold in over 60% of wk 13-120" (seed 5 58%; quick 2 x 60: 48% on seed 2) and "no pile over 10 wk" (seed 4 12 wk) |
| ration weeks out (6 seeds: vegetables / water / wood / linen / herbs) | | 0 / 10 / 8 / 56 / 8 (E-0230's herbs 42 is gone on main: 8) |

### 3. Probes on the paces (6 x 120 `games.ts`, `probe.sh`)

Held = share of mercs ending a week with a full bar held by Morale; "at once / 6+ wk" = of the level-ups in weeks 81-120, the share taken the week the bar filled and the share that had waited 6 weeks or more (`paces.mjs --waits`); odds = the shown board odds of hard, games weeks 41-60 / 61+.

| probe | change | held wk 1-20 / 21-40 / 41-80 / 81-120 | fighters 41-80 / 81-120 | level-ups at once, 6+ wk (81-120) | Morale 81-120 | won e / m / h | hard odds 41-60 / 61+ |
|---|---|---|---|---|---|---|---|
| base | main | 43 / 11 / 14 / 14% | 20 / 20% | 78%, 14% | 38.3 | 98 / 92 / 91% | 62 / 54% |
| **p1** | **policy: a merc need building is exempt from the no-hands cut** | **10 / 10 / 13 / 15%** | 19 / 20% | 83%, 9% | 42.0 | 98 / 95 / 93% | 56 / 53% |
| p2 | p1 + `forLevel` Lv 10-13 18 / 27 / 35 / 42 → 12 / 21 / 30 / 41 (E-0102's, before D-0526) | 10 / 8 / 13 / 12% | 20 / 17% | 85%, 9% | 40.9 | 100 / 95 / 92% | 61 / 58% |
| p3 | p1 + `questXp` 30 / 45 / 68 → 20 / 30 / 45 (before E-0102) | 9 / 7 / 9 / 11% | 14 / 15% | 83%, 10% | 33.9 | 94 / 93 / 89% | **43 / 40%** |
| p4 | p1 + `questXpPerLevel` 0.1 → 0.05 | 9 / 8 / 12 / 14% | 16 / 18% | 80%, 12% | 39.3 | 94 / 94 / 92% | 52 / 53% |

p1 in weeks 1-10 / 11-20: held 14 / 7% (main 40-45 / 45-48%); every seed's Morale clears 2.4 by weeks 11-20 (main: four seeds at 0.7-2.4); level-ups in weeks 1-20 89% at once, 98% within 2 weeks (main 72%, 85%).

Reads:
- **The opening's hold was the habit** (p1): with the need buildings first, held falls from 43% to 10% in weeks 1-20 and Morale reaches 4-8 by week 20 on every seed. Nothing else moves off target (won 98 / 95 / 93%, hard's odds 53-58%).
- **After week 20 the held mercs are the regular squad at the level Morale supports**, and no XP or Morale number tried moves that much: easing Lv 10-13 (p2) lifts the cap a level, the squad catches it within weeks (held 13 / 12%) and hard's odds rise to the window's top; slowing all quest XP by a third (p3) takes 2-4 points off held but every merc ends a level lower, Morale with it (a lower skill serves less), and hard's shown odds fall to 40-43% (under 50); slowing only its rise with level (p4) moves nothing beyond noise. Late Morale lifts a level about every 15-25 weeks (support 10.5 → 12.5 over weeks 41-120) while a squad merc fills a bar in 2-4 weeks of questing: the squad meets the cap whatever the XP number, until XP is cut so far that the fights fail. That cap is D-0300's design (all needs through T1 / T2 / T3 / T4 ≈ Lv 9 / 14 / 18 / 20), and it bites a few fighters, not the roster: in p1 83-92% of level-ups come the week the bar fills, 89-98% within two weeks, and home workers are held 1-9%.
- So the pace numbers stay; the change is the habit (p1).

### 4. Full rounds (`round.sh all`: games 12 x 60 and 6 x 120, bench quick and 6 x 120)

| round | change | won e / m / h (12 x 60; bench 6 x 120) | hard odds bench wk 41-80 | rungs 60 / 120 (first) | gold 60 / 120 | quest gold / wages a week, wk 41-80; 81-120 | gold-short line by seed (pass > 60%) | longest pile | ration weeks out, 6 seeds (water / wood / linen / herbs) | deaths /100 wk (12 x 60; 6 x 120) |
|---|---|---|---|---|---|---|---|---|---|---|
| base | main | 97 / 94 / 90; 98 / 92 / 91 | 60.1% | 27.7 / 38.7 (wk 2-3) | 1,411 / 2,790 | 935 / 173; 1,167 / 272 | 60 64 61 61 **58** 72 | **12** (seed 4) | 10 / 8 / 56 / 8 | 0.4; 0.1 |
| r0 | p1's policy fix alone | 99 / 92 / 91; 98 / 95 / 93 | 55.5% | 27.5 / 39.7 (wk 2) | 1,249 / 2,641 | 873 / 185; 1,178 / 281 | 73 **44** 68 62 61 **53** | 7 | 21 / 30 / 97 / 26 | 0.4; 0.8 |
| r1 | r0 + `budgetDifficulty.hard` 7.5 → 7 | 98 / 92 / 91; 97 / 96 / 92 | **49.9%** | **24.7** / 38.0 (wk 2) | 2,576 / 1,746 | 760 / 172; 984 / 264 | 61 **39 55 45** 70 76 | 8 | | 0.6; 0.7 |
| r2 | r0 + `roster.wagePerLevel` 0.06 → 0.07 | 98 / 94 / 92; 99 / 94 / 90 (2nd half hard 85) | **49.1%** | 28.5 / 37.3 (wk 2) | 1,088 / 2,113 | 802 / 187; 960 / 285 | 58 43 63 49 78 60 | 7 | 21 / 29 / 103 / 25 | 0.7; 0.6 |

r1 reads: cutting hard's pay 7% takes gold at 120 to 1,746 but the gold-short line fails on three seeds instead of two, rungs by week 60 fall under 25 (seed 2 19), hard's shown odds slip under 50% (a poorer base buys fewer relics and equipment), and late Morale falls (36.6 against 42.0 in weeks 81-120; held 18%): the gold is being spent on progress, Morale goods among it. Not taken.

r2 reads: wages a tenth higher a level take gold at 120 to 2,113, but hard's shown odds fall under 50% again, hard's late won rate to the floor (85%), late Morale to 36.9 (42.0 in r0; frozen 18% of mercs in weeks 81-120) and the gold-short line still fails on three seeds. Not taken.

Why the gold-short line fails on r0's seeds 2 and 6: their goals wait on goods (65-66% of blocked weeks, the Market's own 2 wood, the Infirmary's, a Dormitory room's), not on gold; a pay cut makes that worse, not better.

### 5. Final (r0: the policy fix, no number moved) against the targets

| line | target | main | final (r0) | holds? |
|---|---|---|---|---|
| held by Morale, wk 1-20 / 21-40 / 41-80 / 81-120 (6 x 120) | occasional | 43 / 11 / 14 / 14% | 10 / 10 / 13 / 15% | yes early; the squad late |
| level-ups the week the bar fills (within 2 wk), wk 1-20 / 81-120 | usually | 72 (85) / 78 (83)% | 89 (98) / 83 (89)% | yes |
| won easy / medium / hard, 12 x 60 | 97-100 / 90-96 / 85-93% | 97 / 94 / 90% | 99 / 92 / 91% | yes |
| won, bench 6 x 120 | same | 98 / 92 / 91% | 98 / 95 / 93% (2nd half 98 / 97 / 94) | yes (hard at the top) |
| hard's shown odds, bench wk 41-80 | 50-62% | 60.1% | 55.5% | yes |
| normal / boss fight s (12 x 60) | 10-18 / 16-26 | 14.8 / 19.6 | 13.2 / 18.4 (6 x 120: 13.2 / 18.0) | yes |
| first rung; rungs 60 / 120 | wk 2-3; 25-30 / 37-40 | wk 2-3; 27.7 / 38.7 | wk 2; 27.5 / 39.7 | yes |
| gold at 120 (6 x 120) | no pile | 2,790 | 2,641 (1,542-3,955) | no pile line fails (longest 7 wk) |
| goal short of gold over 60% of wk 13-120 | every seed | fails seed 5 (58%) | fails seeds 2, 6 (44, 53%; goods-walled) | no (as in E-0217, E-0220, E-0240) |
| no pile over 10 weeks | every seed | fails seed 4 (12) | passes (longest 7) | yes |
| deaths per 100 weeks (12 x 60; 6 x 120) | 0.8-2.5 (open with the designer) | 0.4; 0.1 | 0.4; 0.8 | reported only |
| late Morale, mean wk 81-120 | (E-0230: 36-41 median at 120 against 49) | 38.3 | 42.0 | better |
| ration weeks out, 6 seeds (water / wood / linen / herbs) | not worse | 10 / 8 / 56 / 8 | 21 / 30 / 97 / 26 | worse (open) |

## Verdict

**Is XP too fast against Morale for a sensible player? Not in the pace numbers.** The auto-player was held by Morale often in the opening (43% of its mercs in weeks 1-20, on four seeds in six for 20-30 weeks) because it would not move a worker to a second need building; with that habit fixed (a need building is exempt from the no-hands cut, D-0661) held falls to 10% in weeks 1-20, 89% of level-ups come the week the bar fills and 98% within two weeks. After week 20 10-15% of the mercs are held, mostly the regular squad (quest XP every week) at the level the base's Morale supports (D-0300's anchors), while home workers are held 1-9%. No XP or Morale number tried improves that without putting hard's shown odds under 50% or doing nothing, so none moved. Gold is no longer piling (no pile line fails) at 2,641 by week 120; both gold cuts tried (hard's pay, wages) cost the ladder, Morale or hard's odds more than they bought, and the gold-short line's failing seeds wait on goods, not gold. Deaths 0.4-0.8 per 100 weeks (open with the designer).

For the designer: build the Tavern, the Bathhouse and the Laundry early and put a worker in each, even one taken off a Prestige building; one need building lifts every merc's Morale at once. Late on, the squad you quest every week will meet the Morale cap; the cure is the next tier's need items (D-0300), not waiting.

## Next

- Proposal (rule, for the designer): a merc whose XP bar is full gains nothing from a quest; the squad screen could say "XP full" so a player rotates fighters (UI) or the held squad's quest XP could bank (a rule).
- Open: rations run out more with more need buildings serving items (linen above all); herbs on seed 3 are an opening with no herb maker.
- The gold-short line keeps failing on goods-walled seeds (wood for the Market's own build, a Dormitory room): a line to re-read, or the Market's tier-1 build in gold only (a number in `buildTier`/cost, for a later pass).
