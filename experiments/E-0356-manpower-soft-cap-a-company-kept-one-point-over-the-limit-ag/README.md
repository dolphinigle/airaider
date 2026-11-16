---
id: E-0356
title: Manpower soft cap: a company kept one point over the limit against one at it
date: 2026-11-16
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the soft manpower cap (D-0839, D-0840) and a thrall at 0.5 (D-0843), is a company the auto-player keeps one point over the limit all game clearly worse than one kept at it, on every golden seed at weeks 20 and 60, at overLevels 3?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

D-0839 (designer): the penalty "must be sufficiently heavy to disinsencitive alsways exceeding it". D-0840 put the penalty on the
level Morale (Terror) supports, ceil(points over x `P.prestige.manpower.overLevels`) levels fewer, start 3, and asked the builder for one
comparison to set the number. If the one-over company wins as many quests, holds as much gold and climbs as many Prestige rungs as the
one at the limit on any seed, 3 is too light (try 4, 5); if the one-over company collapses (wiped, stuck, no quest won), it is too heavy.

## Setup

Branch `code/manpower-soft-cap` at ee33fc272 (the soft cap, `P.base.thrallHousing` 0.5 per D-0843, D-0845's mercs-only Jobs). `compare.ts`
(this folder) plays the auto-player on the golden seeds 1-6 for 60 weeks twice: its manpower line at the limit (`HABITS.overManpower` 0,
the shipped player: it never goes over by choice) and one point over (1: it hires and upgrades up to one point past the limit, all
game). Per seed at weeks 20 and 60 it prints quests won (and hard ones), the gold the quests paid so far, gold held, the mercs' mean
working level (their level held to what Morale supports after the overage) and mean level, Prestige rungs paid, manpower used / limit,
the levels lost then, and the weeks spent over so far. Run from `v5/`, inside the heavy lock:
`npx tsx ../experiments/E-0356-*/compare.ts --weeks 60 [--set prestige.manpower.overLevels=4] --json raw/olN.json`. The same switch
works for the bench: `AIRAIDER_OVER_MANPOWER=1 npm run -s cli -- bench --seeds 6 --weeks 60`. Three runs: overLevels 3, 4, 5.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
