---
id: E-0376
title: Balance pass 1 on the key table: step 1 fast (derive, engine changes, write), step 2 overnight (simulate, one bench)
date: 2026-11-19
status: running
type: sim
question: Do the numbers derived from the key table (balance.md section 0) make a game that is playable from a new game, and after the overnight step, one that holds its targets in a fast simulation through tier 4?
verdict:
decisions: []
commit:
---

## Question

The designer handed balance pass 1 to this session (2026-11-19), verbatim: "go ahead and do balancing. do it in two steps. the first step should be fast, just to get game balance to a playable state so i can playtest. then you can run a second potentially longer one (with simulations, and ONE bench run if needed, where it can fix the simulation properly, etc) overnight."

The brief is `docs/design/balance.md` section 0. The method is to derive every number from the key table (`tools/balance-table.mjs`) and to tune tunables only.

What would change our minds: a derived number that cannot be written into the game without breaking a row of the key table (a missing formula), or a new game that stalls in its first weeks on the derived numbers.

## Setup

**Step 1, fast (to a playtest):**
- **The balancer** (branch `code/balance-2`, `/home/irvan/airaider-bal2`): extends `tools/balance-table.mjs` to derive the rest (handover step 1), tunes on paper (step 2), then writes the numbers into `params.ts` and the data (step 3).
- **Engine builder A** (branch `code/balance-2a`, `/home/irvan/airaider-bal2a`): D-1019 (quest budget, the office's side incomes, stars retired), D-1025 (Market markup), D-1027 and D-1028 (ladder prizes), the ladder as an outside bonus, a gold value on every consumable in both UIs.
- **Engine builder B** (branch `code/balance-2b`, `/home/irvan/airaider-bal2b`): D-1022 (relics), D-1023 and D-1024 (toggle steps, the draw on base WP), D-1026 (the six toggles), a T1 tier step, gold levels in T4 only.
- Both builder branches merge into `code/balance-2`; then the suite under the heavy lock, a short text-UI run of a new game, and the merge to main through `airaider-fix`.
- No bench in step 1. All agents on Fable (the designer's 2026-11-19 override in AGENTS.md).

**Step 2, overnight:** the fast simulation rebuilt on the key table (20+ rounds), combat odds against the one quest table, E-0372's open misses, at most one bench.

## Result

## Verdict

## Next
