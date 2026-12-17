---
id: D-0817
title: "Human mercs carry one of the four peoples again: northern, western, eastern, southern"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]; this record restores D-0107 and D-0108 (see Context)
---

## Context

The designer ruled on 2026-10-23, for v4 (D-0107, restated in D-0108): "races: wolfkin, catfolk, elf, dragonkin, human (should have races too like northerner, eastern, western, southern which maps roughly to scandinavian, european, japanese, and african)". D-0108 recorded it as four human peoples, flavor only (look and naming; no fixed stat shifts, which on real-world-flavored peoples would read as stereotypes). v5's merc rules (D-0298) list race as plain "human"; the peoples survive only as the four human-linked relic Styles of D-0299 (Rustic for northern, Medieval for western, Japanese for eastern, Tropical for southern), and a human's room wants any of the four at random. No record removed the peoples: they were not carried over. The designer, 2026-11-16, verbatim:

> for human races, i thought we decided some time ago to divide the "human" into distinct races? eg northern humans, etc? how come its not making it into the game?

## Decision

The four human peoples are in v5 (designer's ruling of 2026-10-23, restored). Claude's fitting, kept small:

1. **A human merc, captive or thrall is dealt one people** when rolled: northern, western, eastern, southern, evenly.
2. **Flavor only**: no stat shift, no rule reads it except the Style link below (D-0108).
3. **Shown** wherever the race is shown, as one phrase ("Northern human"), in both UIs.
4. **The recruit's AI call** receives it in the race word it already has ("northern human"), with the look and naming it stands for (Scandinavian, medieval European, Japanese, African), so the name, bio and look follow; no new field. Engine-dealt stand-in names follow the people where the name lists allow.
5. **A human's linked Style is its people's**: northern Rustic, western Medieval, eastern Japanese, southern Tropical (D-0299's links), in place of a random one of the four.

## Consequences

- The recruit roll changes (one more draw for a human): the reference run is re-based; a new game is needed.
- Unit art is made by race in another session's work: that session is told humans now carry a people; no art changes here.
- Touches `v5/src/engine/data/content.ts` (races, style links), `engine/roster` (the roll), the recruit prompt in `engine/text`, both UIs' merc card, `docs/design/mercs.md`.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
