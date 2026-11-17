---
id: D-0712
title: The Wanted notice's price: the named skill comes at its minimum star
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0939            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0290]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inn's Wanted notice (D-0669, D-0690) reads the odds 2 rows lower, which E-0270 and E-0290 found almost free, and a gain for skills with a high minimum star. The balancer computed three prices (E-0290): A, 4 rows lower (almost no change); B, the named skill comes at exactly its minimum star (-0.15 to -0.3 of a star on common skills, a real price on Doctor); C, one fewer other skill. The balancer and the coordinator picked B and proposed taking 3★-minimum skills (Alchemy) off the notice. The designer, verbatim: "the wanted is ifne." (the coordinator's reading: the proposal is fine).

## Decision

Option B: while a skill is named, the recruit's named skill comes at exactly its minimum star (the deal cannot raise it); the 2-row penalty stays. Skills whose minimum star is 3★ or more cannot be named. Built after the preload builder merges (both touch the recruit code).

## Consequences

- The Inn screen's odds lines say it in the open.
- If the designer meant "the notice is fine as it is", this record is withdrawn before it is built.
