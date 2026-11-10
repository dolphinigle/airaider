---
id: E-0155
title: B4 independent re-bench round 2 on held-out seeds 101-108
date: 2026-11-09
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: On the held-out seeds 101-108, does the B5 build at 9c124ec7 (D-0479..D-0482 on top of D-0475..D-0478) pass every balance.md pass line and the BT-001..BT-012 acceptance lines that failed in round 1 (E-0147) and that B5 reports fixed on seeds 1-8 and 201-208 (E-0153)?
verdict: "Fail on held-out 101-108 at 9c124ec7: the currency line walls on gold on 3/8 normal (63-67%), 2/4 quest, 1/8 ignore, 1/3 at 240 weeks (77%); the quest spec earns 14% less quest gold than spread (BT-009); the ignoring player is earlier on rungs 6-15 and ahead at week 120 on 107 (BT-011, idle gold 13%); first rung wk 2-4 on 5/8 (a Scribe-on-quest habit on 101, 105). Fixed and holding: 0 Food/Drink and opening leaves, Medicine rare, starters alive 20/24, deaths 1.0-1.8/100 wk, quest pay 1.8x/2.3x by star, BT-010, no crash/NaN/STUCK."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: 9c124ec7          # the commit or tag of the code it ran on, if any
---

## Question

Round 2 of the skeptic's re-bench; I did not tune. Round 1 (E-0147, at 6ed333e8) failed on 101-108: currency line (gold 61-65% on 2/8 normal, 2/4 requests), an opening thirst leave (seed 101 week 5), Food/Drink leaves (2 in 8 x 120, 6 in 3 x 240), starters alive 11/24 (BT-012), BT-011 (ignore earlier on rungs 6-10, ahead at week 120 on 104), first rung weeks 2-4 on 4/8, Medicine unhealed 6-7 weeks on two seeds. B5 (E-0153) claims all but BT-011 and requests deaths now pass on 1-8 and 201-208.

What would change my mind (each a fail on 101-108): any balance.md pass line NO; the currency line over 60% on any normal, quest, requests or spread seed; any Food or Drink leave, or a whole-roster short week after week 50; any leave or thirsty/hungry merc-week in weeks 1-12; deaths over 3 per 100 weeks; starters alive under half at week 120 (BT-012); the ignoring player failing to reach a rung, earlier on a rung band, or ahead at week 120 (BT-011); idle gold over 10% of seed-weeks through week 120, or a pile over 10 weeks; Medicine unhealed more than about 3 weeks a seed; first rung outside weeks 2-4 on more than 2 of 8; materials held over 2 weeks before forging (BT-010); a 2-star quest not paying clearly more than a 1-star; any crash, STUCK, NaN or error event.

## Setup

HEAD 9c124ec7 (branch code/night-2026-11-07), no `--set`, AI off. `diag-bench.ts`, `key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs` copied from E-0153 (`diag-bench.ts` is bench.ts plus the diag JSON; bench.ts unchanged since 6ed333e8); `summarize.mjs` from E-0147. `run.sh`, serial: normal 8 x 120 (seeds 101-108), ignore 8 x 120, normal 3 x 240 (101-103), `--profile quest|requests|spread` 4 x 120 (101-104; spread is the default habit set, a determinism check against normal 101-104). Then the CLI by hand, seed 105, 20 weeks, read as a player (BT-005).

## Result

All six runs finished: 0 crash, NaN, STUCK or error lines. Spread 4 x 120 equals normal seeds 101-104 exactly (rungs 38 40 40 45, currency 63/60/67/45%, deaths 0 3 1 5), so the bench is deterministic. Speed 137-490 s per 100 weeks. Readers: `key.mjs`, `ratio.mjs`, `winter.mjs`, `late.mjs`; gold-wall depth, Prestige crashes and unstaffed shares are from the diag JSON (one-off `node -e` reads of `diag.goals`, `diag.prestige`, `diag.unstaffed`).

| Criterion | Target | Round 1 (E-0147, 6ed333e8) | **Round 2, held-out 101-108 (9c124ec7)** | Pass |
|---|---|---|---|---|
| balance.md progress lines (no-progress, drought, gap<4 in 80%, fighters walled, Morale-walled 10-40%, piles, growth) | all yes | yes | yes in all six runs (gap 89-97% by seed, Morale-walled 13%, longest pile 3 weeks, 0 no-progress weeks) | pass |
| Currency line: no currency the wall over 60% | every seed | normal fails 2/8, requests 2/4 | **normal fails 3/8 (101 63%, 103 67%, 108 63%); quest fails 2/4 (61, 62%); ignore fails 1/8 (102 65%); 3 x 240 fails 1/3 (103 77%)**; requests passes 4/4 (49-60%) | **fail** |
| Gold-wall depth (normal, gold-only walled weeks) | — | 0.75-0.89 wk | median gap 0.36-1.20 weeks of income, 597-1572 gold on hand; the goals are Mess Hall/Tavern/Infirmary/Captive Quarters Tier 4 steps and cells | note: shallow walls |
| Idle gold (>2000, goal not short of gold), wk 1-120 | ≤10% | normal 1%, ignore 10% | normal 3%, quest 1%, requests 1%, **ignore 13%**; 3 x 240 after week 120 9% (32 of 360) | normal pass; ignore fail |
| Gold always wanted (BT-005) | a near use | 80% short | goal short of gold 78%; gold median 263/794/542/1379/1701 at weeks 10/30/60/90/120; boosts 1% of spend (1-23 copies a seed) | pass (boosts a minor sink) |
| Quest reward by star | starred pays more | 2.0x / 2.8x | 1★ 669, 2★ 1193 (1.8x), 3★ 1562 (2.3x); pay p50/p90 226/620 (wk 1-30) to 1073/2229 (wk 91-120); CV 0.6 after week 30; won 93-96% | pass |
| Tickets rise over the game | more high-star late | 2% to 10% (1.5★+) | 1.5★+ 3% to 12%, 2★+ 0% to 4% (wk 1-30 to 91-120); weeks 211-240 16% / 2% | pass (small) |
| BT-009: spec into quests earns more (seeds 101-104) | quest spec > spread | 807 vs 650 (+24%) | **quest spec 635 vs spread 740 quest gold a week (-14%), rungs 157 vs 163**; the quest spec takes easy quests 70% of weeks 91-120 (spread 41%) and its 1★ pay is 497 vs 628; requests 641 quest + 43 office (6%), rungs 153 | **fail** |
| First rung in weeks 2-4 | most seeds, ≤2 of 8 outside | 4/8 | 5/8 (5 4 5 4 5 3 4 4); 101 and 105 lose it to a Prestige crash (below) | **fail, marginal** |
| Opening wk 1-12: leaves, thirsty/hungry merc-weeks | 0 | 1 leave (101) | 0 / 0 in every profile | pass |
| First winter | felt, no hunger leave | 0 | 0 hungry/thirsty merc-weeks wk 9-12 on 8/8; Food stock at its start 3.2-22.8; 100-500 gold of Market goods wk 8-12; Morale median wk 12 0.6-3.8 | pass |
| Food/Drink leaves; weeks with 8+ short after wk 50 | 0 | 2 (8x120), 6 (3x240) | 0 and 0 in every run (0 short merc-weeks) | pass |
| Medicine (no-medicine / unhealed weeks) | rare, unhealed ≤~3 a seed | max 8/7 | normal 6/2 (max 3/2), ignore 8/3, quest 7/3, requests 4/2, 3 x 240 4/2 | pass |
| Wood early | not 0 before wk 8 | 2/8 | weeks out of wood 1 (seed 106); wood ≤1 in some week 1-8 on 4 of 8 | pass |
| Deaths | ≤3 per 100 wk | 2.0 | normal 1.7, ignore 1.8, quest 1.0, requests 1.3, 3 x 240 1.4 | pass |
| BT-012 starters alive at wk 120 | ≥ half | 11/24 | 20/24 (4 lost: injury deaths Lv 9-12); 3 x 240 8/9; ignore 17/24; 0 starters dismissed; dismissals 9.3 a run (rookies) | pass |
| BT-011: ignore reaches every rung later, behind at wk 120 | later on every band, behind 8/8 | 0.88 on rungs 6-10, ahead on 104 | ratio 1.0 / **0.94** / **0.97** / 1.07 / 1.37 / 1.38 (rungs 1-5 ... 31-40); ignore earlier on 23 of 40 rungs 6-10; at week 120 normal/ignore 38/30 40/35 40/28 45/36 46/34 47/30 **37/38** 41/32 (ahead on 107) | **fail** (the bound is a designer question) |
| BT-010 forge | Materials held ≤2 wk | max 2 | 17 forges, first median week 53, held median 1, max 2; forger at the threshold 100% | pass |
| Captives used | buyers, upgrades | 79 buyers | 63 Captive buyers (11,594 g), 108 upgrades, 21 sold; Pit 704 skill XP on 4 of 8 seeds, Training Pit unstaffed 95% | pass (Pit: existing question) |
| Morale and level pacing | in step | top Lv 12-15 at 120 | Morale-walled 13%; top Lv 12-16 at 120, 16-18 at 240; big events per 30 weeks stay 76-267 | pass |
| Idle or dead systems | each used | — | unstaffed share of built weeks: Pyre 100%, Training Ground 100%, Market 97%, Alchemy Lab 96%, Training Pit 95%, Smithy 84%, Inn 75%, Ritual Site 71%, Pasture 70% | note (same as round 1) |
| Crash, NaN, STUCK, error | none | none | none | pass |

**Prestige crashes (a habit).** On seeds 101 and 105 held Prestige falls from 26-38 to 3-5 twice in weeks 3-7 (101: weeks 3 and 7; 105: weeks 3 and 6); no other seed has a drop over 40%. Traced on seed 105 with `cli auto --quiet false`: in week 3 the auto-player sends Mira Fallow, the only Scribe, on the medium quest, though the board's own button reads "then go to the base (Prestige held −28 next week)". Prestige goes 29 to 3, one short of rung 0 (◆30), and the shortfall dims every Prestige upkeep item to 0% (Mess Hall, Garden, Market, rooms). Both seeds' first rung moves from week 3-4 to week 5.

**By hand, seed 105 (CLI, AI off, save in the scratchpad `e0155/g.json`).** I played weeks 1-3 by hand, then ran `auto --weeks 1` for weeks 4-20, reading the Week plan each week. A second, pure-auto game is in `e0155/a.json`.
- Week 1 gives a clear next goal: "Build the Library next" and "Next ◆30 (30 to go): a 3★ recruit Unknown (a prize!)". Each later week's header names the next rung and its reward, and the Week plan's warnings name each shortage with a fix link. BT-005 holds for the opening.
- Week 2: buying the water yield (seed 3 water) uses the 1.4 water on hand, and Drink goes to "0 OUT". Before the buy, with Drink at 1.4 (~2 weeks) and nothing making water, the Week plan said "No warnings: everyone has something to do and every need is covered". Both were round-1 items and are unchanged.
- Jobs outran hands: 5 Jobs for 4 mercs plus the quest in week 2. The reward screen now says "No free Dormitory room: buy a room at the Dormitory". The room is bought only on Research, not from the Dormitory screen.
- By hand, the first rung came in week 3. Its prize was a 3½★ Dark Magic recruit, with all three leans met above their floors. It was the best moment of the opening. A medium quest at 82% shown odds wiped in week 3.
- After auto took over from my opening, Prestige stalled at 38-50 from week 5 to week 21, and "Next ◆58" stayed 8-18 to go for 16 weeks. Gold rose to 1,888 by week 19, and the gold-sink list offered only boosts for goods "not made last week · +0 g/wk". The auto-player kept researching Infirmary, Tailor, Market and Hunter's Lodge. It never researched a second Prestige building, even with ◆5-10 free in weeks 15-16. The pure-auto game on the same seed held Prestige 153 at week 20. So the auto-player's research choice can wedge from a state it did not make itself. A human reading "◆58" with gold idle would research the Garden (◆5).
- Display issues from round 1 are unchanged. The header reads "Level cap 1" while level-ups to Lv 3-5 are offered. The calendar line runs one week ahead ("Week 1 … Spring, week 2 of 12").

## Verdict

**Fail.** B5 fixed every round-1 failure that was the opening or a rationing habit, and they hold on the held-out seeds:
- 0 Food or Drink leaves and 0 short merc-weeks in every run;
- 0 opening leaves;
- Medicine rare;
- starters alive 20 of 24 (was 11);
- deaths 1.0-1.8 per 100 weeks.

Four criteria that numbers or habits can satisfy still fail on 101-108:
- **The currency line** is worse than in round 1: normal 3 of 8 seeds (63-67%), quest spec 2 of 4, ignore 1 of 8, 3 x 240 1 of 3 (77%). The walls are shallow (under about 1 week of income) Tier 4 steps.
- **BT-009:** the quest spec earns 14% less quest gold than spread (635 against 740 a week) and pays 6 fewer rungs. The tuners' +12% on seeds 1-4 (E-0139) does not generalize.
- **BT-011:** the ignoring player is earlier on rungs 6-15 (0.94, 0.97) and ahead at week 120 on seed 107. Its idle gold is 13%.
- **First rung in weeks 2-4** on 5 of 8 (marginal). Two of the three misses are the Scribe-on-quest habit.

## Next

For the tuners:
- (a) habit: the squad pick should not take the only Prestige maker when the board warns of a Prestige drop that misses a rung or dims upkeep;
- (b) habit: the quest-spec chooser drifts to easy quests late (70% in weeks 91-120). Check why starred cards lose to easy ones before touching quest numbers;
- (c) habit: research a Prestige building when the next rung waits on Prestige with ◆ free and gold idle (the by-hand wedge);
- (d) the currency line is a designer question: keep 60% or accept shallow gold walls?
