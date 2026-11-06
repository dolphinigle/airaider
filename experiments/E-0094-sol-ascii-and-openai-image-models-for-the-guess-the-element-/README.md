---
id: E-0094
title: Sol ASCII and OpenAI image models for the guess-the-element sketch
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: research                 # sim | playtest | lab | judge | research
question: For the client-sketch guessing game, how do Sol (ASCII, Codex), gpt-image-1-mini and gpt-image-2 (cheapest settings) compare with Luna on the same scenes: what do they cost, what do the pictures look like, and can a reader still find the hidden themes?
verdict: images are far more readable and about as cheap as Sol ASCII (gpt-image-2 1.88 and mini 1.71 of 2 themes vs Sol 1.00 and Luna about 0.8; images about $0.0044 to $0.005, Sol via API about $0.004, Luna about $0.0002); the open question is difficulty, since concept scenes made the images almost too easy and plain text needs an ASCII fallback
decisions: [D-0399]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

Designer (D-0399): the point of the sketch is the gameplay of guessing which elements a client wants from an image, not accuracy; the concept (a lighthouse for Fire + Water) is what makes the guess fun. Asked to run Sol, and to try gpt-image-1-mini and gpt-image-2 at the cheapest settings, and whether Sol really costs more than GPT (Luna). Explicit designer go-ahead for a small OpenAI API spend (about 48 images). A result where images are both cheaper and much more fun to read would reopen the ASCII decision.

## Setup

`lab3.mjs`: the 24 scenes from E-0093 arm B (12 theme pairs x outline and woodcut) rendered by (a) Sol via `codex exec` (gpt-6.1-sol, low effort, subscription login), (b) gpt-image-1-mini (1024x1024, quality low, jpeg), (c) gpt-image-2 (1024x768, quality low, jpeg; the smallest size it accepts). Probe: gpt-image-2 rejects below about 0.75 MP and gpt-image-1-mini only allows 1024 sizes. Token usage logged per call. Blind readers decode a subset. Images in `img/`, raw in `raw/`.

## Result

72 renders (24 scenes x Sol, gpt-image-1-mini, gpt-image-2), 0 failures. Blind decode, mean themes found of 2 (chance 0.33; n = 12 per style):

| Renderer | Outline | Woodcut | All | Both themes found |
|---|---|---|---|---|
| Luna ASCII (E-0093, arm B) | 0.42 | 1.17 | 0.79 | 2 of 24 |
| Sol ASCII | 1.17 | 0.83 | 1.00 | 5 of 24 |
| gpt-image-1-mini | 1.75 | 1.67 | 1.71 | 18 of 24 |
| gpt-image-2 | 1.83 | 1.92 | 1.88 | 22 of 24 |

Cost. Prices: Luna $0.10 / $0.50 and Sol $2 / $10 per million input / output tokens (D-0124 and the Sol release notes), so Sol is 20 times Luna per token. Through the Codex CLI a Sol drawing call logged about 7,700 input and 400 output tokens and took 24 s; about 7,500 of the input is the CLI's own preamble, so it is not a direct-API figure. Direct API estimate for one drawing call (about 150 input, 400 output tokens): Sol about $0.0043, Luna about $0.0002. gpt-image-1-mini accepts only 1024-pixel sizes: 272 output tokens, documented price $0.005 at 1024x1024 low. gpt-image-2 rejects anything below about 0.75 megapixels (512, 640, 768 squares and 1024x576 all fail); 1024x768 low costs 134 output tokens, about $0.0044. The 48 images and the probes cost about $0.25 in total. Sol drew inside the canvas (1 of 24 too tall, 1 too wide), better than Luna.

Quality by eye: both image models produce a real sketch, a lit lighthouse on a cliff above crashing waves, in seconds. Sol's ASCII lighthouse is cleaner than Luna's but still ASCII. Caveats: n = 12 per cell, one reader per item, readers could see the 12-theme list, and the concept scenes name both themes in plain imagery, so images were nearly always solved; the designer's point is the fun of guessing, so difficulty (a vaguer concept) is untested.

## Verdict

On cost the options are roughly level at about half a cent a picture, except Luna ASCII, 20 times cheaper. On readability images win clearly and gpt-image-2 at 1024x768 is the cheapest image path. Two open points for D-0399: the plain-text rule needs an ASCII fallback, and the guessing game needs a difficulty dial that works on images (vaguer concepts or association scenes), which this run did not test.

## Next

Optional. The follow-up it suggests.
