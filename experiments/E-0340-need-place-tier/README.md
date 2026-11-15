---
id: E-0340
title: At which tier a Morale building's worker place opens (D-0760)
date: 2026-11-16
status: done              # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With a Morale building serving at a standing 1 work and no worker place below its opening tier (D-0760), which tier frees the early game without making Morale trivial later?
verdict: Tier 2 for every Morale building, with the auto-player's tier-step habit fixed. The early game is freer (6.15 hands for goods and Prestige in weeks 1-20 against 5.33, 2 leaves against 11), rungs are up (28.0 / 38.3 at 60 / 120 against 23.0 / 36.5), and Morale-walled falls to 9.8%. Tier 3 paid fewer rungs and stalled one seed.
decisions: [D-0760, D-0771]
commit: code/threat-and-needs (on main ba4effd16 with D-0750)
---

## Question

The designer, verbatim: "most morale buildings should start unlocking theri worker slot when you reach tier 2 on them i think. nobody going to assign workers on them at tier 1." then "or rather, figure out what tier it should unlock (balncer work)". Read Morale by week band and the Morale-walled share, the mercs who left, the hands free for goods and Prestige in weeks 1-20, the rungs at 60 / 120, the quests won and the gold. Pick the tier that frees the early game without making Morale trivial, so a worker in a need building is still worth a merc once the place opens.

## Setup

- From `v5/`, AI off, each round under the machine's heavy lock: `bash ../experiments/E-0340-need-place-tier/round.sh <label>`. It runs `bench --seeds 6 --weeks 120 --jobs 3 --dump`, then `read.mjs`.
- `set.sh <tier|base> [standing]` writes `P.base.needPlaceTier` and `P.base.needStanding` before a round. `base` is every place at tier 1 with no standing work: the rule before D-0760.
- The bench dump gained `mh` (workers in Morale buildings' worker Jobs) and `mo` (the mercs' mean Morale) for this read.
- Raw output in `raw/` (gitignored).

## Result

| round | rule | Morale wk 1-20 / 21-40 / 41-80 / 81-120 | at gate wk 1-20 / 81-120 | Morale-walled (mean of seeds) | workers in Morale bldgs wk 1-20 / 81-120 | hands free wk 1-20 (of mercs) | left / deaths | rungs 60 / 120 | quests won | gold 120 (mean) |
|---|---|---|---|---|---|---|---|---|---|---|
| base | places at T1, no standing (before) | 3.6 / 9.2 / 17.9 / 30.5 | 39% / 43% | 16.5% | 1.64 / 5.32 | 5.33 (8.12) | 11 / 0 | 23.0 / 36.5 | 93% | 1,986 |
| t2 | T2, standing 1, old habit | 5.4 / 9.5 / 12.6 / 21.1 | 16% / 70% | 25.3% | 0.15 / 2.17 | 6.96 (8.37) | 0 / 2 | 31.3 / 40.7 | 94% | 1,608 |
| **t2h** | **T2, standing 1, habit fixed (kept)** | 5.2 / 12.5 / 26.2 / 37.4 | 20% / 40% | 9.8% | 0.48 / 5.50 | 6.15 (8.05) | 2 / 4 | 28.0 / 38.3 | 94% | 1,438 |
| t3h | T3, standing 1, habit fixed | 5.5 / 13.1 / 23.3 / 33.5 | 19% / 51% | 15.3% | 0.21 / 4.24 | 6.15 (7.85) | 0 / 2 | 25.2 / 36.2 | 94% | 7,513 (seed 6: 38,427, rungs 25) |

- **Round t2** found an auto-player habit, not a rule problem. Its tier-step score gave an unstaffed need building half (40 against 80), so it never bought tier 2 on one. On seed 2 every Morale building but the Infirmary sat at T1 to week 100. Morale fell behind from week 41 and walled 25% of mercs.
- **The habit fix:** a Morale building below its place tier counts as serving (`cli/policy.ts` nodeScore).
- **Tier 2 vs tier 3:** tier 3 frees the early hands no more than tier 2 (6.15 both), pays fewer rungs, and one seed stalled on a gold pile.

## Verdict

Tier 2 for all six buildings, standing 1 (D-0771). Morale-walled at 9.8% is just under the 10-40% window. If play finds Morale too easy, the next lever is `needStanding` (1 → 0.5), not the tier. Four bench runs in all: the baseline and three candidate rounds.
