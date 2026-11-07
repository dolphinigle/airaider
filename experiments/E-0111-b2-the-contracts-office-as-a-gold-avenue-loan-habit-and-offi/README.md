---
id: E-0111
title: "B2 the Contracts Office as a gold avenue: loan habit and office numbers, requests profile"
date: 2026-11-08
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Can a loan habit plus office numbers (loan fee, Supply size, kind weights) make the Contracts Office a real share of an all-in requests player's gold (BT-009), while every pass line holds?
verdict: "Habit kept (D-0445), numbers not: the loan habit takes the requests player's office from 27.7 to 42 gold a week (loans 2 -> 52 in 480 seed-weeks; 5% of gold) with every pass line held and rungs 43 at week 120 (E-0109 42); loan fee x3, Supply 8-20 WP and fewer Relic buyers add 15 more (57, 7%) but cost 3 rungs and fail the currency line on 2 seeds; under 10% either way, so the office as a rival avenue is a designer question."
decisions: [D-0445]
commit: fa698db6
---

## Question

BT-009 (D-0409, D-0425): speccing into quests, into requests or into both should all work, and gold should feel valuable. E-0109: under the requests profile the office paid 27.7 gold a week against 669-764 from quests (2-4%); 71 of 480 weeks had a deal; Merc loans 2, Relic buyers 0. Two causes. (1) Habit: the auto-player loans only a unit with no wanted Job, and past week 30 no hand is idle (E-0107), so a loan never goes; a sensible player loans a hand whose slot is worth little (staffing already counts a hand under rank 50 as spare). (2) Numbers: a loan asks a level drawn from 1 to the merc's BASE level, so its fee (W(level) x 10 x 1.5) is 25-60 gold; Supply bundles are 4-12 WP (60-180 gold); a quarter of the board is Relic buyers nobody fills (every relic is placed).

Cross-check: E-0109/finding (the office is not an avenue); E-0086 (trading is a loss by design: Supply stays under the Market's price, maxMult 1.9 untouched); principle 8 (quests pay more than home work): a loan at 3 x W x 10 is still under an easy quest's pay per goer (2.5 x W x 10 x the level factor, about 3.9 x W x 10 at Lv 12).

What would change my mind: if the habit alone (A) lifts the office past about 10% of the requests player's gold, the numbers are not needed; if B lifts the office but rungs by week 120 fall more than 3 against A, or a pass line breaks, the loans cost the base more than they pay; if B stays under 10%, the office cannot be an avenue by numbers inside the no-arbitrage frame, and that is a designer question.

## Setup

- From fa698db6 plus policy.ts: `HABITS.loanSlot` 50: a Merc loan may take a unit whose wanted slot ranks under 50 (was only a unit with no wanted Job); `Staffing` exposes each unit's slot rank.
- `run.sh` (serial, from v5/, AI off, E-0107's diag-bench.ts, `--profile requests`, seeds 1-4 x 120):
  - A: the habit, numbers as shipped.
  - B: A plus `--set contracts.loanFeeMult=3,contracts.supplyWp=[8,20],contracts.kindWeights={"supply":2,"loan":2,"relic":0.5,"captive":1}`.
- Reference: E-0109 `raw/requests-4x120.*` (before D-0444 and the loan habit).
- Summary: `node ../E-0110-…/econ.mjs raw/*.json`.

## Result

Requests profile, seeds 1-4 x 120 (`econ.mjs`, the bench's Contracts Office line):

| | E-0109 (before D-0444) | A: loan habit | B: A + loan fee x3, Supply 8-20 WP, weights 2/2/0.5/1 |
|---|---|---|---|
| office gold a week (share of income) | 27.7 (4%) | 42.2 (5%) | 57.3 (7%) |
| weeks with a deal (of 480) | 71 | 127 | 121 |
| Supply / loan / relic / captive deals | 48 / 2 / 0 / 28 | 66 / 52 / 0 / 37 | 73 / 59 / 0 / 33 |
| quest pay a week | 669 | 714 | 720 |
| rungs by week 120, median | 42 | 43 | 40 |
| idle-gold seed-weeks | 41 (9%) | 49 (10%) | 74 (15%; seed 1 64) |
| currency line, top share by seed | NO: 50 65 59 42 | yes: 40 36 53 58 | NO: 46 41 68 63 |
| pile line (longest) | yes (6) | yes (4) | yes (6) |
| first winter | 0 left, 0 hungry | same | same |

All other pass lines hold in all three. B's seed 1 piled gold to 12,805 in weeks 21-34 while the goal (a Dormitory room) waited on goods the stall did not stock; whether B's larger Supply orders drew down the build materials is not isolated.

The office's ceiling inside the frame: 3 to 5 offers a week; Supply pays 1.5 x the frame value (15 gold a WP; held under the Market's 2 x, E-0086) and needs spare stock beyond 2 weeks of use; a loan pays W(level) x 10 x the fee multiple for one merc-week. Even every offer filled at B's numbers is about 300 gold a week against 700+ from quests, and a fee above about 4 x W x 10 would pay a loaned merc more than an easy quest pays a goer (principle 8).

## Verdict

Keep the habit (D-0445): a sensible player loans a hand from a low slot, and the requests profile passes every line with it. Leave the office numbers: B's gain (15 gold a week) is small against its costs on these seeds. The office stays a side income (5-7%) under both, so "spec into requests" is viable by the pass lines but not a rival to quests; making it one needs bigger orders than the no-arbitrage and quests-pay-more frames allow, a designer question (NOW.md).
