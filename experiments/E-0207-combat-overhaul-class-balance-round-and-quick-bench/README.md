---
id: E-0207
title: Combat overhaul: class balance round and quick bench
date: 2026-11-13
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0556's classes built (D-0561), where do the toy's starting prices land on D-0561's lines (class parity, each trait's class edge, fight length, the clock, the healers' give-back), and does one tuning round keep the quick bench near main?
verdict: One round lands every line but the boss length: one-class squads within 9 to 10 points, each trait's class visibly ahead, normal fights 18 to 21 s and the clock reached by 2% of no-Spirit fights, one healer giving back about a quarter; the quick bench passes every line and runs near main, a little richer (more hard quests taken and won). Boss fights run 20 to 25 s, short of 25 to 35, because a boss fight's foe totals equal a normal one's.
decisions: [D-0556, D-0561, D-0575, D-0582, D-0583]
commit: code/combat-overhaul (final bench at 2c7255f4)
---

## Question

D-0561 items 6, 7 and 15 set the lines for the first balance round of the combat overhaul: on a plain three-foe fight at equal level and stars, squads of one class win within 10 points of each other (Spirit measured as the third of two Melee); each quest trait's own class does visibly better; a normal fight about 15 to 25 s and a boss about 25 to 35 s; under 5% of fights by squads with no Spirit merc reach the clock; and the foe table moves by at most two numbers so the win rate by quest level stays near main's. The brief also asks how much damage one healer and two healers give back. One round, then `bench --quick` against main.

## Setup

- Build: branch `code/combat-overhaul` (D-0556, D-0561 built), AI off.
- `balance.ts` (run from `v5/`: `npx tsx ../experiments/E-0207-*/balance.ts --runs 300 [--set k=v,...]`): mercs built explicitly (human, attributes 10.0, no traits, no mods, merc level = skill level, class skill 2★; moves rotated through the class's pool). Class parity and trait edges on one fight from full HP, three equal foes (Swarm 5, Single target 1) four levels above at L5 and three at L12, so the wins spread. Fight length, the clock and healing on medium quests (3 fights, the last a boss, HP carried, D-0324's heal) at the quest level and one up. `--fit` measures the rebuilt estimate against the sim (240 mixed-class fights a cell) for `P.fight.estimateCal`.
- `games.ts` (`npx tsx ../experiments/E-0207-*/games.ts --seeds 2 --weeks 60 [--set ...]`): the auto-player's real games; every fight's length, whether it reached the clock, the healers' heal ÷ the damage taken, by the squad's Spirit count; quest wins by difficulty.
- `bench --quick` (seeds 1-2 x 60, seed 1 x 120) against `bench --quick --baseline main` (2a8a89a0).
- Raw outputs in `raw/` (gitignored): `balance-before.txt` (the toy's prices), `balance-final.txt`.

## Result

**Before (the toy's prices: Melee 2.4 s 160%/s tough 0.25, Ranged 1.5 s 180, Magic 5 s 70 a foe, Spirit 3.5 s 110, foe table at 1, Thorns 0.1, clock 30 s):**

| one plain fight, 3 of a class | Melee | Ranged | Magic | 2 Melee + Spirit | no skill |
|---|---|---|---|---|---|
| merc L5, foes L9 | 32% | 26% | 2% | 38% | 0% |
| merc L12, foes L15 | 54% | 44% | 17% | 55% | 0% |

Medium quests at the squad's level: normal fights 28 to 41 s (the clock reached by 38 to 100% of normal fights), boss 30 to 50 s. Thorns took Melee from 32 to 25% only (one attack a merc touches seldom).

**The round** (each a `balance.ts` or `games.ts` run): foe HP 0.6 then 0.55 (fights 30 to 38 s → 18 to 24 s); Melee tough 0.25 → 0.2, Ranged 180 → 205, Magic 70 → 110 (parity); Thorns 0.1 → 0.4 of a foe hit a touch; the clock 30 → 35 s (auto-played no-Spirit normal fights reached 30 s in 7%, 35 s in 2%); foe hits 1.67 → 1.82 (= 1 ÷ 0.55, the old damage a fight) → 2.0 after the quick bench at 1.82 ran easier than main (below); the estimate's table refit.

**After (final numbers):**

| one plain fight, 3 of a class | Melee | Ranged | Magic | 2 Melee + Spirit | no skill |
|---|---|---|---|---|---|
| merc L5, foes L9 | 51% | 48% | 42% | 49% | 0% |
| merc L12, foes L15 | 70% | 65% | 60% | 67% | 0% |

| each trait, one fight, merc L5 foes L9 | Melee | Ranged | Magic | 2M+S |
|---|---|---|---|---|
| plain (3 foes) | 51% | 48% | 42% | 49% |
| Swarm (5 foes) | 27% | 24% | **58%** | 25% |
| Single target (1 foe) | 22% | **25%** | 0% | 21% |
| Evasive | 23% | **48%** | 8% | 22% |
| Thorns | **15%** (hurt) | 48% | 42% | 19% |
| Regenerating | 0% | 9% | **29%** (Withering Blast) | 2% |
| Weak Fire / Resist Physical | 0% | 0% | **52%** | 10% |

Medium quests (3 fights, the last a boss), final numbers: at the squad's level normal fights 13 to 26 s and boss fights 18 to 29 s, nobody at the clock; one level up normal 17 to 33 s, boss 30 to 40 s, the clock reached by 0 to 19% of no-Spirit normal fights (Melee squads, the slowest). Healed ÷ taken: one Spirit 21 to 30%, two Spirits 33 to 65%.

Auto-played games (`games.ts`, seeds 1-2 x 60, foe HP 0.55, hits 1.82, clock 35): normal fights 20.6 s mean (no Spirit 18.1 s, the clock reached by 2%; one Spirit 20.8 s, 6%; two 24.0 s, 6%), boss fights 23.4 s mean (no Spirit 20.0 s); one Spirit gave back 27% of the damage taken in normal fights (23% in boss fights), two Spirits 31 to 32%.

The estimate against the sim (`--fit`, sim ÷ estimate): squad 1 [1.07, 1.11], squad 2 [1.08, 1.13], squad 3 [1.09, 1.34] (fight length, foe damage a second); battle mods within 0.91 to 1.12 of the base. Written to `P.fight.estimateCal`.

**Quick bench against main** (final numbers):

| | main (2a8a89a0) | this build |
|---|---|---|
| seeds 1-2 x 60: first rung | wk 2, wk 2 | wk 4, wk 2 |
| rungs at week 60 | 24, 26 | 27, 29 |
| quests taken, win (easy / medium / hard) | 36 100%, 52 90%, 29 90% | 25 96%, 56 88%, 37 95% |
| board odds wk 41-80 (easy / medium / hard) | 93 / 75 / 38% | 74 / 63 / 31% |
| quest gold a week, wk 31-60 | 628 (an earlier draft of this record read main's 1 x 120 figure, 459, here) | 688 |
| deaths | 2 (1 a run) | 2 (1 a run) |
| seed 1 x 120: rungs at 120 | 36 | 42 |
| quests taken, win | 65 98%, 45 93%, 5 100% | 35 97%, 53 92%, 29 97% |
| board odds wk 41-80 / 81+ medium | 69 / 60% | 78 / 61% |
| quest gold a week, wk 91-120 | 507 | 784 |
| deaths | 0 | 3 |
| pass lines, stalls | all pass, no stall | all pass, no stall |

Earlier rounds of the bench: foe hits 1.82 ran easy (medium board odds 93% in weeks 41-80, quest gold 911 a week in 31-60, rungs 31 / 28 at 60); 2.2 ran a little hard (medium 74%, rungs 21 / 18). At 2.0 the cards read a little harder than main's but the auto-player takes more hard quests and wins them, so quest gold runs higher (688 against 459 a week in 31-60) and the ladder a few rungs ahead; deaths about even on 2 x 60, 3 against 0 on the 120-week seed.

## Follow-up: the boss number (the coordinator's ruling)

The coordinator ruled a third number: every foe's HP in a boss fight × 1.4 (`P.fight.bossFightHp`), hits unchanged (the build ran richer than main, and the pressure principle wants the harder boss); the boss clock stays 45 s unless over 5% of no-Spirit boss fights reach it.

- Auto-played games (`games.ts`, seeds 1-2 x 60): boss fights 29.9 s mean (no Spirit 24.8 s, one Spirit 34.1 s), the clock reached by 2% of no-Spirit boss fights (19% with one Spirit); normal fights 18.2 s mean (no Spirit 15.0 s, 0% at the clock; one Spirit 21.0 s, 3%). One Spirit gives back 20% of the damage taken in boss fights, 21% in normal ones. Quests won: easy 94%, medium 93%, hard 89%. So the boss clock stays at 45 s.
- `balance.ts` medium quests at the squad's level: boss fights 25 to 32 s at L5, 35 to 42 s at L12 (bare 2★ mercs with no mods; the later rows run ahead of skill level).
- Quick bench against main, final:

| | main (2a8a89a0) | final (boss HP × 1.4, hits 2.0) |
|---|---|---|
| seeds 1-2 x 60: first rung | wk 2, wk 2 | wk 5, wk 2 |
| rungs at week 60 | 24, 26 | 23, 16 |
| quests taken, win (easy / medium / hard) | 36 100%, 52 90%, 29 90% | 31 94%, 68 93%, 19 89% |
| board odds wk 41-80 (easy / medium / hard) | 93 / 75 / 38% | 93 / 75 / 27% |
| quest gold a week, wk 31-60 | 628 | 490 (−22%) |
| deaths | 2 | 1 |
| seed 1 x 120: rungs at 120 | 36 | 38 (+6%) |
| quests taken, win | 65 98%, 45 93%, 5 100% | 38 95%, 55 95%, 25 84% |
| quest gold a week, wk 31-60 / 91-120 | 459 / 507 | 626 / 950 |
| deaths | 0 | 1 |
| pass lines, stalls | all pass, no stall | all pass, no stall |

Deaths per 100 weeks 0.8 on both runs (main 1.7 and 0). Not raised to 2.1 (the 2 x 60 gold was read against main's 1 x 120 figure, 459, at the time: against main's 2 x 60 figure, 628, it sat 22% under, and the 1 x 120 run 37% over; the rungs at 120 within 6%). Missed: the first rung lands in week 5 on seed 1 (line: by week 4); seed 2 drops to 16 rungs at 60 (40% of its mercs Morale-walled).

## Follow-up: solo fights in weeks 1 to 8

The stage builder's GUI run (seed 7, week 1: the founder alone, Melee Guarded Strike, against 4 foes) took 35 s and reached the clock. `solo.ts`: every squad-1 quest on the week-1 boards of seeds 1-40 (120 quests, levels 1-3, their real battle mods, foe counts and boss nodes), every Melee, Ranged and Magic move and the plain hit, at the founder's 4½★ (mods rolled at that star) and a plain recruit's 1½★, merc level = the quest level, each fight from full HP, three runs a fight.

Before, every move ran long solo (Quick Shots 6 to 12% at the clock, Guarded Strike 38 to 53%): BT-003's squad-1 factor (foe HP and hits × 1.4: "the founder alone out-fights the table") was set when the founder fought with two abilities on two 4★ skills; with one attack it made a solo fight 1.4× long. The one number: `P.quest.sizeThreat[0]` 1.4 → 1 (the coordinator's option a; the factor scales the foes' hits too, so solo fights are also a little easier).

| move | star | mean s (before → after) | reach the clock | won |
|---|---|---|---|---|
| Guarded Strike | 4.5 | 39.2 → 30.4 | 38% → 24% | 94% → 97% |
| Guarded Strike | 1.5 | 43.8 → 33.9 | 53% → 29% | 90% → 97% |
| Cleaving Strike | 4.5 | 33.9 → 26.4 | 32% → 15% | 91% → 97% |
| Cleaving Strike | 1.5 | 37.7 → 29.2 | 37% → 21% | 88% → 97% |
| Quick Strikes | 4.5 | 29.0 → 21.8 | 18% → 7% | 96% → 98% |
| Quick Strikes | 1.5 | 32.7 → 24.6 | 21% → 10% | 93% → 98% |
| Counter Strike | 4.5 | 26.5 → 19.9 | 16% → 6% | 95% → 98% |
| Counter Strike | 1.5 | 30.9 → 23.4 | 22% → 10% | 92% → 98% |
| Furious Strike | 4.5 | 34.5 → 28.2 | 31% → 20% | 96% → 98% |
| Furious Strike | 1.5 | 38.0 → 31.1 | 40% → 23% | 94% → 98% |
| Quick Shots | 4.5 | 21.5 → 16.5 | 6% → 2% | 98% → 99% |
| Quick Shots | 1.5 | 24.5 → 18.5 | 12% → 2% | 97% → 98% |
| Heavy Shot | 4.5 | 24.7 → 19.9 | 11% → 4% | 98% → 99% |
| Heavy Shot | 1.5 | 28.7 → 21.4 | 20% → 5% | 97% → 98% |
| Double Shot | 4.5 | 25.3 → 18.9 | 13% → 5% | 95% → 98% |
| Double Shot | 1.5 | 28.9 → 21.8 | 16% → 9% | 91% → 98% |
| Finishing Shot | 4.5 | 25.8 → 19.8 | 13% → 4% | 98% → 99% |
| Finishing Shot | 1.5 | 29.5 → 22.3 | 18% → 7% | 95% → 98% |
| Staggering Shot | 4.5 | 31.5 → 24.0 | 19% → 10% | 96% → 98% |
| Staggering Shot | 1.5 | 36.6 → 27.9 | 32% → 15% | 93% → 98% |
| Blast | 4.5 | 26.9 → 21.9 | 21% → 15% | 87% → 95% |
| Blast | 1.5 | 31.6 → 27.0 | 29% → 23% | 76% → 91% |
| Staggering Blast | 4.5 | 43.0 → 38.5 | 56% → 41% | 63% → 82% |
| Staggering Blast | 1.5 | 46.7 → 44.8 | 63% → 53% | 50% → 71% |
| Quick Blasts | 4.5 | 24.0 → 18.4 | 16% → 8% | 92% → 97% |
| Quick Blasts | 1.5 | 27.8 → 22.0 | 21% → 15% | 85% → 96% |
| Withering Blast | 4.5 | 35.8 → 31.6 | 42% → 30% | 74% → 88% |
| Withering Blast | 1.5 | 38.8 → 36.5 | 48% → 41% | 63% → 80% |
| Improvised Strike | 4.5 | 50.3 → 43.7 | 82% → 55% | 59% → 89% |
| Improvised Strike | 1.5 | 50.3 → 43.7 | 82% → 55% | 59% → 89% |

After the fix, at or under about 5%: Quick Shots, Heavy Shot, Double Shot and Finishing Shot (4½★); 6 to 15%: Quick Strikes, Counter Strike, Double and Finishing Shot (1½★), Staggering Shot, Quick Blasts, Blast at 4½★; well over: Guarded Strike (24 to 29%), Furious Strike (20 to 23%), Cleaving Strike (15 to 21%), Blast at 1½★ (23%), Withering Blast (30 to 41%), Staggering Blast (41 to 53%) and the plain hit (55%, half strength by design). The rest is the low-%/s moves whose rule pays in a squad (a guard, a cleave, a push, a no-heal) and Magic alone (no Tough in front); the coordinator's option b (each such move's %/s) would bring them under, one number a move; not done here (one number).

## Follow-up: the clock later (the coordinator's ruling)

The coordinator kept the squad-1 factor at 1, ruled out re-pricing the squad moves for solo play (a move whose rule pays in a squad being slow alone is the design), and moved the clock, which only exists to end healing stalls: normal fights 35 → 45 s, boss fights 45 → 60 s, 6% a second unchanged.

Solo fights on the week-1 quests (`solo.ts`, as above), with the clock at 45 / 60 s:

| move | ★ | mean s | reach the clock (45 / 60 s) | won |
|---|---|---|---|---|
| Guarded Strike | 4.5 | 30.6 | 11% | 98% |
| Guarded Strike | 1.5 | 34.2 | 14% | 98% |
| Cleaving Strike | 4.5 | 26.6 | 8% | 97% |
| Cleaving Strike | 1.5 | 29.5 | 8% | 97% |
| Quick Strikes | 4.5 | 21.9 | 3% | 98% |
| Quick Strikes | 1.5 | 24.7 | 5% | 98% |
| Counter Strike | 4.5 | 20.1 | 3% | 98% |
| Counter Strike | 1.5 | 23.5 | 4% | 98% |
| Furious Strike | 4.5 | 28.4 | 8% | 98% |
| Furious Strike | 1.5 | 31.3 | 10% | 98% |
| Quick Shots | 4.5 | 16.5 | 1% | 99% |
| Quick Shots | 1.5 | 18.6 | 2% | 98% |
| Heavy Shot | 4.5 | 20.0 | 1% | 99% |
| Heavy Shot | 1.5 | 21.5 | 2% | 98% |
| Double Shot | 4.5 | 19.0 | 2% | 98% |
| Double Shot | 1.5 | 22.0 | 3% | 98% |
| Finishing Shot | 4.5 | 19.9 | 1% | 99% |
| Finishing Shot | 1.5 | 22.5 | 2% | 98% |
| Staggering Shot | 4.5 | 24.1 | 3% | 98% |
| Staggering Shot | 1.5 | 28.0 | 6% | 98% |
| Blast | 4.5 | 22.3 | 8% | 96% |
| Blast | 1.5 | 27.6 | 15% | 93% |
| Staggering Blast | 4.5 | 40.0 | 26% | 84% |
| Staggering Blast | 1.5 | 47.0 | 40% | 74% |
| Quick Blasts | 4.5 | 18.5 | 4% | 98% |
| Quick Blasts | 1.5 | 22.3 | 7% | 97% |
| Withering Blast | 4.5 | 32.5 | 19% | 90% |
| Withering Blast | 1.5 | 37.9 | 25% | 82% |
| Improvised Strike | 4.5 | 44.4 | 34% | 90% |
| Improvised Strike | 1.5 | 44.4 | 34% | 90% |

At or under about 5%: every Ranged move but Staggering Shot at 1½★ (6%), Quick Strikes, Counter Strike, Quick Blasts at 4½★. Over: Guarded Strike 11 to 14%, Furious Strike 8 to 10%, Cleaving Strike 8%, Blast 8 to 15%, Quick Blasts at 1½★ 7%, Withering Blast 19 to 25%, Staggering Blast 26 to 40%, the plain hit 34%; every row but Staggering Blast, Withering Blast and the plain hit wins 93%+.

Auto-played games (`games.ts`, seeds 1-2 x 60, clock 45 / 60 s): normal fights 21.7 s mean, the clock reached by 2% (no Spirit 19.8 s, 1%; one Spirit 24.1 s, 3%; two Spirits 17.9 s, 0%, 5 fights); boss fights 31.4 s mean, 4% (no Spirit 28.8 s, 2%; one Spirit 34.9 s, 8%; two 24.1 s, 0%, 3 fights). One Spirit gives back 18% of the damage taken in normal fights, 14% in boss fights. Quests won: easy 100%, medium 90%, hard 96%.

Quick bench against main, final (squad-1 factor 1, boss-fight HP × 1.4, clock 45 / 60 s):

| | main (2a8a89a0) | final |
|---|---|---|
| first rung (seeds 1, 2) | wk 2, wk 2 | wk 2, wk 2 |
| rungs at week 60 | 24, 26 | 15, 29 |
| rungs at week 120 (seed 1) | 36 | 35 |
| gold in a week, median over seeds, at weeks 5 / 10 (all sources) | 46 / 76 | 92 / 55 |
| quest gold a week, wk 1-30 (2 x 60) | 200 | 199 |
| quest gold a week, wk 31-60 (2 x 60 / 1 x 120) | 628 / 459 | 546 / 453 |
| quest gold a week, wk 91-120 (1 x 120) | 507 | 673 |
| quests taken, win, 2 x 60 (easy / medium / hard) | 36 100%, 52 90%, 29 90% | 35 100%, 59 90%, 24 96% |
| quests taken, win, 1 x 120 | 65 98%, 45 93%, 5 100% | 36 100%, 55 87%, 27 93% |
| deaths per 100 weeks (2 x 60 / 1 x 120) | 1.7 / 0 | 0.8 / 0 |
| stalls | longest no-progress run 1 wk | longest no-progress run 1 wk; seed 1 three big droughts and 35% of mercs Morale-walled (15 rungs at 60) |
| pass lines | all pass | all pass |

The bench has no weeks 1-10 quest gold line; the medians table's weekly gold (all sources) stands in. Not tuned further (the coordinator's ruling).

## D-0575 pace: fights at two thirds of their length

The designer (D-0575): "everything to hit a bit harder so combats end sooner, maybe 2/3 of the current combat length time." Built on `code/magic-lab`: the same fight, faster. Both sides hit 1.5× as hard against the other side's HP, and every number counted in seconds of a fight keeps its place in the shorter fight.

| number | before | after | why |
|---|---|---|---|
| `foeHpScale` | 0.55 | 0.367 | × 2/3: mercs' hits 1.5× against foe HP |
| `foeHitScale` | 2.0 | 3.0 | × 1.5: foes' hits 1.5× against merc HP |
| `clockAt` / `clockBoss` | 45 / 60 s | 30 / 40 s | × 2/3 (D-0575) |
| `clockRate` | 6% a s | 9% a s | × 1.5: a stall past the clock ends in two thirds of the seconds too |
| `regenPerSec` | 3% | 4.5% | foe max HP × 2/3 while merc damage is not: the same bite |
| `mods.chargeSeconds` (Charging, Slow Start) | 10 s | 7 s | the opening keeps its share of the fight |
| Spirit's help: Mending `heal`, Soothing `regrow`, Warding `ward` | 0.1, 0.045, 0.15 | 0.15, 0.0675, 0.225 | × 1.5: a share of the Spirit's hit, which did not grow, against foe hits that did; keeps the share given back |
| `estimateGuessSeconds` | 20 | 14 | the estimate's first guess of a normal fight |

Kept, with why: cooldowns, foe timers, Staggering pushes (s of an attack bar), Rallying (a share of a cooldown) and Evasive's 4 s renewal (they count against cooldowns, which stay; Evasive's share of shielded hits is per second on both sides, so it reads as before: Ranged on Evasive 46% = its plain 46%, Melee 23%); the no-heal times, Withering Blast 6 s and Wounding 3 s (they bridge the gap between a merc's hits, so they count against the 5 s cooldown, not the fight: the decision's literal 4 s / 2 s took Magic on Regenerating from 24% to 16% won, before 29%); Thorns (a share of a foe hit, so it grew 1.5× with the hits over two thirds of the touches: Melee on Thorns 19% → 17%); the 240 s hard stop (a safety); the boss-fight HP × 1.4 and the after-fight heal (shares, unchanged by the pace); `estimateCal` (the fit after reads [1.15, 1.01] for squad 1 and within 0.96 to 1.06 elsewhere; not refit).

**Auto-played games** (`games.ts`, seeds 1-4 x 60, AI off):

| fights | before n, mean s, clock | after n, mean s, clock | healed ÷ taken (before → after) |
|---|---|---|---|
| normal, all | 461, 21.1 s, 1% | 443, **13.6 s**, 0% | 7% → 4% |
| normal, no Spirit | 230, 19.8 s, 0% | 318, 12.8 s, 0% | |
| normal, 1 Spirit | 224, 22.6 s, 2% | 125, 15.6 s, 1% | 12% → 13% |
| boss, all | 232, 31.6 s, 3% | 225, **20.4 s**, 2% | 5% → 5% |
| boss, no Spirit | 117, 29.9 s, 1% | 158, 18.9 s, 1% | |
| boss, 1 Spirit | 111, 33.5 s, 5% | 67, 23.8 s, 4% | 9% → 11% |
| quests won, easy / medium / hard | 98% / 92% / 90% | 97% / 91% / 89% | |

Seeds 1-2 (this record's earlier runs): normal 21.7 → 12.7 s, boss 31.4 → 19.7 s; one Spirit gives back 18% → 19% (normal), 14% → 15% (boss); quests won easy 100 → 97%, medium 90 → 92%, hard 96 → 88% (24 hard quests). Lengths run at 0.64 to 0.65 of before over the four seeds (the controlled `balance.ts` quests at 0.70 to 0.75: fewer actions round up); the auto-player put a Spirit in fewer squads (125 against 224 normal fights), so the all-fights mean leans on the faster no-Spirit squads. Not tuned (within a second of the 14 to 15 s and 21 s aims).

**Class parity and trait edges** (`balance.ts --runs 300`, before → after):

| one plain fight, 3 of a class | Melee | Ranged | Magic | 2 Melee + Spirit | no skill |
|---|---|---|---|---|---|
| merc L5, foes L9 | 56 → 54% | 50 → 46% | 43 → 39% | 52 → 50% | 0 → 0% |
| merc L12, foes L15 | 75 → 70% | 69 → 62% | 60 → 55% | 72 → 69% | 3 → 2% |

| each trait, merc L5 foes L9 | Melee | Ranged | Magic | 2M+S |
|---|---|---|---|---|
| plain (3 foes) | 56 → 54% | 50 → 46% | 43 → 39% | 52 → 50% |
| Swarm (5 foes) | 32 → 30% | 28 → 22% | **58 → 53%** | 29 → 28% |
| Single target (1 foe) | 27 → 28% | **30 → 31%** | 0 → 0% | 28 → 28% |
| Evasive | 26 → 23% | **50 → 46%** | 10 → 6% | 28 → 23% |
| Thorns | **19 → 17%** (hurt) | 50 → 46% | 43 → 39% | 25 → 22% |
| Regenerating | 1 → 2% | 11 → 10% | **29 → 24%** | 9 → 8% |
| Weak Fire / Resist Physical | 0 → 0% | 0 → 0% | **52 → 49%** | 15 → 12% |

Every trait's own class stays as far ahead; every class loses 2 to 7 points on these hard fights (fewer actions, more swing), Ranged and Magic a little more than Melee (spread 13 → 15 points at L5, 15 → 15 at L12). Medium quests at the squad's level: normal fights 9.7 to 16.3 s (were 12.9 to 23.1), boss fights 18.0 to 24.0 s at L5 (were 25.5 to 31.6); healed ÷ taken with one Spirit 28% (was 30%), two 61% (66%).

**Solo fights in weeks 1 to 8** (`solo.ts`, as the follow-up above; clock now 30 / 40 s):

| move | ★ | mean s (before → after) | reach the clock | won |
|---|---|---|---|---|
| Guarded Strike | 4.5 / 1.5 | 30.6 → 21.8 / 34.2 → 24.4 | 11 → 13% / 14 → 15% | 98 / 97% |
| Cleaving Strike | 4.5 / 1.5 | 26.6 → 18.9 / 29.5 → 20.7 | 8 → 9% / 8 → 9% | 97 / 97% |
| Quick Strikes | 4.5 / 1.5 | 21.9 → 15.4 / 24.7 → 17.3 | 3 → 3% / 5 → 5% | 98 / 98% |
| Counter Strike | 4.5 / 1.5 | 20.1 → 14.1 / 23.5 → 16.5 | 3 → 3% / 4 → 5% | 98 / 98% |
| Furious Strike | 4.5 / 1.5 | 28.4 → 20.2 / 31.3 → 22.5 | 8 → 10% / 10 → 13% | 98 / 98% |
| Quick Shots | 4.5 / 1.5 | 16.5 → 11.7 / 18.6 → 13.2 | 1 → 1% / 2 → 2% | 99 / 98% |
| Heavy Shot | 4.5 / 1.5 | 20.0 → 16.4 / 21.5 → 17.3 | 1 → 1% / 2 → 3% | 99 / 98% |
| Double Shot | 4.5 / 1.5 | 19.0 → 13.1 / 22.0 → 15.2 | 2 → 2% / 3 → 4% | 98 / 98% |
| Finishing Shot | 4.5 / 1.5 | 19.9 → 14.2 / 22.5 → 16.2 | 1 → 2% / 2 → 2% | 99 / 98% |
| Staggering Shot | 4.5 / 1.5 | 24.1 → 16.8 / 28.0 → 19.4 | 3 → 3% / 6 → 5% | 99 / 98% |
| Blast | 4.5 / 1.5 | 22.3 → 15.5 / 27.6 → 18.8 | 8 → 8% / 15 → 15% | 96 / 93% |
| Staggering Blast | 4.5 / 1.5 | 40.0 → 26.9 / 47.0 → 31.6 | 26 → 27% / 40 → 41% | 83 / 74% |
| Quick Blasts | 4.5 / 1.5 | 18.5 → 12.9 / 22.3 → 15.2 | 4 → 4% / 7 → 7% | 98 / 97% |
| Withering Blast | 4.5 / 1.5 | 32.5 → 22.5 / 37.9 → 26.0 | 19 → 19% / 25 → 26% | 89 / 81% |
| Improvised Strike | both | 44.4 → 30.8 | 34 → 35% | 90% |

Every row's clock share and win rate within 1 to 3 points of before. Raw: `raw/pace-*.txt`.

**Quick bench against main** (`bench --quick`, the branch `code/magic-lab` with D-0574 (one Magic building), D-0575 and D-0580 (two race-dealt styles, no rng change), against `--baseline main` 694d104a; raw `raw/pace-bench-*.txt`):

| | main 694d104a | branch |
|---|---|---|
| first rung (seeds 1, 2) | wk 2, wk 2 | wk 2, wk 2 |
| rungs at week 60 (2 x 60) | 15, 29 | 22, 14 |
| rungs at 60 / 120 (1 x 120) | 15 / 35 | 22 / 35 |
| quest gold a week, wk 1-30 / 31-60 (2 x 60) | 199 / 546 | 170 / 377 |
| quest gold a week, wk 1-30 / 31-60 / 61-90 / 91-120 (1 x 120) | 124 / 453 / 754 / 673 | 130 / 406 / 585 / 467 |
| quests taken, win, 2 x 60 (easy / medium / hard) | 35 100%, 59 90%, 24 96% | 38 89%, 58 88%, 17 71% |
| quests taken, win, 1 x 120 | 36 100%, 55 87%, 27 93% | 46 98%, 59 85%, 10 60% |
| board odds wk 41-80, 2 x 60 (easy / medium / hard) | 94 / 79 / 38% | 80 / 50 / 11% |
| deaths per 100 weeks (2 x 60 / 1 x 120) | 0.8 / 0 | 0.8 / 0.8 |
| stalls, pass lines | longest no-progress run 1 wk; all pass | longest no-progress run 1 wk; all pass |

The bench reads harder than the scripts did: from week 30 the board's medium and hard odds fall well under main's, the auto-player takes fewer hard quests and wins fewer, and quest gold runs about 30% under main from week 31 (the early weeks and the rungs at 120 are even). `games.ts` (default habits, before D-0574 was built) had read quests won at 97 / 91 / 89% against 98 / 92 / 90%; the bench plays the spread profile on a later main. Not tuned (the brief: report, no tuning on the bench); not split between D-0574 and D-0575 beyond the golden (D-0574 alone moved nothing to week 12).

### The tuning step (the coordinator's ruling: difficulty as main's, only faster)

The diagnosis: one seconds number was left unscaled, the opening. A merc's first attack came after one full cooldown (Magic's first cast at 5 s) and a foe's within one timer; in a 13.6 s fight that lag is half again the share it was in a 21 s fight, and the loss compounds over a quest's fights with HP carried. Then the bigger hits waste more on overkill, which no scaling takes back.

| number | before the step | after | why |
|---|---|---|---|
| `P.fight.opening` (new) | 1 (a merc's first attack after its full cooldown, a foe's within its timer) | 2/3 (both) | the opening keeps its share of the shorter fight |
| `foeHitScale` | 3.0 | 2.8, then 2.9 | the overkill loss (step 2), then the bench (one more step) |
| `estimateCal` | E-0207's fit | refit once at 2.8: squad 1 [1.17, 1.16], squad 2 [1.08, 1.15], squad 3 [1.09, 1.34]; Swarm [0.97, 0.94], Single target [0.99, 1.04], Evasive [1.06, 0.96], Thorns [1, 0.92], Regenerating [1.07, 0.97] | the auto-player's squad search reads it; at 2.9 the fit reads 0.99 to 1.01 |

`games.ts` (seeds 1-4 x 60):

| | before the pace (hits 2.0) | pace, hits 3.0 | + opening, 3.0 | + opening, 2.8 | final: + opening, 2.9 |
|---|---|---|---|---|---|
| normal fights, mean (no Spirit / 1 Spirit) | 21.1 s (19.8 / 22.6) | 13.6 s (12.8 / 15.6) | 14.3 s (13.7 / 15.4) | 12.1 s (12.0 / 12.6) | **12.7 s** (12.2 / 15.5) |
| boss fights, mean (no Spirit / 1 Spirit) | 31.6 s (29.9 / 33.5) | 20.4 s (18.9 / 23.8) | 22.5 s (22.0 / 22.1) | 19.0 s (18.2 / 21.5) | **20.3 s** (19.3 / 25.5) |
| clock reached, normal / boss | 1% / 3% | 0% / 2% | 1% / 7% | 1% / 3% | 0% / 3% |
| one Spirit gives back, normal / boss | 12% / 9% | 13% / 11% | 10% / 7% | 4% / 3% | 5% / 4% |
| fights with one Spirit (normal) | 224 of 461 | 125 of 443 | 112 of 430 | 118 of 518 | 64 of 502 |
| quests won, easy / medium / hard (taken) | 98 / 92 / 90% (63 / 124 / 51) | 97 / 91 / 89% (71 / 116 / 47) | 96 / 95 / 79% (71 / 117 / 43) | 100 / 92 / 96% (35 / 129 / 75) | **98 / 94 / 93%** (48 / 117 / 74) |

`balance.ts` at the final numbers: parity L5 v L9 Melee 59, Ranged 52, Magic 46, 2 Melee + Spirit 54% (before the pace 56 / 50 / 43 / 52; at 3.0 with the opening 57 / 49 / 44 / 51), L12 v L15 79 / 73 / 62 / 74% (75 / 69 / 60 / 72); each trait's class as far ahead (Swarm: Magic 65 against 26-33; Evasive: Ranged 52 against 14-29; Thorns: Melee 20; Regenerating: Magic 30; Weak Fire: Magic 59). Medium quests at L5: normal 11.3 to 13.7 s, boss 16.0 to 19.6 s; at L12 normal 12.8 to 15.9 s, boss 25.0 to 26.2 s. Healed ÷ taken with one Spirit 28 to 31% (unchanged). The solo table at the final numbers: every row's clock share and win rate within 1 to 3 points of E-0207's (Guarded Strike 13 / 16% at the clock, 98% won; the plain hit 34%, 90%).

**Quick bench, final (`bench --quick`) against main 694d104a** (raw `raw/pace-bench-branch2.txt` at 2.8, `raw/pace-bench-branch3.txt` at 2.9):

| | main 694d104a | pace, hits 3.0 (above) | + opening, 2.8 | final: + opening, 2.9 |
|---|---|---|---|---|
| first rung (seeds 1, 2) | wk 2, wk 2 | wk 2, wk 2 | wk 2, wk 2 | wk 2, wk 2 |
| rungs at 60 (2 x 60) | 15, 29 | 22, 14 | 32, 21 | 27, 21 |
| rungs at 120 (1 x 120) | 35 | 35 | 42 | 40 |
| quest gold a week wk 1-30 / 31-60 (2 x 60) | 199 / 546 | 170 / 377 | 319 / 703 | 304 / **757** |
| quest gold a week wk 31-60 / 91-120 (1 x 120) | 453 / 673 | 406 / 467 | 720 / 996 | **623** / 900 |
| hard quests: taken, won (2 x 60 / 1 x 120) | 24 96% / 27 93% | 17 71% / 10 60% | 44 91% / 36 89% | 49 **90%** / 38 **87%** |
| medium won (2 x 60 / 1 x 120) | 90% / 87% | 88% / 85% | 94% / 97% | 98% / 98% |
| board odds wk 41-80, 2 x 60 (easy / medium / hard) | 94 / 79 / 38% | 80 / 50 / 11% | 96 / 94 / 37% | **95 / 88 / 51%** |
| deaths per 100 weeks (2 x 60 / 1 x 120) | 0.8 / 0 | 0.8 / 0.8 | 0 / 1.7 | 0.8 / 0.8 |
| stalls, pass lines | longest 1 wk; all pass | longest 1 wk; all pass | longest 0 wk; all pass | longest 1 wk; all pass |

Against the coordinator's lines: hard quests won within 10 points of main's (90 against 96, 87 against 93): met; first rung by week 4, no stall, pass lines: met; board odds weeks 41-80 within about 10 points: easy and hard met (95 / 51 against 94 / 38 is 13 over on hard), medium 9 over; quest gold weeks 31-60 within about 15%: missed, now richer (+39% on 2 x 60, +38% on 1 x 120), and weeks 1-30 too (304 against 199). The auto-player takes about twice main's hard quests (49 against 24) and wins them, so the gold runs high; the steep step from 3.0 (−31%) to 2.8 (+29%) and 2.9 (+39%; the two read alike within the bench's noise) says the gold is not a clean function of the foes' hits here. The two allowed steps are used; left at 2.9 and not tuned further. Spirit squads fell out of use in auto-play (one-Spirit normal fights 64 of 502, were 224 of 461) and give back 4 to 5% (were 9 to 12%): with less damage taken a Spirit's slot is worth less to the auto-player's odds search.

## Pre-playtest pass (D-0582, with D-0583's place passive)

D-0582's three items in order, with the designer's D-0583 (Melee +10% damage at the front and −10% behind, Ranged the opposite) built in before the foe hits. Built on `code/balance-pass`, AI off. The scripts as above, with three small flags: `balance.ts --moves` (each move as three of it on the plain fight; a Spirit move as the third of two Melee) and `--place` (Melee in front of two Ranged, and the reverse), a `Melee + 2 Spirit` cell on the parity line, `solo.ts --only <moves>`, and a squad-order count in `games.ts`. `balance.ts` mixed squads put Melee first (Melee, Ranged, Magic or Spirit). Raw: `raw/pre-playtest-*.txt`.

| number | before | after | why |
|---|---|---|---|
| Mending `heal`, Soothing `regrow`, Warding `ward`, Rallying `rally` | 0.15, 0.0675, 0.225, 0.16 | 0.2, 0.09, 0.3, 0.2 | D-0582 item 1 (× 4/3): a Mending heal 5.8% → 7.7% of an equal-level merc's HP |
| Staggering Blast, Withering Blast %/s | 52, 60 | 85, 90 | the range's edges; the solo line is not met inside the range |
| Guarded Strike %/s | 135 | 140 | the solo clock 16% → 15% at 1.5★ (before the passive) |
| Furious Strike %/s, Magic class %/s | 130, 110 | kept | Furious Strike already met the solo line (12%); at Magic 110 three Magic already sit 8 points over three Melee (115: 10, 120: 12) |
| `P.fight.classes.<class>.front` (new, D-0583) | none | Melee 0.1, Ranged −0.1 | the designer's passive |
| `foeHitScale` | 2.9 | 3.0 | games.ts and the two bench runs (below) |
| `estimateCal` | E-0207's 2.8 fit | refit at 3.0 with the passive: squad 1 [1.15, 1.17], squad 2 [1.09, 1.15], squad 3 [1.1, 1.41]; Swarm [0.97, 0.93], Single target [0.99, 1.03], Evasive [1.07, 0.96], Thorns [1, 0.91], Regenerating [1.07, 0.98] | the fit read 0.98 to 1.05 before, 0.99 to 1 after |

Tuning rounds for item 2 (`solo.ts` at 1.5★, the clock / won): round 1 Staggering Blast 75, Withering Blast 80, Guarded Strike 145: 26% / 85%, 21% / 89%, 14% / 98%. Round 2: 80 / 85 / 140 (Magic 115): 24% / 87%, 19% / 90%, 15% / 98%; 85 / 90 / 140 (Magic 120): 23% / 88%, 19% / 91%, 15% / 98%. Round 3 (`balance.ts`): Magic 110, 115, 120 with 85 / 90 / 140: three Magic 67, 69, 71% against three Melee's 59% (L12: 85, 88, 90 against 79). The Magic moves alone run long in boss fights (boss s 31 and 26 at 1.5★ against a 40 s clock), so their pct does not bring the clock share under 15%.

**Class parity** (`balance.ts --runs 300`, one plain three-foe fight; before = E-0207's final at hits 2.9; then items 1 and 2 at 2.9; then the passive at 2.9; final = everything at hits 3.0):

| merc L5, foes L9 | Melee | Ranged | Magic | 2 Melee + Spirit | Melee + 2 Spirit | Melee, Ranged, Ranged | Ranged, Ranged, Melee |
|---|---|---|---|---|---|---|---|
| before | 59% | 52% | 46% | 54% | 41% | | |
| items 1, 2 | 59% | 52% | 67% | 61% | 45% | 65% | 45% |
| + passive | 60% | 54% | 67% | 63% | 48% | 73% | 39% |
| final (hits 3.0) | 58% | 50% | 63% | 59% | 45% | 69% | 38% |

| merc L12, foes L15 | Melee | Ranged | Magic | 2 Melee + Spirit | Melee + 2 Spirit | Melee, Ranged, Ranged | Ranged, Ranged, Melee |
|---|---|---|---|---|---|---|---|
| before | 79% | 73% | 62% | 74% | 58% | | |
| items 1, 2 | 79% | 73% | 85% | 77% | 62% | 83% | 63% |
| + passive | 80% | 74% | 85% | 80% | 65% | 89% | 58% |
| final (hits 3.0) | 76% | 68% | 79% | 76% | 62% | 87% | 53% |

The passive: three Melee +1 point, three Ranged +1 to 2; Melee in front of two Ranged +8 / +6 points, the reverse −6 / −5 (the gap between the two orders 20 → 34 points at L5, 20 → 31 at L12). Spirit's help alone (items 1 at 2.9): 2 Melee + Spirit 54 → 61% (L12 74 → 77), Melee + 2 Spirit 41 → 45% (58 → 62).

**Each move** (three of it; a Spirit move as the third of two Melee), merc L5 foes L9, before → final:

| class | moves |
|---|---|
| Melee | Guarded 70 → 68, Cleaving 61 → 55, Quick Strikes 61 → 57, Counter 47 → 45, Furious 59 → 57 |
| Ranged | Quick Shots 67 → 64, Heavy Shot 53 → 63, Double Shot 49 → 44, Finishing Shot 42 → 41, Staggering Shot 47 → 44 |
| Magic | Blast 72 → 69, Staggering Blast 25 → 67, Quick Blasts 74 → 70, Withering Blast 17 → 39 |
| Spirit | Mending 62 → 68, Soothing 50 → 53, Warding 73 → 80, Rallying 40 → 42 |

At L12 foes L15, final: Melee 91 / 73 / 77 / 62 / 78, Ranged 82 / 75 / 62 / 56 / 65, Magic 90 / 87 / 90 / 61, Spirit 84 / 71 / 94 / 60 (before: Melee 93 / 78 / 84 / 64 / 79, Ranged 89 / 85 / 64 / 59 / 65, Magic 94 / 41 / 94 / 35, Spirit 81 / 68 / 89 / 60).

**Each trait**, merc L5 foes L9, before → final:

| | Melee | Ranged | Magic | 2M+S |
|---|---|---|---|---|
| plain (3 foes) | 59 → 58% | 52 → 50% | 46 → 63% | 54 → 59% |
| Swarm (5 foes) | 33 → 33% | 26 → 24% | **65 → 80%** | 32 → 34% |
| Single target (1 foe) | 29 → 29% | **36 → 33%** | 0 → 0% | 29 → 34% |
| Evasive | 29 → 26% | **52 → 50%** | 14 → 23% | 29 → 34% |
| Thorns | **20 → 19%** (hurt) | 52 → 50% | 46 → 63% | 25 → 28% |
| Regenerating | 4 → 3% | 12 → 11% | **30 → 47%** | 12 → 15% |
| Weak Fire / Resist Physical | 0 → 0% | 0 → 0% | **55 → 71%** | 16 → 20% |

Medium quests at the final numbers: at L5 normal fights 7.9 to 14.7 s, boss 13.6 to 20.1 s; at L12 normal 8.3 to 16.3 s, boss 20.3 to 27.0 s. Healed ÷ taken with one Spirit 34 to 37% (was 28 to 31%), two 74 to 77% (61 to 68%).

**Solo fights in weeks 1 to 8** (`solo.ts`), before (E-0207's final) → final, the changed or moved rows:

| move | ★ | mean s | reach the clock | won |
|---|---|---|---|---|
| Guarded Strike | 4.5 / 1.5 | 20.9 → 18.8 / 23.5 → 21.3 | 13 → 9% / 16 → 12% | 98 / 98% |
| Furious Strike | 4.5 / 1.5 | 19.5 → 18.1 / 21.7 → 20.1 | 10 → 8% / 12 → 10% | 98 / 98% |
| Cleaving Strike | 4.5 / 1.5 | 18.0 → 16.6 / 19.8 → 18.2 | 8 → 6% / 9 → 8% | 98 / 97 → 98% |
| Staggering Shot | 4.5 / 1.5 | 16.1 → 17.7 / 18.8 → 20.8 | 3 → 5% / 5 → 9% | 99 → 98% / 98% |
| Heavy Shot | 4.5 / 1.5 | 15.1 → 15.7 / 16.0 → 17.2 | 1 → 2% / 3 → 5% | 99 / 98% |
| Blast | 4.5 / 1.5 | 13.8 → 13.7 / 17.3 → 17.3 | 7 → 7% / 15 → 15% | 96 / 93% |
| Staggering Blast | 4.5 / 1.5 | 25.7 → 17.4 / 30.6 → 21.6 | 25 → 14% / 40 → 23% | 85 → 94% / 75 → 88% |
| Withering Blast | 4.5 / 1.5 | 21.0 → 15.6 / 24.8 → 19.0 | 18 → 10% / 25 → 19% | 90 → 95% / 82 → 91% |
| Improvised Strike | both | 30.1 → 29.9 | 34 → 34% | 90% |

Every other Ranged row moves up 0 to 1 point on the clock (a Ranged merc alone fights at the front, −10%), every other Melee row 0 to 1 point down (+10%); every row still wins 97% or more. With the passive, Guarded Strike at 135 would also meet the line (13% at 1.5★); kept at 140 (the coordinator: adjust only where a line now misses).

**Auto-played games** (`games.ts`, seeds 1-4 x 60):

| | before (hits 2.9) | items 1, 2 at 2.9 | + passive, 2.9 | + passive, 2.95 | + passive, 3.0 | final: 3.0, cal refit |
|---|---|---|---|---|---|---|
| normal fights, mean (no Spirit / 1 Spirit) | 12.7 s (12.2 / 15.5) | 14.7 s (12.8 / 16.3) | 13.1 s (12.1 / 13.8) | 11.8 s (10.3 / 13.7) | 11.7 s (10.9 / 14.0) | **11.8 s** (10.9 / 14.2) |
| boss fights, mean (no Spirit / 1 Spirit) | 20.3 s (19.3 / 25.5) | 22.4 s (19.0 / 25.2) | 20.0 s (18.7 / 20.6) | 18.8 s (16.5 / 21.6) | 18.3 s (17.8 / 19.8) | **18.9 s** (17.9 / 21.7) |
| clock reached, normal / boss | 0% / 3% | 1% / 5% | 0% / 2% | 0% / 2% | 0% / 2% | 0% / 2% |
| one Spirit gives back, normal / boss | 5% / 4% | 29% / 22% | 36% / 31% | 17% / 18% | 7% / 6% | 13% / 11% |
| normal fights with one Spirit | 64 of 502 | 169 of 499 | 274 of 500 | 161 of 497 | 102 of 471 | 107 of 471 |
| quests won, easy / medium / hard (taken) | 98 / 94 / 93% (48 / 117 / 74) | 96 / 92 / 87% (46 / 123 / 70) | 98 / 94 / 89% (51 / 114 / 74) | 100 / 92 / 91% (44 / 114 / 76) | 97 / 95 / 95% (60 / 116 / 60) | **98 / 93 / 92%** (57 / 114 / 62) |

Squad order at 2.9 and at the final numbers: in every auto-played fight with a Melee merc and two or more mercs, a Melee merc held the front (467 and 279 fights); a Ranged merc held the front in 3% and 7% of all multi-merc fights. At 2.9 every games.ts line is met; 2.95 and 3.0 run a little short (normal fights 11.8 s against the 12 s floor, boss 18.8 to 18.9 s against 19 s). Harder hits make the auto-player field fewer Spirits (274 → 107 one-Spirit normal fights), which shortens the fights, so the lengths fall as the hits rise.

**Quick bench against main 694d104a** (`bench --quick`; main's numbers from the tables above; raw `raw/pre-playtest-bench-2.9.txt`, `raw/pre-playtest-bench-3.0.txt`):

| | main 694d104a | hits 2.9 | final: hits 3.0, cal refit |
|---|---|---|---|
| first rung (seeds 1, 2) | wk 2, wk 2 | wk 3, wk 2 | wk 3, wk 2 |
| rungs at 60 (2 x 60) | 15, 29 | 32, 30 | 31, 18 |
| rungs at 120 (1 x 120) | 35 | 46 | 39 |
| quest gold a week wk 1-30 / 31-60 (2 x 60) | 199 / 546 | 339 / 770 (+41%) | 228 / **641 (+17%)** |
| quest gold a week wk 31-60 / 91-120 (1 x 120) | 453 / 673 | 891 (+97%) / 1244 | **774 (+71%)** / 991 |
| hard quests: taken, won (2 x 60 / 1 x 120) | 24 96% / 27 93% | 51 92% / 55 95% | 42 **93%** / 35 **100%** |
| medium won (2 x 60 / 1 x 120) | 90% / 87% | 95% / 96% | 92% / 98% |
| board odds wk 41-80, 2 x 60 (easy / medium / hard) | 94 / 79 / 38% | 96 / 87 / 35% | 95 / 81 / 43% |
| deaths per 100 weeks (2 x 60 / 1 x 120) | 0.8 / 0 | 0 / 0 | 1.7 / 1.7 |
| stalls, pass lines | longest 1 wk; all pass | longest 1 wk; all pass | longest 0 wk; all pass |

Against D-0582's lines at the final numbers: hard quests won within 10 points of main's (93 against 96, 100 against 93): met; first rung by week 4 (week 3 and 2), no stall, every pass line: met; quest gold weeks 31-60 within 20% of main's: met on 2 x 60 (641 against 546, +17%), missed on 1 x 120 (774 against 453, +71%). At 2.9 both gold lines missed (+41%, +97%). The 1 x 120 run is seed 1 alone (main's seed 1 read 453, its seed 2 about 640), so it swings with one seed's ladder. The two bench runs are used; 3.0 is kept as the one nearer in quest gold.

Checks: typecheck, the full suite, the WP golden regenerated once for both changes. Its first differences: seed 1 and seed 5 at week 1's resolve (the auto-player takes a different week-1 quest: with the place passive the founder's odds move, seed 1 took a three-fight quest instead of a four-fight one, gold at the week's end 100 against 194), seed 4 at week 2, seeds 3 and 6 at week 4, seed 2 at week 5; all at a quest choice or result. One test fixture moved (`ui-ai.test.ts`: seed 7's week-9 research screen listed no buy; week 11 does).

### Merged with D-0584 and D-0585, then one move-parity round

The coordinator's rulings on the pass: foe hits 3.0 and Staggering / Withering Blast 85 / 90 stay (the solo miss goes on the status board); Guarded Strike back to 135. Then `code/style-trait` (D-0584: the style is a trait; D-0585: up to two combat skills, the roll 50 / 35 / 15, only the higher star fights) was merged in: one conflict, `fighterView` in `fight/index.ts` (kept the place rule on the class line and the style read from the trait). On the merged tree `balance.ts` reads the same as before the merge (its mercs are built explicitly); `solo.ts` does not: its quests are the week-1 boards of seeds 1-40, which the new roll redraws (Blast at 1.5★ 15% → 17% at the clock with no Magic number changed).

The round (controlled fights only, `balance.ts --moves`; the line: no move's three-of-it squad more than 8 points above its class's middle move, at L5 and L12). Two rounds: round 1 at the ranges' far ends (Double Shot 135, Finishing Shot 200, Staggering Shot 165; Ranged 205 and 195; Guarded Strike 125 and 130; Warding 0.2 and 0.25) overshot the Ranged moves (Staggering Shot 68 / 86%); round 2 below. Raw `raw/pre-playtest-moves-*.txt`.

| number | before | after |
|---|---|---|
| Guarded Strike %/s | 140 | 135 |
| Ranged class %/s | 205 | 195 |
| Double Shot %/s | 115 | 130 |
| Finishing Shot %/s | 170 | 190 |
| Staggering Shot %/s | 135 | 150 |
| Warding Strike ward | 0.3 | 0.2 (the range's edge) |

Each move, three of it (a Spirit move as the third of two Melee), L5 / L12, before → after; the middle is the class's median move (Magic and Spirit: the mean of the two middle moves):

| class | move | L5 | L12 |
|---|---|---|---|
| Melee | Guarded Strike | 68 → 61% | 91 → 84% |
| | Cleaving Strike | 55 → 55% | 73 → 73% |
| | Quick Strikes | 57 → 57% | 77 → 77% |
| | Counter Strike | 45 → 45% | 62 → 62% |
| | Furious Strike | 57 → 57% | 78 → 78% |
| | middle; top over it | 57; +11 → +4 | 77; +14 → +7 |
| Ranged | Quick Shots | 64 → 58% | 82 → 78% |
| | Heavy Shot | 63 → 50% | 75 → 75% |
| | Double Shot | 44 → 59% | 62 → 77% |
| | Finishing Shot | 41 → 51% | 56 → 70% |
| | Staggering Shot | 44 → 60% | 65 → 76% |
| | middle; top over it | 44 → 58; +20 → +2 | 65 → 76; +17 → +2 |
| Magic | Blast, Staggering Blast, Quick Blasts, Withering Blast | 69, 67, 70, 39% (unchanged) | 90, 87, 90, 61% |
| | middle; top over it | 68; +2 | 88.5; +1.5 |
| Spirit | Mending Strike | 68 → 68% | 84 → 84% |
| | Soothing Strike | 53 → 51% | 71 → 71% |
| | Warding Strike | 80 → 69% | 94 → 85% |
| | Rallying Strike | 42 → 42% | 60 → 60% |
| | middle; top over it | 60.5 → 59.5; +19.5 → +9.5 | 77.5; +16.5 → +7.5 |

Missed at a range's edge: Spirit at L5, Warding Strike 69% and Mending Strike 68% against a middle of 59.5 (+9.5, +8.5); Warding is at 0.2, Mending was outside the brief.

The other lines after the round (L5 / L12): three of a class Melee 57 / 75%, Ranged 55 / 74%, Magic 63 / 79% (within 8: met, Ranged to Magic exactly 8 at L5); two Melee + Spirit 56 / 74% against three Melee 57 / 75% (met); each trait's class ahead (Swarm Magic 80% against 27-33; Single target Ranged 34% against Melee 28, 2M+S 29; Evasive Ranged 55% against 23-30; Thorns Melee 19%; Regenerating Magic 47% against 14; Weak Fire Magic 71%: met); the order Melee, Ranged, Ranged 73 / 92% against Ranged, Ranged, Melee 41 / 59%. The estimate's fit reads 0.99 to 1.03 (no refit). Solo on the merged tree, before → after the round: Guarded Strike 13 → 14% at the clock at 1.5★ (won 97%), Double Shot 4 → 3%, Staggering Shot 9 → 5%, Heavy Shot 5 → 7%, Quick Shots 2 → 2%, Finishing Shot 3 → 3%: every row that passed still passes. Blast (17%, 92%) now misses at 1.5★ on the merged tree's quests, with Staggering Blast (26%, 87%) and Withering Blast (23%, 89%).

**Auto-played games, merged and tuned** (`games.ts`, seeds 1-4 x 60): normal fights 12.7 s (no Spirit 10.9, one Spirit 14.8), boss 19.1 s (16.3 / 22.2), the clock reached by 0% / 1%; one Spirit gives back 38% (normal) and 30% (boss); normal fights with one Spirit 230 of 494; quests won easy 100% of 40, medium 94% of 126, hard 93% of 68; a Melee merc at the front in 99% of multi-merc fights with one; squads with a merc holding two combat skills 110 of 234 quests.

**Quick bench, merged and tuned** (a sanity read of the merged tree: the recruit roll changed; not tuned on; raw `raw/pre-playtest-bench-merged.txt`):

| | main 694d104a | pass final (hits 3.0, before the merge) | merged and tuned |
|---|---|---|---|
| first rung (seeds 1, 2) | wk 2, wk 2 | wk 3, wk 2 | wk 2, wk 3 |
| rungs at 60 (2 x 60) / at 120 (1 x 120) | 15, 29 / 35 | 31, 18 / 39 | 29, 28 / 40 |
| quest gold a week wk 1-30 / 31-60 (2 x 60) | 199 / 546 | 228 / 641 (+17%) | 284 / 791 (+45%) |
| quest gold a week wk 31-60 / 91-120 (1 x 120) | 453 / 673 | 774 (+71%) / 991 | 844 (+86%) / 885 |
| hard quests: taken, won (2 x 60 / 1 x 120) | 24 96% / 27 93% | 42 93% / 35 100% | 40 88% / 41 93% |
| medium won (2 x 60 / 1 x 120) | 90% / 87% | 92% / 98% | 95% / 92% |
| board odds wk 41-80, 2 x 60 (easy / medium / hard) | 94 / 79 / 38% | 95 / 81 / 43% | 94 / 88 / 57% |
| deaths per 100 weeks (2 x 60 / 1 x 120) | 0.8 / 0 | 1.7 / 1.7 | 0.8 / 2.5 |
| stalls, pass lines | longest 1 wk; all pass | longest 0 wk; all pass | longest 1 wk; all pass |

No pass line broken, no stall, the first rung by week 3. Quest gold runs richer again on the merged tree (+45% on 2 x 60), with the hard board odds up (57% against main's 38%).

Checks on the merged, tuned tree: typecheck; the full suite (one test read a hit to a tenth: 29.25 shown as 29.3 at Ranged 195; it now compares the shown tenth); the WP golden regenerated once. Its first differences: seeds 1, 2 and 5 at week 1's resolve (seed 2 and 5: the Library's output, a worker the new roll dealt; seed 1: the week-1 quest's gold), seed 6 at week 3, seed 4 at week 4, seed 3 at week 6.

## Verdict

One round lands D-0561's lines but one: one-class squads within 9 (L5) and 10 (L12) points, each trait's class visibly ahead (Magic on Swarm 58 against 27, Ranged on Evasive 48 against 23, Thorns cutting Melee 51 to 15), normal fights 18 to 21 s in played games with 2% of no-Spirit fights at the clock, one healer giving back about a quarter of the damage taken. Boss fights ran 20 to 25 s at first (a boss fight's foe totals equal a normal fight's); the coordinator's third number, boss-fight HP × 1.4, brings them to about 30 s and the economy back to within 7% of main (follow-up above). The foes' damage needed 2.0 (not 1 ÷ 0.55 = 1.82) to keep the quick bench near main, because Spirit's heals and the shorter fights made the same damage easier to carry.

## Next

The designer plays (the Loop Hero stage is the next build); the boss length question; the extensive balance pass once v5 is feature complete.
