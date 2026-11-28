---
id: D-1154
title: A workplace whose work runs past its tiles says so on the base grid, its card, the week plan and the text UI
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-28
decided-by: claude        # a display: no rule or number moves
supersedes: []
amends: [D-1143]
superseded-by:
evidence: []
sources: []
---

## Context

The designer (D-1103 point 636): "there should be a clear indicator if a workplace needs more tile slots".

A production building's workers make WP and each tile takes 1 WP a week. Work past the tiles, or work that passes tiles which skip (inputs short, a skill gate, at target, not made now, winter), is lost. D-1143 (fix 8) warned only on the assign choice ("1.6 WP of its work unused, no tile left for it: buy a tile"). Once the worker was placed, the waste showed only as a grey note under the building's tile grid.

## Decision

The engine reads the waste once, from the week's projected tile plan (`plan.unused`, the same plan tileView and the building's key number read). A view-only helper, `tileWaste(s, name)` / `tileWastes(s)` in `v5/src/engine/week/views.ts`, returns the WP of work, the tiles, the WP unused, the next tile's price and the skip causes. `skipWords` (`base/tiles.ts`) gives those causes in words, and D-1143's assign choice now uses it too. Every view below reads that helper, so there is no second formula:

- **Base grid**: the building's cell gets a warm "+ Tile 0.4 WP" badge at the top left, where the ▲ research badge sits, clear of the faces at the foot (D-1148). Its tip reads "2.4 WP of work, 2 tiles: 0.4 WP unused, buy a tile 10 g", or names the skip causes. Clicking it opens the building. On a phone the WP drops off the badge and stays in its tip and on the card.
- **Building screen**: a line at the head of the tile panel says the same, with a "+ Tile 10 g" buy button next to it.
- **Week plan and End week preview**: one warning, kind `tiles` ("+ Tile"), lists each building wasting work with its WP unused. It comes last, so the `wf<n>` ids of the earlier warnings keep their numbers. Its fix opens the first such building.
- **Text UI**: the base list marks the building ("· ⚠ 0.4 WP unused: buy a tile (b2, then tb)"), the building card adds "⚠ 2.4 WP of work, 2 tiles: 0.4 WP unused, buy a tile 10 g [tb]", and `weekplan` and `do end` print the warning.

The indicator shows at 0.1 WP unused or more (a tenth of a tile). Below that, a tile's gold buys almost nothing; one more tile at 3.1 WP of work leaves 0.06 unused, for example.

## Consequences

The GUI check passed on a new game with a strong Laborer (Athletics Lv 3, 2.4 WP) on the Work Yard's 2 tiles. The badge showed on the Work Yard only and covered no slot. The card line and the End week row also showed. After buying a tile from the card line, both the line and the badge were gone, with no console errors. On a 390 px phone the base map's cells are about 50 px wide. That small cell predates this change: the faces overflow it as well.
