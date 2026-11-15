---
id: E-0240
title: Contracts Office by tier, no tier-1 seed, quest fights 2 / 2 / 3: balance lines against main
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With D-0644 built (the Contracts Office by tier, no seed for a tier-1 good's yield, quests 2 / 2 / 3 fights), do E-0220's balance lines (won by difficulty, hard's shown odds, fight seconds, rungs, gold, deaths) still hold, and which few numbers bring back the ones that miss?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0644 (accepted, the designer's playtest notes) changes three things at once: the Contracts Office opens at the tier-1 price with one small Supply a week and grows by tier (`P.contracts.byTier`), a tier-1 good's yield takes no seed (`P.base.seedFromTier` 2), and quests are easy 2 fights + 1 check, medium 2 + 2, hard 3 + 1 (`P.quest.length`; was 3 + 1, 2 + 2, 2 + 1: medium already had two fights, so the change the designer asked for lands on easy and hard). D-0645: the numbers are starting points, the balancer has the final say. Targets are E-0220's: won easy / medium / hard 97-100 / 90-96 / 85-93%, hard's shown odds 50-62% (bench weeks 41-80), a normal fight 10-18 s and a boss fight 16-26 s, rungs about 25-30 by week 60 and 37-40 by 120, the first rung in week 2-3, no gold pile, every pass line. A miss is fixed with as few numbers as possible (the enemy budget by difficulty first).

## Setup

E-0220's scripts, copied here (`games.ts`, `summarise.mjs`, `round.sh` with its paths renamed). Baseline: the branch's base commit `6807ede28` exported with `git archive` to the scratchpad and run there with the same scripts; the change: worktree `code/contracts-water-quests`. A round is `bash ../experiments/E-0240-*/round.sh <label> all [--set k=v]` from `v5/` under the heavy lock: `games.ts` seeds 1-12 x 60 (g60), seeds 1-6 x 120 (g120), `bench --quick`, `bench --seeds 6 --weeks 120` with the summary (b120). AI off. Raw output in `raw/` (gitignored).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
