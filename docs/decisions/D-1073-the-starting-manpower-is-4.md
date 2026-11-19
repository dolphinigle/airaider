---
id: D-1073
title: "The starting manpower is 4 (the key table's Lv 1 row 3 -> 4): three starters and room for one hire"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1046]
superseded-by:
evidence: []
sources: []
---

## Context

The manpower row was 3 / 4 / 5 / 6 / 7 / 8 at Lv 1-6 (D-1046); the starting limit is the Lv 1 row (`prestige.manpower.base`), so with three starters the first hire went over the limit until the first ladder rung.

## Decision

The designer, verbatim (2026-11-20): "the initial manpower should be 4 i think?"

1. `MANPOWER` Lv 1 is 4 (Lv 2 stays 4): the starting limit is 4, the three starters (`STARTERS` 3) leave room for one hire.

## Consequences

- Re-derived and applied: `prestige.manpower.base` 4; the first ladder rung adds no manpower (the limit is already the Lv 2 row's); the opening stock vegetables 8.65, water 7.21, wood 10.04 (was 7.75 / 7.08 / 10.3); `--check` clean; WP golden regenerated.
