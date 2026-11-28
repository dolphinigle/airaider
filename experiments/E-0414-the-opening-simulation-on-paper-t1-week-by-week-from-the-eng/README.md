---
id: E-0414
title: "The opening simulation on paper: T1 week by week from the engine's rules, the manpower limit +1, the Prestige grace pool"
date: 2026-11-28
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: Written week by week from the engine's own rules (three starters and their dealt skills, whole Librarians, Job skills that grow by work, recruits at Lv 1, the reward check's odds, the linen path, the manpower limit +1, the Prestige grace pool), what does a sensible player's T1 look like on paper, and which of the key table's Lv 1-7 rows, the opening stock and gold and the thresholds does it move?
verdict:
decisions: [D-1144]
commit:
---

## Question

The designer (D-1103 points 610, 612): "yes. paper only. no played run, instead, you should have a "simulation" of what the first few weeks look like. for example, week 1 build library and staff library with work yard, week 2 build inn, week 3 hire and xxx, etc". The old T1 walkthrough (balance.md section 5, `balance:opening`) is one row a level with fractional staff (1.3 Scribes), every hand at the row's merc WP, four mercs at Lv 1-2 against the engine's three starters, and the reward check booked as passed. This pass writes the opening as a plan of weeks read from the engine's rules (pen and paper, principle 4: no played run, no auto-player, no seed run) and re-derives what follows. The squad's week stays as the table has it (R1, D-1100 points 10 and 23, D-1103 point 614): it is production, the Market the player's own gap filler.

## Setup

Paper only: `tools/balance/` in the `/home/irvan/airaider-fix` worktree (branch `paper/opening`), the engine's rules read from code (two read-only fact-finding agents' rule sheets, below), never a played week. The grace pool is built in the engine by a builder agent (branch `build/grace`).

## Running log (for a continuation agent)

- Start: main 57bdc40af, `--check` clean. E-0414 / D-1144 numbered past fix/inline's E-0413 / D-1141-1142 (dropped, never on main).
- Agents: the grace-pool builder (own worktree, `build/grace`); two engine-rule readers (economy; people).

## Result

## Verdict
