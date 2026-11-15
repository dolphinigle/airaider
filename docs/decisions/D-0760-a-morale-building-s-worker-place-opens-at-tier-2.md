---
id: D-0760
title: A Morale building's worker place opens at tier 2
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Each Morale (need) building has a worker Job from tier 1 (the Mess Hall's Cook, the Tavern's server and the like); with nobody in it the need can go unserved ("Mess Hall has no worker"). Early on a band has four to eight mercs and every one of them is needed on goods and Prestige. The designer, 2026-11-16, verbatim: "most morale buildings should start unlocking theri worker slot when you reach tier 2 on them i think. nobody going to assign workers on them at tier 1." Then, at once: "or rather, figure out what tier it should unlock (balncer work)"

## Decision

A Morale building serves its need with nobody working in it until its worker place opens at a later tier, where a worker makes it serve better (more work, as today's rules read work). WHICH tier the place opens at (2 was the designer's first thought) is the balancer's to find, per building if they differ. "Most": every need building whose Job is a plain worker; the Infirmary's Patient beds are not worker places and stay from tier 1 (its Doctor place follows the rule); the builder lists any building it leaves out and why.

How much a tier-1 building serves with nobody in it (the unstaffed base it already has, or a number) is the builder's first value and the balancer's to move (D-0645).

## Consequences

- The early game no longer asks for a merc in each need building; "X has no worker" stops being a tier-1 warning.
- This answers the open question whether need buildings keep an unstaffed base: they do, and at tier 1 it is all they have.
- New game; unbenched until the one bench at the end.
