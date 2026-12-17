---
id: D-0355
title: Use larger character art and portraits for the desktop Steam interface
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0071]
sources: []
---

## Context

Designer request, verbatim:

> images should in general be bigger: in quest, in the "what home made". the face icons in most places. rmb this is for DESKTOP STEAM

## Decision

Size character presentation for the desktop Steam game: larger quest sprites/stage, report work poses, shared face icons, card portraits, reveal art and victory art. Make room in their surrounding layouts. Preserve existing splash-based crops, full-resolution art and relative character heights.

## Consequences

CSS/layout change using existing assets, no generation or crop rework. Verify normal desktop and Full HD views first, with narrow-screen fallbacks. Gameplay and text UI commands remain unchanged; exercise the actual offline CLI when preparing the week/screens to inspect.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
