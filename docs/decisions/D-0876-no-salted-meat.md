---
id: D-0876
title: No salted meat; salt stays at tier 3 for cheese
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0874]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0874 point 3 added salted meat (the Kitchen, meat + salt, tier 3, not perishable, a Food need row at tier 3), and dropped salt to tier 3 for it. D-0875 then made cheese from milk + salt. The designer, 2026-11-17, verbatim:

> drop salted meat

## Decision

This amends D-0874; the rest of D-0874 stands. Salted meat is not added: no good, no recipe, no Food row. Salt stays at tier 3 (D-0874 point 1), since cheese (tier 3, D-0875) now needs it.

## Consequences

- Salt's uses: cheese, dye, Seasoning (the Food need's tier 4), the Spa (Hygiene tier 4) and the Pasture's Salt Lick toggle.
- Meat stays perishable with no preserved form.
