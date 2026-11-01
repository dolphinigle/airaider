---
id: E-0036
title: v5 base grid building images: top-down RimWorld-like rooms on gpt-image-2 low
date: 2026-11-01
status: running           # planned | running | done | abandoned
type: lab                 # sim | playtest | lab | judge | research
question: Can one cheap gpt-image-2 low call draw a usable top-down RimWorld-like building tile for the base grid, and what does it cost?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer ruled the base grid show-only, with images as its core idea (2026-11-01): "only for show. core idea is IMAGES. try with gpt 2 mini again. same as before. we want a rimworld-esque \"building\" images. generate two first, then tell me the cost and samples. pls choose the size properly." No gpt-image-2-mini exists on the key, so "same as before" is read as gpt-image-2 at low (D-0314). A square tile at the smallest square size gpt-image-2 accepts (816x816). If the cost is near $0.004 and the rooms read at tile size, building images go into v5.

## Setup

`node building.mjs <tag> 816x816 "<subject>" low` (prompt in `building.mjs`: Use, Subject, Layout, Style, Background). `gpt-image-2`, `low`, 816x816 (the smallest square it takes, 816² ≥ 655,360 px). n=1 each: the Mess Hall and the Smithy.

## Result

| Tile | in | out | cost |
|---|---|---|---|
| Mess Hall | 171 | 171 | $0.0060 |
| Smithy | 176 | 171 | $0.0060 |

Both are clean top-down roofless rooms, one building centered on magenta, door at the bottom, furniture readable from above (`samples/`). The style reads as painted RPG tiles, darker and grittier than the anime character art. Cost is about $0.006, more than a 1536x640 character ($0.004): the output-token count does not track pixel area.

**Run 2** (designer: "...its the same price as doing sprites? also i dont think you want the magenta thing, just make it full sized for this since its a square."): `tile.mjs`, full bleed (outer walls on the image edges, no magenta) and a brighter style line (bright warm lighting, cheerful like a modern anime mobile game).

| Run | Size | in | out | cost | per building |
|---|---|---|---|---|---|
| Mess Hall full | 816x816 | 165 | 171 | $0.0060 | $0.0060 |
| Smithy full | 816x816 | 170 | 171 | $0.0060 | $0.0060 |
| both in one call | 1536x768 | 229 | 102 | $0.0042 | **$0.0021** |

The pair splits exactly down the middle into two 768x768 squares, each a full building, with no bleed between them (`samples/pair-low.jpg`). The brighter line made the rooms warm and lit, closer to the characters. Square sizes cost 171 output tokens; wide sizes cost about 100, so two squares on one wide canvas cost about a third of two separate calls.

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
