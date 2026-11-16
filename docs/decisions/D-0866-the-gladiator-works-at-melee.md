---
id: D-0866
title: The Colosseum's Gladiator works at Melee, not Athletics
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Colosseum's Gladiator (a Prestige Job, thralls only, D-0428) works at Athletics, a skill every unit holds. The designer asked, 2026-11-16, verbatim:

> btw for the thrall galidator slot in the prestige building, does it test melee combat or athletics?

Claude answered Athletics, and that every Job reads a work skill, so Melee would make it the first Job on a battle skill. The designer, verbatim:

> yup change it.

## Decision

The Gladiator works at **Melee**: its work is the Job's usual work formula at the thrall's Melee level (its working level under Terror, as for any skill). A thrall without Melee works at the unskilled floor, as any unit without a Job's skill does.

## Consequences

- The first Job on a battle skill; the engine's Job skill type widens to take one. The Job's skill shows in both UIs as any Job's does.
- Captives come from the same generator as mercs, battle skills included, so a Melee thrall is a find to put in the Colosseum.
- The auto-player's staffing reads the Job's skill as before; the balancer checks the Colosseum's Prestige once thralls with Melee are scarcer than Athletics (held by all).
