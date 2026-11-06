---
id: E-0093
title: Concept-first ASCII sketches: does Luna draw better when it first conceives a scene?
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Does Luna's ASCII art carry more of two hidden themes when it first conceives a scene (concept-first) than when it draws directly, and does the drawing style (edge drawing, tonal shading, woodcut silhouette) change how readable it is?
verdict: concept-first helps only a little (0.64 vs 0.56 of 2 themes; chance 0.33), and only the woodcut silhouette style reads well (B woodcut 1.17); Luna's runtime art stays unreliable, so use Luna as an offline author of a curated scene library
decisions: [D-0399]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Follow-up to E-0092, where Luna's freehand ASCII was near chance without the note. The designer proposed conceiving the image first (a lighthouse on a beach) and then asking for the ASCII art, and asked that the sketch style differ too (edge drawing and others), on a bigger canvas, with as little text as possible. A result where concept-first does not beat direct drawing sends the picture back to the engine-stamped glyph approach (the Fire + Water artifact).

## Setup

`lab2.mjs`: Luna (gpt-6-luna, low effort, Codex subscription login, no API key) draws 12 two-theme pairs x 2 arms (A direct, B concept-first: one call to conceive a scene, one to draw it) x 3 styles (outline, shaded, woodcut) = 72 sketches on a 64x26 canvas at medium difficulty, no note. `prep2.mjs` shuffles; four zero-context Opus readers decode 18 items each, picking 2 of 12 themes; `score2.mjs` scores (chance 0.33 hits of 2).

## Result

72 sketches, 0 failures, about 400 output tokens each (concept-first adds one short call). 18 of 72 ran wider than 64 columns, 23 of 72 taller than 26 lines, 1 had a non-ASCII character: Luna overshoots the canvas.

Blind decode, mean themes found of 2 (chance 0.33; n = 12 per cell):

| | Outline | Shaded | Woodcut | All |
|---|---|---|---|---|
| A direct | 0.75 | 0.50 | 0.42 | 0.56 |
| B concept-first | 0.42 | 0.33 | 1.17 (2 solved) | 0.64 |
| Both arms | 0.58 | 0.42 | 0.79 | |

Concept-first is not a clear win overall. Its one strong cell is woodcut silhouette (a lighthouse over waves read as Water; Water + Sky and Lightning + Nature scenes were solved fully). Shaded is the worst style (rings and blobs). The scenes Luna conceives are readable pictures (a lighthouse, a grave marker, a split oak), but the player has to make the association, and most pairs found one of two themes. Caveats: n = 12 per cell, one prompt, low effort, one reader per item.

## Verdict

Luna's runtime ASCII is not reliable enough to be the puzzle (about 0.6 of 2 themes, against chance 0.33). Concept-first gives readable scenes and the silhouette style is the best carrier, but the gain is small and noisy. Proposal for D-0399: author the pictures offline. Luna drafts scenes for each theme pair in woodcut style once, a human curates them, and the game ships them as data; the engine picks one and degrades it for difficulty, which costs nothing at runtime. Style (outline, shaded, woodcut) can instead be a client or artist Style tag rather than a clarity dial.

## Next

Optional. The follow-up it suggests.
