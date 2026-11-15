---
id: D-0780
title: The Market's Trader place opens at a later tier
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0760 / D-0771 moved the Morale buildings' worker place to tier 2: at tier 1 they serve with nobody in them, so the early band keeps its hands for goods and Prestige. The Market still shows its Trader place from tier 1, though a tier-1 Market already sells its small stock with no Trader (D-0320, D-0770: no Trader = today's small stall). The designer, 2026-11-16, verbatim: "market trader slot should be unlocked later."

## Decision

The Market's Trader place opens at a later tier, not at tier 1. Until then the Market is the no-Trader stall it already is (the small stock at `P.quest.marketNoTrader` odds; selling always works). The tier is one entry in the same table as the Morale buildings' places (`P.base.needPlaceTier`, renamed if it now holds more than need buildings): tier 2 as the first value, the balancer's to move (D-0645).

## Consequences

- Both UIs show no Trader place below that tier and say when it opens; the auto-player does not try to staff it; a Trader left in the closed place shows idle until moved (as D-0771).
- The full stall and its premium Unknowns start one tier step later: unbenched until the one bench at the end.
