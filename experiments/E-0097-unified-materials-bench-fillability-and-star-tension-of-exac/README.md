---
id: E-0097
title: Unified materials bench: fillability and star tension of exact element sums
date: 2026-11-06
status: running           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With random stock, how often can a request of element sums be hit exactly with up to 3 picks, how often within 1 or 2, and does a near-miss ever beat the exact set on stars (real tension)?
verdict:                  # one line, filled in when done: the answer
decisions: []             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer proposed one unified request bench (D-0403): a request names element amounts, the player picks up to 3 materials so the sums match, averaged stars set quality. Open risks: exact sums may be unfillable at small stocks (breaking the always-fillable rule of D-0395) or trivially solved (no tension). Result changes our minds if exact fill under 50% at a plausible stock (then near bands are required) or if near-misses never beat exact sets on stars (then the star goal adds nothing).

## Setup

`node sim.mjs` (seeded LCG, 4000 requests per row). Materials: tier I one element amount 1-4, tier II two elements amount 1-3 each, stars 1-5 weighted 15/30/30/18/7, six elements. Request = sum of 2-4 random materials so it is solvable in principle. Stock sizes 6 to 20.

## Result

The numbers and the key observations. Paste the best samples here, or keep them in `samples/`. Bulk output stays in `raw/` (gitignored).

## Verdict

What we now believe, in a sentence or two. What it changes, and any decision it proposes.

## Next

Optional. The follow-up it suggests.
