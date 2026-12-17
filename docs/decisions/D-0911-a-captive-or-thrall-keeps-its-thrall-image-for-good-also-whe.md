---
id: D-0911
title: A captive or thrall keeps its thrall image for good, also when converted to a merc
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0359]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The game picks a unit's art from its race, gender and top skill (`artKey`, D-0327). A captive can be converted into a thrall or a merc (D-0428, `roster/ward.ts`). Without a fixed key, a converted captive would switch from the thrall set (D-0861) to a merc sheet.

## Decision

The designer (2026-11-17, verbatim): "note: captives that get CONVERTED to merc doesnt get heir image changes. images are generated once".

- A captive's or thrall's art key (`<race>-<gender>/thrall-<skill>`, combat skills by class) is fixed on the unit (`Merc.art`) when it is made, and it keeps that image for good, including after converting to a thrall or a merc.
- Mercs keep the live key from race, gender and top skill.

## Consequences

`newMerc` sets `art` for held units, `artKey` returns it first, and `roster.test.ts` checks that a freed unit keeps its key. In the online AI version, an image is generated once per unit and kept the same way.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
