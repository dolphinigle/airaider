---
id: E-0745
title: Voices for the 13 new personalities, 3 new dispositions and 3 missing genders
date: 2026-12-29
status: running
type: lab
question: Can the 36 voice sets v6 still lacks be written and recorded the E-0365 way, and at what price?
verdict:
decisions: []
commit:
---

## Question

v6-todo B18. The designer, 2026-12-29, verbatim: "in the background, use do the voices and give me $ estimate for generating them first." So: the lines are written now, nothing is recorded before the designer's word on the price.

## Setup

- **36 sets, 432 clips,** counted from `tools/pools/archetypes.json` against E-0365's four files: the 12 new personalities for both genders, the bimbo (a woman), nice girl, ice king, cool girl, Oathbound, Repentant and Seasoned for both genders, and the **berserker** for both, which never had a set (no clip in the assets either).
- Written by one Opus writer to E-0365's and E-0494's `writer-brief.md` and `docs/design/archetypes.md`; `check.py` checks them.
- **Price:** the full model, one call a clip, as before: $0.0299 a set (2026-11-17), $0.0286 (2026-12-06), $0.0311 (2026-12-11), from E-0365 `cost.json`. 36 sets: about $1.10, at most $1.50 with retakes. The rates in `run.mjs` were the ones of November.

## Next

The designer's yes to the price; then `run.mjs`, the check, the port to the assets, the listening page.
