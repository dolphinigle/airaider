---
id: D-0827
title: The four human races have no attribute shift
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer left the four human races' attribute shifts to Claude (D-0826: "attribute shifts should be up to u"). The other five races each have +1 to one attribute and −1 to another (D-0298).

## Decision

The four human races have no attribute shift, as the single human had.

- The five non-human races form a closed ring over the five attributes: each attribute is raised by exactly one race and lowered by exactly one (wolfkin DEX+ INT−, catfolk CHA+ CON−, elf INT+ STR−, dragonkin CON+ DEX−, orc STR+ CHA−). Four more shifted races would break that, and any four pairs would make some attributes commoner than others.
- The humans are the neutral baseline the other races are read against; what tells one human race from another is its look, its names and its linked Style.
- Prototype: no new numbers where none is asked for. The balancer keeps the final say.

## Consequences

- With humans 4 in 9 (D-0826), more recruits have no race shift; the roster's average attributes do not move (the shifts of the others sum to zero).
- If playtests find the four read as the same unit with a different label, the cheapest answer is one small shift each, taken up then.
