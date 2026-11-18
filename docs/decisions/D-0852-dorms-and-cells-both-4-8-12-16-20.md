---
id: D-0852
title: Dorm rooms and thrall cells both 4 at build, then 8 / 12 / 16 / 20
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0851]      # e.g. [D-0003]
amends: [D-0809]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0851 (minutes before, nothing built) gave the cells the dorms' table, 4 / 8 / 12 / 15 / 17 (the dorms' numbers from D-0809). The designer, 2026-11-16, verbatim:

> i think you want to fix it so both are 4 8 12 16 20.

## Decision

`P.base.dormRooms` and `P.base.cells` are both [4, 8, 12, 16, 20]: 4 at build, then the cap by tier 1 to 4. This amends D-0809's dorm numbers (4 / 8 / 12 / 15 / 17) and replaces D-0851's cells. The copy price (`roomCopyStep`) and the soft cap past the top tier (`extraRoomGrowth`) stay shared and unchanged; the rest of D-0809 stands.

## Consequences

- The overall manpower limit (8 + 0.4 a rung, a thrall 0.5; the soft cap D-0839) and one master per four thralls pace the workforce; rooms and cells are no longer the late wall (20 mercs and 20 thralls take 30 of a limit of about 24 at week 120, so the limit binds first).
- The balancer checks the default and the thrall company on its rounds; the room prices are its call.
- `design/base.md` and `design/balance.md` room and cell lines follow this record.
