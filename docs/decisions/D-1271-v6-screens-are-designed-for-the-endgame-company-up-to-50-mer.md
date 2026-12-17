---
id: D-1271
title: v6 screens are designed for the endgame company: up to 50 mercs and thralls combined
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The v5 prototype's screens grew with an early-game roster in view: a handful of mercs, a few thralls. Late in a playthrough the company holds far more units, and screens built around the opening (one row a unit, every face at full size, lists that scroll) crowd, scroll or slow down. The designer, while playtesting v5 (2026-12-15), for the v6 design phase.

## Decision

The designer, verbatim: "for v6 make sure to design the uis to fit endgame scenario, e.g., up to 50 merc+thralls combined?"

Every v6 screen that shows units (the roster, the Jobs layer and job slots, the squad picker, housing, the pens, relations, the week report, the paper's cast, any unit picker or drag target) is designed and mocked at the endgame size first: **50 units, mercs and thralls together**, with the early game's few as the easy case. A screen's mock shows both its 5-unit and its 50-unit state.

## Consequences

- v6 UI mocks (the tabbed-artifact rounds, ui-mocks-iterate-in-playtest) carry a 50-unit state; a layout that only works for a handful is rejected at the mock stage.
- It works with the UI rules already standing: the real game's screens never scroll (gamified UI, D-1184's one view), unit faces stay big and readable, no hover-only facts. At 50 that means grouping (by building, job, squad, mercs and thralls), filtering and summarising, not a longer list.
- It joins D-1268's responsiveness budget: 50 units is the size every screen's frame budget and per-unit UI updates are measured at.
- v5 is not reworked for it (the prototype may scroll); the rule binds v6's design.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
