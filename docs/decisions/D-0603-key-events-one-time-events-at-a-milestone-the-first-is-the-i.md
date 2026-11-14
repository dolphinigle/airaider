---
id: D-0603
title: Key events: one-time events at a milestone; the first is the Inn's opening (free recruits)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Events (D-0406) are weekly draws: good or bad, one week long. Nothing marks a milestone of the company. The designer, 2026-11-14, playtest feedback, verbatim:

> some key events that should be done: a one time event that happens when inn is first opened (free recruits)

## Decision

(designer) **Key events: one-time events that happen at a milestone. The first: when the Inn is first opened, free recruits arrive.**

Claude's build, the designer may overrule; the numbers are placeholders:

- **A key event fires once a game**, the moment its milestone is reached, and is remembered as done. A small table holds them (the milestone, the title, the effect), so the next ones are one row each.
- **The Inn's opening:** the first time the Inn stands, two free recruit Unknowns arrive (the usual recruit tickets at the Inn's level, opened on the Unknowns screen like any other; a recruit still needs a free room).
- **Shown as a reward popup** (D-0593): the title, a line of flavour, what arrived, and a button to the Unknowns screen. The text UI prints it as an event line.
- The designer names the further key events; none is invented here.

## Consequences

- A small rule with random draws (the tickets): the suite and the golden, which changes from the week the auto-player builds the Inn.
- Two recruits once is a small push to the early game; no bench unless play shows otherwise.
