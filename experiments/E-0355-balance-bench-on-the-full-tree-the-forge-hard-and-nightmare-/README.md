---
id: E-0355
title: Balance bench on the full tree: the Forge, hard and nightmare odds, manpower limits, both playstyles, the late game
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the Forge, the War Room upgrades, the one-try nightmare, the manpower limits and nine equally common races on main, where do the balance lines stand, is the manpower base of 6 and 0.5 a rung right for both playstyles, and what do the Forge and the late game need?
verdict: The hard manpower limit at 6 + 0.5 a rung freezes the opening at 6 mercs for a median 13 weeks and traps slow seeds (8-15 rungs by week 60); at 8 + 0.4 rooms wall the opening and the limit becomes a mid-game pacing wall (the soft cap D-0839 is built apart, so the number is a recommendation). Habits fixed the unbuilt Forge, the unhandled thralls and the late idle gold (41% to 22%); hard 2.8 and Materials 20 put both in their windows; the Forger at skill level 0 and a thrall company short of masters are the next habits
decisions: []             # proposed to the coordinator (no records written here): see Verdict
commit: code/balance-2026-11-16d (from main 5279d61c3; round 2 ran on e26940eeb; merged main c0a363f0d)
---

## Question

Since E-0353 the tree gained the Forge as its own building (D-0802, D-0803, D-0807), the War Room's Hard and Nightmare quests upgrades (D-0804) with the nightmare one try (D-0828), Materials weight 15 (D-0808), rooms 4/8/12/15/17 and cells 2/2/4/8/10 with soft caps (D-0809, D-0810), the overall manpower limit `P.prestige.manpower` 6 + 0.5 a rung with a thrall at 0.75 and one Thrall master per four (D-0812 to D-0816, D-0831), and nine equally common races (D-0826, D-0836). The manpower builder's one game: the limit stops a hire in weeks 3 to 5 on every golden seed and 80 of 120 weeks end at the limit. The designer waits on this bench before playtesting.

In priority order: (1) is the manpower opening too tight (nothing to do with the Inn's recruits for weeks), and what base and per-rung make the limit a pacing wall pushed with Prestige; do rooms and cells still bind; (2) do a no-thrall and a mostly-thrall company both work (the auto-player builds the Torture Chamber about week 80 and staffs one master for eight thralls: a habit first); (3) hard and nightmare odds, how often the one-try nightmare is sent and won, the upgrade weeks, whether a competent player waits inside the four weeks; (4) the Forge: need table, relics per 100 weeks, aimed share, Materials 25-50 per 100 weeks after the Forge (D-0808); (5) late gold idle (D-0829: no decay raise, no Vault fault), seed 3's Prestige flip, late tiles; (6) Market tickets seen and bought; (7) races, only if a line moved. What would change our minds: a manpower base that unfreezes the opening but leaves the limit never binding (then the per-rung, not the base, is the lever), or a playstyle that cannot reach the late game at any sensible habit (then a number of D-0816 moves, not a rule).

## Setup

An Opus balancer on `code/balance-2026-11-16d` (worktree `/home/irvan/airaider-balance`), from main 5279d61c3. Every heavy job under the machine's lock, one at a time. AI off.

- **Rounds** (`round.sh <label> b120|b60|b240|all [--set ...]`, copied from E-0353; raw in `raw/`, gitignored; `summarise.mjs` E-0353's): bench 6 x 120, 12 x 60 and 3 x 240, each `--jobs 3`. r0 the tree as it landed; round 1 (h1...) habits and the manpower search on 12 x 60; round 2 (n...) numbers, then the final on all three shapes and both playstyles.
- **Instruments added (`v5/src/cli/bench.ts`):** `--set HABITS.x=v` sets an auto-player habit like a number (the playstyle switch `HABITS.thralls=none|many`); the Manpower table's "first hire blocked" counts a met recruit waiting at the limit (the free-room clause dropped: the auto-player buys no room at the limit, so it never fired), plus a by-band line (share of seed-weeks at the limit, with a hire blocked, with the rooms and not the limit full); the dump carries `mp` (used, limit, full, blocked, thralls, masters).
- After the final numbers: `git merge main` (c0a363f0d), typecheck clean, the golden re-based (first differing week by seed 10 / 8 / 13 / 8 / 7 / 13: the auto-player's new buys, e.g. the Forge's research before a Bathhouse step), full suite 902 of 902.
- `opening.ts`: one seed week by week (mercs, thralls, manpower used / limit, rungs, rooms, the Inn, met recruits waiting, hires and passes).

## Result

### r0: the tree as it landed (6 x 120, 12 x 60, 3 x 240)

- **Manpower froze the opening.** Mercs (median, 12 x 60) 6 at week 5, 6 at week 10, 8 at 15, 9 at 20 (E-0353 before the limit: 7 / 8 / 12 at 5 / 10 / 20); the longest run with no merc added from week 3 was 9 to 10 weeks (median), up to 20. With the limit at 6 + 0.5 a rung, a seed slow to its second rung (61 Prestige) sat at 6.5 for 10 to 20 weeks: 6 hands could not staff a second Prestige building, so no rung, so no hand. Seed 9 (12 x 60) stayed at 6 mercs and 1 rung to week 20 and 8 rungs at week 60 (gold 6,600 idle: goods-walled on wood); gap and pile lines failed on it. At the limit 53 to 95 of 120 weeks (median about 82). Rooms and cells did not bind past week 20 (the limit did).
- **Thralls unhandled:** the Torture Chamber's research scored 45 at two thralls and lost 40 more to the no-hands cut, so it was built on 2 of 6 seeds by week 120; thralls at 120 8-10 with 0 masters on 4 of 6 seeds (handled 0%; weeks with thralls unhandled 76-100 of 120).
- **The Forge was not built:** 1 of 6 seeds by 120 (week 79), 2 of 3 by 240 (weeks 79, 154): its research scored the default 10 + forgeWant 30, cut 40 with no spare hand. Relics forged 8 (6 x 120), 27 (3 x 240), aimed 0% and 4%; Materials 14-20 per 100 weeks after the Forge.
- **Quests:** won easy / medium / hard / nightmare 100 / 96 / 94 / 86% (6 x 120). Hard's shown odds weeks 41-80: 67.5% (6 x 120), 60.7% (12 x 60) against the 50-62% window; after 120 79.3%. The nightmare's shown odds 38% (weeks 41-120, bimodal: 13-20% of boards at 90%+, half under 30%), 58% after 120; sent 63 times in 6 x 120 (86% won, a mean 2,779 gold against hard's 1,350), 129 in 3 x 240 (93%). Hard quests bought weeks 2-10, Nightmare quests weeks 47-77 (6 x 120); a won nightmare is replaced the next week, so a squad that outgrows it takes one a week.
- **Gold:** quest gold up about 70% on E-0353 (the War Room's steps to tier 3 for the nightmare also add the star odds): gold at 120 3,018-8,368 (median 4,768; E-0353 1,549), in 1.2-2.6 weeks of income (line passes); 240: 9,370-10,757; idle after 120 41%; gold levels, boosts, Vaults 0 everywhere.
- **Late tiles:** production work no tile took 32% (91-120) to 43% (211-240).
- **Market tickets (6 x 120):** plain 8 bought of 105 seen, premium 1 of 25.
- **Seed 2 of 3 x 240 stuck at week 159** (an auto-player loop: 5,001 picks).

### Round 1: habits (and a manpower search the coordinator then stopped)

Habits (`policy.ts`): the Torture Chamber researched at 80 once one thrall stands and not cut by the no-hands rule; no captive upgraded past what the Thrall master places can handle (before the Chamber, one master's worth); a master place bought once the places are full with captives waiting; the Forge researched at 65 once two Prestige buildings stand, not cut by the no-hands rule; the forge aims at the Skill an open slot of its Type wants (unaimed if that is too dear); gold levels on staffed Prestige and need buildings from idle gold (past 15 weeks of wages; at the goal's-gold rule they took 90-140 gold a week from the Market's goods in weeks 1-60 and rungs did not rise); a nightmare in its last week goes at 40% odds; the playstyle switch `HABITS.thralls`.

12 x 60 with manpower as landed (h1), 8 + 0.42 (h1m8) and 9 + 0.375 (h1m9), all three about 18 at week 60:

| run | mercs wk 5 / 10 / 20 | at the limit wk 1-10 / 21-60 | rooms (not the limit) full wk 1-10 | rungs at 60 mean (lowest) | gap line | Forge built (median week) | relics forged |
|---|---|---|---|---|---|---|---|
| r0 | 6 / 6 / 9 | - | - | 23.3 (8) | no | 0 of 12 | 0 |
| h1 | 6 / 6 / 9 | 44% / 58% | 38% | 21.8 (9) | no | 11 of 12 (26) | 76 |
| h1m8 | 6 / 8 / 9 | 18% / 48% | 61% | 23.7 (20) | no | 11 of 12 (21) | 96 |
| h1m9 | 6 / 8 / 9 | 0% / 52% | 79% | 22.8 (16) | yes | 11 of 12 (20) | 110 |

With base 8 the opening is walled by rooms (cheap gold buys), not the limit, until about week 20; the trap seed 9 went from 9 to 20 rungs. Then 6 x 120 at 8 + 0.4 a rung for the three playstyles (h2, h2none, h2many) and 3 x 240 (h2). The coordinator then relayed D-0839/D-0840 (the limit becomes a soft cap, built elsewhere) and D-0843 (a thrall 0.5 of a merc): `P.prestige.manpower` and `P.base.thrallHousing` stay as landed on this branch; the final round runs at 6 + 0.5.

Round 1b at 8 + 0.4 (6 x 120 unless noted):

| run | won e/m/h/n | rungs at 120 mean (lowest) | gold at 120 mean | thralls/masters at 120 | weeks thralls unhandled | deaths /100 wk | lines failing |
|---|---|---|---|---|---|---|---|
| h2 (some) | 97 / 95 / 93 / 96 | 39.0 (35) | 4,006 | 8/1 10/3 10/3 7/2 8/2 8/2 | 0-69 (r0 76-100) | 0.4 | none |
| h2none | 100 / 97 / 94 / - | 35.7 (32) | 7,136 | 0 | - | 1.4 | gap (one seed) |
| h2many | 99 / 93 / 95 / - | 38.2 (28) | 4,927 | 5/0 4/0 8/1 8/1 12/1 8/1 | 73-107 | 1.0 | gap, gold wall, pile |
| h2 3 x 240 | 100 / 95 / 95 / 96 | 56.3 at 240 | 14,060 at 240 | 12/3 13/4 12/3 at 240 | 17-134 | 0.3 | gold held (4.7 wk at 211-240), pile |

- The Forge stands by week 15-31 on every seed; relics forged 87 (6 x 120), 129 (3 x 240), aimed 57-65%. But the Forger works at the skill-1 floor: the Forge's work at a forge median 1.0 (25th-75th 1.0-1.0) against a median need of 2.2 in weeks 1-120, met on 1-3% of forges (1.9 and 36% after 120). The Forger's place ranked 72 and got the hand left over after the need servers. Materials 16-30 per ~100 weeks after the Forge (6 x 120), 20-24 per 100 at 240: under D-0808's 25.
- The thrall company (`many`) capped its mercs at 8 but had one or no Intimidation merc to master: thralls 4-12, masters 0-1, 5-16 captives left in the pens. A thrall company needs masters first.
- The no-thrall company reaches 120 with 3 fewer rungs and more gold; rooms (17 and the soft cap), not the limit, bind it after week 60 (at the limit 10% of weeks 61-120).
- Late gold: gold levels took 60-170 gold a week in weeks 121-180, then their price ran away (x1.25 a level) and nothing took the rest: idle after 120 37%, gold 7,000-21,000 at 240. No boost bought (payback 30 weeks).
- Seed 2 no longer stuck at 240 (its path changed with the habits; the loop itself was not found).

### Round 2 (n1, the final): manpower as landed (6 + 0.5), the habits, the Forger at 92, masters sought at the Inn, Materials 20, hard 2.8, gold levels x1.15

| line | window | r0 | **n1** |
|---|---|---|---|
| won e / m / h / n (6 x 120) | | 100 / 96 / 94 / 86 | **98 / 94 / 92 / 70** |
| hard's shown odds wk 41-80: 6 x 120; 12 x 60; 3 x 240 | 50-62% | 67.5; 60.7; - | **56.6; 63.3; 61.2** |
| hard's shown odds wk 121+ (3 x 240) | | 79.3 | **75.1** |
| nightmare shown odds wk 41-120 (6 x 120); 121+ | very hard | 38; 58.4 | **21-25; 51.5** |
| nightmares sent (won): 6 x 120; 3 x 240 | | 63 (86%); 129 (93%) | **20 (70%); 129 (93%)** |
| Nightmare quests bought (week, by seed) | | 77 49 60 65 71 62 | **120 48 83 60 115 96** |
| rungs at 60 (12 x 60 mean, lowest) / 120 / 240 | | 23.3 (8) / 38.8 / 54.7 | **23.3 (12) / 38.3 / 57.0** |
| gold at 120 median (mean) / 240 mean | | 4,768 (5,160) / 10,216 | **3,173 (3,451) / 12,293** |
| idle gold after 120 | under 5% | 41% | **22%** |
| deaths per 100 wk (6 x 120; 240) | | 0.6; 0.0 | **0.3; 0.7** |
| Morale-walled (6 x 120) | 10-40% | 13% | **17%** |
| pile line (6 x 120, 12 x 60, 240) | none over 10 wk | NO, NO, NO | **yes, yes, yes** |
| gap line (12 x 60) | | NO | **NO** (seeds 9-11 at 12-18 rungs) |
| gold wall line (240) | | yes | **NO** (seed 2 23% against 20%) |
| Forge built by 120 (median week) | | 1 of 6 (79) | **6 of 6 (18)** |
| relics forged 6 x 120; 3 x 240 (aimed) | | 8; 27 (0%, 4%) | **127; 158 (57%, 63%)** |
| Materials per 100 wk after the Forge | 25-50 | 14-20 | **20-30 (6 x 120), 23-26 (240)** |
| the Forge's work at a forge against the need | | | **1.0 vs 2.2 to week 120 (met 2-18%); 3.5 vs 2.7 after (met 63%)** |
| weeks with thralls unhandled (6 x 120) | | 76-100 | **8-51** |
| weeks at the manpower limit of 120 (6 x 120) | | 53-95 | **15-81** |
| production work no tile took, 211-240 | | 43% | **36%** |
| plain / premium tickets bought of seen (6 x 120) | | 8/105, 1/25 | **8/74, 0/7** |

Playstyles at 120 (6 x 120, n1): **some** 38.3 rungs, gold 3,451, thralls 6-10 with 1-3 masters; **none** (no Captive Quarters) 35.7 rungs (lowest 28), gold 5,285, 18-19 mercs, the limit binding 1% of weeks 61-120 (rooms bind: 17 and the soft cap), gap line NO on one seed; **many** (mercs held at 8) 39.7 rungs (lowest 34), gold 5,702, mercs 8-15, thralls 4-12 with 0-3 masters (handled 0-100%), 3-16 captives left in the pens. Both ends reach the late game; "mostly thralls" is not reached: thralls stay a minority.

Manpower at 6 + 0.5 (n1 12 x 60): mercs 6 / 6 / 8 / 8 at weeks 5 / 10 / 15 / 20; the longest run with no merc added from week 3 median 13 weeks (up to 25); at the limit 45% of weeks 1-10, 25% of 11-20, 33% of 21-60; used / limit at 20 / 60 / 120 / 240 (3 x 240): 8.8/10, 19.5/20.5, 24.5/25.5, 29.8/34.5 (seed 1); a met recruit never waits at the limit at the week's end (the auto-player passes it the week it is met), so "first hire blocked" stays empty: the frozen weeks are the measure.

Diagnostics (single seeds, `forger.ts`, `masters.ts`; raw/forger-s1.txt, raw/masters-many-s5.txt):
- **The Forger works at level 0** because the forge orders the Type whose best crafter on the base is highest (seed 1: Literature, for the Library's Scribe at Lore 6-7), and that crafter stays on the Library (priority 101); the Forger who comes has Lore 0 (work 1.0 against a need of 1.7-3.5). The Forger at 92 did not change that.
- **A thrall company runs out of masters:** with 8 mercs its three Intimidation holders work the Guild Hall, the Museum and the Armory (Prestige holds rank 101, a master place 90) or go on the squad; the Torture Chamber's one or two places sit empty or take the level-1 holder; captives pile in the pens.

## Verdict

1. **Manpower.** At 6 + 0.5 the limit is the opening's wall: weeks 3 to 15 at 6 mercs, the Inn's Strangers passed, and a seed slow to its second rung cannot add the hand that would earn it (rungs at 60: 8 to 15 on three of twelve seeds). At 8 + 0.4 (same limit, about 18, at week 60; 24 at 120) rooms wall the opening (cheap gold buys) until about week 20, then the limit binds 54% of weeks 21-60 and 90% of 61-120. As a target the player normally stays under (the soft cap), recommend **base 8, 0.4 a rung**. Rooms and cells bind only a company with no thralls (17 and the soft cap, after week 60).
2. **Both playstyles reach week 120** (no thralls 35.7 rungs, mostly-thrall habits 39.7, the default 38.3), but "mostly thralls" is not reached: a company held at 8 mercs has too few Intimidation holders, and they hold Prestige buildings first. D-0843's 0.5 a thrall makes thralls cheaper under the limit, but the limit is not what holds the thrall company back (at the limit 0-12% of its weeks); masters and then cells (10 at the top tier) are.
3. **Hard and the nightmare:** hard at 2.8 sits in its window; the nightmare is very hard to week 120 (21-27% shown) and comes late (weeks 48-120), then a strong squad wins it most weeks (93% after 120, 2.1 times a hard quest's pay). A competent player sends at the usual line; the last-week habit rarely fires.
4. **The Forge** now stands by week 18 and makes 127 relics a 6 x 120 bench, Materials in D-0808's window at its floor; but before week 120 its Forger works at level 0, so the need table cannot be judged yet.
5. **Late gold:** gold levels from idle gold took idle weeks after 120 from 41% to 22%; boosts are never bought at any payback (100+ weeks); no Vault (not a fault, D-0829).

Decisions to record (for the coordinator; Claude's, engine and numbers): (a) `P.quest.unknownKinds.material` 15 -> 20; (b) `P.quest.enemyBudget.hard` 2.75 -> 2.8; (c) `P.base.goldBranch.growth` 1.25 -> 1.15; (d) the auto-player's habits listed in Round 1 and Round 2 (Torture Chamber at 80 with a thrall, upgrades capped by master places, master places bought, the Forge's research, the forge's aim, gold levels from idle gold, the Forger at 92, masters sought at the Inn, the nightmare's last week at 40%, the playstyle switch); (e) a recommendation for the soft cap: `P.prestige.manpower` 8 + 0.4 a rung.

## Next

1. **The forge's Type:** order the Type the best *available* Forger can do (exclude units on Prestige holds and need servers when ranking Types; `forgeAct`'s `bySkill`), then judge `P.forge.need` (1.7 / 2.7 / 4.3 / 6.9 / 11).
2. **Masters before Prestige holds** while thralls are unhandled (a master place above `prestigeHoldSlot` for the first thrallsPerMaster thralls), then the thrall company and cells (10 at the top tier; with D-0843's 0.5 a thrall, cells bind first).
3. **The soft cap's bench:** manpower 8 + 0.4 with D-0839/D-0840 and D-0843 on 12 x 60 (the trap seeds 9-11).
4. **Late sinks:** boosts are never bought at any payback; their price (400 g x1.5) or percent; tiles (36% of late production work unused: makers idle at their make-until targets, not missing tiles).
5. **Seed 3's Prestige flip** (re-enable an unstaffed Prestige building's research only while a spare hand exists) and **seed 2's week-159 loop** of r0 (not reproduced after the habits; `stuck.ts` finds it).
6. Races equally common: no line moved that could be put on them.
