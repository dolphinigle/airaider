---
id: D-0950
title: For now the spine may count about two items a run that raise a skill to 4★ (FT-010)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

FT-010 (the star-raising currency items, each with a rarity that is the highest star it raises a skill to) is not designed or built. D-0938 budgets 4★ and better workers late, found mainly at the Inn. The designer, 2026-11-17, verbatim:

> balancer can also (for now) assume they get a few of the "upgrade to 4" currency throughout their run (eg 3).

Then, verbatim:

> ok maybe 2

## Decision

1. **For now the balancer may assume a competent run gets about 2 items that raise a skill up to 4★**, spread over the run, used on the workers that matter most.
2. It is a budgeting assumption only: nothing is built until FT-010 is designed. When FT-010 is designed, its real count and timing replace this one.

## Consequences

- The spine's rising worker star (D-0937, D-0938) counts these two raises besides recruiting.
- FT-010's step 3 (how many of each rarity a game gives out) starts from this number.
