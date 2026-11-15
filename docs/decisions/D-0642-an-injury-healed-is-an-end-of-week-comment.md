---
id: D-0642
title: An injury healed is an end-of-week comment
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-15 playtest, verbatim: "how to recover from injury? (injury recovery should be a comment)". An injury heals in the Infirmary (a Patient heals a share of it a week, a Doctor adds to it; D-0305), and the report said so only as a plain line.

## Decision

An injury healed this week is one of the week's notes (D-0600): kind `healed`, said by the healed merc, the reason "recovered from a <injury>", rank 72 (below a Prestige rung, above a find), a green bubble (D-0638). Not raised when the same merc was hurt again that week. Five plain stock lines for AI off.

The rank and the lines are Claude's.

## Consequences

- Flavor only: no rule, no save shape, no golden change.
