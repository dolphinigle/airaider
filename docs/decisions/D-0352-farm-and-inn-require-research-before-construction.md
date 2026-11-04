---
id: D-0352
title: Farm and Inn require research before construction
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: [D-0349]
superseded-by:
evidence: [E-0068]
sources: []
---

## Context

Designer ruling, verbatim:

> should lock FARM and INN behind research though

The preceding zero-starting-wood/one-wood Library idea was cancelled; its values stay unchanged.

## Decision

- Only Dormitory, Work Yard and War Room start built. Library remains unlocked and recommended next.
- Farm and Inn start unresearched. Build the Library, research either for its ordinary Prestige cost, then build it for ordinary goods/gold. Keep their existing tree positions and descendants.
- Building the Inn still includes its Recruiter slot at T1. Ticket reveal/hiring still works without an Inn.
- Keep starting 6 wood and the Library’s current build price.

## Consequences

Update the research source and generated data; both UIs use shared research/build choices. On load, remove the old free unlocks while unused, preserving built buildings, paid research and established descendant branches. The rest of D-0349’s opening remains.
