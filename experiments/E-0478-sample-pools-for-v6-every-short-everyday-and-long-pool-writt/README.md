---
id: E-0478
title: Sample pools for v6: every short, everyday and long pool written by tools/pools.mts, a pilot key each, then the bulk
date: 2026-12-08
status: running
type: lab
question: Can one Sonnet call per key, with no AI review, write every short, everyday and long sample pool of the samples SOP to v6 quality, and at what cost?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The samples SOP (docs/design/samples.md) makes every AI-written field a keyed pool that is both the AI's dealt examples and the offline game's text, and these pools ship in v6 (the designer, 2026-12-09: "remember we want this to be v6 quality" / "it will be used in v6"). The designer cut the review pass for speed and tokens ("just dont have reviews etc. pls propose how to make it faster and more token efficient"), set the order ("try with the short items, everyday, and long eexamples first"), asked for a pilot of every pool ("the pilot should do one for each"; "for the pilot, do check quality, cringe-ness, etc.") and then the bulk overnight once the pilot reads well and the cost is good. It would change our minds if a pool's pilot keeps reading as filler or cringe after its prompt is fixed for the class of fault (then that pool needs a different shape, a smaller size or a review), or if the cost runs well past the earlier estimate (about $90 at API prices for the three stages).

## Setup

`tools/pools.mts` with the specs in `tools/pools/specs.mts` (the writer prompts verbatim there), run from `v5`; Sonnet through the local claude CLI on the subscription, plain text out, `--effort low`, four calls at once; raw answers in `raw/<pool>/<tag>/<key>.json`. Pilot rounds: `p1` (the first key of all 17 pools, thinking at low effort), `p2` (the pools whose prompts changed, and a woman's thrall row, a Charmer face, a Cooking pose, a bad moment at a building), `p2n` (thinking off, `MAX_THINKING_TOKENS=0`, against `p1` on the same key), `p3` (epithets keyed by deed with a reason after each name; move names with a description). Bulk: `write <pool> --nothink` for every pool, tag `main`; `merge all`.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
