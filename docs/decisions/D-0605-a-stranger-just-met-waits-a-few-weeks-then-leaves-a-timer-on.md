---
id: D-0605
title: A Stranger just met waits a few weeks, then leaves: a timer on unhired recruits
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Stranger just met (a recruit or a captive revealed from a ticket) waits on the Unknowns screen until the player hires, keeps, sells or lets it go; it waits forever. The designer, 2026-11-14, playtest feedback, verbatim:

> unhired recruits should have a timer

## Decision

(designer) **An unhired recruit has a timer.**

Claude's build, the designer may overrule; the number is a placeholder:

- **A Stranger just met waits 3 weeks** (the week it is met and two more), then leaves at the week's end with a line on the report. One number (`P.roster.metWeeks`). Three weeks is room to buy a room (D-0595's link) or a pen.
- **The same timer for a met captive** that is not kept, sold or let go.
- **Shown on its card** as a clock chip, "leaves in 2 wk", red on its last week; the text UI prints it beside the name. An unopened ticket has no timer.
- The auto-player hires or passes at once as before.

## Consequences

- A small rule: the suite and the golden (unchanged unless the auto-player leaves a Stranger waiting).
