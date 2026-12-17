---
id: D-0550
title: Icons and minor art are drawn as 3x3 sheets of nine from one gpt-image-2 low call (extends D-0400)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0196, E-0197, E-0095]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0400 (2026-11-06) set the quadrant trick: one gpt-image-2 call draws a 2x2 sheet of four images and the engine crops it. For the production-tile UI (D-0549) the first tile images were nine top-view textures in one 3x3 sheet (E-0196 run 1): they drew cleanly but read badly small and greyed out. A second 3x3 sheet of bold icons (E-0196 run 2) read at a glance, and the same recipe worked for the Kitchen's nine stations and nine dish icons (E-0197). The designer, 2026-11-13, on seeing the icons: "the icons are great (we probalby want to design similar icons for others like unit traits later so do record the 3x3 icon generation trick)."

## Decision

**Icons, tile images and other minor art are generated as a 3x3 sheet of nine from ONE call, cropped by the engine.** Designer's ruling; it extends D-0400's 2x2 to 3x3 for small art. The recipe that worked:

- **Call:** `gpt-image-2`, `quality: low`, `size: 1024x1024`, `n: 1`. Cost about $0.0075 to $0.0079 per sheet (396 input and 196 output tokens), so about $0.0009 per image. Nine cells of about 341 px, cropped with an 8 px inset to drop the gutters (`crop=325:325:x:y` at x, y = round(col or row x 341.33) + 8), then scaled for use (200 px is plenty for a 48 to 96 px UI slot).
- **Prompt shape** (see `experiments/E-0196-*/gen-icons.mjs` and `experiments/E-0197-*/gen.mjs`): `Use:` what the nine are for and the display size ("shown small, about 48 px, so each must read at a glance"); `Layout:` "exactly nine separate images in a clean 3x3 grid of equal square panels with thin dark gutters between them. Reading order, left to right, top to bottom."; then a shared per-panel rule; then one line per panel, `Panel N: <name>: <the one object>, on a <distinct flat colour> background.`; then the style line (the building-art style: "clean modern game illustration with crisp lineart, flat color blocks, soft cel shading, bright warm lighting and vivid saturated colors, cheerful like a modern anime mobile game. No text or numbers.").
- **For icons** the shared per-panel rule is what makes them read: "one flat solid saturated background colour, one large bold hero object centred and filling about 70% of the panel, thick dark outline, simple chunky shapes, strong silhouette, at most three objects, no ground texture, no tiny details, no text", plus a different background colour named for each panel (so identities do not blur).
- **For top-view tile art** (the plot or station itself) say "seen straight from above like RimWorld ... one station that fills the panel edge to edge, no walls". Full-frame textures of rows of plants did not read small; stations with one big object did. Use top views for large surfaces and icons for anything under about 100 px.
- **Keep both sets when a surface needs both:** production tiles use the top view as the picture and the icon as a corner chip and in palettes, chips, pickers and summary cards.
- **Planned uses:** unit trait icons and other icon families (goods, skills, statuses), one sheet per nine.
- Text-UI parity still applies: every icon needs its text name.

## Consequences

Any future icon or small tile set is planned in nines (pad a sheet with a useful extra, such as an empty or locked state, rather than leaving a panel blank) and costs under a cent per sheet. This extends D-0400. The Farm sheets are E-0196, the Kitchen sheets E-0197.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
