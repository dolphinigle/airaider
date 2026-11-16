---
id: D-0797
title: The first Material is guaranteed when the Smithy is built; Materials stay rare
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Materials drop only once the Smithy stands and are one Unknown in about 26 (`P.quest.unknownKinds.material` 2 against recruit 30 and captive 20): 2 to 3 per 100 weeks. A player can build the Smithy and not see the forge used for a long time; the designer had not forged once in the playtest and took the forge for dropped. Asked whether to raise the odds or guarantee a first Material soon after the Smithy, the designer answered, 2026-11-16, verbatim:

> guarantee first material after smithy is good. Materials rare is correct.

## Decision

1. **The first Material is guaranteed** (designer). **Materials stay rare** (designer): `P.quest.unknownKinds.material` does not move.
2. **How (Claude's fitting):** when the Smithy is built, one Material Unknown joins the player's Unknowns, with a line in the build's news naming it. It is dealt as any Material ticket is (the plain star row, the roster's median level, its own leans); one number, `P.roster.smithyMaterial` (1), says how many. A Smithy built again after being lost gives nothing: once a game.

## Consequences

- The forge is usable the week the Smithy stands, so the player meets it when they unlock it; every later Material is the rare find of D-0426.
- Both UIs: the build's news line; the Unknowns list shows the ticket as any other.
- The dice order changes on the Smithy's build week: the reference run is re-based with D-0795's.
- Touches `v5/src/engine/base` (the build), `v5/src/engine/roster`, `params.ts`, `docs/design/forge.md` rule 1, `docs/design/quests.md`.

## Options considered

- A guaranteed Material drop on the next quest board: teaches where Materials come from, but the player may skip that quest, so the guarantee needs a flag that outlives boards; more rule for the same end.
