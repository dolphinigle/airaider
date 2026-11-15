---
id: D-0668
title: The Inn's odds table: the common band slides up with work, the rare stars stay rare, past work 10 the last step repeats
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inn's recruit drew its quality star from v4's rows (work 1: 90% 1★, 8% 1½★, 2% 2★; work 7 and above: 43 / 22 / 14 / 10 / 6 / 3.5 / 1.5), shared with the Market. With the rule shown on the building screen (D-0664) the designer worked the table out with Claude over proposals, 2026-11-15, verbatim, in order: "inn chances are wonky. pls smoothen it. the very rare ones should remain as it is, but the less rare (eg 1.5 star) should be more common. propose first." / "should be even smoother." / "what about after 7?" / "the 1* chance should be almost gone by 4 work" / "even at one work, the 3* at above should still have a chance, just really raelly small. like 0.1 or 0.01% or something" / "looks good." / "after 10 i think just add a rule for incrementing it" / "i think 1star should be gone by wp 4, 1.5 by wp 8".

## Decision

`P.quest.innRows`, % for 1 / 1½ / 2 / 2½ / 3 / 3½ / 4★, one row a point of the Inn's work from 1 to 10, blended between rows (D-0667):

| work | 1★ | 1½★ | 2★ | 2½★ | 3★ | 3½★ | 4★ |
|---|---|---|---|---|---|---|---|
| 1 | 54.86 | 33 | 10 | 2 | 0.1 | 0.03 | 0.01 |
| 2 | 36.57 | 41 | 17 | 5 | 0.3 | 0.1 | 0.03 |
| 3 | 18 | 43 | 27 | 10.6 | 1 | 0.3 | 0.1 |
| 4 | 0 | 42 | 36 | 18.8 | 2 | 1 | 0.2 |
| 5 | 0 | 31.5 | 40 | 22.5 | 4 | 1.5 | 0.5 |
| 6 | 0 | 21 | 42 | 29 | 5 | 2 | 1 |
| 7 | 0 | 10.5 | 42 | 36.5 | 6 | 3.5 | 1.5 |
| 8 | 0 | 0 | 41 | 45.5 | 7.5 | 4 | 2 |
| 9 | 0 | 0 | 35 | 49 | 9 | 4.5 | 2.5 |
| 10 | 0 | 0 | 29 | 52.5 | 10.5 | 5 | 3 |

- 1★ is gone by work 4 and 1½★ by work 8; 3★ and up keep today's values from row 3 on and get a tiny chance below it.
- Past work 10 every further point repeats the table's last step (row 10 less row 9), never under zero, the row scaled back to 100 (`starRow`). There is still no 5★.
- **The Market keeps the old rows** (`P.quest.marketRows`), Claude's call: the designer was asked "Inn only?" with that recommendation and answered "looks good."; moving the Market's Unknowns the same way is a larger economy change.

## Consequences

- The mean recruit: work 1 1.06★ → 1.30★, work 4 1.45★ → 1.92★, work 7 1.65★ → 2.27★, work 10 2.50★. Recruits are a good deal stronger mid-game: the next balance pass re-checks squad strength against quest odds (D-0645: the balancer may move the table).
- The WP golden is re-based.
