---
id: D-1190
title: Construction is animated in v5: a scaffold-and-hammer beat on the tile, then a celebration with the level-up chime
status: accepted
date: 2026-11-30
decided-by: claude        # the ask is the designer's (D-1103 point 779, FT-057); the look, timing, sounds and bookkeeping are Claude's
supersedes: []
amends: []
superseded-by:
evidence: []
sources: []
---

## Context

The designer, verbatim (D-1103 point 779): "add todo for real game, construction should be animated (if you can do in v5 too would be nice), .e.g construct then celebrate with sound or somthg". FT-057 holds it for the real game; this is the cheap v5 version. Buildings are built on the Base grid (the Build palette, then a plot), but a tier step is bought on Research, where the grid is not shown.

## Decision

A presentation nicety only: no engine rule, command or saved field changes.

- **What counts:** after every step the GUI applies (`App.act`), `web/raised.ts` compares the buildings before and after: a building new in the state is **built**, one at a higher tier is **tier** (a build then a tier step before the grid shows it stays one build, at its new tier). So a build, a buy-and-build and a tier step bought on Research or a building's card all count. A new game or a loaded save forgets the waiting flags.
- **Where it plays:** on that building's tile on the Base grid, the first time the grid shows it after the step (a tile takes its flag once). A build on the grid plays at once; a tier bought on Research plays when the player comes back to the base.
- **What plays:** for 1 s, construction: the art dims under wooden scaffold that rises over it, dust puffs, a hammer knocks three times with the tile shaking, three soft `hit-wood` knocks. Then for 1.3 s, the celebration: the new art pops in, six gold sparkles fly out, a "Built!" or "Tier N" tag bumps in, a gold glow rings the tile, and the `level-up` chime plays. The overlay takes no pointer: the tile stays usable while it plays.
- **Reduced motion** (`prefers-reduced-motion: reduce`): no movement; the tile has the gold glow and the tag for 1.6 s and the chime plays once (no knocks).
- CSS and inline only, no new image or sound files; the sounds are the existing set's, through `present/sound.ts` `playOnce`.

## Consequences

- `v5/src/web/raised.ts` (the bookkeeping, tested in `v5/test/raised.test.ts`), `App.tsx` (notes each step, clears on a new game or a load), `screens/Base.tsx` (`useRaiseFx`, `RaiseOverlay`) and `screens/base-grid.css` (the `braise` styles). The GUI check `v5/test/gui/build-fx.mjs` (save from `build-fx-save.ts`) builds the Library from the palette, buys its Tier 2 on Research and goes back, and repeats the build with reduced motion: it passed 2026-11-30 (build then party then gone, "Built!", "Tier 2" on return, once only, calm without scaffold, no console errors).
- The text UI is unchanged: its build and tier lines already say what was built (an animation has no text form to add).
- FT-057 stays open for the real game's own construction animation; this is its v5 stand-in.
