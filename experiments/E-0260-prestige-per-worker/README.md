---
id: E-0260
title: Prestige per worker: no division by places, no tier part, no standing base (D-0665, D-0666)
date: 2026-11-15
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With a Prestige building's ◆ = Prestige a point of work x its work + its bonus (no division by places, no tier part, nothing unstaffed; D-0665, D-0666), which buildingPerW (and ladder rung 0, the bonus scale) keep the Prestige pace (first rung week 2-3, rungs 25-30 by 60, 37-40 by 120) and E-0241's other lines?
verdict:                  # one line, filled in when done: the answer
decisions: [D-0665, D-0666]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, 2026-11-15 playtest, verbatim: "the two slots thing sounds broken though. each worker should roughly give the same amount of prestige? armory only having one slot means the other base WP should come from added effectiveness from relic or something? otherwise thats broken right?" / "upgrading prestige buildings give BASE FREE PRESTIGE WITHOUT WORKERS???? thats broken????" / "i thought we agree that prestige buildings should NOT have wp without workers?" (D-0665, D-0666).

The rule as built: a Prestige building's ◆ = `buildingPerW` x its work (the workers' work x its Effectiveness) + its unique bonus (capped at the rest). Gone: the division by the Job's places, the flat 14.5 a tier (`buildingPerTier`), the unstaffed standing base 0.1 (`standingBase`, D-0500) and the per-building "+0.1 base work" tier raise (`PRESTIGE_RAISES`, D-0501). Under the old rule a lone Library Scribe (wp about 1) held 14.5 + 13 = 27.5 and a T4 building's flat part was about 58 whoever worked there; under the new one the same worker holds X x 1, and a late T4 building's ◆ grows with its work only. One X cannot match both ends if the flat tier part was most of the late ◆, so the ladder's rung 0 (`ladder.first`, D-0478) may move with it.

Targets (E-0241's lines): first rung week 2-3 on every seed; rungs 25-30 by week 60, 37-40 by 120; won easy / medium / hard 97-100 / 90-96 / 85-93%; hard's shown odds (bench wk 41-80) 50-62%; gold no pile; no merc leaves.

## Setup

Worktree `code/prestige-per-worker` from main `bed0044f2`, AI off, under the heavy lock. Baseline: `bench --seeds 6 --weeks 120 --jobs 3 --baseline bed0044f2 --dump raw/base-b120.json`. Each round: `bench --seeds 6 --weeks 120 --jobs 3 [--set k=v] --dump raw/<label>-b120.json`, read with E-0241's `summarise.mjs` (won, deaths, left, gold, rungs) and `lines.mjs` (hard's odds wk 41-80, rungs 60 / 120 by seed, first rung by seed). `probe.ts` (this folder): per Prestige building at chosen week-ends its tier, workers, wp, ◆ and parts (run on a `git archive` snapshot of main for the old rule).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
