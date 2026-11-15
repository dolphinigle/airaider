---
id: D-0664
title: A number's formula is shown in the open: how a building's work and Prestige add up
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-15 playtest, verbatim: "need to be able to see formula for things. for example, my armory is generating 52.1 prestige but library is only 38 ish. why". The parts behind a building's work sat in a hover tip (against D-0637), and a Prestige building's ◆ showed as one figure with no sum.

## Decision

**General rule: where a number is shown in detail, how it adds up is shown with it, in the open.** First built on the building screen ("How it adds up"):

- A Prestige building's ◆ as its sum, each part with how it is counted: the tier part (14.5 a tier it runs at, while someone works there), the workers' part (26 x the building's work ÷ its places), the unique bonus (never more than the rest). Engine `prestigeFormula`; the text UI prints the same line.
- Every building's work as base x Effectiveness with each part that makes them (each worker, the standing base, gold levels, tier steps, switched-on goods, the relic, a Prestige dim).

Other numbers (a merc's work, Morale, Power, quest odds) follow as the playtest meets them.

## Consequences

- UI only; no rule or golden change.
- The answer to the designer's example: the workers' part is divided by the Job's places. The Library has two Scribe places, the Armory one, so one worker at the Library counts half of what the same worker counts at the Armory until the second place is filled.
