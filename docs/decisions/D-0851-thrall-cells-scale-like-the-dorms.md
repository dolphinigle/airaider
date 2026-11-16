---
id: D-0851
title: Thrall cells scale like the merc dorms: 4 at build, then 8 / 12 / 15 / 17
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0852     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Cells (the Captive Quarters' thrall places) stood at 2 at build, then 2 / 4 / 8 / 10 by tier (D-0300, D-0809), against the dorms' 4 / 8 / 12 / 15 / 17. Cells were kept small because thralls gave too many workers. E-0357: with masters placed first, the thrall company reaches 8 thralls and the cells' 10 are the next wall; "mostly thralls" is not reachable. The designer, 2026-11-16, verbatim:

> fix thrall cell to be the same scaling as merc dorms. the main issue is gone (the main issue was previously too much worker, now with the manpower system its gone)

## Decision

`P.base.cells` = the dorms' table, [4, 8, 12, 15, 17] (was [2, 2, 4, 8, 10]). Cells keep the dorms' copy price (`roomCopyStep`) and the soft cap past the top tier (`extraRoomGrowth`), as now. The overall manpower limit (a thrall 0.5, D-0843; the soft cap, D-0839) is what holds the workforce now.

## Consequences

- A thrall company can reach 17 thralls before the soft cap (8.5 of the limit); masters (one per four) and the manpower limit pace it, not the cells.
- The balancer checks the thrall company and the default company on its rounds; the cell prices are its call.
- `design/base.md` and `design/balance.md` cell lines follow this record.
