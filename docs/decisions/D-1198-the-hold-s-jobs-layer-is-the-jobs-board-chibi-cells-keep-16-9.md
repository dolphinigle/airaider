---
id: D-1198
title: The hold's Jobs layer is the jobs board laid onto the rooms; the company list is a universal stand-in for now; chibi mode keeps 16:9 cells with corridors and stairs flat and no decorations
status: accepted
date: 2026-12-01
decided-by: designer      # the Jobs layer model, the universal company list and one implementer are the designer's (D-1103 point 825); the chibi cell shape and what it keeps are Claude's proposal (E-0426 round 8), for the designer's read
supersedes: []
amends: [D-1197]
superseded-by:
evidence: [E-0426, E-0427]
sources: []
---

## Context

The designer, D-1103 point 825 (verbatim there): the company list is always there, as in the current game, and its final form is a universal list designed later, maybe cards along the bottom as in Sultan's Game. The jobs board is done (E-0427 v6) and becomes the model for the hold's Jobs layer. Claude implements both screens. The designer also asked whether chibi rooms stay 16:9 or turn square, and whether corridors, stairs and decorations stay in chibi mode.

## Decision

- **The hold's Jobs layer is the jobs board on the rooms.** Each room carries the board's card: the dark wash, name and tier, skill icon, one number (work, a need, Prestige or control), goods, and the workers' faces in seats with level badges (amber at the cap). The room's sprites give way to the card in this layer; walkers still walk.
- **One model for both screens:**
  - pick a face up by click or drag;
  - rooms light green where the merc fits, gold for the best, the rest dim;
  - a lit seat shows "+work" and the number "→ total";
  - the board's refusals ("has no Cooking", "is full", "on the way");
  - on a one-place room the worker there goes idle.

  The right panel is the board's: the company, a unit's detail with where they fit, or a room's page with works here and who fits.
- **The company list shows in every layer**, as today's tray does. In the mock it is the board's list, a stand-in until the universal list is designed.
- **Chibi mode** (Claude's proposal):
  - each room keeps its 16:9 cell, so nothing moves when the mode switches, as Civilization keeps one map for both views;
  - the square chibi icon sits on the cell's left on the room's colour, with the numbers and face tokens on the right;
  - corridors stay as flat strips and stairs as a plain solid flight;
  - decorations hide.

## Consequences

The jobs screen and the hold share one module for jobs (holding, lighting, refusals, the panel) when built. The company list's universal form waits for its own design.
