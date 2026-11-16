---
id: D-0850
title: Decay at 3% a week for perishables, 2% for gold, 0.5% for other goods
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0849]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0849 (minutes before, nothing built) set decay to 5% / 2% / 0.5% a week as a trial. The designer, 2026-11-16, verbatim:

> actually make it to 3% perishable, 2% gold, 0.5% non perishable.

## Decision

`P.base.decay` = { gold: 0.02, goods: 0.005, perishable: 0.03 } a week (from 0.0075 / 0.0025 / 0.01). Half-lives: perishables about 23 weeks (about two game years), gold about 34, other goods about 138. The Guild Vaults' 10% a level (up to 8) is unchanged.

## Consequences

- Still a trial (D-0849's "try"): the balancer keeps these rates and moves the numbers around them (production, Morale goods, hard's enemy budget, the Vaults habit); what it would change in the rates themselves goes back to the designer.
- E-0350's first values (1% / 1% / 3%) ate 30% of the goods made in weeks 1-30 and dropped hard's shown odds from 53.7% to 34.5% through the Morale goods; perishables at 3% match that rate, other goods are half of it, and gold at 2% presses on the late pile (10,000 gold loses 200 a week).
- The auto-player now has a reason to buy the Guild Vaults (0 levels on every seed in E-0355); the balancer checks the habit.
