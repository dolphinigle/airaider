---
id: E-0160
title: B4 independent re-bench round 3 on held-out seeds 101-108
date: 2026-11-10
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the held-out seeds 101-108, does the B5 loop-2 build at 3739707e (habits D-0496, D-0497 on top of D-0475..D-0482) pass every balance.md pass line and the BT-001..BT-012 acceptance lines, in particular the four that failed in round 2 (E-0155)?
verdict: "Fail on held-out 101-108 at 3739707e: the currency line walls on gold on seed 103 only (normal 67%, quest 71%, 240 weeks 77%; walls about 1 week of income) and the quest spec earns 10% less quest gold than spread on 101-104 (BT-009, 748 vs 835). Fixed since round 2: BT-011 by medians (1.0/1.0/1.03/1.12, behind 8/8, ignore idle gold 9%), first rung wk 2-4 on 6/8, ignore currency 8/8, the by-hand Prestige wedge (D-0497). Survival lines hold: 0 Food/Drink leaves, deaths 1.4-2.1/100 wk, starters 18/24; no crash/NaN/STUCK."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 3739707e          # the commit or tag of the code it ran on, if any
---

## Question

Round 3 of the skeptic's re-bench; I did not tune. Since round 2 (E-0155, at 9c124ec7) only `v5/src/cli/policy.ts` changed: D-0496 (a squad whose absence darkens half or more of the Prestige in use costs that share; built for held-out 101 and 105's week-3 Scribe crash) and D-0497 (idle gold pushes a Prestige building's research and build). No params.ts number changed. Round 2 failed on: the currency line (normal 3/8, quest 2/4, ignore 1/8, 3 x 240 1/3), BT-009 (quest spec -14% against spread on 101-104), BT-011 (ignore earlier on rungs 6-15, ahead at week 120 on 107), first rung weeks 2-4 on 5/8.

What would change my mind (each a fail on 101-108): any balance.md pass line NO; the currency line over 60% on any normal, quest, requests or spread seed; any Food or Drink leave, or a whole-roster short week after week 50; any leave or thirsty/hungry merc-week in weeks 1-12; deaths over 3 per 100 weeks; starters alive under half at week 120 (BT-012); the ignoring player failing to reach a rung, earlier on a rung band, or ahead at week 120 (BT-011); idle gold over 10% of seed-weeks through week 120, or a pile over 10 weeks; Medicine unhealed more than about 3 weeks a seed; first rung outside weeks 2-4 on more than 2 of 8; Materials held over 2 weeks before forging (BT-010); a 2-star quest not paying clearly more than a 1-star; quest spec earning less quest gold than spread (BT-009); any crash, STUCK, NaN or error event. A pass needs all of these, except items that are designer questions (BT-011's bound, the 60% line) which I still report as fail when the number misses.

## Setup

HEAD 3739707e (branch code/night-2026-11-07), no `--set`, AI off. `diag-bench.ts`, `key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs`, `first.mjs` copied from E-0159 (`diag-bench.ts` is bench.ts plus the diag JSON; identical to E-0155's, bench.ts unchanged); `summarize.mjs` from E-0155. `run.sh`, serial: normal 8 x 120 (seeds 101-108), ignore 8 x 120, normal 3 x 240 (101-103), `--profile quest|requests|spread` 4 x 120 (101-104). Then the CLI by hand, seed 105, 20 weeks, read as a player (BT-005).

## Result

All six runs finished with 0 crash, NaN, STUCK or error lines. Spread 4 x 120 equals normal seeds 101-104 exactly (rungs 40 40 40 48, currency 45/60/67/44%), so the bench is deterministic. Speed 162-439 s per 100 weeks (8 x 120 normal 55 min, ignore 26 min, 3 x 240 79 min, each profile 4 x 120 about 25 min). Readers: `key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs`, `first.mjs`, and `walldepth.mjs` (new: gold-only walled weeks per seed, their median gap in weeks of income and gold on hand). Unstaffed shares, top levels and the death list are one-off `node -e` reads of `diag.unstaffed`, `diag.levels`, `diag.fallen`.

| Criterion | Target | Round 2 (E-0155, 9c124ec7) | **Round 3, held-out 101-108 (3739707e)** | Pass |
|---|---|---|---|---|
| balance.md progress lines (no-progress, drought, gap<4 in 80%, fighters walled, Morale-walled 10-40%, piles, growth) | all yes | yes | yes in all six runs (gap 89-97% by seed, Morale-walled 12-15%, longest pile 4 weeks, at most 2 no-progress weeks a seed) | pass |
| Currency line: no currency the wall over 60% | every seed | normal fails 3/8, quest 2/4, ignore 1/8, 240 1/3 | **normal fails 1/8 (103 gold 67%; 102 and 108 at 60%, on the line); quest fails 1/4 (103 71%); 3 x 240 fails 1/3 (103 77%)**; requests passes 4/4 (49-60%); ignore passes 8/8 (41-57%) | **fail** |
| Gold-wall depth (normal, gold-only walled weeks) | — | 0.36-1.20 wk | median gap 0.41-1.16 weeks of income, 806-1663 gold on hand; seed 103's are Mess Hall and Tavern Tier 4 steps (25 of 74 weeks) | note: shallow walls |
| Idle gold (>2000, goal not short of gold) | ≤10% wk 1-120 | normal 3%, ignore 13% | normal 4%, ignore 9%, quest 3%, requests 2%; 3 x 240 after week 120 9% (31 of 360; 101 23, 102 8, 103 0) | pass |
| Gold always wanted (BT-005) | a near use | short 78% | goal short of gold 78%; gold median 202/794/1213/1878/1479 at weeks 10/30/60/90/120; boosts 1-6 copies a seed (0-1% of home spend), Skill Star-ups 205 for 25,519 g (2-5%) | pass (boosts a minor sink) |
| Quest reward by star | starred pays clearly more | 1.8x / 2.3x | 1★ 760, 2★ 1398 (1.8x), 3★ 1605 (2.1x); pay p50/p90 224/612 (wk 1-30) to 1236/2039 (wk 91-120); CV 0.5-0.6 after week 30; won 94-99% by difficulty | pass |
| Tickets rise over the game | more high-star late | 3% to 12% (1.5★+) | 1.5★+ 4% to 12%, 2★+ 1% to 4% (wk 1-30 to 91-120); 3 x 240 weeks 211-240 27% / 5% | pass (small) |
| BT-009: spec into quests earns more (101-104) | quest spec > spread | -14% (635 vs 740) | **quest spec 748 vs spread 835 quest gold a week (-10%), rungs 158 vs 168**; quest spec easy share 53% in weeks 91-120 (spread 23%), its 1★ pay 522 vs 760; requests 739 quest + 39 office (5%), rungs 155 | **fail** |
| First rung in weeks 2-4 | ≤2 of 8 outside | 5/8 | 6/8 (5 4 5 4 3 3 4 4): 105 now week 3 (D-0496); 101 still loses it to a week-3 crash (held 26 to 3), 103 week 5 without a crash | pass (at the limit) |
| Opening wk 1-12: leaves, thirsty/hungry merc-weeks | 0 | 0 | 0 / 0 in every profile | pass |
| First winter | felt, no hunger leave | 0 | 0 hungry/thirsty merc-weeks wk 9-12 on 8/8 (normal and ignore); Food stock at its start 3.2-13.0, its low 1.9-11.8; 100-400 gold of Market goods wk 8-12; Morale median wk 12 0.6-3.7 | pass |
| Food/Drink leaves; weeks with 8+ short after wk 50 | 0 | 0 | 0 and 0 in every run (0 short merc-weeks) | pass |
| Medicine (no-medicine / unhealed weeks) | rare, unhealed ≤~3 a seed | max 3/2 | normal 6/4 total (max 3/2 a seed), ignore 8/5, quest 6/4, requests 6/4, 3 x 240 6/4 | pass |
| Wood early | not 0 before wk 8 | 1 seed | weeks out of wood: 1 (seed 106) over 8 x 120 | pass |
| Deaths | ≤3 per 100 wk | 1.0-1.8 | normal 1.7, ignore 1.8, quest 2.1, requests 2.1, 3 x 240 1.4; all 16 normal deaths are injury deaths at Lv 9-15 | pass |
| BT-012 starters alive at wk 120 | ≥ half | 20/24 | 18/24 (6 lost, all injury deaths Lv 10-14); ignore 17/24, quest 8/12, requests 9/12, 3 x 240 6/9 at week 240; dismissals 9.1 a run | pass |
| BT-011: ignore reaches every rung, later; behind at wk 120 | no band earlier, behind 8/8 | 0.94/0.97 on 6-15, ahead on 107 | median ratio 1.0 / 1.0 / 1.03 / 1.12 / 1.43 / 1.17 (rungs 1-5 ... 31-40); behind at week 120 on 8/8 (30-40 vs 39-48); every rung through 20 reached on 8/8 (rungs 21-40 the normal player held by week 120 and the ignorer had not: 37, its lag); ignore earlier on 18 of 40 rungs 6-10 (seed 107 earlier through rung 30, ratio 0.62-0.91); ignore idle gold 9% | pass by medians (per seed: 107 leads to rung 30) |
| BT-010 forge | Materials held ≤2 wk | max 2 | 27 forges (0-9 a seed), first median week 43, held median 1, max 1; forger at the threshold 100% | pass |
| Captives used | buyers, upgrades | 63 buyers | 52 Captive buyers (8,864 g), 116 upgrades, 24 sold; Pit 899 skill XP on 6 of 8 seeds; Training Pit unstaffed 95% | pass (Pit: existing designer question) |
| Morale and level pacing | in step | top Lv 12-16 at 120 | Morale-walled 13%; top Lv 14-17 at week 120, 16-19 at 240; big events per 30 weeks 106-290 (3 x 240: 76-122 in the last 90 weeks) | pass |
| Idle or dead systems | each used | same list | unstaffed share of built weeks: Training Ground 100%, Ritual Site 100%, Market 97%, Training Pit 95%, Alchemy Lab 95%, Pyre 94%, Icehouse 85%, Shrine 79%, Smithy 78%, Pasture 74% | note (unchanged) |
| Crash, NaN, STUCK, error | none | none | none in six runs or the by-hand game | pass |

**Seed 101's week-3 crash (habit).** D-0496 fixed seed 105 (first rung week 5 to 3, no crash), but seed 101 still drops held Prestige 26 to 3 in week 3 (in use 24) in every profile, and its first rung stays at week 5. Not traced further; for the tuners.

**By hand, seed 105 (CLI, AI off, save in the scratchpad `e0160/g.json`).** I played weeks 1-4 by hand (hard quests, Library, Farm and Mess Hall in week 2, the water yield, a Dormitory room, the Museum for the prize recruit), then ran `auto --weeks 1` for weeks 5-20 and read each board header.
- Week 1 gives a clear next goal: "Build the Library next" and "Next ◆30 (30 to go): a 3★ recruit Unknown (a prize!)". Every later header names the next rung and its reward. BT-005 holds for the opening.
- The first rung landed in week 3 with a 3½★ Dark Magic recruit (all three leans above their floors), the opening's best moment. A recruit met with no free room waits on Unknowns until a room is bought: that works.
- After auto took over, the round-2 wedge is gone (D-0497): Prestige 78 to 136 from week 5 to 20, rungs paid in weeks 11, 12, 15 and 19, gold at most 704 and spent.
- Still as in round 2:
  - In week 1 the Week plan says "No warnings: … every need is covered" with Food and Drink at ~4 weeks and nothing making them.
  - The water yield's seed takes the 1.4 water on hand plus 33 g of bought water, and Drink shows "0 OUT" for a week.
  - Morale is -2 from week 1 to 3 while the Mess Hall is unbuilt or unstaffed, which holds 75 XP of the lead fighter. The week report shows the Morale drop but not its cause.
  - The header reads "Level cap 1" while level-ups are offered.
  - The calendar reads one week ahead ("Week 1 … Spring, week 2 of 12").
  - A medium quest shown at 82% wiped in week 3 (the same seed and quest as round 2).

## Verdict

**Fail.** Two criteria that numbers or habits could satisfy still fail on held-out 101-108:
- **The currency line**, on seed 103 only: normal 67%, quest spec 71%, 3 x 240 77%. Its gold walls are a median 1.05 weeks of income, mostly Mess Hall and Tavern Tier 4 steps. Seeds 102 and 108 sit exactly on the 60% line.
- **BT-009:** the quest spec earns 10% less quest gold than spread on 101-104 (748 against 835 a week) and pays 10 fewer rungs. Late it takes easy cards 53% of weeks 91-120. Round 2 was -14%.

What loop 2 fixed on the held-out seeds:
- **BT-011** now passes by the medians: no band earlier, behind at week 120 on 8 of 8, ignore idle gold 13% down to 9%. Seed 107 still leads to rung 30.
- **First rung:** weeks 2-4 on 6 of 8 seeds.
- **Ignore currency line:** passes on 8 of 8.
- **By-hand Prestige wedge:** gone (D-0497).

Every survival line holds: 0 Food or Drink leaves, Medicine rare, deaths 1.4-2.1 per 100 weeks, starters 18 of 24.

## Next

For the tuners:
- (a) Seed 101's week-3 Scribe crash survives D-0496. Trace why the dim cost does not keep the Scribe home there.
- (b) BT-009 on weak-squad seeds: the quest spec's late easy share is 53% against spread's 23%, and its 1★ pay is 522 against 760. Find out why its starred cards fall under the take line before touching quest numbers. The War Room star question is already in NOW.md.
- (c) The currency line on 103 is the existing designer question (keep 60% or accept shallow gold walls).
