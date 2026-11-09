---
id: E-0113
title: "B2 confirm: the B2 habits (D-0444 to D-0446) on seeds 1-8 normal and ignore, and the quest and requests profiles"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0444 (premium tickets), D-0445 (loans) and D-0446 (Food rations) and the numbers as shipped, which of balance.md's lines and the B2 economy targets hold on all 8 tuning seeds, for the normal player, the player who ignores pens and forge, and the quest and requests profiles?
verdict: "Normal 8 x 120 passes every line but the pile line (stock 11 and 12 weeks on seeds 7 and 8; gold piles at most 5): currency line yes (top shares 39-52%, was 41-66%), rungs by week 120 median 45 (E-0107 42), Prestige-walled idle gold 57 of 960 (6%, was 95), late quest pay 4.7 weeks of wages (was 2.3), no Food leave. The ignoring player passes every line, 40 rungs median, behind normal on 6 of 8 seeds. The quest and requests profiles pass every progress line; the currency line fails on 1 and 2 of 4 seeds (gold 62-64%); the office pays the requests player 49 gold a week (5%)."
decisions: [D-0444, D-0445, D-0446, D-0447]
commit: f093391f
---

## Question

The before/after for the whole B2 pass against E-0107 (normal), E-0108 (ignore) and E-0109 (profiles), all on the same seeds and weeks. Targets (E-0107 plan): idle-gold seed-weeks under 5%, no seed over 10 weeks running; every pass line; no merc leaves over Food in weeks 1-12; rungs by week 120 within 3 of E-0107's median (42); the office a visible share for the requests profile. What would change my mind: a new Food leave, a failed progress line, or rungs more than 3 under E-0107 on the median would send a habit back.

## Setup

`run.sh` (serial, from v5/, AI off, E-0107's diag-bench.ts, commit f093391f; `raw/pre-fix/` holds the same runs at dcb2b487, before D-0447, and a seed 1 ignore re-run with the fix): normal 8 x 120, `--ignore` 8 x 120, `--profile quest` and `--profile requests` seeds 1-4 x 120. Summary `node ../E-0110-…/econ.mjs raw/*.json`. Held-out seeds 101-108 untouched.

## Result

Normal player and ignoring player, seeds 1-8 x 120 (`econ.mjs`), against E-0107 / E-0108:

| | E-0107 normal | E-0113 normal | E-0108 ignore | E-0113 ignore |
|---|---|---|---|---|
| idle gold behind Prestige (over 2000, goal short of Prestige not gold) | 95 (10%) | 57 (6%) | 158 (16%) | 117 (12%) |
| over 2000 and goal not short of gold (E-0107's metric; includes saving for stall goods) | 131 (14%) | 134 (14%) | 257 (27%) | 214 (22%) |
| peak gold by seed | 2166-8865 | 2991-8550 | 2885-31940 | 2902-21040 |
| median gold at week 60 / 120 | 995 / 1096 | 1109 / 2106 | 1776 / 881 | 1776 / 2347 |
| rungs by week 120, median (by seed) | 42 (52 42 41 42 44 45 34 42) | 45 (52 47 45 41 46 48 36 40) | 32 | 40 (46 42 44 37 36 42 38 40) |
| quest pay / weekly wages, weeks 91-120 | 2.3 | 4.7 | | 4.4 |
| easy share of quests, weeks 91-120 | 61% | 21% | | 33% |
| mean paid easy / medium / hard | 358 / 612 / 1066 | 281 / 614 / 1122 | | 299 / 559 / 1090 |
| premium tickets, gold a week | 0.8 | 26 (captive 22) | 0 | 0 |
| office gold a week | 24 | 26 | | 7.5 |
| deaths (per 100 weeks) | 17 (1.8) | 24 (2.5; 0-8 a seed) | | 20 |
| left over Food (weeks 1-12) | 0 (0) | 0 (0) | | 0 (0) |
| first-winter hungry merc-weeks by seed | 0 on 7 of 8 (seed 6: 8) | same | | 0 on 8 |
| currency line, top share by seed | NO: 41 52 60 41 42 57 66 62 | yes: 41 42 48 42 45 52 48 39 | NO | yes: 42 39 44 42 45 49 45 41 |
| pile line (longest) | NO: 18 (stock) | NO: 11, 12 (stock, seeds 7, 8; gold at most 5) | NO | yes: 6 |
| other pass lines | yes | yes | gap NO | yes |

BT-011 (ignore behind normal, still climbing): at week 120 normal leads on seeds 1-6 by 6, 5, 1, 4, 10, 6 rungs, ties on seed 8 (40), trails on seed 7 (36 against 38); ratio ignore / normal 0.78-1.06.

Profiles, seeds 1-4 x 120 (against E-0109):

| | quest (E-0109 -> E-0113) | requests (E-0109 -> E-0113) |
|---|---|---|
| office gold a week | 15.8 -> 17.1 | 27.7 -> 48.8 (Supply 82, loan 32, captive 39, relic 0 deals) |
| rungs by week 120, median | 42 -> 40 | 42 -> 43 |
| idle gold behind Prestige | -> 19 of 480 (4%) | 26 -> 20 (4%) |
| currency line | -> NO: 41 46 64 45 | NO: 50 65 59 42 -> NO: 37 62 59 63 |
| every other pass line | yes | yes |

Pre-fix runs (`raw/pre-fix/`, dcb2b487): the premium habit then judged a full-roster premium recruit at the ticket's level; recruits join at Lv 1, so the bot bought 3-star premiums at 1,152 gold and let them go; ignoring seed 1 shrank to 12-13 mercs, sat Prestige-walled from week 30 (59,230 gold at week 120) and paid 18 rungs (E-0108: 43). D-0447 fixed the rule; the same seed then paid 46 rungs with 20 mercs.

Two heavy processes overlapped once: the pre-fix seed 1 ignore re-run ran beside the pre-fix profile runs (timing only; the bench is deterministic).

## Verdict

The B2 habits hold every progress line for the normal and the ignoring player on all 8 tuning seeds, fix the currency line for both, lift late quest pay from 2.3 to 4.7 weeks of wages and move the late quest mix off easy, with no Food leave and no slower ladder. What numbers could not do (E-0111, E-0112, E-0114): give Prestige-walled late gold a wanted use (6% of seed-weeks, half on the richest seed; 12% for the ignoring player), make the office more than a 5% side income, or keep the gold wall under 60% for every profile seed. Those are designer questions (NOW.md). The stock pile line (seeds 7, 8) is a goods matter outside B2.
