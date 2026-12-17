---
id: D-1214
title: Unit sprite and splash setup for the full art redraw: 75% stand-in template with no head line, a short attack burst, faces by gaps, small effects, and a cheap vision read of the idle's head and feet scales each sheet
status: accepted
date: 2026-12-02
decided-by: designer      # the designer accepted E-0429's v76 round (D-1103 point 866); the burst shape, the 230 px face squares and the check thresholds are Claude's, flagged
supersedes: []
amends: [D-1208, D-1210]
superseded-by:
evidence: [E-0429, E-0422]
sources: []
---

## Context

E-0429 ran five layouts on Firoz and Hedran (D-1103 points 854-864). The head-line template left 21 of 28 frames clear, with no sample 13, with a sample at 75% 23. The v76 round with every fix left 26 of 28 frames and 8 of 8 faces clear, with no border, no stray line and no attack off the edge.

## Decision

The designer, verbatim, on v76: "ok looks good. save and record". The setup, for mercs, thralls and enemies when all unit art is redrawn (FT-063):

- **Splash and faces:** one image from text, with no template. One cyan line between the splash and the faces column. Four square chest-up faces stacked with clear gaps and no lines (D-1213). The splash text is the accepted one (point 861).
- **Sprite sheet:** a template at 1280 x 1008 (half size 640 x 504) with separators only, edge to edge and no border (D-1210). Rows are equal.
  - No head line. One stand-in per cell, all at one scale, with a standing stand-in's hair top at 75% of the cell height and its feet on the cell bottom.
  - The attack stand-in carries a short burst at the fist that ends well inside the cell.
- **Sheet prompt:**
  - Gives no size number; the character is drawn at the stand-in's scale, one size throughout.
  - In the bottom row the cell's bottom edge is the image's bottom edge, the feet stand on it and no line is drawn there; nothing else touches a line or an edge.
  - Attack and wind-up effects are at most a short burst at the hand or weapon; the game adds the big effects as particles (point 864).
  - Every pose source follows this rule (point 865).
- **Height (amends D-1208):** a cheap vision model (Haiku) reads the top of the head (hair counted, horns and ears not) and the bottom of the feet of the leftmost sprite, the standing idle, on a pixel ruler. Each sheet is scaled once so that the head-to-feet span is the unit's stored height. Results in E-0429 v76: the head 0 px off on Firoz (Hedran's read under the horns, as asked) and the feet 2-4 px off; standing frames within 98-105% of the idle.
- **Checks on every image, in code and then one Haiku read:** a border or stray line, any part touching its edges (feet on the bottom allowed), faces clear, and standing-frame consistency. The cutter follows the separator lines as drawn (the model moves them by up to 26 px).
- **Prompts:** before any spend, a zero-context reader lists every contradiction, unclear phrase and misleading line in the full rendered prompt, and the fixes are made at the source, removing words before adding any.
- **Claude's choices, flagged:**
  - the burst: an 8-point star, 24 px radius at full size;
  - face squares of about 230 px, so the gaps fit;
  - edge and line thresholds: a touch is more than 3 px on the outer 2 px; drawn lines are matched within 40 px.

## Consequences

- Implementation: E-0429's scripts are the reference: `make-sep2-template.py` (v76 template), `sepsheet.mjs`, `sep.mjs`, `free.py`, `strip-tall.py`, `haiku-sep3-read.py`, `spec-fixes-v76.json` and `tidy.mjs`. Implement after the art tables' stored attack lines are fixed (point 865).
- Still open: Hedran's bottom row stood 10-12 px above the image bottom in all four of his sheets. The read and the cutter tolerate it.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
