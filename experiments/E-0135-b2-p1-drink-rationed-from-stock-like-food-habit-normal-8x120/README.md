---
id: E-0135
title: B2 P1: Drink rationed from stock like Food (habit), normal 8x120
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Does rationing a Drink good from the stock on hand (thirstiest first, an empty Drink good off every basket while another is stocked), as D-0446 does for Food, end the Drink leaves of E-0132, and what do gold, quests and BT-012 read after it?
verdict: "Yes: Drink leaves 89 to 0 (Food 0), rungs by week 120 median 40 to 41 (37-42 to 38-44), starting roster alive 9/24 to 13/24, dismissals 17.1 to 12.4 a run, deaths 21 to 18; gold unchanged (income 791 to 796 a week, idle 2%); the currency line still fails on 1-2 seeds by a hair (seed 1 60%, seed 5 61%). B2's baseline."
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

E-0132 found 89 Drink leaves over 8 x 120 (0 over Food) and inferred the cause: `wantedAccess` (v5/src/cli/policy.ts) rations from stock only for Food. If the habit fix leaves Drink leaves above a handful (say over 5 in 960 seed-weeks), the cause is elsewhere (a Drink maker not kept up, or P.food.fedShare itself) and the next lever is the maker habit or a designer question on fedShare. Every economy reading of B2 starts from this run, so it is also B2's baseline.

## Setup

Worktree `../airaider-night`, branch `code/night-2026-11-07`, base 9c07e851 plus the habit edit in `wantedAccess` (Food's stock-on-hand rule applied to every LEAVE_NEED; the order for Drink sorts by `thirst`; a Drink good counts as drunk if it is not a durable). AI off. E-0132's `diag-bench.ts` and `summarize.mjs` unchanged: `DIAG_OUT=raw/normal-8x120.json npx tsx ../experiments/E-0132-…/diag-bench.ts --seeds 8 --weeks 120`.

## Result

Run 42.9 min (`raw/normal-8x120.txt`, `.json`, `.summary.txt`; `node key.mjs raw/normal-8x120.json`). Against E-0132 (same seeds, numbers, bench):

| metric | E-0132 | E-0135 |
|---|---|---|
| left over Food / Drink | 0 / 89 | 0 / 0 |
| rungs by week 120 by seed | 40 38 38 40 37 42 40 40 (med 40) | 40 41 41 42 38 43 40 44 (med 41) |
| starting roster alive at 120 | 9/24 | 13/24 |
| dismissals a run | 17.1 | 12.4 |
| deaths (8 x 120) | 21 | 18 (1.9 per 100 wk) |
| star-ups (gold) | 165 (20,418) | 179 (20,930) |
| currency top share by seed | 60 46 62 48 59 52 47 55% | 60 43 48 58 61 47 54 56% (NO on seeds 1, 5) |
| gold income / spend a week | 791 / 776 | 796 / 781 |
| idle gold (>2000, goal not short of gold) | 2% | 2% (15 of 960) |
| goal short of gold | 76% | 77% |
| median gold at wk 10/30/60/90/120 | 195/635/1232/2037/1926 | 195/635/1232/1324/1964 |
| quest pay p50 / weekly wages by band | 5.4 7.4 5.5 5.6 | 5.4 7.4 5.2 4.9 |
| quest tickets 2★+ by band | 1 0 1 2% | 1 0 1 0% |

Every other pass line yes (gap<4 90-95%, Morale-walled 16%, longest pile 7 weeks). First rungs unchanged (weeks 4 4 10 9 11 5 7 11: weeks 1-12 do not hit the Drink rule). Boosts unchanged (0-15 copies, 1% of spend). Seed 6 still has 12 no-medicine weeks (herbs out from week 5, unhealed 11).

## Verdict

The Drink leaves were the habit (E-0132's inference holds): ration Drink from the stock on hand as Food. The fix also restores a third of BT-012's lost veterans. It is B2's baseline; the economy reads as E-0132 (gold wanted, quests 94% of income, tickets flat), so B2 goes on to the quest star (E-0136). Recorded as a habit decision.

## Next

E-0136 (quest stars), E-0137 (boost habit).
