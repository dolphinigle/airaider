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

> same with market

> (it happens the next week)

## Decision

(designer) **Key events: one-time events that happen at a milestone. The first: when the Inn is first opened, free recruits arrive. The same for the Market. A key event happens the week after its milestone.**

Claude's build, the designer may overrule; the numbers are placeholders:

- **A key event fires once a game**, at the start of the week after its milestone is reached, with that week's event banner, and is remembered as done. A small table holds them (the milestone, the title, the effect), so the next ones are one row each. It comes on top of the week's ordinary event draw.
- **The Inn's opening:** the week after the Inn first stands, two free recruit Strangers arrive (the existing free-recruit arrival, twice; a recruit still needs a free room).
- **The Market's opening:** the week after the Market first stands, a visiting merchant's stall comes for the week (the existing merchant event: the stall sells without a Trader and carries premium tickets).
- **Shown as a reward popup** (D-0593) when the week opens: the title, a line of flavour, what arrived, and a button to where it is used (Unknowns, the Market). The text UI prints it with the week's events.
- The designer names the further key events; none is invented here.

## Consequences

- A small rule with random draws (the tickets): the suite and the golden, which changes from the week after the auto-player builds the Inn or the Market.
- Two recruits once is a small push to the early game; no bench unless play shows otherwise.
