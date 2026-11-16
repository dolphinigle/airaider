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

Exactly what was run, so someone else could rerun it: the build, scripts in this folder, prompts, models, seeds, sample size, judges.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
