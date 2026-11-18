---
id: D-0895
title: Raw meat leaves the Food need; a roast (meat + salt + herbs) fills its tier 4
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0891]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0891 moved meat (tier 3) to the Food need's tier 3. The Food need's tier 4 had sweets, feast and an open slot. The designer, 2026-11-17, verbatim, in two messages:

> remove meat from T3 food. add a new recipe for T4 meat recipe.

> meat + salt + ?

## Decision

This amends D-0891 point 2.

1. **Food tier 3** is meal, bread and cheese; raw meat has no Food row.
2. **Roast,** a new good made at the Kitchen, tier 4, perishable: **meat + salt + herbs** (Claude's third input: a herb-crusted roast; the alternatives offered were mushrooms or oil). A Kitchen yield upgrade at tier 4.
3. **Food tier 4** is sweets, feast and **roast**.

## Consequences

- Meat reaches the Food need only cooked: in the meal (tier 3) and the roast (tier 4). Salt feeds bread, cheese, dye and the roast and is a Morale row only in Hygiene (D-0886).
- Every Morale tier is now full; no open slot is left except Hygiene tier 3's third row, which the designer has not asked for.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
