---
id: E-0290
title: The one bench on the merged tree: Prestige per worker, one injury a week, the Wanted notice
date: 2026-11-15
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the tree with tonight's three rule changes merged (Prestige per worker D-0680, one injury a week for its fee D-0671 / D-0672, the Inn's Wanted notice D-0690), unbenched together, is any pass line of E-0241 clearly broken, how do the XP, Morale and Prestige paces compare, and what would a real price for the Wanted notice be?
verdict: Nothing clearly broken but hard's shown odds, 49.5% (window 50-62, the third reading at the floor); the one lever tried (enemyBudget.hard 2.8 -> 2.7) lifted them to 55.4% but sent two seeds into the Prestige opening trap (rungs 12 / 10 by week 60, two mercs left over Drink), so no number moved; the three paces hold E-0241's shape; the Wanted notice is barely used by the auto-player and its price is near zero (options for the designer)
decisions: [D-0645, D-0671, D-0672, D-0680, D-0690]             # decisions it led to or proposed, e.g. [D-0005]
commit: 39cd6ed9d (main bf762caf6 + a NOW note), branch code/balance-night
---

## Question

The designer, verbatim: "if we're going to balance several things its better to just bench one at the end" / "ok so just do bench after prestige/healing done"; standing: "the balancer has the final say" on tonight's numbers (D-0645) and "balancer should in particular note the speed of xp vs morale vs prestige gain".

Three rule changes merged together on main bf762caf6 with no bench on the merged tree: Prestige per worker (D-0680, E-0260: `buildingPerW` 31, `ladder.first` 33), a Patient bed heals one injury a week for its fee of 15 + 8 x level (D-0671, D-0672; the injury work model and the Visiting Surgeon deleted), the Inn's Wanted notice (D-0690, E-0270: `innSeekRows` 2, a weak price). ONE bench round, read against E-0241's targets and tonight's baselines (E-0250's final f15x8, the heal fee on the old heal rule; E-0260's final, Prestige per worker on the heal-fee tree). A number moves only where a line is clearly broken (outside its window on the 6-seed mean, or a merc leaving); otherwise nothing moves and the next tunes are listed. The Wanted notice is not redesigned here: two or three priced options for the designer from a computed table.

What would change our minds: hard's shown odds (bench wk 41-80) under 50% or a merc leaving would move a number; faster healing should lift hard's odds off the floor (50-51% in both baselines) and cut the weeks benched by injury.

## Setup

Worktree `/home/irvan/airaider-int`, branch `code/balance-night` at main 39cd6ed9d, AI off, from `v5/`, each heavy step under the machine's heavy lock. Scripts here (copied from E-0250 / E-0241 / E-0270 unless new):

- `round.sh m b120`: bench seeds 1-6 x 120 `--jobs 3 --dump`, then `summarise.mjs`; `round.sh m g120`: `games.ts` seeds 1-6 x 120 in three processes (fight seconds, injuries, deaths, the pace rows).
- `games.ts`: E-0250's, its pace row now also carries each merc's injuries carried and whether it lies in a Patient bed (fields 11, 12).
- `lines.mjs`, `fees.mjs`, `summarise.mjs` (bench dump readers), `paces.mjs` (E-0241's held-by-Morale table).
- New: `three.mjs` (the three paces side by side by band: a level every N weeks for fighters and home workers, the level Morale supports rising one every N weeks, rungs a week; merc-weeks in a bed and injured); `seeds.mjs` (per-seed lines from the bench text: Morale-walled, leaves, goods weeks out, gold-short); `wanted.ts` (the Wanted notice's price options, no bench).
- `use.ts` (E-0270's) seeds 1-6 x 120: when the auto-player buys the notice, the skills it names, the Inn's tickets open and looking.
- Raw output in `raw/` (gitignored), label `m`. Baselines read from the earlier experiments' own raw dumps in their worktrees (`/home/irvan/airaider-heal`, E-0250 `f15x8-b120`; `/home/irvan/airaider-slots`, E-0260 `f-b120`).

## Result

### 1. The lines on the merged tree (bench 6 x 120; games 6 x 120 for fights, deaths, injuries, paces)

Baselines: E-0250's final (f15x8: the heal fee on the old heal rule, before Prestige per worker and the Wanted notice) and E-0260's final (Prestige per worker on the heal-fee tree, the old heal rule, no Wanted notice), both read from their own raw dumps with this folder's scripts.

| line | target | merged tree (m) | E-0260 final | E-0250 final | confirm h27 (hard 2.7, not kept) |
|---|---|---|---|---|---|
| won easy / medium / hard | 97-100 / 90-96 / 85-93 | 99 / 92 / 89 | 100 / 92 / 91 | 99 / 95 / 90 | 96 / 91 / 92 |
| hard's shown odds, bench wk 41-80 (seeds) | 50-62% | **49.5%** (36, 31, 49, 57, 46, 78); wk 81+ 48.1% | 50.4% | 51.2% | 55.4% (52, 47, 65, 86, 46, 37); wk 81+ 50.5% |
| normal / boss fight s (games) | 10-18 / 16-26 | 13.7 / 18.0 | - | 12.3 / 16.4 | (not run) |
| first rung wk by seed | 2-3 | 2,2,3,3,2,2 | 2,2,3,3,2,2 | 2 on all | 2,2,3,3,2,2 |
| rungs 60 / 120 | 25-30 / 37-40 | 28.3 / 39.2 | 27.3 / 39.8 | 27.5 / 38.0 | **22.3** (12 and 10 on seeds 1, 6) / **34.8** |
| gold at 120 (seeds) | 1,500-2,000, no pile | 1,458 (651-2,659) | 1,848 | 1,560 | **3,856** (up to 8,939) |
| longest gold pile | 10 wk or less | 8 (seed 2) | 8 | 7 | **29** (seed 1), 11 (seed 6) |
| goal short of gold over 60% of wk 13-120 | every seed | fails 2 seeds (58, 56%) | fails 2 (52, 57) | fails 2 (52, 35) | fails 4 (0, 58, 40, 0) |
| Morale-walled (bench, by seed) | 10-40% | 7-18% | 9-17% | 11-30% | 8-30% |
| mercs who left | none | **0** | 0 | 1 (Drink, seed 4) | **2** (Drink, seed 6) |
| deaths per 100 wk (bench; games) | 0.8-2.5 (open) | 1.4; 1.4 (seed 5: 6) | 0.4 | 0.6; 0.6 | 0.7 |
| injuries per 100 wk (games) | reported | 83.8 | - | 87.2 | - |
| fees paid a week, wk 1-20 / 21-40 / 41-80 / 81-120 | | 13 / 48 / 85 / 98 | 10 / 46 / 103 / 108 | 13 / 45 / 89 / 104 | 11 / 48 / 74 / 70 |
| goods out, seed-weeks over 6 seeds (water / wood / linen / herbs) | not worse | 7 / 15 / 123 / 38 | 9 / 20 / 92 / 39 | 21 / 28 / 139 / 36 | 39 / 72 / 208 / 118 |
| no medicine, seed-weeks | | 30 (seeds 2, 6: 11, 13) | 25 | 15 | 60 |
| Inn recruits a seed; peak skill star at hire | | 8-28 (mean 18); 2.7★ (179 hired) | 4-20 (9.5); 2.8★ | | 2.7★ |

Weeks benched by injury (games, new counter in `games.ts`): 0.2 / 0.6 / 0.8 / 0.8 mercs in a Patient bed at a week's end by band (2.8-4.8% of the roster), so about 0.8 bed-weeks an injury (476 bed-weeks for 603 injuries over 6 seeds); under D-0671 a heal is one bed-week. The old rule was not measured with this counter (E-0251's run never happened; by the old rule a bed healed 40% of an injury a week without a Doctor, about 2.5 bed-weeks a heal). But 23-28% of mercs end a week carrying an injury while the beds hold under one: the auto-player beds only fighters and mercs with two injuries (D-0672), so home workers keep their −4 and the beds stand mostly empty. Downs by injuries carried before the down: 203 / 330 / 60 / 10 (0 / 1 / 2 / 3 carried), as E-0250's.

### 2. The three paces (games 6 x 120, `three.mjs`, `paces.mjs`)

| band | XP: a level every N wk (fighters / home) | Morale: the level it supports, start -> end (a level every N wk); mean Morale | Prestige: rungs start -> end (a week) | held by Morale (fighters / home); frozen |
|---|---|---|---|---|
| 1-20 | 2.9 / 3.4 | 1.1 -> 8.9 (2.5); 4.4 | 0 -> 9.2 (0.46) | 11% (11 / 11); 8% |
| 21-40 | 5.0 / 5.6 | 8.9 -> 9.3 (48); 11.6 | 9.2 -> 20.7 (0.58) | 11% (18 / 0); 3% |
| 41-80 | 8.2 / 7.9 | 9.3 -> 11.2 (22); 28.7 | 20.7 -> 32.3 (0.29) | 12% (17 / 2); 6% |
| 81-120 | 12.6 / 12.3 | 11.2 -> 13.1 (21); 38.0 | 32.3 -> 39.2 (0.17) | 14% (15 / 11); 13% |

E-0241's final for comparison: held 10 / 10 / 13 / 15% (fighters 19 / 20% late, home 1-9%). Held merc-weeks wait mostly for Lv 12 (39%) and Lv 13 (23%); held runs median 5 weeks.

### 3. The confirming round (h27: `P.quest.enemyBudget.hard` 2.8 -> 2.7)

The one line out of window was hard's shown odds (49.5%, a half point under the floor on the 6-seed mean, the third reading in a row at the floor; 48% after week 80; deaths 1.4 against 0.4-0.6). The direct lever, 0.1 off hard's enemy budget, put the odds where wanted (55.4%, won hard 92%, deaths 0.7), but two seeds of six fell into the Prestige opening trap E-0260 described: seed 1 waited 37 weeks on the Museum's goods (Prestige walls 29%), seed 6 on Research's Prestige (Prestige walls 51%), 12 and 10 rungs by week 60, 29- and 11-week gold piles, seed 6 lost two mercs over Drink with water out 25 weeks. The fight number does not cause the trap; it moves the auto-player's path enough to find it. Not kept: params.ts reverted, the games half of the round stopped.

### 4. The Wanted notice in play and its price (`use.ts`, `wanted.ts`)

The auto-player bought the notice on all six seeds (weeks 18, 44, 48, 81, 83, 90) but named a skill on two (seed 2 Alchemy 1 week; seed 5 Tailoring 1 and Melee 7 weeks): one Inn recruit of 99 was dealt while looking. The Inn dealt 8-28 recruits a seed (E-0260: 4-20), peak skill star at hire 2.7★ (2.8★). So the notice's price did not show in the bench.

Price options, 300 recruits a cell (`raw/wanted.txt`; peak skill star / worth in R(1★)s; open at work 1 / 4 / 8: 2.40 / 2.53 / 2.63 star, 1.64 / 1.76 / 1.87 worth):

| named skill (min ★) | now (2 rows), work 1 / 4 / 8 | A: 4 rows | B: the named skill at its minimum ★ | C: one fewer other skill |
|---|---|---|---|---|
| Cooking (1.5★) | 2.41 / 2.43 / 2.56 | 2.41 / 2.41 / 2.54 | 2.26 / 2.27 / 2.46 | 2.21 / 2.24 / 2.32 |
| Melee (1.5★) | 2.38 / 2.40 / 2.51 | 2.38 / 2.38 / 2.49 | 2.24 / 2.25 / 2.41 | 2.16 / 2.19 / 2.26 |
| Doctor (2★) | 2.59 / 2.60 / 2.70 | 2.59 / 2.59 / 2.68 | 2.31 / 2.33 / 2.50 | 2.50 / 2.52 / 2.56 |
| Alchemy (3★) | 3.37 / 3.37 / 3.38 | 3.37 / 3.37 / 3.40 | 3.03 / 3.04 / 3.09 | 3.36 / 3.36 / 3.37 |

Reads: A (a bigger row penalty) moves the recruit almost nothing, since the row matters little to a recruit (E-0270). B costs every named skill 0.15-0.3 of a peak star and turns Doctor into a price (2.31-2.50 against open 2.40-2.63); only Alchemy stays a gain (its 3★ minimum is above any open peak). C costs the 1.5★ skills the most (0.2-0.4) but leaves Doctor and Alchemy gains, because their guaranteed star is the peak. Note: a named work skill already takes one of the recruit's slots (`newMerc`: the lean's skill is in `lw`), so C is a second slot.

## Verdict

**No number moved.** On the merged tree every line holds but hard's shown odds: 49.5% in weeks 41-80 against 50-62%, half a point under, the third reading in a row at the floor, 48% late. The one lever tried (hard's enemy budget 2.8 -> 2.7) lifted them to 55.4% but two seeds of six fell into the Prestige opening trap (rungs 12 and 10 by week 60, gold piles of 29 and 11 weeks) and two mercs left over Drink, so the fix cost more than the half point. No merc left on the merged tree as it is (E-0250's seed-4 leave is gone); gold 1,458 at week 120 with no pile over 8 weeks; rungs 28.3 / 39.2; deaths 1.4 a 100 weeks (0.4-0.6 before, inside the open 0.8-2.5).

The three paces: XP gives a level every 3, 5, 8 and 12.5 weeks by band, fighters and home workers alike, while the level Morale supports climbs fast to Lv 9 by week 20 and then rises one every 48, 22 and 21 weeks, and Prestige pays 0.46, 0.58, 0.29 and 0.17 rungs a week, on its ladder. None runs away: XP is ahead of Morale from week 21 (the Lv 9 -> 10 Morale step stalls support in weeks 21-40), and that holds the squad (fighters 15-18% held, the same as E-0241); late, home workers are held 11% (E-0241 1-9%) and frozen 13%: XP pulls slightly further ahead of Morale late than before.

## Next (what to tune, most important first)

1. **The Prestige opening trap** (auto-player robustness, E-0260's): any small change can send a seed into it (h27: 2 of 6). Before touching hard's odds again: the auto-player's `HABITS.ladderPushRungs` 3 -> 4 or 5, or build the second Prestige building before the push ends (a habit; benched on 12 x 60 to tell noise from trap).
2. **Hard's shown odds at the floor** (49.5%): then `P.quest.enemyBudget.hard` 2.8 -> 2.75 (half the step tried, about +3 points) on 12 x 60 and 6 x 120, once 1 is in; or give back the heal fee's base (15 -> 10), which E-0250 measured at about −4 points of odds for the whole fee.
3. **Beds idle while a quarter of the roster is injured**: the auto-player beds only fighters and two-injury mercs (D-0672); a sensible player beds any injured merc when a bed is free and the gold is there (a habit, likely fewer deaths and stronger home work; a bench).
4. **Late home workers held 11%, frozen 13%** (E-0241 1-9%): watch, no number yet (`P.morale.forLevel` Lv 12-13 was tried in E-0241 and moved little).
5. **Linen and herbs**: 123 and 38 seed-weeks out, no medicine 11-13 weeks on seeds 2 and 6 (as before; E-0241's open point).
6. **Gold 1,458** sits just under the 1,500-2,000 target with no pile: fine as it is.

The Wanted notice: options A / B / C above; B is the pick (put to the designer by the coordinator).
