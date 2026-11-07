---
id: E-0109
title: "B1 baseline: gold-avenue profiles quest, requests and spread, seeds 1 to 4 x 120 weeks, untuned"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Do the all-in quest, all-in requests and spread players (BT-009, D-0409) each pass balance.md's lines, and how far apart are the two gold avenues in gold a week?
verdict: "The avenues are not two avenues: quests pay 89 to 95% of gold under every profile; the all-in requests player earns 27.7 gold a week from the Contracts Office (quest pay 669), the spread one 25.9, the all-in quest one 15.8. Rungs by week 120 are the same within noise (quest 50/47/40/37, requests 52/42/41/43, spread 52/42/41/42). Quest and spread pass every line on seeds 1 to 4; requests fails the currency line (gold 65% on seed 2)."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit: ce20ef26
---

## Question

BT-009: speccing into one avenue or spreading should all work. E-0100 had quests carrying 70 to 97% of the gold and the Contracts Office about 6 gold a week. What would change the plan: if requests already earn within about a half of quests for the all-in requests player, the avenue gap is not the top gold problem; if a profile fails pass lines the others pass, that profile's avenue needs numbers first.

## Setup

HEAD ce20ef26, params untouched, AI off. `diag-bench.ts` from E-0107 with `--profile quest|requests|spread`, seeds 1 to 4, 120 weeks. Spread is the default profile (`HABITS.avenue` 0.75 / 0.75), so its run must equal E-0107's seeds 1 to 4 (a determinism check).

## Result

HEAD ce20ef26, seeds 1 to 4 x 120 weeks each, AI off. Printed: `raw/{quest,requests,spread}-4x120.txt`; summaries `raw/*.summary.txt`. Spread reproduced E-0107's seeds 1 to 4 line for line (deterministic).

| profile | gold in a week | quest pay | Contracts Office (bench "requests") | ladder gold | rungs by wk 120 | pass lines failed |
|---|---|---|---|---|---|---|
| quest (War Room 1.25, Office 0) | 818 | 764 (93%) | 15.8 | 27 | 50 / 47 / 40 / 37 | none |
| requests (War Room 0, Office 1.25) | 739 | 669 (91%) | 27.7 | 28 | 52 / 42 / 41 / 43 | currency wall (gold 65% seed 2, 59% seed 3) |
| spread (0.75 / 0.75) | 807 | 743 (92%) | 25.9 | 28 | 52 / 42 / 41 / 42 | none |

- Contracts Office deals over 4 seeds x 120 weeks: quest profile supply 26, loan 4, relic 0, captive 18 (7589 gold); requests supply 48, loan 2, relic 0, captive 28 (13290 gold); spread supply 39, loan 0, relic 0, captive 22 (12452 gold). No Relic buyer was ever filled in any profile; Merc loans almost never.
- Quests by profile: hard paid mean 1169 (quest) / 964 (requests) / 1162 (spread); taken win rates 94 to 100% at every difficulty.
- The all-in quest player has the War Room's star odds, which shows in hard pay (p90 1922) but not in rungs.

## Verdict

BT-009's "spec into quests or requests, both work" is not met: the Contracts Office is a 2 to 4% side income whatever the spec, so speccing into it changes nothing (rungs equal within seed noise), and nothing in the office is a gold avenue a player could choose. Captive buyers carry most of the office's gold. Numbers that could close part of the gap (offer pay, offers a week, kind weights, the Broker's pay factor) are in E-0107's plan; whether the office should ever rival quests is a design question.
