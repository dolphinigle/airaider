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

### Rounds (bench 6 x 120)

| round | change | won e / m / h | hard odds wk 41-80 | rungs 60 by seed (mean) | rungs 120 by seed (mean) | first rung wk by seed | gold 120 mean | left | Prestige walls (share of blocked wk) by seed |
|---|---|---|---|---|---|---|---|---|---|
| base | main bed0044f2 (old rule) | 98 / 95 / 93 | 55.5% | 28,29,27,22,30,29 (27.5) | 38,38,39,38,40,45 (39.7) | 2,2,2,2,2,2 | 2,641 | 0 | 3 12 11 11 8 10% |
| r1 | new rule, buildingPerW 26, ladder.first 30; policy: a second Prestige place 55 (80 on a Prestige wall; was 40), a Prestige tier step 50 / 15 unstaffed (was 55 / 20), neededPrestige's unstaffed worth one worker's | 96 / 94 / 90 | **36.0%** | 23,30,15,13,21,25 (21.2) | 38,41,20,34,35,37 (34.2) | 2,3,3,4,2,4 | 1,830 | 2 | 41 26 51 46 31 22% |
| r2 | r1 + buildingPerW 34, ladder.first 40 | 99 / 92 / 90 | 46.6% | 29,**14,9**,33,30,31 (24.3) | 41,**19,26**,42,42,44 (35.7) | 3,3,3,4,2,4 | 3,105 | **8** | 10 51 40 7 6 8% |

r1: one-place buildings (most of them) lose the whole flat 14.5 a tier, so the early base holds less: seeds stay at 1 rung for weeks 5-10 (base 4-10) and seed 3 stalls at 15 rungs from week 27 to 110. r2's healthy seeds (1, 4, 5, 6) sit a little over the pace (rungs 29-33 / 41-44); seeds 2 and 3 fall into a Prestige trap (`trace.ts --seed 2`): rung 0 is paid by the Library alone in week 3, so the auto-player's ladder push (`HABITS.ladderPushRungs` 1) stops before the second Prestige building is built; with no spare hand its build is cut 40 points, so it waits to week 20; Prestige held runs at in use, Dormitory rooms are switched off over and over, the roster stays at 7-9 mercs and the Prestige buildings' workers go on the squad (0 ◆ that week). The old rule hid this: the second Prestige building was built unstaffed in week 2 for its standing sliver while the push still ran. With the push at 3 rungs (`trace.ts --seed 2`, buildingPerW 31): the Garden in week 9, 14 mercs by week 25, no room switched off.



## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
