---
id: D-1168
title: The quest board's own layout applies; the place line carries the weather and hour; the map window keeps the painting's shape
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-29
decided-by: claude        # the designer's ask (D-1103 point 674); the fixes are presentation
supersedes: []
amends: [D-1150, D-1146]
superseded-by:
evidence: []
sources: []
---

## Context

The designer: "quest screen is kinda broken looking?" (D-1103 point 674). Screenshots at 1366 x 768 and 1920 x 1080 showed four problems:

- **The layout never applied.** D-1150's one-screen flex column (`.qb-screen` in board.css) lost to styles.css's `.screen { display: grid }`, which has the same weight and loads later. The grid spread the window's height over every row, so the "Library next" line and "More actions" grew into tall empty boxes and the head left a gap.
- **The place caption was crushed.** The caption on the compact poster art (place · weather · hour) wrapped into a 16 px sliver over the badges.
- **A squad tag was covered.** On the picked quest's stage, the foe icon covered a squad tag.
- **The map's window overflowed the painting.** At 1920 x 1080 the window ran taller than the painting at the places' scale, so it showed open sea.

## Decision

- **The board's layout applies.** The rule is `.screen.qb-screen`.
  - **The list view ends where its cards do.**
  - **The picked view keeps the window's height**, so the map's window takes what the cards leave (as D-1150).
- **The place line carries the weather and the hour** ("cold snap, 03:00"); the caption on the art is hidden on the board. Every fact stays written.
- **The squad tag sits above the art's chips.**
- **The map's window keeps the painting's 3:2 shape.**
  - In the list view it has a 3:2 aspect ratio.
  - In the picked view it stretches, capped at 2/3 of the column's width.
  - The right column widens with the screen (280-460 px).
  - Past the painting's edge the backdrop is the page, not the sea fill.

## Consequences

`test/gui/map-board.mjs` passes:
- 1366 x 768 and 1920 x 1080: nothing picked and picked, no page scrolling, Send in view, the pins in the window;
- 1024 and 390 px: no sideways scroll;
- no console errors.
