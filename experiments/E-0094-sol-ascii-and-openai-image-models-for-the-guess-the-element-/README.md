---
id: E-0094
title: Sol ASCII and OpenAI image models for the guess-the-element sketch
date: 2026-11-06
status: running           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: For the client-sketch guessing game, how do Sol (ASCII, Codex), gpt-image-1-mini and gpt-image-2 (cheapest settings) compare with Luna on the same scenes: what do they cost, what do the pictures look like, and can a reader still find the hidden themes?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399): the point of the sketch is the gameplay of guessing which elements a client wants from an image, not accuracy; the concept (a lighthouse for Fire + Water) is what makes the guess fun. Asked to run Sol, and to try gpt-image-1-mini and gpt-image-2 at the cheapest settings, and whether Sol really costs more than GPT (Luna). Explicit designer go-ahead for a small OpenAI API spend (about 48 images). A result where images are both cheaper and much more fun to read would reopen the ASCII decision.

## Setup

`lab3.mjs`: the 24 scenes from E-0093 arm B (12 theme pairs x outline and woodcut) rendered by (a) Sol via `codex exec` (gpt-6.1-sol, low effort, subscription login), (b) gpt-image-1-mini (1024x1024, quality low, jpeg), (c) gpt-image-2 (1024x768, quality low, jpeg; the smallest size it accepts). Probe: gpt-image-2 rejects below about 0.75 MP and gpt-image-1-mini only allows 1024 sizes. Token usage logged per call. Blind readers decode a subset. Images in `img/`, raw in `raw/`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
