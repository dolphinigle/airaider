---
id: D-1081
title: "The manpower limit starts at 5 and reaches 8 early (by week 6), then follows the company's row: a carrot ahead of the company"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: [D-1073]
amends: [D-0815]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "game should start with 5 manpower, and unlock 8 early. the prestige to unlock 8 manpower was too late. then after 8 you can slow down.", "early on, having large manpower doesnt help, you are starved for rss anyways, so its a good carrot to dangle".

1. **A limit row apart from the company's** (designer; the shape Claude's): `MANPOWER_LIMIT` { 1: 5, 2: 6, 3: 7, 4: 8 }; the rungs give the larger of it and `MANPOWER` (the company's size, the economy's row, unchanged). 8 by Lv 4 is Claude's reading of "early".
2. On paper: the limit starts at 5; rung 0 (week 3, held 20) raises it to 7, rung 1 (week 6) to 8; then 10 by week 30, 18 by week 120, 34 at the end.

## Consequences

- `prestige.manpower.base` 5; the rung table re-derived; `--check` clean; WP golden regenerated. Supersedes D-1073's 4.
