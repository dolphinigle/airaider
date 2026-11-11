---
id: E-0192
title: An out-of-stock item leaves the basket (the empty-item trap) and the auto-player's Food/Drink untick habit is deleted
date: 2026-11-11
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With an item whose good has none in stock leaving the basket (its share going to the need's other goods, D-0531) and the auto-player's last Food/Drink untick habit deleted, do tuning seeds 1-8 and held-out 111-118 x 120 (AI off, fedShare 0.5) keep 0 Food/Drink leaves, near-0 hungry merc-weeks after week 12, a first winter with 0 hungry/thirsty, the opening Food stock clock, and rungs at week 120 within 10% of main on at least 6 of 8 seeds per set?
verdict:
decisions: [D-0531]
commit: code/empty-item (from main 48864147)
---

## Question

D-0510 kept one auto-player habit because of an engine trap: a need's item whose goods are all out of stock stayed in every merc's basket and kept its share, so a Mess Hall serving vegetables, fruit, meal and bread with only vegetables in stock fed every merc 25% of its Food (E-0164 round 1 lost 249 mercs without the habit). The habit (`wantedAccess` in `v5/src/cli/policy.ts`) unticked such a good for every merc, a chore a human does merc by merc. D-0531 moves it into the engine: an out item leaves the basket for the week, so the need is served by what is in stock, and the habit is deleted.

Changes my mind: any Food or Drink leave; whole-roster hungry weeks after week 12; hungry or thirsty merc-weeks in weeks 1-12; the Food stock at the first winter's start moving on any seed; rungs at week 120 outside 10% of main on 3+ seeds of a set; a crash, STUCK or NaN.

## Setup

`run.sh`, serial under the heavy-process lock, AI off (bench default), no `--set` (fedShare 0.5, D-0530), `--dump` on every run:
- **new:** this branch (engine rule in `week.ts` `shareOut`; the Food/Drink branch of `wantedAccess` deleted), seeds 1-8 and 111-118 x 120.
- **base:** main 48864147 (E-0189's code with fedShare 0.5), `git archive 48864147 v5` into the scratchpad, the same seeds.
- `summarize.mjs <tag> <baseline>` (E-0189's, the baseline an argument) reads the dumps; leaves and the Food stock at each winter's start come from the bench's seed lines (`raw/*.txt`).
- `golden-check.mts`: the first week whose WP golden snapshot differs on seeds 1-6 x 60, and what differs there.

## Result

## Verdict

## Next
