---
id: D-0858
title: A captive's progress with the Warden resets when it leaves the Captive slot
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0857 point 7 kept a captive's progress (toward being broken or won over) when it left the Captives' Yard's Captive slot. The designer then confirmed the skills (thrall making Intimidation, merc making Negotiation, the less used of Negotiation and Leadership; NOW.md). The designer, 2026-11-16, verbatim:

> progress should reset if they leave.

## Decision

This amends D-0857 point 7; the rest of D-0857 stands.

- A captive's progress is lost when it leaves the Captive slot: taken off, swapped for another captive, or its order changed.
- Its progress also goes when it leaves the pens: sold, given to a Captive buyer.
- A week with no Warden home (the Warden on the quest, a loan or a lesson, or the Job empty) adds no progress and does not reset it; the captive stays in the slot.

## Consequences

- One captive at a time is worked to the end: no juggling several part-done captives through one slot.
- The slot and the captive card warn before a click that would lose progress ("loses 2 of 4 weeks").
