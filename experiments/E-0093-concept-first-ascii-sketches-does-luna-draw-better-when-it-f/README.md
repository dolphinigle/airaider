---
id: E-0093
title: Concept-first ASCII sketches: does Luna draw better when it first conceives a scene?
date: 2026-11-06
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Does Luna's ASCII art carry more of two hidden themes when it first conceives a scene (concept-first) than when it draws directly, and does the drawing style (edge drawing, tonal shading, woodcut silhouette) change how readable it is?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Follow-up to E-0092, where Luna's freehand ASCII was near chance without the note. The designer proposed conceiving the image first (a lighthouse on a beach) and then asking for the ASCII art, and asked that the sketch style differ too (edge drawing and others), on a bigger canvas, with as little text as possible. A result where concept-first does not beat direct drawing sends the picture back to the engine-stamped glyph approach (the Fire + Water artifact).

## Setup

`lab2.mjs`: Luna (gpt-6-luna, low effort, Codex subscription login, no API key) draws 12 two-theme pairs x 2 arms (A direct, B concept-first: one call to conceive a scene, one to draw it) x 3 styles (outline, shaded, woodcut) = 72 sketches on a 64x26 canvas at medium difficulty, no note. `prep2.mjs` shuffles; four zero-context Opus readers decode 18 items each, picking 2 of 12 themes; `score2.mjs` scores (chance 0.33 hits of 2).

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
