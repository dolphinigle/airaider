---
id: E-0097
title: Unified materials bench: fillability and star tension of exact element sums
date: 2026-11-06
status: done           # planned | running | done | abandoned
type: sim                 # sim | playtest | lab | judge | research
question: With random stock, how often can a request of element sums be hit exactly with up to 3 picks, how often within 1 or 2, and does a near-miss ever beat the exact set on stars (real tension)?
verdict: Random orders are almost never exactly fillable from random stock (2-26% at 3 picks); orders must be built from the player's stock, and near bands are needed for planned-step orders. Star tension is real (35-48%). # one line, filled in when done: the answer
decisions: [D-0403]             # decisions it led to or proposed, e.g. [D-0005]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer proposed one unified request bench (D-0403): a request names element amounts, the player picks up to 3 materials so the sums match, averaged stars set quality. Open risks: exact sums may be unfillable at small stocks (breaking the always-fillable rule of D-0395) or trivially solved (no tension). Result changes our minds if exact fill under 50% at a plausible stock (then near bands are required) or if near-misses never beat exact sets on stars (then the star goal adds nothing).

## Setup

`node sim.mjs` (seeded LCG, 4000 requests per row). Materials: tier I one element amount 1-4, tier II two elements amount 1-3 each, stars 1-5 weighted 15/30/30/18/7, six elements. Request = sum of 2-4 random materials so it is solvable in principle. Stock sizes 6 to 20.

## Result

Run: `node sim.mjs`, 4000 requests per row, seeded.

**Random request vs random stock (3 picks, tier I only):** exact fill 2% at stock 6, 6% at 10, 15% at 14, 26% at 20; within 1: 9/25/43/63%; within 2: 22/48/68/85%. With 30% two-element materials exact fill is lower still (13% at stock 20). With 2 picks it is 37% at stock 20.

**Request built from the player's own stock (guaranteed fill):** at stock 12, tier I only: 2.5 exact sets on average, 30% have exactly one, the generating set is the best-star set 63% of the time, and a within-1 set beats the best exact set by 0.5 stars or more in 41% of requests. With 30% two-element materials at stock 12: 1.8 exact sets, 54% have only one, tension 35%. With 60% two-element materials: 1.3 exact sets, 74% only one, tension 29%. Mean best exact star is about 2.9 (3.3 at stock 24), so avg 4.0 (Superb) needs rerolls.

**One generating material missing ("one planned step", 30% two-element):** exact 14/24/34/51% at stock 8/12/16/24; within 1: 46/63/74/87%; within 2: 71/84/91/97%.

## Verdict

Exact sums are a fine top band but not a fill rule. (1) Orders must be generated from what the player owns, the D-0395 fill-path check, or they are unfillable most of the time. (2) The planned-step order class needs near bands (off by 1 or 2 lowers the band cap) to stay fillable. (3) The star goal is a real second objective: in about 35-45% of requests a near set beats every exact set on stars, so exactness and stars pull against each other. (4) Rerolls are needed to reach avg 4.0. (5) Multi-element materials make the puzzle harder, as the designer intended. Numbers use illustrative distributions. Feeds D-0403.

## Next

Optional. The follow-up it suggests.
