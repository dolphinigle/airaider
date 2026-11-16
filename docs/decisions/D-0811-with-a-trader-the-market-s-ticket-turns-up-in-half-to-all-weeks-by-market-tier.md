---
id: D-0811
title: With a Trader the Market's ticket turns up in half to all weeks, by Market tier
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0795 set the Market's one plain ticket a week to turn up in 10% of weeks with no Trader and 35% with one (Claude's starting numbers). Told those numbers, the designer, 2026-11-16, verbatim:

> 35% with one is too harsh. with one should be 50% to 100% of one ticket i think.

## Decision

With a Trader at work the week's stall holds its one plain ticket in **50% to 100% of weeks** (designer). Claude's fitting of the range: it rises with the Market's tier, 50% at tier 2 (where the Trader place opens), 75% at tier 3, 100% at tier 4 (`P.roster.marketTicket.trader` becomes a by-tier table). Still at most one plain ticket a week. With no Trader it stays 10%; premiums stay 15% a tier with a Trader. The balancer keeps the final say inside the designer's range.

## Consequences

- Staffing the Trader is clearly worth a body for a company that wants recruits or captives, and upgrading the Market makes the ticket a weekly certainty.
- D-0795's other points stand (the wares are goods, a ticket on the stall is buyable by anyone, no always-stocked recruit).
- Goes in with the balancer's merge; both UIs print the current tier's chance.
