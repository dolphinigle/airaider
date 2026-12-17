---
id: D-0338
title: Merc portraits use splash art with larger card photos
status: accepted
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0051]
sources: []
---

## Context

Designer: "the merc photos (the square) should be LARGER and the crops some of them are very off. pls fix but do not spend too much tokens on the crops, just do cursory checking or smth."

Clarification: "also the "face card" should be based on their splash art card".

Further clarification: "also you SHOULD add the battle skills to the skill list in the card no?".

## Decision

- Derive square merc face portraits from their splash art, replacing the old idle-sprite crops. Use existing art, with a cursory contact-sheet check and a few obvious corrections as needed.
- Increase board-card portraits from 56px to 88px. Preserve small icons in dense job/housing screens.
- Include battle skills in the card's two-column Skills list, marked distinctly. The separate Battle abilities section shows their moves; the shared skill list shows stars and levels. Apply the same skill-list inclusion in the text UI.

## Consequences

Update the cutter's portrait source, regenerate face assets only, update the GUI and text summaries, and revise ui-ai.md. No generated art or game rules change.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
