---
id: D-1208
title: Sprite scale is a vision read checked against the head line; gpt-6-luna at medium in play, Haiku for art made ahead and shipped for offline play
status: accepted
date: 2026-12-01
decided-by: designer      # the ruling is the designer's (D-1103 point 847); the check's thresholds are E-0422's
supersedes: []
amends: []
superseded-by:
evidence: [E-0422]
sources: []
---

## Context

E-0422 (FT-054) tested whether a cheap vision model can find a sprite's ground line and standing head line, so a unit is scaled to its height. The template's drawn head line alone leaves units 8.7 cm off on average: ears, horns, hair and helmets touch the line instead of the skull. On the idle head shown on a full-size ruler, gpt-6-luna at medium effort reads 4.4 cm off when its answer is kept only if it agrees with the line and its own coarse cell read; Haiku reads 4.8 cm for about twice Luna's price. Proposal page: Unit Art Pipeline, https://claude.ai/artifact/YUaNiAUBZoFiSqNp8iqJYj.

## Decision

The designer, verbatim: "i read the artifact, ok lets do what u suggest: luna medium with the check for online mode (use haiku with the check for ones we generate to be reused by offline mode)".

- **The method (E-0422's verdict):** the sheet prompt keeps the template's head line. The read corrects it: the idle frame's head on a full-size ruler, in the effects read's first call. The read is kept only when it agrees with its own coarse cell read and is within 30 cm of the line; otherwise the line is used. One scale per sheet from the idle frame, never per frame. The ground comes from the pixels.
- **Online mode (art drawn in play):** gpt-6-luna at medium effort.
- **Art made ahead and shipped for offline play:** Claude Haiku, with the same check.

## Consequences

- One read routine with two model back-ends; the stored result (scale, ground, effects points) has the same shape either way.
- The regenerate system on the same page (what is kept, what an archetype edit changes) is still open; the designer asked for an example next.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
