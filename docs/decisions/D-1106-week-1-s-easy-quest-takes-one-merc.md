---
id: D-1106
title: "Week 1's easy quest takes one merc; the easy squad is 2 from the second fighter's Lv 2"
status: accepted
date: 2026-11-23
decided-by: designer
supersedes: []
amends: [D-1105]
superseded-by:
evidence: []
sources: []
---

## Context

D-1105 ruled "easy always 2", while the paper (balance.md R9) kept a Lv 1 squad of 1 and the engine kept its first step (`P.quest.squadSize`: the easy squad is 1 until a 2nd fighter reaches Lv 2). balance.md section 6 point 4 asked which holds.

## Decision

The designer, verbatim (2026-11-23): "week 1 easy quest still take 1 merc". So the first week's easy quest takes one merc; the easy squad is 2 from then on (once a 2nd fighter reaches Lv 2), and medium and harder stay exactly 3 (D-1105).

## Consequences

- Nothing in the paper or the engine changes: R9's Lv 1 squad of 1 and the engine's `squadSize` step already do this. R9's status line loses "Claude's, pending section 6 point 4".
- balance.md section 6 point 4 is closed; the old point 5 (a medium+ card dealt while fewer than three mercs can go) becomes point 4, still open.
