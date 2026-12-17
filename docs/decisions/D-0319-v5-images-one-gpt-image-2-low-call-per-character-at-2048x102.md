---
id: D-0319
title: v5 images: one gpt-image-2 low call per character at 2048x1024 draws the splash plus six poses in a 3x2 grid
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-01
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0314]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0037]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0314 drew a character as one gpt-image-2 low call at 1536x640: the splash plus idle, attack and hurt in a row. The UI mock's quest run asked for more poses (designer, 2026-11-01: "maybe we want a walking sprite? expeirment with both ... i think also want a Celberating sprite"). E-0037 tested it on one wolf:

- Six figures in one 1920x640 row came out softer than four (the designer: "the images are worste then before though?"). At low, detail follows output tokens, and the row got fewer tokens per figure (65 vs 84). The API refuses ratios above 3:1, so a row can't get wider without getting taller.
- The designer's alternative: "make the sprite 2d, eg one big splash art at left, then the sprites are in grid of 3x2". At 2048x1024 the grid matches the four-figure sheet or beats it, for $0.0060.
- Medium ($0.0375) and high ($0.1437) are finer, but not worth it.

## Decision

- **One gpt-image-2 call per character, at `low`, 2048x1024** (designer: "grid looks best yea"; size Claude's pick, as the designer asked; "ok lets use low for now"). About $0.006 a character.
- **Layout:** the splash fills the left third at full height; the right two thirds hold six poses in a 3x2 grid, one per cell, on one scale with feet on each cell's bottom edge, on flat magenta.
- **The six poses:** idle, walk, attack (top row); hurt, celebrate, **working** (bottom row). Working shows the merc at their strongest non-battle skill (designer: "the last pose should be a WORKING pose i think. eg pick their strongest non battle skill (eg doctoring) then picture them doing that"), with its tool or prop.
- **Medium and high are not used** (designer: "yeah definitely improvement but the price increase is very much not worth it"). D-0209 stands.
- Claude's details: the prompt is `experiments/E-0037-*/gen2.mjs` (`GRIDW`), with the working line filled from the merc's best work skill; `cut.py grid` keys the magenta, assigns each part to the splash or its cell by centroid, and pads the six poses to one canvas height with feet on the bottom edge, so the UI scales them together. Images are still made only on hire or keep (D-0316).

## Consequences

- Walk, celebrate and working poses are available to the quest run, the reward screen, the base and the report.
- About $0.002 more per character than D-0314 ($0.006 vs $0.004).
- CLAUDE.md's image line now cites this decision.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
