---
id: D-1226
title: The Entrance's tier by the Prestige ladder's step rungs
status: accepted
date: 2026-12-02
decided-by: designer      # the ladder as the source is the designer's (D-1103 point 895); the five step points are Claude's reading of the table
supersedes: []
amends: [D-1225]
superseded-by:
evidence: []
sources: [design/balance.md]
---

## Context

D-1225 gave the fort's Entrance (the homecoming backdrop and the decorative gatehouse) the War Room's art tier. The designer, verbatim: "instead of basing entrance tier on war room tier, base it on prestige ladder instead. use the core balancing table to find the step points" (D-1103 point 895).

## Decision

**The Entrance's art tier (1-6) is 1, plus one for each step rung the company has paid** (`P.hold.entranceRungs`, `entranceTier` in web/hold/art.ts). It counts the rungs paid, so the tier never falls back when Prestige dips.

**The five step points** are Claude's reading of the Core Balancing Table (`tools/balance` derive: the rows' Prestige held, linear between the levels' reach). The four tiers' openings, then T4's upper half and the cap, give the six art tiers. Each step's rung is the first ladder rung priced at or over the Prestige held there.

| Entrance tier | The table's point | Level | Week | Prestige held | Rung (its price) |
|---|---|---|---|---|---|
| 1 | the start | Lv 1 | 0 | 0 | none |
| 2 | T2 opens | Lv 7 | 48 | 113.8 | 16 (120) |
| 3 | T3 opens | Lv 12 | 154 | 549.9 | 51 (559) |
| 4 | T4 opens | Lv 17 | 350 | 1911.2 | 116 (1916) |
| 5 | T4.5 (T4's upper half) | Lv 18.97 | 431 | 3099.1 | 169 (3110) |
| 6 | the cap | Lv 21 | 752 | 4725.7 | 250 (4730) |

## Consequences

- The War Room no longer sets the Entrance's tier.
- The rungs are pinned in params. A balance pass that moves the rungs or the table re-derives them by the same reading.
- **Tests:**
  - `test/hold-scene.test.ts` and `test/present.test.ts` check the tier at rungs 0, 17, 52, 169, 170 and past the cap.
  - The full suite passed: 1,366 passed and 63 skipped, typecheck clean.

**Replaced (2026-12-20, D-1103 point 1828):** the Entrance's tier is the Gate building's own tier. `P.hold.entranceRungs` is gone.
