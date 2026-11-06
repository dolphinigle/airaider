---
id: E-0092
title: Can the production cheap model (Luna) draw ASCII commission sketches that a fresh reader can decode?
date: 2026-11-06
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: Can the production cheap model (Luna via the Codex subscription login) draw ASCII commission sketches that hide three themes so that a fresh reader can decode them, with difficulty rising as the sketch gets vaguer?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399, verbatim there): the Artistry commission could be a guessing game, where the client sends an ASCII sketch hiding a secret answer (for example Fire + Nature + Earth) and the player picks Inspiration materials to match; harder means vaguer. "Failure is part of the fun"; the designer asked to try the cheap model on subscription. If a fresh reader cannot beat chance on the plain tier, freehand AI art is out and the engine must stamp the scene from a glyph library.

## Setup

`lab.mjs` calls `codex exec` with the same isolated flags as v5/src/ai/codex.ts (gpt-6-luna, low effort, ChatGPT login, no API key). 12 fixed answers (3 of 12 themes each) x 3 tiers (Plain, Sketch, Vague) = 36 sketches with a client note. `prep.mjs` checks validity and shuffles blind items. Four zero-context Opus readers decode 18 items each: A with the note, B sketch only. Chance for 3 of 12 themes is 0.75 hits. Raw outputs in `raw/`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
