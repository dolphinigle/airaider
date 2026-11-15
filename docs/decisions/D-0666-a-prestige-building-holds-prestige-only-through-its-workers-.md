---
id: D-0666
title: A Prestige building holds Prestige only through its workers' work
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A Prestige building's ◆ is a tier part (14.5 a tier it runs at, counted while at least one person works there; `P.prestige.buildingPerTier`, D-0300, D-0606), the workers' part, and a unique bonus; unstaffed it still holds a sliver through its standing base (0.1 work, D-0500). On the designer's Library the tier part was 43.5 of 76.8: any one worker, whatever their skill, unlocked most of the building's Prestige, and a tier step read on the research screen as "+14.5 ◆". The designer, 2026-11-15 playtest, verbatim: "upgrading prestige buildings give BASE FREE PRESTIGE WITHOUT WORKERS???? thats broken????"

## Decision

**A Prestige building holds Prestige only through its workers' work.**

1. The flat tier part goes: a tier step no longer pays ◆ by itself. A step gives what it opens (a place, a toggle), its small Effectiveness (D-0643) and so more ◆ for the same hands.
2. A Prestige building with nobody working holds no Prestige (the standing sliver goes; whether the standing base stays as a part of a staffed building's base is the builder's, simplest first).
3. With D-0665 (no division by places), a building's ◆ is: Prestige a point of work x the building's work, plus its unique bonus. The balancer (D-0645) re-sets Prestige a point of work so the pace holds (rungs about 25 to 30 by week 60, 37 to 40 by week 120, the first rung in week 2 to 3).

Overturns D-0300's tier part and D-0500's standing Prestige; D-0606's 14.5 goes with it.

## Consequences

- An economy change with D-0665, in one pass: a bench before and after, the golden re-based, a new game.
- The research screen's step lines, `prestigeFormula` and `docs/design/prestige.md`, `balance.md` follow.
- A worker's skill and the building's Effectiveness now decide a Prestige building's worth; an early base with weak workers holds less, so the first rungs are re-checked.
