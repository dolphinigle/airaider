---
id: D-1205
title: The hold's layers back to front: rooms, workers, pillars, corridors, roof, stairs, walkers, decorations
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-01
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1195, D-1204]  # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0428]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

On E-0428's page version 4, the designer noted three things (D-1103 points 841-842, verbatim there):
- the decorations stand in front of where the sprites walk, so they belong further to the front;
- the floor separator was too big and covered room names;
- the roof didn't read as a roof.

The designer also asked for the merc sprites in the slice.

## Decision

- **The hold's layers, back to front** (D-1195's three layers made exact):
  1. rooms;
  2. workers at their posts, standing on the room's own floor just above the corridor;
  3. pillars;
  4. corridors;
  5. the roof;
  6. stairs;
  7. walkers, on the corridors' walking line or on a stair;
  8. decorations.
- **Lines on a corridor** (as fractions of a 270-unit room): the corridor runs from 48 above the floor line to 12 below it.
  - Walkers' feet sit 32 above the floor line, and a stair flight runs between those lines.
  - Decorations stand at the corridor's front edge, 16 above the floor line, in front of the walkers.
  - The overhang into the room below is 12 (it was 20), and the name plates sit 18 down, so nothing covers a room's name.
- **Sprite scale:** a merc's frame is about half a room's height (140 of 270). The game's own sprites are used: work poses at posts, rest in the Dormitory, walk on corridors and stairs.
- **The roof is a roofline:** a jutting cornice along the bottom with a parapet or balustrade above, open between balusters, per tier (one 3072x1536 call).

## Consequences

When the hold is built in v5, its renderer follows this order and these lines. Haiku on page version 5: workers on the room floor, walkers on the walkway, the climber on the stair, the labels clear, the roof reads as a roof 6-7, one game 8.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
