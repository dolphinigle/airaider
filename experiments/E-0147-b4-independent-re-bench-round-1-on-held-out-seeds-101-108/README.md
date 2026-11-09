---
id: E-0147
title: B4 independent re-bench round 1 on held-out seeds 101-108
date: 2026-11-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the held-out seeds 101-108, which nobody tuned on, does the tuned build at 6ed333e8 (D-0475, D-0477, D-0478) still pass every balance.md pass line and the BT-001..BT-012 acceptance lines the tuners report passing on seeds 1-8, for the normal, ignoring, quest-, requests- and spread players?
verdict: "Fail on held-out seeds 101-108: the currency line walls on gold on 2/8 normal (62, 61%) and 2/4 requests seeds; seed 101 loses a 4-star starter to thirst in week 5 (all profiles); Food/Drink leaves 2 in 8 x 120 and 6 in 3 x 240 (5 hunger leaves on seed 102 in weeks 230-240); starters alive 11/24 (BT-012); the ignoring player is earlier on rungs 6-10 (ratio 0.88) and ahead at week 120 on seed 104 (BT-011); first rung in weeks 2-4 on 4/8. Holding: every other progress line, quest pay 2 and 3-star 2.0x and 2.8x the 1-star, deaths 2.0 per 100 weeks, first winter 0 hungry merc-weeks, BT-010, quest spec +24% over spread, no crash/NaN/STUCK; the opening gives a clear next goal each week (BT-005), with gold idle while linen is out."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 6ed333e8          # the commit or tag of the code it ran on, if any
---

## Question

B4 is the skeptic's re-bench: I did not tune. The tuners (B2 E-0135..E-0142, B3 E-0143..E-0146) report on seeds 1-8 that every pass line holds for the normal player, the currency line passes 8 of 8 (45-58%), the first rung lands in weeks 2-4 on 7 of 8, no Food or Drink leave, first winter survivable, deaths 2.5 per 100 weeks, idle gold 7%, the ignoring player trails at week 120 on 8 of 8 (ratio 1.0 to rung 20, 1.11-1.23 after), starters alive 14/24, a 2-star quest pays about twice a 1-star. What would change my mind (each a fail): any balance.md pass line NO on 101-108; the currency line over 60% on any seed; a Food or Drink leave (the first winter above all); the ignoring player failing to reach a rung the normal player reaches, or ahead at week 120 (BT-011); deaths over 3 per 100 weeks; starters alive under half (BT-012); idle gold over 10% of seed-weeks through week 120 or a pile over 10 weeks; Medicine out more than a few weeks on a seed; any crash, STUCK, NaN or error event. Results within the tuning seeds' spread pass; a held-out seed outside it is overfitting.

## Setup

HEAD 6ed333e8 (branch code/night-2026-11-07), no `--set`, AI off. `diag-bench.ts` is E-0144's `diag-bench2.ts` copied (bench.ts plus the diag JSON); `key.mjs` (E-0135), `ratio.mjs` (E-0143), `winter.mjs` (E-0144) copied. `run.sh`, serial: normal 8 x 120 (seeds 101-108), ignore 8 x 120, normal 3 x 240 (101-103), `--profile quest|requests|spread` 4 x 120 (101-104; spread is the default habit set, so it doubles as a determinism check against the normal run). Then the CLI by hand, seed 105, 20 weeks, read as a player (BT-005).

Resume note: the first attempt was cut off by a terminal crash during the spread run. The other five raw outputs were complete (each ends on its pass lines and speed line) and are reused; only `spread-4x120` was rerun, with the same command.

## Result

All six runs completed: 0 crashes, 0 NaN, 0 STUCK, 0 error lines in any report. Spread 4 x 120 matches the normal run's seeds 101-104 exactly (rungs 36 35 44 43, currency shares 55 56 47 62%, deaths 3 0 1 3), so the bench is deterministic. Tables from `key.mjs`, `ratio.mjs` and `winter.mjs`; the who-left tally is from `diag.fallen`; unstaffed shares are from `diag.unstaffed`.

| Criterion (balance.md §2, BT, D-0426 item 6) | Target | Tuning seeds 1-8 (tuners' report) | Held-out 101-108 | Pass |
|---|---|---|---|---|
| No 3 no-progress weeks, <1 in 10, drought ≤8, gap<4 in 80% of wk 1-120, fighters walled <½, Morale-walled 10-40%, growth to the end | every line yes | yes | yes for all six runs (gap 88-96% by seed, Morale-walled 15%, 0 no-progress weeks) | pass |
| No currency the wall >60% | every seed | 8/8 normal (45-58%) | normal NO on 2/8 (104 62%, 108 61%); requests NO on 2/4 (102 65%, 104 61%); spread NO on 104; quest 4/4 (42-50%); ignore 8/8 (34-52%); 3 x 240 3/3 (49-51%) | **fail** |
| No pile >10 weeks | every seed | longest 3 | longest 3 (requests), normal 2 | pass |
| Idle gold (>2000, goal not short of gold), wk 1-120 | ≤10% | 7% | normal 1%, quest 3%, requests 0%, ignore 10%; 3 x 240 13% (late, the known designer question) | pass (late: designer question) |
| Gold wanted (BT-005): goal short of gold | gold always has a near use | 77% | 80% normal; gold on hand median 251 / 487 / 637 / 1042 / 1151 at wk 10/30/60/90/120; output boosts 0-2% of home spend (0 copies on 2 of 8 seeds) | pass (boosts a near-dead sink) |
| Quest reward size and variance | harder/starred pays more, exciting | 2★ about 2 x 1★ | mean pay 1★ 639, 2★ 1272 (2.0x), 3★ 1773 (2.8x); pay p50/p90 174/458 (wk 1-30), 667/1164, 876/1428, 1004/2067 (wk 91-120), CV 0.5-0.6 after week 30; hard 43-46% of quests, won 93% | pass |
| Tickets rise over the game | more high-star tickets late | 1.5★+ 14%, 2★+ 4% in wk 91-120 | normal 1.5★+ 2% → 10%, 2★+ 1% → 3% (wk 1-30 → 91-120); 3 x 240 wk 211-240: 21% / 7% | pass, smaller than tuned |
| BT-009 avenues (seeds 101-104) | spec earns more | quest 938 vs spread 837 | quest gold a week: quest spec 807 vs spread 650 (+24%), rungs 158 vs 158; requests office 25-64 a week (7% of income), rungs 157 | pass (requests a side income: existing question) |
| First rung week (D-0478) | weeks 2-4 | 7/8 | 9 4 5 4 5 3 5 4: 4/8 in weeks 2-4, seed 101 week 9 | **fail** (overfit) |
| Opening survivable (wk 1-12) | no merc leaves | 0 leaves | seed 101: water out weeks 3-5 (6 of 6 mercs thirsty), a 4★ starter leaves over Drink in week 5, in all five profiles; seed 106 6 thirsty in week 6 | **fail** |
| First winter felt, survivable | no hunger leave | 0 hungry merc-weeks | 0 hungry/thirsty merc-weeks in wk 9-12 on 8/8; Food stock at its start 5-11.8; 0-400 gold of Market goods wk 8-12; Morale median wk 12 ≥1.5 on 7/8 (102 -2) | pass |
| Food/Drink leaves, whole run | 0 | 0 | normal 8 x 120: 2 (101 Drink wk 5, 106 Food wk ~112 after 3 whole-roster hungry weeks 110-112); 3 x 240: 6 (seed 102: 5 hunger leaves, whole roster hungry weeks 230-240, vegetables out 8 weeks); single whole-roster hungry weeks on 7 of 8 seeds after week 50 | **fail** |
| Medicine shortage rare | a few weeks a seed | max 7 (unhealed max 3) | no-medicine weeks 8 2 7 0 2 0 2 0, unhealed 7 0 6 0 1 0 1 0 | **fail, marginal** (seed 101 and 103 outside the tuned unhealed spread) |
| Wood at 0 before week 8 | rare | 3/8 | seed 106 wood 0 in weeks 5-6, seed 102 0.8 in week 4 (2/8) | pass |
| Deaths | ≤3 per 100 wk | 2.5 | normal 2.0, ignore 2.7, quest 2.1, requests 1.7, 3 x 240 1.4 | pass |
| BT-012: starters alive | at least half | 14/24 | 11/24 at week 120 (by seed 2 1 1 1 1 1 1 3); 4/9 at week 240; starters lost: 8 injury deaths (Lv 9-14), 4 dismissals (Lv 1-6, weeks 5-16), 1 thirst; 85 of 86 dismissals Lv 1-5 | **fail** |
| BT-011: ignore reaches every rung, later | later, behind at week 120 on 8/8 | ratio 0.95-1.0 to rung 20, 1.11-1.23 after; behind 8/8 | ratio median 1.0 (rungs 1-5), **0.88 (6-10, ignore earlier on 26 of 40 rungs)**, 1.0 (11-15), 1.06 (16-20), 1.27 (21-30), 1.18 (31-40); rungs at week 120 normal/ignore 36/26 35/28 44/25 **43/44** 45/31 41/37 39/30 39/34 (ahead on 104) | **fail** |
| BT-010 forge, no hoarding | forge on arrival | held ≤1 wk | 20 forges, first median week 50, Materials held median 1, max 2 weeks; forger at the threshold 100% | pass |
| Captives (BT-011) | used, not hollow | 84 buyers | Yard on 8/8, first captive week 27, 79 Captive buyers (17,841 gold), 114 upgrades, 9 sold; Pit 568 skill XP, Training Pit unstaffed 96% | pass (Pit: existing question) |
| Morale and level pacing | in step | top Lv 17-19 at 240 | top Lv 15 at 120 (12-15), 17-19 at 240; Morale median 14 at week 120 | pass |
| Idle or dead systems | each system used | — | unstaffed share of built weeks: Market (Trader) 99%, Alchemy Lab 99%, Pyre 100%, Laboratory 94%, Training Pit 96%, Shrine 87%, Inn 76%, Smithy 75%, Pasture 73%; Contracts Office 42% | note |

**By hand, seed 105, 20 weeks (CLI, AI off, save in the scratchpad).** I played weeks 1-4 by hand, then ran `auto --weeks 1` for weeks 5-20 and read the week plan and the board each week. The header always gives a next goal with its distance and reward: "Next ◆30 (3 to go): a 3★ recruit Unknown (a prize!)", later "Next ◆148 (3 to go): 62 gold · prize at ◆166: a 3★ captive Unknown". Week 1's base screen says "Build the Library next". The Week plan's warnings name each problem and link to its fix ("Food NOT SERVED: nobody home at the Mess Hall … -> wf2: Open Mess Hall", "Short for the needs: water 0.4 of 0.6"). Each XP-held merc's line gives the reason ("Lv 2 needs Morale 0, has -2"). By hand the first rung came in week 3, and its 3★ prize (a 3½★ Dark Magic recruit) was the most exciting moment of the opening. Hard quests paid 61-89 gold in weeks 1-2 and 225-314 by weeks 6-7. Three things were not clear:
1. In weeks 2-4 there were more Jobs than hands. Four mercs had five slots and a quest, the Server needs Cooking, and nothing told me a room (◆1, 10 g) was the fix until I opened the Dormitory's tree.
2. Gold sat at 377-840 in weeks 6-20, while the Clothing ration was OUT in weeks 6-19 (linen 0, no Tailor until week 20) and wood was at 0.5-1 in weeks 6, 7, 13 and 15. The screens list the shortages but suggest no buy, and early on there is no Market.
3. Display: the calendar line reads one week ahead of the header ("Week 1 … Spring, week 2 of 12"; game week 21 shows "Winter, week 10 of 12 (year 2)"), and the header's "Level cap 1" stayed at 1 while four mercs were capped at Lv 2-3.

The opening reads as a clear chain of goals: Library, Mess Hall, Farm and water, a room, the rung prize. BT-005 holds for the opening.

## Verdict

**Fail.** The held-out seeds break five criteria that numbers can satisfy, all of which pass on the tuning seeds:
- the currency line (gold over 60% on 2 of 8 normal seeds and 2 of 4 requests seeds);
- the opening (seed 101 loses a 4★ starter to thirst in week 5);
- Food and Drink leaves over the whole run (2 in 8 x 120; 6 in 3 x 240, 5 of them on seed 102 in weeks 230-240);
- BT-012 (starters alive 11 of 24);
- BT-011 (the ignoring player is earlier on rungs 6-10 and ahead at week 120 on seed 104).

The first rung in weeks 2-4 (4 of 8) and the Medicine line (unhealed 7 and 6 weeks on two seeds) fail at the margin. Every balance.md progress line except the currency line holds, and so do quest pay and variance, deaths, the first winter, BT-010, the avenues and BT-005's opening read. The tuners' seeds 1-8 overstate the build: the currency line, the first rung week and the starters alive are each a little worse on 101-108. The no-leave lines need a water/Drink guard in the opening and late Food supply checks.

## Player-model reading (balancer-todo "Player model", designer 2026-11-09)

The auto-player stands for a competent human. For each line: would that human hit it, or is the cause an auto-player habit (`policy.ts`)? Evidence comes from `diag.goals/stock/gold/hunger/fallen` and from a second, fully by-hand game on seed 105. That game ran weeks 1-20 with every choice made by me, and its save is in the scratchpad at `e0147/g.json`.

| Line | Would a human hit it? | Evidence | Kind |
|---|---|---|---|
| Currency line (normal 104 62%, 108 61%; requests 102 65%, 104 61%) | yes | In the gold-only walled weeks, the next buy is a median 0.75 (104) and 0.89 (108) weeks of income away, with 742-869 gold on hand. The goals are Captive Quarters cells and tiers, Captives' Yard and need-building Tier 4 steps. A human saving for the same steps sees the same wall. | numbers, marginal (1-5 points over the line) |
| Opening thirst leave (seed 101, week 5) | partly | By hand: buying the water yield in week 2 used the 1.4 water in stock as its 3-water seed, and Drink went to "0 OUT". The line reads "seed 3 water (short: +33 g at the Market price)" and does not say that it takes the Drink stock. On seed 101 the auto-player spent 148 g on other buys in week 3 while water was 0, then left the yield waiting on gold for 3 weeks. A human reading "Drink OUT · 3 short weeks in a row and a merc leaves" buys the yield first. | **habit fix** (Drink runway first) plus a number (yield seed 3 against 1.8 starting water) |
| Late Food leaves (seed 106 weeks 100-112, seed 102 weeks 230-240) | no | Seed 106: the whole roster is hungry in weeks 100, 102, 105 and 110-112, with 7.8-19.3 vegetables in stock and 0.9-3.2k gold on hand. Seed 102: Food 0 and 19-20 mercs hungry in 8 of 11 weeks, with 1.3-2.3k gold, while the goal was "Captives' Yard: Beer". The Needs screen names the short good and the fix. | **habit fix** (Food access and buys late), not numbers |
| Medicine out weeks 5-12 (seeds 101, 103) | partly | Seed 103 held 290-537 gold in weeks 7-11 and bought no herbs (no Market yet). By hand I built the Market in week 7 and bought 5 herbs for 100 g whenever Medicine read LOW. Seed 101 was gold-poor (42-114). | **habit fix** first (Market/herbs on LOW) |
| BT-012 starters alive 11/24 | mixed | 13 starters were lost: 4 dismissals (weeks 5-16, Lv 1-6), 1 thirst leave, 8 deaths (Lv 9-14 on hard quests). A human told that units are grown (D-0468) does not dismiss a starter. The deaths are the price of hard quests (E-0146: deathCost 3 kept no more starters). Without the dismissals and the thirst leave the count is 16/24. | **habit fix** (keep starters) for 5 of 13; the deaths stay a numbers/design reading |
| BT-011, ignore earlier on rungs 6-10 (0.88), ahead at week 120 on 104 (44/43) | yes | The pens and the forge cost gold and Prestige before they pay, so an ignoring human puts that into Prestige sooner. | not a habit; it is the bound's question (tie before rung 20, or later on every band?) |
| First rung in weeks 2-4 on 4/8 | mostly habit | By hand on seed 105 the first rung came in week 3 (bench: week 5). Seed 101's week 9 follows its gold-poor, thirsty opening. | **habit fix** with the opening item above |

**Passes that rest on behaviour no person would do:**
1. **Idle gold 1% and no pile over 3 weeks (normal).** The bench spends gold at once. By hand on seed 105, gold sat at 1,000-2,000 in weeks 12-21 (1,981 at week 21; bench seed 105 had 440 at week 20). The wanted buys waited on wood: the Market sold one 5-wood bundle a week, with or without the Trader, so wood boosts were the only other gold-to-wood path. Tier 3 also waited on planks and stone. A human's early gold therefore piles more than the bench shows.
2. **The bench's opening is weaker than a human's.** On seed 105, weeks 1-20 (one seed, different RNG path):

   | | By hand | Bench |
   |---|---|---|
   | Quest gold | 6,364 | 3,891 |
   | Rungs | 17 | 10 |
   | Prestige held | 355 | 195 |
   | Top level | 9 | 7 |

   The progress lines are therefore conservative, and the gold lines (walls, idle) optimistic, for a competent player.
3. **The 93% hard win rate.** Hard cards read 0% or 100% fight odds most weeks by hand too, so the win rate rests on picking the sure card. A human does the same, so this is not a habit.

**By-hand notes (BT-005), second game.**
- **A clear goal every week.** The header showed one every week: "Next ◆30 (3 to go): a 3★ recruit Unknown (a prize!)", then the relic and recruit prizes.
- **The Tavern idled for 4 weeks.** I built it, but the Barkeep needs Lore and the only Lore holder was the Scribe. The research line does say "Job Barkeep (Lore)".
- **Small rewards for the second Prestige building.** It paid 3 rungs in one week (week 8: 26 g, 10 wood, 38 g) while quests paid 150-200 g a week.
- **Clothing and Hygiene shortages cost nothing** before their buildings stand (D-0450), so "linen OUT" every week (15-82 weeks a seed in the bench) is noise.
- **The board warns when the squad takes the Server** ("Food unserved … Morale about −2.8 each"). When I missed it in week 20, Morale fell from 5.6 to 1.9.

**Notes.**
- **Habit fixes for `policy.ts`:**
  - (a) in the opening, buy the water yield and Drink before other buys once the Drink runway is under 3 weeks;
  - (b) never dismiss a starting merc;
  - (c) late Food: when the roster is hungry with gold on hand, untick the empty Food item and buy Food;
  - (d) build the Market and buy herbs once Medicine reads LOW;
  - (e) find why the auto-player's opening earns about 40% less quest gold than a human on seed 105.
- **Numbers:** the currency line (marginal, gold walls under a week deep), and the water yield's 3-water seed against the 1.8 starting water.
- **Designer questions, unfixable by numbers:**
  - the late gold sink (existing; idle gold 13% after week 120 at 3 x 240);
  - the Training Pit's Intimidation trainer (existing; unstaffed 96%);
  - BT-011's bound: must the ignoring player be later on every rung band, or only behind by week 120?
  - Clothing and Hygiene rations that cost nothing when out (D-0450).
