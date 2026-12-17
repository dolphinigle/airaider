---
id: D-0318
title: v5 Dormitory and Captive Quarters open their own grid of rooms or cells
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0036]            # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0317 put Dormitory rooms and captive cells inside their building, not on the base grid. The designer, 2026-11-01: "yea rooms are like, even you click the dormitory, it opens the \"dormitory map\", which is another GRID with the rooms."

## Decision

- **Clicking the Dormitory opens the dormitory map** (designer): a second grid, one tile per room. A tile shows the room's image, its merc's face and its relic slot (D-0299). Room upgrades add tiles.
- Claude's details:
  - the Captive Quarters works the same way: a grid of cells, each with its captive and its relic slot;
  - room and cell images are made once and reused, like D-0317's: one gpt-image-2 low call at 1024x1024 draws four bedroom variants as a 2x2 sheet, and one more draws four cells (about $0.016 for both); a room keeps its variant;
  - text UI: the Dormitory lists its rooms with each room's merc and relic.

## Consequences

- D-0317 stands; this adds the sub-grid.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
