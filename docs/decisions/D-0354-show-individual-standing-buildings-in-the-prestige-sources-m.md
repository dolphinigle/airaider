---
id: D-0354
title: Show individual standing buildings in the Prestige sources menu
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0070]
sources: []
---

## Context

Designer feedback, verbatim:

> should have an ever more precise one, e.g., "buildings standing" which buildings?

## Decision

Expand Prestige source groups into named contributions: each standing building, enabled upgrade and placed relic. Prestige buildings also show their tier/effectiveness, Job work and unique bonus portions. Keep current and expected amounts. Buildings standing opens expanded by default; other groups can be expanded. CLI shows the same itemization.

## Consequences

Capture details at the same recount as the held source totals, so newly built rooms do not get attributed to the previous recount. Older saves can immediately show precise expected details; recover current standing-building details only when all current buildings fit the stored total, otherwise show unavailable current detail until recount. Economic formulas are unchanged.
