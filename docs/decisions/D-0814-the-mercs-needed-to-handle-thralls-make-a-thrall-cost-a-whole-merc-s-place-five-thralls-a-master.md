---
id: D-0814
title: The mercs needed to handle thralls make a thrall cost a whole merc's place: five thralls a master
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A thrall counts 0.8 of a merc against the overall manpower limit (D-0810, D-0813), and D-0812 point 3 made the Thrall masters' work shared among the thralls, with `P.captives.thrallsPerMaster` 4 as Claude's starting number. The designer, 2026-11-16, verbatim:

> need to fix so more mercs are needed to handle more thralls so that the math evens out (i.e., the "0.8x cheaper than merc" becomes 1.0) (you can adjust the number a bit)

## Decision

The mercs who handle thralls are sized so that a thrall, with its share of a handler, takes about one merc's place (designer). At 0.8 a thrall the missing 0.2 is a fifth of a merc: **one Thrall master fully handles five thralls** (`P.captives.thrallsPerMaster` 5, replacing D-0812's starting 4). Five thralls and their master take 5 x 0.8 + 1 = 5 places for five workers: 1.0 each. The balancer may move 0.8 and 5 together, keeping thrall share + 1 / thralls a master at about 1.

## Consequences

- A thrall is no cheaper in places than a merc; what it saves is upkeep (no wage, dread goods at two thirds of a merc's needs, D-0812 point 4), and what it cannot do is quest.
- Handling is D-0812 point 3's rule (the masters' work shared among the thralls, mercs only); a master above ordinary skill handles more, so a good Intimidation merc is worth finding.
- Built in the next round with D-0813.
