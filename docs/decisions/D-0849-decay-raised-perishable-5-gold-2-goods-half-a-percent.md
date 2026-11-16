---
id: D-0849
title: Decay raised to 5% a week for perishables, 2% for gold, 0.5% for other goods
status: superseded        # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0850     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0790 added Song of Syx style decay. E-0350 (D-0792) set it at 0.75% of the gold held a week, 0.25% of goods and 1% of perishables (the food and drink): half-lives of about 92, 277 and 69 weeks, against a 12-week game year (D-0426). Asked the rates, the designer, 2026-11-16, verbatim:

> ok i think you should adjust: half time of perishable should be one year. then adjust the rest in proportion to that.

Claude asked which year: the game's 12 weeks (perishable 5.6%, gold 4.2%, goods 1.4% at today's proportions) or 52 (1.3%, 1.0%, 0.33%). The designer, verbatim:

> try: 5% for perishable, 2% for gold, 0.5% for non perishable.

## Decision

`P.base.decay` = { gold: 0.02, goods: 0.005, perishable: 0.05 } a week (from 0.0075 / 0.0025 / 0.01). Half-lives: perishables about 13.5 weeks (about a game year), gold about 34, other goods about 138. The Guild Vaults' 10% a level (up to 8) is unchanged.

## Consequences

- "try": a trial. The balancer runs it, keeps these rates and moves the numbers around them (production, Morale goods, hard's enemy budget, the Vaults); what it would change in the rates themselves goes back to the designer.
- E-0350's first values (1% / 1% / 3%) ate 30% of the goods made in weeks 1-30 and dropped hard's shown odds from 53.7% to 34.5% through the Morale goods; perishables at 5% press harder on food and drink, gold at 2% on the late pile (10,000 gold loses 200 a week).
- The auto-player now has a reason to buy the Guild Vaults (0 levels on every seed in E-0355); the balancer checks the habit.
