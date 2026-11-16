---
id: D-0875
title: Cheese is made from milk and salt
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0874 dropped salt to tier 3. The designer asked why; Claude answered that salted meat is a mid-game winter good and salt a one-step good cut from stone. The designer, 2026-11-17, verbatim:

> ok sounds god. cheese should be milk + salt then. any other thing that can use salt?

## Decision

Cheese (the Kitchen, tier 3) is made from **milk + salt**, replacing milk alone. One recipe, so one tile pick.

## Consequences

- Cheese (the Food need's tier 3, feasts, sweets, the Keep's tier 4) now waits on salt at the Workshop's tier 3, and so on stone from the Mine.
- Salt's weekly draw grows: cheese, salted meat, dye, Seasoning, the Spa, the Salt Lick. The balancer checks it is not a wall on the goods bench.
- Built with the goods build (D-0871 to D-0874).
