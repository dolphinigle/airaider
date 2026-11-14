---
id: E-0220
title: Balance pass after improvised attacks, Star-up off and the Spirit type
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After improvised attacks (D-0631), Skill Star-up off (D-0632), Spirit as a sixth damage type (D-0633 to D-0635) and the auto-player's Prestige fix, do quests, fights, deaths, gold and the Prestige ladder still sit on E-0217's targets, and which numbers in P bring back the ones that miss?
verdict:
decisions: [D-0631, D-0632, D-0633]
commit: code/balance-2026-11-15
---

## Question

Since E-0217's round (the enemy budget by difficulty) four things merged: an unskilled merc fights with a real move from its class pool at `P.fight.improvised` 0.5 (D-0631), Skill Star-up is off (D-0632), Spirit is a sixth damage type (D-0633 to D-0635), and the auto-player frees Prestige only for a purchase it completes (`prestigeAct`). The designer is asleep and allowed a balance pass ("you can do balance pass when is leep too"). Numbers in `P` only, so a game started in the morning continues when they change.

Targets (E-0217's standing ones): quests won by the auto-player's squads easy 97-100%, medium 90-96%, hard 85-93%; shown board odds for hard 50-62% (bench weeks 41-80); a normal fight 10-18 s, a boss fight 16-26 s; fights at the clock under 5% for squads without Spirit; an easy fight not under 4 s; deaths 0.8 to 2.5 per 100 weeks; the first rung by week 2 to 3, rungs about 25-30 by week 60 and 37-40 by 120, no stall, every bench pass line; no gold pile without Star-up.

Three questions before tuning: (a) is an improvised attack at 0.5 in line (a free second healer, or never worth a slot)? (b) what does hard's enemy budget need to be for hard won 85-93% and deaths inside 0.8-2.5, and is it the right lever? (c) gold and the ladder after Star-up off and the policy fix.

## Setup

Worktree `code/balance-2026-11-15` (main `a0e465f8`), AI off, every run under the machine's heavy lock. Scripts in this folder, run from `v5/`:

- `games.ts` (from E-0217, extended): real auto-played games; fight lengths, the clock, quests won by difficulty, the shown board odds of the squad the auto-player would send, deaths; added here: `--from`, `--dump` / `--merge` (seeds play in three processes and one report merges them), injuries (with the injuries the merc carried at departure), and the improvised attacks (squads with a merc with no combat skill against fighters only; what each merc deals, heals and takes a fight, by class and move; the roster's share of unskilled mercs).
- `balance.ts` (from E-0217): fixed squads on built quests (plain mercs, attributes 10, 2★, no traits or mods); added `--improv`: a Melee and a Ranged fighter plus a third slot that is nobody, a fighter of each class and move, or an improvised merc of each class and move (its 2★ work skill at the same level).
- `round.sh <label> <g60|g120|quick|b120|all> [--set k=v]`: one round: `games.ts` seeds 1-12 x 60 (three processes of four), `games.ts` seeds 1-6 x 120 (three of two), `bench --quick` (seeds 1-2 x 60, seed 1 x 120), `bench --seeds 6 --weeks 120 --jobs 3 --dump` with E-0219's `summarise.mjs`.
- Raw output in `raw/` (gitignored), named `<label>-<what>`.

Noise: E-0217 found a 4 x 60 `games.ts` run does not separate 0.1 steps of the enemy budget. Here every won-rate row is 12 x 60 plus 6 x 120 of `games.ts` plus 6 x 120 of the bench (about 700 hard-quest takes over the three; one standard error on an 86% rate over 265 takes is about 2 points).

## Result

### Baseline (main a0e465f8 as it stands)

| line | target | games 12 x 60 | games 6 x 120 | bench 6 x 120 | quick bench | reads |
|---|---|---|---|---|---|---|
| won easy / medium / hard | 97-100 / 90-96 / 85-93% | 97 / 92 / 86% (110 / 341 / 265) | 98 / 94 / 85% (148 / 385 / 178) | 98 / 94 / 85%; weeks 61-120 98 / 94 / 85% | 100 / 95 / 89% (2 x 60) | hold; hard on the floor |
| shown hard odds | 50-62% wk 41-80 | 48% wk 41-60, 45% all | 49% wk 41-60, 31% wk 61+ | 40% wk 41-80 | 49% wk 41-80 (2 x 60), 27% (1 x 120) | **miss low** |
| normal / boss fight s | 10-18 / 16-26 | 14.4 / 19.7 | 15.3 / 20.0 | | | hold |
| clock, no Spirit, normal / boss | under 5% | 0 / 1% | 0 / 1% | | | hold |
| easy normal fight s | over 4 | 12.1 | 13.7 | | | hold |
| deaths per 100 weeks | 0.8-2.5 | 0.4 (3) | 0.3 (2) | 0.3 (2, both seed 5) | 0 | **miss low** |
| injuries per 100 weeks | | 59 | 61 | | | |
| first rung | wk 2-3 | | | wk 3, 2, 2, 3, 2, 2 | wk 3, 2 | hold |
| rungs at 60 / 120 | 25-30 / 37-40 | | | 120: 40, 42, 37, 35, 35, 37 (37.7) | 60: 31, 29; 120: 40 | hold |
| gold at the end | no pile | | | 1,722 mean at 120 (E-0219 off: 1,692) | 1,030, 1,176 at 60; 1,563 at 120 | hold |
| pass lines | all | | | all but "goal short of gold over 60%": seed 4 51% | all but the same line on 2 x 60 (48, 58%) | as E-0217 |

E-0219's "off" row (6 x 120 bench before D-0631, the policy fix and Spirit) read hard 90% (94% in weeks 61-120): the merges since made hard quests harder, not safer.

(rounds and the answers follow)
