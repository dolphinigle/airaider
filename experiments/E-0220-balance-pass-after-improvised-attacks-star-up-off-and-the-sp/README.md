---
id: E-0220
title: Balance pass after improvised attacks, Star-up off and the Spirit type
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: After improvised attacks (D-0631), Skill Star-up off (D-0632), Spirit as a sixth damage type (D-0633 to D-0635) and the auto-player's Prestige fix, do quests, fights, deaths, gold and the Prestige ladder still sit on E-0217's targets, and which numbers in P bring back the ones that miss?
verdict: One number moved (hard's enemy budget 2.5 to 2.4): every target holds except deaths, which numbers cannot reach on two-to-three-fight quests; improvised attacks stay at 0.5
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

Noise: E-0217 found a 4 x 60 `games.ts` run does not separate 0.1 steps of the enemy budget. The auto-player is deterministic, so `games.ts` and the bench on the same seed play the same game (their won rows match to the quest), and seeds 1-6 x 60 are the first halves of the 6 x 120 runs: the independent sample of a round is seeds 1-6 x 120 plus seeds 7-12 x 60 (1,080 weeks, about 400 to 600 hard takes). One standard error on an 86% won rate over 265 takes is about 2 points; the shown odds are counted every week of every seed and move much more per 0.1 of budget than the won rate does (the auto-player takes a card only at 60% or better, so the won rate is held up by selection).

## Result

### Baseline (main a0e465f8 as it stands)

| line | target | games 12 x 60 | 6 x 120 (games.ts = bench) | quick bench | reads |
|---|---|---|---|---|---|
| won easy / medium / hard (taken) | 97-100 / 90-96 / 85-93% | 97 / 92 / 86% (110 / 341 / 265) | 98 / 94 / 85% (148 / 385 / 178); weeks 61-120 98 / 94 / 85% | 100 / 95 / 89% (2 x 60) | hold; hard on the floor |
| shown hard odds | 50-62% wk 41-80 | 48% wk 41-60, 45% all | bench 40% wk 41-80; games 49% wk 41-60, 31% wk 61+ | 49% (2 x 60), 27% (1 x 120) | **miss low** |
| hard share of takes by 30-week band | | | 31 / 37 / 13 / 18% | | |
| normal / boss fight s | 10-18 / 16-26 | 14.4 / 19.7 | 15.3 / 20.0 | | hold |
| clock, no Spirit, normal / boss | under 5% | 0 / 1% (hard boss 3%) | 0 / 1% (hard boss 2%) | | hold |
| easy normal fight s | over 4 | 12.1 | 13.7 | | hold |
| deaths per 100 weeks | 0.8-2.5 | 0.4 (3) | 0.3 (2, both seed 5) | 0 | **miss low** |
| injuries per 100 weeks; carried at departure 0 / 1 / 2 / 3 | | 59; 181 / 213 / 28 / 3 | 61; 216 / 195 / 27 / 2 | | |
| first rung | wk 2-3 | | wk 3, 2, 2, 3, 2, 2 | wk 3, 2 | hold |
| rungs at 60 / 120 | 25-30 / 37-40 | | 31, 29, 27, 21, 27, 27 / 40, 42, 37, 35, 35, 37 (37.7) | 31, 29 / 40 | hold (seed 4 21 at 60) |
| gold at 60 / at 120 | no pile | | 1030, 1176, 764, 2160, 390, 614 / mean 1,722 (E-0219 off: 1,692) | | hold |
| pass lines | all | | all but "goal short of gold over 60% of weeks 13-120": seed 4 51% | the same line fails on 2 x 60 (48, 58%) | as E-0217 (its final failed it on one 60-week seed) |

E-0219's "off" row (6 x 120 bench before D-0631, the policy fix and Spirit) read hard 90% (94% in weeks 61-120): the merges since made hard quests harder, not safer.

### (a) Improvised attacks at 0.5

**In real games** (baseline `games.ts`): 40 to 42% of the roster has no combat skill (weekly mean). The auto-player sends one in 10% of quests (72 of 716, 12 x 60) to 16% (113 of 711, 6 x 120), nearly all easy and medium (hard: 6 and 5 quests); those quests are won 99% (selection: such a merc fills a slot on a card the fighters already clear). A fight, an improvised merc deals about a third of a fighter of its class (12 x 60: Magic 289 against 894, Melee 210 against 626, Ranged 300 against 938; 6 x 120: 603 / 1,675, 459 / 1,132, 394 / 1,552): half the move, a lower skill level than a fighter of the same week, and a 2★-ish work skill's mods. The Spirit rows are too small to read (27 and 50 merc-fights).

**Fixed squads** (`balance.ts --improv`, 300 quests a cell; a Melee and a Ranged fighter plus the third slot; raw `raw/base-improv.txt`, `raw/imp04-improv.txt`, `raw/imp06-improv.txt`). Quests won:

| third slot | medium L5 | medium L12 | hard L12 (quest L13) |
|---|---|---|---|
| nobody (two on a size-3 quest) | 65% | 28% | 0% |
| an improvised merc at 0.4 (range over moves) | 88-100% | 54-79% | 3-15% |
| **an improvised merc at 0.5** (range over moves) | 93-100% | 65-87% | 5-21% |
| an improvised merc at 0.6 (range over moves) | 98-100% | 69-95% | 7-29% |
| a fighter (range over moves) | 100% | 92-100% | 24-64% |
| improvised Mending / Warding at 0.5, healed ÷ taken | 99 / 99%, 27 / 29% | 84 / 83%, 21 / 22% | 21 / 20%, 12 / 14% |
| a Mending / Warding fighter, healed ÷ taken | 100 / 100%, 54 / 45% | 100 / 100%, 48 / 49% | 64 / 56%, 31 / 31% |

At 0.5 an improvised merc is plainly worth a slot (a squad of two at L12 wins 28%, with any improvised third 65-87%) and never a fighter's equal (92-100%). The healers and the warder are not a free second healer: they give back half a Spirit fighter's share (21-22% against 48-49% of the damage taken) and sit with the other improvised moves, under the improvised Ranged moves (79-87%), over Melee and Rallying (65-74%; at the back a Melee loses its place passive). Nothing is out of line at half strength, so `P.fight.improvised` stays 0.5. At 0.6 the improvised healers close most of the gap to a fighter on medium (91 against 100%), which is the "free second healer" side; at 0.4 Rallying falls to 54%.

**An auto-player habit, reported, not fixed** (the brief: no code outside `P`): `policy.ts fitFighters` keeps every merc with no combat skill out of the squad pool (its comment still describes D-0331's weak abilities); `pickSquad` seats one only when fighters run short. A sensible player would compare by Power: a level-12 improvised Ranged merc out-fights a fresh level-3 recruit with a combat skill. Within the pass this only shows as the low take rate above; it does not move a target.

### (b) Hard quests and deaths

The brief expected hard to read too safe (E-0219: 90%, 94% in weeks 61-120). On this tree it does not: hard is won 85-86% (the floor), its shown odds are 40% in bench weeks 41-80 (target 50-62%) and 31% after week 60 in `games.ts`, and the auto-player takes it in 13-18% of quests after week 60. The merges since E-0219 made hard harder, so the lever moves the other way: down, not up.

**Fixed squads** (`balance.ts`, 300 quests a cell, raw `raw/bal-hard*.txt`): one step of 0.1 on hard's budget is about 10 points of a plain squad's odds at the card's level (a mixed Melee, Ranged, Magic squad at L12 on a level-13 hard quest: 2.3 74%, 2.4 59%, 2.5 50%, 2.6 42%; at L5 on level 6: 95 / 87 / 78 / 68%). So 0.1 is the right step: big enough to separate in a round, small enough not to jump the window.

**Deaths.** A merc dies on its 4th injury (D-0305; `P.roster.maxInjuries` 3). Since D-0604 a quest has 2 or 3 fights, and the auto-player (like a careful player) sends a merc with more than one injury only on a sure pick (`HABITS.maxInjuriesToGo` 1; a risky pick at 90%+ with nobody expected down). A merc that leaves with one injury and goes down in both fights of a hard quest ends at three: alive. Deaths need a merc leaving with two or three (28-31 of 425-440 downs in the baseline, 0.3-0.4 deaths per 100 weeks). Raising the budget makes more downs, but those land on healthy mercs, so the deaths line moves little while the won and odds lines fall through their floors. Exploration only (not taken), `roster.maxInjuries` 2 (the 3rd injury kills): deaths 2.1 per 100 weeks at hard 2.5 (raw `raw/inj2-g60.txt`; won 99 / 90 / 88%) and 1.9 at hard 2.4 (`raw/h24inj2-*`); it is a number in `P`, but it is the designer's rule ("too much injury =dead", D-0305: at most 3, the next one kills), so it is a proposal below, not a change.

### (c) Economy and the ladder

Without Star-up and with the policy fix the economy holds: gold at the end 1,722 on average (E-0219's off arm 1,692; no pile: the bench's pile lines pass, its idle-gold line has no weeks), the first rung in week 2 or 3 on all six seeds, rungs 27.0 at 60 (31, 29, 27, 21, 27, 27; seed 4 slow) and 37.7 at 120, longest stall 1, no Prestige-walled run. The one pass line that fails is "the goal short of gold in over 60% of weeks 13-120" (seed 4 51%; on the quick bench's 60-week seeds 48 and 58%): too little gold pressure on one seed in six, the same line E-0217's final missed on one 60-week seed. Not a pile: gold is the wall in 34-68% of blocked weeks, goods in 26-61%, Prestige in 5-15%.

### Rounds

One lever, `P.quest.enemyBudget.hard`. Columns: won % (taken) on `games.ts` 12 x 60 and on 6 x 120; the shown hard odds (bench weeks 41-80 on 6 x 120, and `games.ts` 12 x 60 all weeks); hard's share of the takes by 30-week band (6 x 120); fight seconds (12 x 60); deaths a 100 weeks (12 x 60; 6 x 120); rungs at 60 and 120 (6 x 120 means); gold at 120 (mean).

| round | hard budget | won e / m / h, 12 x 60 | won e / m / h, 6 x 120 | hard odds | hard share by band | normal / boss s | deaths | rungs 60 / 120 | gold 120 | pass lines |
|---|---|---|---|---|---|---|---|---|---|---|
| baseline | 2.5 | 97 / 92 / 86% (110 / 341 / 265) | 98 / 94 / 85% (148 / 385 / 178) | 40% / 45% | 31 / 37 / 13 / 18% | 14.4 / 19.7 | 0.4; 0.3 | 27.0 / 37.7 | 1,722 | gold-short line: seed 4 51%; quick 2 x 60 48, 58% |
| R1 | **2.4** | 99 / 92 / 91% (77 / 279 / 359) | 99 / 94 / 90% (119 / 275 / 319); weeks 61-120 100 / 97 / 89% | 57% / 56% | 42 / 55 / 43 / 38% | 15.1 / 20.6 | 0.0; 0.1 | 28.2 / 39.3 | 1,501 | gold-short line: seeds 4, 6 55, 56%; quick all pass |
| explore | 2.5, maxInjuries 2 | 99 / 90 / 88% (91 / 338 / 289) | | - / 51% | | | 2.1 | | | |
| explore | 2.4, maxInjuries 2 | 100 / 94 / 88% (79 / 270 / 366) | 100 / 93 / 92% (91 / 291 / 331) | 61% / 59% | 41 / 56 / 50 / 40% | 15.3 / 20.9 | 1.9; 1.3 (9 deaths, starters alive 17 of 18) | - / 38.3 | 1,485 | all pass (gold-short 60-76%) |

R1 moves the shown hard odds from 40 to 57% (into the window's middle) and hard won from 85-86 to 90-91% (inside); the change is real (16 points of odds counted every week of 1,080 independent seed-weeks; about 5 points of won rate, twice its standard error). The take mix shifts to hard (hard 319 against 178 takes over 6 x 120; medium 275 against 385), which is what a hard card at 57% should get. Easy and medium won stay put. Fights lengthen a little (normal 14.4 → 15.1 s, boss 19.7 → 20.6 s; hard boss fights without Spirit reach the clock in 3-4%, under 5%). The ladder ends a rung higher (37.7 → 39.3) and gold a little lower (1,722 → 1,501), both inside seed noise. No second step: 2.4 sits mid-window on both hard lines, and another 0.05 would be inside the won rate's noise.

### Final (R1: hard 2.4) against the targets

| line | target | baseline (hard 2.5) | final (hard 2.4) | holds? |
|---|---|---|---|---|
| won easy / medium / hard, 12 x 60 | 97-100 / 90-96 / 85-93% | 97 / 92 / 86% | 99 / 92 / 91% | yes |
| won easy / medium / hard, 6 x 120 (weeks 61-120) | same | 98 / 94 / 85% (98 / 94 / 85%) | 99 / 94 / 90% (100 / 97 / 89%) | yes (late medium 97% of 132 takes: one point over, inside noise) |
| shown hard odds, bench wk 41-80 (games all weeks) | 50-62% | 40% (45%) | 57% (56%; wk 1-20 46-51%, wk 61+ 52%) | yes (was a miss) |
| normal / boss fight s (12 x 60; 6 x 120) | 10-18 / 16-26 | 14.4 / 19.7; 15.3 / 20.0 | 15.1 / 20.6; 14.5 / 19.5 | yes |
| clock without Spirit, normal / boss (hard boss) | under 5% | 0 / 1% (3%) | 0 / 3% (4%) | yes |
| easy normal fight s | over 4 | 12.1 | 12.9 | yes |
| deaths per 100 weeks (12 x 60; 6 x 120) | 0.8-2.5 | 0.4; 0.3 | 0.0; 0.1 | **no** (a rule, below) |
| first rung | wk 2-3 | 3, 2, 2, 3, 2, 2 | 3, 2, 2, 3, 2, 2 | yes |
| rungs at 60 / 120 (6 x 120) | about 25-30 / 37-40 | 31, 29, 27, 21, 27, 27 / 37.7 | 31, 29, 26, 28, 28, 27 / 39.3 (45, 38, 36, 39, 38, 40) | yes |
| gold at the end (6 x 120 mean) | no pile | 1,722 | 1,501 | yes |
| pass lines (6 x 120; quick) | all | gold-short line fails seed 4 (51%); quick 2 x 60 fails it (48, 58%) | fails seeds 4, 6 (55, 56%); quick all pass | as before: one line, one or two seeds in six, just under 60% |

### What changed

- `P.quest.enemyBudget.hard` 2.5 → 2.4. Why: after D-0631, D-0633 and the policy fix hard quests read harder than E-0217 left them (won 85-86%, shown odds 40% in weeks 41-80 against 50-62%). At 2.4 both hard lines sit mid-window and nothing else moves off target. Its reason is beside it in `params.ts`.
- Checks: typecheck clean, full suite 816 of 816 (the re-based golden included).
- The golden re-based (`v5/test/wp-golden.json`; the first differing week on each seed is its first hard quest or the first pick the hard card's odds changed; logged in `v5/test/wp-golden.md` and the test header).

### What did not change, and why

- `P.fight.improvised` 0.5: in line (question (a)): an improvised merc is worth a slot and never a fighter's equal; its heals and wards are half a Spirit fighter's, not a free second healer. 0.6 would bring the improvised healers close to a fighter on medium (91 against 100%).
- Easy 2.7 and medium 2.4: on target in every run (easy 97-100%, medium 92-94%).
- `bossShare` 1.2: boss fights 19.5-20.6 s and won 92-99% by difficulty, inside their window; no miss for it to fix.
- `sizeThreat`: the early hard odds (weeks 1-20) 46-51% and early won rates are on target; not touched.
- Injury and healing numbers (`healPatientShare`, `healPerDoctorWp`): their meaning is how long a hurt merc sits out, not how often one dies; the deaths miss is the kill rule, so they were left.
- Prestige and gold numbers: the ladder and gold are on target without Star-up.

### Proposals (need a rule or the designer)

1. **Deaths sit near 0 by the rules, not the numbers.** With 2 or 3 fights a quest (D-0604) and the 4th injury killing (D-0305), a merc who leaves with at most one injury cannot die on a quest; only a merc sent with two (a sure pick) can. No enemy budget the won line allows brings deaths to 0.8-2.5 (0.0-0.4 at 2.4 and 2.5; raising it puts hard won under 85% and its odds further under 50%). Two ways, for the designer: (a) the 3rd injury kills (`P.roster.maxInjuries` 3 → 2, a number, but it changes D-0305's "at most 3, the next one kills"): measured at hard 2.4 deaths 1.3 (6 x 120) and 1.9 (12 x 60) per 100 weeks, won 100 / 93 / 92%, every pass line, starters alive 17 of 18; or (b) retire the deaths target for 2-3 fight quests (a careful player loses nobody; deaths come only from pushing a hurt merc). Not changed here.
2. **The auto-player leaves unskilled mercs out of its squad pool** (`policy.ts fitFighters`: `m.battle.length`; its comment still describes D-0331's weak abilities). Since D-0631 an unskilled merc has a real move at half strength; a sensible player compares by Power and would send a high-level improvised merc over a fresh recruit with a combat skill. A `policy.ts` change (not a number, so not done here); it moves no target in this pass.
3. The gold-short pass line ("the goal short of gold in over 60% of weeks 13-120") fails on one or two seeds in six at 51-56%, as it did after E-0217. No number was chased for it: gold is not piling, and the line moves by seed in both directions between rounds.

## Verdict

One number changes: hard's enemy budget 2.5 → 2.4. With it the quests are won 99 / 92 / 91% (12 seeds x 60), hard's shown odds are 57% (from 40%, under the 50 to 62% window), fights last 15.1 and 20.6 s, the ladder keeps its pace (28 rungs by week 60, 39 by 120) and gold does not pile up without Star-up. Improvised attacks at 0.5 are in line (an improvised merc deals about a third of a fighter's damage, an improvised healer gives back less than half a Spirit fighter's share) and stay. Deaths stay near zero (0.0 to 0.1 per 100 weeks against a target of 0.8 to 2.5): with two or three fights a quest and the fourth injury killing, no number reaches it without breaking the hard quests. That one goes to the designer: the third injury kills (tested: deaths 1.3 to 1.9, everything else holding), or the deaths target is dropped. A habit to fix in code later: the auto-player keeps every unskilled merc out of its squad pool. Merged to main 2026-11-15.

## Next

For the coordinator: proposal 1 to the designer (the 3rd injury kills, or deaths stay rare); proposal 2 as a small policy change with a quick bench.
