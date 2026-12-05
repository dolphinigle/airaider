---
id: D-1242
title: Over the manpower limit only the limit's worth of units works, the rest idle
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-05
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0840, D-0848] # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: []                # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0839 (the designer) made the overall manpower limit a soft cap; D-0840 and D-0848 (Claude) put its cost on Morale: while over, every merc's Morale and every thrall's Terror supported ceil(points over x 6) levels fewer. One merc over cost every unit 6 levels at once, which buried a company it should have warned. The designer, 2026-12-05 (D-1103 point 1031), replaced it.

## Decision

The designer: "if manpower is lacking, instead of punishing by minus max level, instead make it so only the manpower under limit can work. e.g, you have 13 people but 11 manpower, 2 must be idling." / "so player can still recover from that"

1. **No level is lost over the limit.** Morale (Terror) supports its own level, always.
2. **The work is capped at the limit.** The units at work take at most the limit's manpower (a merc 1, a thrall 0.5, a captive none). At work means a worker seat in a Job, a place in the quest squad, or a loan. A Patient bed (rest), a trainee place and a lesson are not work (Claude's reading: recovery and learning stay open).
3. **Who idles is the player's pick.** A seat, a squad place or a loan past the limit is refused with the reason and the way back ("Manpower full: 11 of 11 at work, so X idles. Take someone off work first, or reach ◆N (limit → L).") and is not offered. A unit already at work may change seats or go on the quest.
4. **If the limit falls under the work** (a rung's manpower lost when the Prestige held falls, D-1076, or a captive at work made a thrall), the newest joiners leave their worker seats until the work is within; the squad and the loans stay.
5. Joins are still never blocked by the limit (D-0839); the hire warning and End week's warning say how many must idle and the way back.

## Consequences

- `P.prestige.manpower.overLevels` and `Merc.over` are gone; roster's `supported` is the score's level. The manpower view's cost reads "2 must idle"; the Morale list has no penalty row.
- Pages: [base.md](../design/base.md) "Housing", [mercs.md](../design/mercs.md), [prestige.md](../design/prestige.md).
- E-0356's number (6 levels a point) no longer applies; the auto-player still never hires over the limit by choice.
