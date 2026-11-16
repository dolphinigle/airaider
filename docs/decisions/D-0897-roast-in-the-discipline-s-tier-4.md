---
id: D-0897
title: The thralls' Discipline tier 4 adds roast
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Roast (meat + salt + herbs + mushrooms, the Kitchen, tier 4; D-0895, D-0896) served only the Food need's tier 4. Claude offered the Inn's or the Guild Hall's tier 4. The designer, 2026-11-17, verbatim:

> add roast to T4 discipline then.

## Decision

The thralls' Discipline tier 4 is dark essence, steel tools, beasts and **roast** ("Roast reward", Claude's label: the master's reward for the obedient).

## Consequences

- The dreads are not Morale needs, so D-0877's one-need rule holds. Roast serves the Food need's tier 4 and the Discipline's tier 4.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
