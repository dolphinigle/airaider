---
id: D-0595
title: No room on a just-met recruit: a link to where a room is bought
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Stranger just met with no free Dormitory room shows a red "No room" chip in place of Hire; the way to a room (the Dormitory's screen) is back on the base. The designer, 2026-11-14, playtest feedback, verbatim:

> in recruit screen when "no room" should have a button that leads diredctly to buynig new room (its a link, not buy from there).

## Decision

(designer) **When a just-met recruit has no room, its card has a button that leads straight to where a new room is bought. It is a link; nothing is bought on the recruit screen.**

Claude's build, the designer may overrule:

- The engine lists the link as a choice on the Unknowns screen (`toroom`: opens the Dormitory's screen), so the text UI has it too. Shown only while a recruit waits and no room is free.
- The same for a captive with no free pen (`topen`: opens the Captives' Yard's card, where its pens are raised), since it is the same dead end.
- Back from there returns to the base, as every screen does; the Stranger keeps waiting on Unknowns.

## Consequences

- UI and navigation only: typecheck and the affected tests, no golden, no bench.
