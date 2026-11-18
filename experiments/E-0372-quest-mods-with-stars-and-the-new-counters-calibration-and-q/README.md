---
id: E-0372
title: Quest mods with stars and the new counters: calibration and quick bench
date: 2026-11-18
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With the starred mods (D-1000, D-1001), the Melee poisons and Spirit blessings (D-1003) and the War Room ladder (D-1006), do the quest odds land near the artifact v18 section 8 targets as a first fit, and does the economy hold against main?
verdict:                  # one line, filled in when done: the answer
decisions: [D-1000, D-1001, D-1002, D-1003, D-1005, D-1006]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The build of the mod and counter redesign (D-1000 to D-1006) on top of the quest rework (D-0991, D-0997, D-0998). The targets
(artifact v18 section 8, won: empty / basics / wrong counters / right counters / right + matched squad): easy ~95 / 97; medium
~50 / 80 / 80 / 85 / 92 with about 2 mercs in 3 injured empty and 1 in 4 with basics; hard ~10 / 20 / 30 / 70 / 85; nightmare
~0 / 5 / 15 / 45 / 75 (~20 right without the softener). This is the shape, a first fit: the full rebalance is the next agent's. What
would change our minds: if the right counters lift no more than the basics (the counters would not be the hard quest's answer), or if
the quick bench stalls.

## Setup

Branch `code/quest-mods` from main e3158c0a1, worktree `/home/irvan/airaider-mods`. Heavy steps under the shared heavy lock, `--jobs 2`.

- **Instrument:** `v5/scripts/item-calib.ts` (extended): every Arsenal unlock and every item good stocked, the War Room at tier 4;
  the five columns on the auto-player's squad (empty; basics = its best T1/T2 pack; wrong = each merc a T3 item that counters and
  helps nothing on the card; right = its full pack, price gate off, and right without the T4 softener; matched = the best of the top
  five fighters' squads, each with its own pack), and the share of the squad injured a run (empty, basics).
- **States:** seeds 1-4 at weeks 30, 60, 100, auto-played on main for E-0371 (scratchpad `s?-w*.json`), 6 boards a state.
- **Bench:** `bench --seeds 2 --weeks 120 --jobs 2` on this tree and `--baseline e3158c0a1`.

## Result

(running)

## Verdict

(running)
