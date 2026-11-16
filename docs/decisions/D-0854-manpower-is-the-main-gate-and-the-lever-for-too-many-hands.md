---
id: D-0854
title: The manpower limit is the workforce's main gate and the one lever for too many hands; rooms and cells follow it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0853]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0852 set dorm rooms and cells both to 4 / 8 / 12 / 16 / 20. E-0355 found that at a limit of 8 + 0.4 a rung, rooms (not the limit) walled the opening until about week 20. Cells had been kept small because thralls gave too many workers. Right after D-0852, the designer, 2026-11-16, verbatim, in three messages (D-0853 held the first two; this record adds the third):

> the MANPOWER should be the main gate not this

> if the room is the main gate then it should be rebalanced, e.g., 5 10 15...

> my concern of "too much staff not enough optimization" should be solved by LOWERING mainpower, if it is an issue

## Decision

- The overall manpower limit (D-0839, the soft cap) is the main gate on how many mercs and thralls a company holds, all game. Rooms and cells are a gold and goods price for housing, not the wall.
- **Too many hands** (a company that wins by headcount rather than by placing its people well) is answered by lowering the manpower limit (`P.prestige.manpower` base or per rung, or a thrall's share `P.base.thrallHousing`), never by shrinking rooms or cells.
- D-0852's 4 / 8 / 12 / 16 / 20 is the starting table. If the bench shows rooms or cells binding before the limit (a hire or thrall upgrade waiting on a room while the limit has space, for a real share of weeks), the balancer raises the table (the designer's example: 5 / 10 / 15 / ...), dorms and cells kept the same.
- The table, the room prices and the limit's numbers are the balancer's; the principle is the designer's.

## Consequences

- The bench reports, by band, the share of weeks the rooms (or cells) are full while the limit has space, against the share at the limit.
- A company sits near its limit, not its rooms, from the opening on; rooms are bought ahead of the limit.
- With cells no longer small, the balancer checks whether the thrall company now has too many hands; if so, the limit or the thrall's share comes down.
