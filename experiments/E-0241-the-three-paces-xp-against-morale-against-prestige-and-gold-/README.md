---
id: E-0241
title: The three paces (XP against Morale against Prestige) and gold pressure after D-0644
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: In the auto-player's games (a sensible player's proxy), how often is a merc with a full XP bar held by Morale, for how long, and against which level; do XP, Morale and Prestige grow together; and which few numbers fit the three paces and bring gold pressure back after D-0644, with E-0220's lines held?
verdict:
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
