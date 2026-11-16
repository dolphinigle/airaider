---
id: D-0873
title: Clay is dug at the Work Yard; the Workshop's stone-to-clay recipe goes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Work Yard (Laborer, Athletics) gathers wood, water and sand, the fewest goods of the gatherers. The designer, 2026-11-17, verbatim, in two messages:

> we ideally want one more goods produced by work yard too. any suggestion?

> although in practice wood and water are so valuable its probably enough

Claude agreed it was probably enough and offered one move: clay dug at the Work Yard instead of made from stone at the Workshop. The designer, verbatim:

> ok do that. what is stone used for then?

## Decision

1. **Clay is a raw good gathered at the Work Yard,** beside the sand pit. It stays tier 3, a yield upgrade at the Work Yard's tier 3 (as sand).
2. **The Workshop's clay recipe (stone) goes.** The Workshop keeps pottery (from clay) and salt (from stone).

## Consequences

- Pottery, beer and wine no longer wait on the Mine's stone; clay keeps its place as a tier-3 building material (`P.base.costMaterials`).
- Stone keeps: the tier-2 building material (planks and stone), salt (the Workshop; salt feeds dye and the Hygiene need's Spa), fire essence (the Laboratory, spirits + stone) and the Smithy's Whetstones toggle (tier 4).
- D-0869 (meat and hides only at the Pasture; the Hunter's Lodge renamed the Herbalist Lodge): the designer's later rulings (D-0871, D-0872, this record's talk) keep the Hunter's Lodge by name and add to it. Claude's reading: D-0869 is not wanted and is not built; it is withdrawn in a record when the designer confirms.
