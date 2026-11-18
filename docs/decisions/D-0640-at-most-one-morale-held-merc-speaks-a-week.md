---
id: D-0640
title: At most one Morale-held merc speaks a week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0607]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0607 let up to two mercs whose level-up is held by Morale speak first in the end-of-week report (the red bubbles), the rest named on one red line. The designer, 2026-11-15 playtest, verbatim: "the morale too low one max one comment per week pls".

## Decision

At most ONE held merc speaks a week (`P.ai.heldSpeakers` 2 → 1): the one closest to their next level's Morale need. The others stay named on the one red line ("N more held by Morale: ..."), which is not a comment.

Amends D-0607's "at most two".

## Consequences

- One number; the week's other news gets the freed bubble. No save shape change; report text only, so the golden does not move.
