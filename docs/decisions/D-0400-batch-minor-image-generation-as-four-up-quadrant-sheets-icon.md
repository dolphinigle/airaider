---
id: D-0400
title: Batch minor image generation as four-up quadrant sheets (icons, relic images)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-06
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0095, E-0094]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Designer, verbatim (2026-11-06): "ok pls record the following: for many of the icons and less important image generations (eg generating relic images, etc, if we ever do that), we should do this approach of quadrants."

"This approach" is E-0095: one gpt-image-2 call draws a 2x2 sheet of four separate images, and the engine crops the four quadrants. E-0094 and E-0095 measured it: the model keeps the grid and draws no text, the crops read as well as single images (blind readers: type 100%, Element 100%, Style 91 to 94% at the plain tier, the same as four separate calls), and it costs less.

## Decision

- **For many icons and for less important image generations** (for example relic images, if the game ever generates them), **generate in quadrants**: one image call, four sketches or icons in a 2x2 grid, cropped by the engine.
- **Settings that were measured:** gpt-image-2, quality low, 1024x768 (the smallest size it accepts; it rejects sizes below about 0.75 megapixels). A wide sheet cost about $0.0060, so about $0.0015 per image; a 1024x1024 sheet about $0.0079, so about $0.0020 per image; four separate 1024x768 calls about $0.0047 per image. Price follows size and prompt length, not how simple the drawing is. Each panel is about 500 x 380 px.
- **Each quadrant may use a different art style** (photo, crayon doodle, pen, watercolour, charcoal, blueprint); that costs the same and read as well.
- **Prompt rules that worked:** say "exactly four separate sketches in a clean 2x2 grid with thin borders and white gutters", ban words and letters, and give each quadrant its own spec. Crop at the midpoints with a small margin.
- **Not for important images** (hero or splash art, anything that needs full resolution): those keep their own calls. The game ships on Steam at full resolution (memory: ships on Steam, not web).
- No code is built; this records the approach for when image generation is added. Plain-text parity still needs an ASCII or text fallback for any image-dependent feature (AGENTS.md).

## Consequences

Any future image feature plans its batches as four-up sheets by default and notes the exception when it needs a single image. The numbers are in E-0095; the price list should be re-checked on OpenAI's page before budgeting (the rates here came from public listings).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
