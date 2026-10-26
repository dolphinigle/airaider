---
id: D-0271
title: "From Prestige IV Medium quests are the norm; every board offers a ticket"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0260]            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-26: "after Prestige 3 medium quests should be the norm, i.e., at most one short quest in the quest board. And guarantee at least one of the three quests offered offers some kind of non-gold reward like tickets."

## Decision

Everything in D-0260 stands except how a board is dealt once Medium opens:

- **From Prestige IV a board has at most one Short.** IV–VI deal Short, Medium, Medium; from VII, Short, Medium, Marathon. Before IV, all Shorts as before.
- **At least one of the board's three quests offers a ticket.** If none rolled one, one quest (picked at random, kept as the deed quest if it was one) is dealt again with a ticket. The ticket comes out of the quest's value budget like any other, so its gold drops by the same amount.

## Consequences

- The deed quest's own length rule (deedSpec) is unchanged.
