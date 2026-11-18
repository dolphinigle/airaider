---
id: D-0859
title: The Warden and the captive lock into their slots while the work runs; unlocking either resets the progress
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0858]      # e.g. [D-0003]
amends: [D-0857]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0857 point 7 kept a captive's progress (toward being broken or won over) when it left the Captives' Yard's Captive slot. The designer, 2026-11-16, verbatim, in two messages (D-0858 held the first):

> progress should reset if they leave.

> basically the trainer/trainee slots are "locked", if you "UNLOCK" them you reset the progress all over agn

## Decision

This amends D-0857 point 7 and replaces D-0858; the rest of D-0857 stands.

1. **The pair locks.** When a Warden and a captive with an order are in the slots, both are locked in until the captive converts.
   - The locked Warden stays home every week. It cannot be put on the quest, a loan, a lesson or another Job, and the auto-player and the staffing never move it.
   - The locked captive cannot be sold or given to a Captive buyer.
2. **Unlocking resets the progress.** The player unlocks with one click on either slot. That frees both slots, and the captive's progress goes to 0. Taking either unit off, swapping it or changing the order is an unlock. The click warns first ("unlock: loses 2 of 4 weeks").
3. **When the captive converts,** the pair unlocks by itself. The Warden stays in its Job, free to be moved, and the captive slot empties.
4. **Both UIs** show the lock on both slots, on the unit cards and on the Roster ("locked: breaking NAME, 2 of 4 weeks"), with the unlock button or command beside it.

## Consequences

- One captive at a time, worked to the end by one Warden. A Warden's weeks are the whole price, so a long conversion holds a merc off the quest for all of it.
- A Warden who dies, leaves or is dismissed unlocks the pair, and the progress resets.
- The auto-player's habit (the balancer's): lock a pair only when the forecast is short, and not with a quest-squad merc it needs.
