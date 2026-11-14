---
id: E-0217
title: Quest budget by difficulty and the blanket Prestige removed: balance round
date: 2026-11-14
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: What enemy budget by difficulty (D-0604, fights 3 / 2 / 2) keeps the quest odds and fight lengths where the game has them, and what Prestige building numbers restore the ladder's pace once the blanket Prestige an upgrade (D-0606) is gone?
verdict: Enemy budget 2.7 / 2.4 / 2.5 (boss share 1.2) with a squad of two at 1.06 keeps the odds and economy; buildingPerTier 14.5 and a disable-to-research habit restore the ladder without the upgrade Prestige
decisions: [D-0604, D-0606]             # decisions it led to or proposed, e.g. [D-0005]
commit: code/quest-budget (Part 1 685dd61e; Part 2 the commit after it)
---

## Question

Two designer rulings, one balance round. D-0604: harder quests have fewer fight nodes (fights easy 3, medium 2, hard 2; checks 1 / 2 / 1), and their difficulty comes from one enemy budget a difficulty that replaces `difficultyThreat` (easy 1, medium 0.97, hard 0.92, a per-fight foe scale). D-0606: `P.prestige.perUpgrade` (1 Prestige held for every upgrade owned) and the "upgrades" source are deleted. Neither may make the game harder or easier overall, so the numbers are fitted to the game as it stands.

Targets (the coordinator's brief, from E-0207's final lines): quests won easy 97-100%, medium 90-96%, hard 85-93% for the auto-player's squads (`games.ts` seeds 1-4 x 60); shown board odds for hard 50-62% (bench weeks 41-80); a normal fight 10-18 s, a boss fight 16-26 s of fight time, fights at the clock under 5% for squads without Spirit; deaths per 100 weeks 0.8 to 2.5; an easy fight not over in under 4 s on average. Prestige: the first rung by week 2 to 3, rungs paid by week 60 and 120 within about ±10% of main's, Prestige-walled weeks not above main's, no stall, every pass line. A 2 to 3 game bench swings widely: noise under about 10% is not chased.

## Setup

Worktree `code/quest-budget`, AI off. Scripts in this folder, copied from E-0207 (run from `v5/`): `games.ts` (extended: fight rows by quest difficulty, `~easy · normal · all` and the like, and deaths), `balance.ts`, `solo.ts`. The quick bench: `npm run -s cli -- bench --quick` (seeds 1-2 x 60, then seed 1 x 120). Heavy runs one at a time under the machine's lock. Raw output in `raw/`.

## Result

### Baseline: main as it stands (`ecabbba7`)

Main has moved since E-0207's reference rows (the relic-slot rng shift of D-0589 and UI work merged), so a fresh baseline was taken. `games.ts` seeds 1-4 x 60 (raw `raw/base-games.txt`): quests won easy 95% of 41, medium 92% of 118, hard 89% of 81; normal fights 14.5 s (no Spirit 12.8), boss 21.4 s (19.7); the clock reached 2% / 2% (no Spirit 1% / 1%); deaths 1.3 per 100 weeks. By difficulty: easy normal 14.0 s, boss 21.1 s; medium 13.4 / 20.0 s; hard 15.7 / 23.7 s (hard normal fights at the clock 5%, 2% without Spirit).

The quick bench on main (raw `raw/base-bench.txt`) is not E-0207's: **seed 1 stalls on Prestige** (one rung paid at week 3, the next at week 57; Prestige held 39 against 38 in use from week 10 to 45, "research Garden (Prestige)" waited on for 44 weeks; walls Prestige 90% of blocked weeks; Morale-walled 85% of mercs), so the 2 x 60 rungs read 11, 32 (E-0207: 29, 28) and 1 x 120 34 (E-0207: 40); pass lines on 2 x 60 fail on the gap line, fighters walled and Morale-walled (seed 1), on 1 x 120 on the gap, gold-short and Morale-walled lines. This is main's state before this round; it is the baseline every row below compares to.

### Part 1: D-0604, the enemy budget

The rule: `P.quest.enemyBudget` (plain fights of foe the whole quest holds; a plain fight is the level row's foe HP and damage × squad size, with the mods, sizeThreat and the foe scales), each normal fight `budget ÷ (normal fights + bossShare)`, the boss fight `bossShare` of that, on HP and damage together (`fight/index.ts fightShare`). `P.fight.bossFightHp` 1.4 (HP only) is folded into `P.quest.bossShare`. In these units main's quests held about 2.4 / 3.3 / 4.0 plain fights of HP (easy 2 fights, medium 3, hard 4 at 1 / 0.97 / 0.92, the boss fight's HP × 1.4).

Rounds (`games.ts` seeds 1-4 x 60; won % of taken; fight s mean; board = the shown odds of the squad the auto-player would send, weeks 41-60, from `games.ts`):

| bossShare; budget easy / medium / hard | won easy / medium / hard (taken) | normal s / boss s | board e / m / h wk 41-60 | deaths /100 wk |
|---|---|---|---|---|
| main (difficultyThreat, 2 / 3 / 4 fights) | 95 / 92 / 89% (41 / 118 / 81) | 14.5 / 21.4 | (bench) | 1.3 |
| 1.4; 2.7 / 3.0 / 3.5 | 99 / 87 / 100% (163 / 70 / 6) | 11.5 / 16.8 | (not counted yet) | 0 |
| 1.4; 2.7 / 2.8 / 3.1 | 99 / 86 / 75% (130 / 98 / 12) | 11.2 / 17.1 | (not counted yet) | 0 |
| 1.2; 2.7 / 2.4 / 2.6 | 98 / 92 / 91% (41 / 130 / 68) | 13.3 / 18.4 | 96 / 89 / 48% | 0 |
| 1.3; 2.7 / 2.4 / 2.6 | 93 / 88 / 80% (56 / 133 / 49) | 11.7 / 17.4 | 96 / 84 / 42% | 0 |

| 1.2; 2.7 / 2.4 / 2.5 | 94 / 94 / 87% (51 / 127 / 61) | 13.7 / 18.6 | 96 / 86 / 42% | 0 |
| 1.2; 2.7 / 2.4 / 2.4 | 100 / 95 / 93% (21 / 103 / 116) | 13.7 / 18.0 | 96 / 86 / 61% | 0 |
| 1.2; 2.7 / 2.3 / 2.45 | 100 / 87 / 90% (34 / 131 / 73) | 13.5 / 18.1 | 95 / 87 / 48% | 0 |

The runs at 2.4 to 2.6 on hard sit inside one another's noise (hard won 87 to 93%, the hard board 42 to 61% in weeks 41-60, and 2.5 read harder than 2.6): a 4 x 60 games.ts run does not separate steps of 0.1. Easy fights are not trivial: easy normal fights 10.5 to 13.2 s (no Spirit 9.9 to 11.9 s), well over the 4 s floor. No fight row reached the clock in more than 4% (no Spirit: 0 to 4%, hard boss fights the 4%).

The run was stopped at about 17:10 by a full root volume (another session's scratch), then resumed. The coordinator's rulings on resuming: lengths stand (the designer: "yes two fights or three max is fine"); hard 2.5 and stop fitting it on `games.ts`; bossShare 1.2 on HP and damage stands; easy 2.7 and medium 2.4 stand unless the bench shows a line clearly off; deaths at 0 is an accepted miss if the bench confirms it. Main was merged in (the key events: two free recruits the week after the Inn first stands; UI and dialogue work) and this record renumbered E-0215 → E-0217 (main's E-0215 is the greeting samples).

With the boss share on HP and damage, 1.4 made the boss fight the quest (medium and hard boss fights won 75 to 90%) and the auto-player took the easy card 54 to 68% of weeks. At 1.2 the boss fight's strength (HP × damage, 1.44 a normal fight's) is near main's (1.4: HP 1.4, damage 1).


**The fresh baseline on the merged main** (`bdc6729b`, raw `raw/base2-bench.txt`, `raw/base2-games.txt`): `games.ts` seeds 1-4 x 60: won easy 92% of 38, medium 90% of 120, hard 93% of 81; normal fights 14.3 s, boss 21.1 s, the clock 2% / 3%; shown odds (games.ts) weeks 1-20 easy / medium / hard 90 / 75 / 35%, weeks 21-40 96 / 88 / 57%, weeks 41-60 90 / 68 / 20%; deaths 2.1 per 100 weeks. The quick bench still stalls seed 1 on Prestige (rungs 11 and 31 at 60, 34 at 120; below).

**Part 1 on the merged tree at 2.7 / 2.4 / 2.5, bossShare 1.2** (`raw/p1-games.txt`, `raw/p1-bench.txt`): the won rates hold (95 / 95 / 88%) and the shown odds over all weeks match main (91 / 74 / 36% against 92 / 77 / 37%), but their shape moved: weeks 1-20 87 / 62 / 26%, weeks 21-40 92 / 70 / 30%, weeks 41-60 95 / 91 / 52%. With fewer and stronger fights the small early squads lose (a squad of two cannot spread a strong fight's damage) and the late squads of three win more. The bench agreed (board medium odds weeks 11-25 46% against main's 71%; quest gold weeks 1-30 194 a week against 302).

**One more number: `sizeThreat` for a squad of two 1.12 → 1.06** (the BT-003 per-member step for small squads, set when quests had 3 and 4 fights). `games.ts` (raw `p1-games-size2-1*.txt`):

| squad-2 sizeThreat | won e / m / h (taken) | normal / boss s | shown odds wk 1-20 | wk 21-40 | wk 41-60 | all |
|---|---|---|---|---|---|---|
| main | 92 / 90 / 93% (38 / 120 / 81) | 14.3 / 21.1 | 90 / 75 / 35 | 96 / 88 / 57 | 90 / 68 / 20 | 92 / 77 / 37 |
| 1.12 | 95 / 95 / 88% (63 / 110 / 66) | 12.9 / 18.0 | 87 / 62 / 26 | 92 / 70 / 30 | 95 / 91 / 52 | 91 / 74 / 36 |
| 1.06 (chosen) | 100 / 93 / 86% (26 / 130 / 84) | 14.0 / 19.2 | 92 / 73 / 35 | 94 / 74 / 42 | 96 / 91 / 49 | 94 / 79 / 42 |
| 1.0 | 100 / 94 / 90% (30 / 109 / 100) | 12.9 / 18.0 | 96 / 84 / 46 | 95 / 88 / 55 | 89 / 80 / 49 | 93 / 84 / 50 |

At 1.06 the take mix and the early odds are main's; weeks 21-40 stay harder and weeks 41-60 easier than main (whose late medium and hard cards, 68 / 20%, are the low ones). Fight time at 1.06: normal 14.0 s, boss 19.2 s; no fight row at the clock over 2% (no Spirit 0 to 2%); easy normal fights 11.4 s. The auto-player fields fewer Spirits than on main (healed ÷ taken 11 to 17% against 22 to 27%): with two or three fights a quest a healer has less to give back.

**The quick bench, Part 1 final** (raw `raw/p1b-bench.txt`; main = `raw/base2-bench.txt`; E-0207's healthy rows for the ladder):

| | main bdc6729b | Part 1 final | E-0207 merged and tuned |
|---|---|---|---|
| first rung (seeds 1, 2) | wk 3, wk 2 | wk 3, wk 2 | wk 2, wk 3 |
| rungs at 60 (2 x 60) / at 120 (1 x 120) | 11, 31 / 34 | 30, 28 / 43 | 29, 28 / 40 |
| Prestige-walled share of blocked weeks (2 x 60 / 1 x 120) | 90%, 20% / 69% | 12%, 26% / 7% | |
| quest gold a week wk 1-30 / 31-60 (2 x 60) | 302 / 563 | 329 / 720 | 284 / 791 |
| quest gold a week wk 31-60 / 91-120 (1 x 120) | 166 / 962 | 863 / 1374 | 844 / 885 |
| won easy / medium / hard (2 x 60) | 100 / 85 / 93% (11 / 54 / 55) | 100 / 95 / 90% (12 / 59 / 49) | |
| won easy / medium / hard (1 x 120) | 100 / 92 / 93% (14 / 48 / 58) | 100 / 100 / 91% (7 / 32 / 81) | |
| board odds wk 41-80, 2 x 60 (e / m / h) | 86 / 56 / 17% | 96 / 93 / 53% | 94 / 88 / 57% |
| deaths (2 x 60 / 1 x 120) | 2 / 4 | 0 / 0 | |
| stalls; pass lines | longest 1; 4 lines fail (seed 1) | longest 0; all pass | longest 1; all pass |

Part 1's game path happens to miss seed 1's Prestige stall (its first quests differ), so the ladder reads near E-0207's healthy pace; the stall's cause is an auto-player habit (Part 2 below). Deaths 0 on the bench and in `games.ts`: an accepted miss (fewer fights, less attrition; the lever is hard's budget), the coordinator's ruling.
### The seed-1 Prestige stall on main: an auto-player habit

Main's seed 1 (`raw/main/v5/diag.ts`, the bench's spread profile): from week 10 to 56 it held 39 Prestige with 38 in use, its goal "research Garden" (5 Prestige) short of Prestige alone. The Library was its only Prestige building (33.9, flat: its mercs Morale-walled, and the Morale upgrades cost Prestige), and the gold piled to 6,000. At week 55 a Prestige dip disabled an entry (in use 38 → 35), the Garden was bought at 56, and the ladder paid ten rungs in four weeks. Not a rule wall: a player sitting at 1 free of 5 for the building that earns 50 a week switches an upgrade off for a week. The habit (`policy.ts prestigeAct`): when the goal is a Prestige building's research short of Prestige alone, and the newest entries that are no need's and not essential cover the gap, disable them one by one; while any entry is off, a Prestige building's research the free Prestige covers is bought before any re-enable. On main's code it breaks seed 1's stall at week 14 (the Garden and the Guild Hall at week 15, held 164). Two loops found on the way and closed: the goal's rank drops once the wall lifts, so a re-enable took the Prestige back (seed 1, week 26 and week 40, the bench's seed ending early); the fix is the buy-first clause and carrying the habit on any walled Prestige research while an entry is off (the pool plus the free Prestige is unchanged by one disable or enable, so it cannot ping-pong).

### Part 2: D-0606, the blanket Prestige an upgrade removed

`P.prestige.perUpgrade` and the `upgrades` source are deleted (`base/week.ts prestigeContributions`, the breakdown's name in `week/index.ts`); the Prestige screen's tile and the Research screen's "◆ held" line for a plain upgrade go with the source (both read the engine's count). An upgrade's Prestige cost (in use) is unchanged. The habit above is in every row. Quick bench (`raw/p2-*-bench.txt`):

| buildingPerTier / buildingPerW | first rung (seeds 1, 2) | rungs at 60 / at 120 | Prestige-walled share (2 x 60 / 1 x 120) | quest gold wk 1-30 / 31-60 (2 x 60) | pass lines |
|---|---|---|---|---|---|
| Part 1 (upgrades still +1) | wk 3, 2 | 30, 28 / 43 | 12, 26 / 7% | 329 / 720 | all |
| 13 / 26 (removed, no refit) | wk 4, 2 | 23, 23 / 39 | 15, 24 / 8% | 277 / 652 | gold-short line fails on 2 x 60 |
| 14.5 / 29 | wk 1, 1 | 28, 27 / 38 | 29, 17 / 14% | 292 / 646 | gold-short line fails on 2 x 60 |
| 14.5 / 26 (before the habit's second loop fix) | wk 3, 2 | 25, 30 / 37 | 11, 16 / 6% | 253 / 753 | all |
| **14.5 / 26, final habit** | wk 3, 2 | 22, 30 / 40 | 7, 16 / 4% | 253 / 744 | gold-short line on 2 x 60 seed 1 (54% against 60%; 67% on its 120 weeks) |
| 14.5 / 27 | (seed 1 looped at week 40; the loop fix came after) | | | | |

14.5 / 26: buildingPerTier carries the restoration because a tier part sits idle at week 1 (a lone staffed Library at 28.8, under the first rung's 30) and grows with every tier step later; raising buildingPerW too put the Library over 30 in week 1. Rungs by 60 25 and 30 (E-0207's 29, 28: −14% and +7%, mean −4%), by 120 37 (40: −8%).

### Final round (everything in: Part 1, the habit, Part 2 at 14.5 / 26)

**Quest lines** (`games.ts` seeds 1-4 x 60, raw `raw/final-games.txt`; board = the bench's weeks 41-80 on 2 x 60):

| | main bdc6729b | final |
|---|---|---|
| quests won easy / medium / hard (taken) | 92 / 90 / 93% (38 / 120 / 81) | 100 / 91 / 87% (57 / 112 / 70) |
| normal fight / boss fight, mean s | 14.3 / 21.1 | 12.6 / 17.4 |
| easy / medium / hard normal fight s | 14.7 / 13.0 / 15.4 | 11.5 / 13.3 / 13.4 |
| the clock reached, normal / boss (no Spirit) | 2% / 3% (0 / 2%) | 0% / 1% (0 / 0%) |
| shown odds all weeks (games.ts) e / m / h | 92 / 77 / 37% | 95 / 80 / 38% |
| board odds wk 41-80 (bench 2 x 60) e / m / h | 86 / 56 / 17% | 96 / 86 / 67% |
| deaths per 100 weeks (games.ts / bench) | 2.1 / 1.7 and 3.3 | 0 / 0 |

**Economy and Prestige** (quick bench, raw `raw/p2-final-bench.txt`):

| | main bdc6729b | final | E-0207's healthy rows |
|---|---|---|---|
| first rung (seeds 1, 2) | wk 3, wk 2 | wk 3, wk 2 | wk 2, wk 3 |
| rungs at 60 (2 x 60) / at 120 (1 x 120) | 11, 31 / 34 | 22, 30 / 40 | 29, 28 / 40 |
| Prestige-walled share of blocked weeks (2 x 60 / 1 x 120) | 90%, 20% / 69% | 7%, 16% / 4% | |
| quest gold a week wk 1-30 / 31-60 (2 x 60) | 302 / 563 | 253 / 744 | 284 / 791 |
| quest gold a week wk 1-30 / 31-60 / 61-90 / 91-120 (1 x 120) | 210 / 166 / 588 / 962 | 226 / 687 / 1256 / 1405 | |
| stalls; pass lines | longest 1; 4 lines fail | longest 0; the gold-short line on one 60-week seed | longest 1; all pass |

**Class parity** (`balance.ts --runs 300 --parity --place`, raw `raw/final-parity*.txt`): at E-0207's per-fight foe scale (0.97) every cell reads as E-0207's merged and tuned table (L5 Melee 57, Ranged 55, Magic 63, 2 Melee + Spirit 56, Melee + 2 Spirit 43%; L12 75 / 74 / 79 / 74 / 57%; the orders 73 / 41% and 92 / 59%; each trait's class ahead). At a hard quest's normal fight (`--scale 1.136`, the same levels): L5 Melee 25, Ranged 24, Magic 29, 2 Melee + Spirit 26, Melee + 2 Spirit 19%; L12 37 / 40 / 42 / 41 / 30%: the one-class squads within 5 points, two Melee + Spirit with three Melee, each trait's class still ahead (Swarm Magic 42 against 2-9%, Evasive Ranged 24 against 1-7%, Regenerating Magic 22 against 0%). The stronger hard fights break no parity line.

**Drops on hard quests:** the count is unchanged (P.quest.drops 1 / 2 / 3) and so is the reward budget; a hard quest's three drops now fill its three nodes (the boss's node, the other fight, the check), where they sat on three of six. Its gold is split over two fights, not four (more banked per fight won, a larger share kept on a retreat after the first). Hard has one check, not two, so its check gold swings less.

**Misses:** deaths 0 (target 0.8 to 2.5; the coordinator's accepted miss: fewer fights, less attrition; the lever is hard's budget). Rungs by 60 on seed 1 22 against E-0207's 29 (seed 2 30; the mean 26 against 28.5, −9%, inside the bench's noise). The gold-short pass line on seed 1's 60 weeks, 54% against over 60% (it passes on the same seed's 120 weeks, 67%; main fails it at 2% and 44%). Medium won 100% on the 1 x 120 Part 1 bench (32 taken; 95% in the final).

## Verdict

A quest's difficulty now lives in one enemy budget a difficulty (easy 2.7, medium 2.4, hard 2.5 plain fights at the card's level, the boss fight 1.2 shares), with 3 / 2 / 2 fights; with a squad of two's foes 1.12 → 1.06 the odds, fight lengths and economy sit where main had them (hard a little easier late, harder in weeks 21-40). The blanket Prestige an upgrade is gone, buildingPerTier 13 → 14.5 restores the ladder (22, 30 / 40 rungs), and an auto-player habit (switch an upgrade off to afford the next Prestige building) removes main's seed-1 Prestige stall.

## Next

For the designer: whether the hard card's extra difficulty should show more in the budget itself (at the card's level medium and hard are 2.4 and 2.5; the hard card's +1 level and two mods carry most of it, 1.33 an easy quest's foe at the world level), and whether the late game's easier hard cards (board 57 to 67% in weeks 41-80 against main's 17 to 29%) should be taken back by the hard budget. Deaths at 0: the hard budget is the lever if the designer wants them back.
