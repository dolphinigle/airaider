---
id: D-1204
title: The hold's stairs are steep railless flights pinned to the walkways; corridors deeper; pillars behind; a flat roof per tier
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-01
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1203]          # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0428]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

On E-0428's page version 3, the designer asked (D-1103 points 838 and 840, verbatim there):
- stairs taller but smaller, with about 20 steps to the next floor, ending in the proper place;
- pillars behind the corridors;
- corridors deep enough to stand on;
- a flat roof;
- no handrails.

## Decision

- **Stairs:**
  - One steep flight per floor change, about 55 degrees and two thirds as wide as it is tall, with many small steps and no handrail.
  - The model draws 12 to 17 steps, not exactly 20.
  - Both places' six tiers come in one 3072x1536 call.
  - The game reads each flight's bottom step and top tread from the picture (`stairanchor.py`; with no rail, the picture's top edge is the top tread).
  - The flight is scaled so its bottom step stands on the lower corridor's walking line and its top tread is level with the upper one, at the floor line minus about an eighth of the room's height.
- **Corridors:**
  - Redrawn with a walking surface seen from a little above, measured at 40-60% of the strip.
  - Drawn about a quarter of the room's height (72 px against a 270 px room), so feet and decoration bases stand mid-way across the walking band.
- **Pillars** stand behind the corridors: drawn first, cut off where the corridor begins, and never shown over a walkway.
- **The flat roof** is painted per tier (six strips, one call). A segment sits over each built room on the top floor, in that room's tier. An empty foundation has no roof.

## Consequences

The per-place art set gains the roof (one call per scenario). The stairs sheet now covers both places in one call.

Haiku reads the composed hold (page version 4) at 7-8 as one game, with walkway depth 5 (it was 3-4). Deeper still would hide more of the rooms' own floors; that is the designer's call.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
