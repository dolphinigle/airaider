---
id: D-0788
title: The Market sells Unknowns only with a Trader at work; the always-stocked plain recruit is gone
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0787]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The stall (`restockMarket`, `v5/src/engine/roster/index.ts`) always stocks one plain 1★ recruit Stranger at level 1 (40 gold), sold with or without a Trader (a Claude reading from v4, quests.md "Market wares"), and its small stock (no Trader) also sells the first `P.roster.marketSmallWares` (2) of the week's wares, which are Unknowns 70% of the time and all recruits until the pens or the forge stand. So a player gets cheap recruits every week with nobody in the Market. The designer, 2026-11-16, playtesting, verbatim, in order:

- "market recruit ticket price is too cheap later on the game. i think you want to scale the recruit level by threat level or something" (D-0787)
- "i think you want recruit tickets in market to be rarer in general or the more expensive variants so putting merchant there becomes worth it."

## Decision

The designer's aim: recruit tickets at the Market are rarer or the dearer kind, so that staffing the Trader is worth it. The fitting is Claude's (delete over add; the balancer keeps the final say on every number, D-0645):

1. **The always-stocked plain 1★ recruit is removed.** D-0787 (its price at the threat level) is superseded with it.
2. **With no Trader at work the stall sells goods only.** A week's ware that is an Unknown (recruit, captive, Material) needs the Trader, wherever it falls among the wares; the small stock is the goods among the first `P.roster.marketSmallWares` wares and the tier-1 standing goods at the smallest bundle, as before.
3. **With a Trader the Unknowns are as they are**: dealt among the week's wares, the star from the Trader's work (D-0770), the level the roster's median, premiums on top. Those are the dearer variants the designer names.

## Consequences

- A tier-1 Market sells no Unknown at all (the Trader place opens at tier 2, D-0780): early recruits come from the Inn, quest drops and events.
- How many of the Trader's wares are Unknowns (`P.roster.marketGoodsShare` 0.3 goods, so about five Unknowns a week) is the "rarer in general" number, left as it is for the one bench.
- The auto-player's band may grow slower early; the builder measures roster size by week on a few seeds before and after, and the bench rules on the pace.
- Both UIs: the no-Trader stall says recruits and other Unknowns need a Trader. The dice order changes (one ticket fewer a week): the reference run is re-based, a new game is needed.
