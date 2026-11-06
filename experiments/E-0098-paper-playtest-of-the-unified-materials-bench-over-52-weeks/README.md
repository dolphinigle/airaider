---
id: E-0098
title: Paper playtest of the unified materials bench over 52 weeks
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: playtest                 # sim | playtest | lab | judge | research
question: Played week by week (4 dealt orders, a stock fed by quest drops and a Market, rerolls, labour), does the unified materials bench (D-0403) stay playable, profitable and varied, or does it starve, saturate or collapse into one obvious move?
verdict: Playable and economically stable, but under strict caps the exact-sum puzzle, Superb and rerolls barely matter and stages 2-3 offer about one real choice a week; soft caps, a bigger shelf and Market, and one stock-built order fix most of it. Fun is for the designer to judge in the mock. # one line, filled in when done: the answer
decisions: [D-0403]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer likes the unified bench and ruled that an order board that is mostly unfillable is fine (3-4 orders a week, one fillable is enough) and asked for a pen-and-paper mock to see if it works in the game. Result changes our minds if: no fillable order in many weeks, stock starves or saturates, one policy dominates, rerolls never matter, or the weekly decisions are trivial.

## Setup

`node play.mjs [seeds]` and `CFG='{...}' node play.mjs 12`. A greedy player plays 52 weeks per stage: 4 dealt orders (random targets from 2-4 random Materials, half carry a bonus star ask), stock fed by 5-6 quest drops, a Market of 6-10 offers (buy up to 2-3), shelf 16-24 (overflow sold at 40%), bench actions 6/7/8 (a craft or a reroll costs 1), Recast costs 6g. Pay = 10 x points x band (0.5/1.0/1.6) x 1.25 if bonus met. `bench-mock.html` is the playable version (artifact), headless-tested. Illustrative numbers.

## Result

Baseline (strict caps: off 1 caps Good, off 2 caps Fair; shelf 16; Market 6; 12 seeds), stages 1/2/3:

| | stage 1 | stage 2 | stage 3 |
|---|---|---|---|
| weeks with a fillable order from stock | 98% | 93% | 86% |
| crafts a week / gold a week | 2.0 / 92 | 2.2 / 85 | 1.9 / 113 |
| Fair / Good / Superb | 37/56/8 | 56/41/3 | 66/31/2 |
| exact / off 1 / off 2 | 12/54/33 | 6/42/53 | 4/32/65 |
| Good+ options a week | 3 | 1 | 1 |
| rerolls that raised the band | 3% | 2% | 2% |
| shelf average, weeks under 4 | 11, 0% | 11, 0% | 11, 0% |

Variants (stages 1/2/3): soft caps (off 1 can be Superb, off 2 caps Good) give Superb 20/15/9%, rerolls raising the band 11-13%, exact only 3/3/1%. One stock-built order of four gives exact 18/15/11%. Half stock-built orders drained the shelf (22% of stage 2 weeks under 4 Materials). Shelf 24 plus Market 10 and 3 buys give Good+ options 6/2/2 a week (10/5/4 with soft caps). Hone (60% +1 star) behaved like Recast.

What held: no starvation, no saturation, steady income, buying from the Market is used about once a week, bonus asks are met about 60% of the time. What is thin: under strict caps exactness is rare (4-13%), Superb is almost out of reach (2-8%), rerolls change a band in 2-3% of uses (so the reroll currency has no pull), and stages 2-3 offer about one real choice a week, so the greedy move is obvious. Exact and Superb pull against each other: hard caps make exactness matter but starve Superb; soft caps free Superb but make exactness irrelevant.

### Addendum: the KISS bench (designer, 2026-11-06)

One element per Material (amount 1-3), requests of 1-2 elements, exact sums, up to 3 picks (`node simple.mjs`, 3000 weeks per row). Random request exactly fillable from stock: 14% at stock 8, 28% at 12, 42% at 16, 56% at 20, 65% at 24. A week of 3 random orders plus 1 built from stock has at least one fillable order 89/97/99/100% of the time, with 1.3/1.8/2.2/2.6 fillable orders. Orders that have two or more exact sets: 15/28/42/55/65%, and those sets differ by 0.7-1.2 stars on average, so the star choice is real. No near bands are needed any more. `bench-mock.html` was rewritten to these rules.

## Verdict

The bench runs and its economy is stable, but a simulation cannot say whether it is fun. The indicators of fun are weak under strict caps and improve with soft caps plus a flawless bonus for exact sums, a shelf of about 24, a Market of about 10, and one stock-built order a week. The designer judges fun by playing `bench-mock.html` (Fun/Fine/Chore per week). Feeds D-0403.

## Next

Optional. The follow-up it suggests.
