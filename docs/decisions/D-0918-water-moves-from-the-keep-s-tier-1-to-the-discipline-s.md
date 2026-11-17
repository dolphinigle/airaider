---
id: D-0918
title: Water moves from the thralls' Keep tier 1 to the Discipline tier 1 ("Hauling water")
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0362]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 split the five tier-1 basics for thralls as the Keep's water, vegetables, herbs and linen and the Discipline's wood. With the ration (D-0903), the Discipline's tier 1 puts a thrall's whole draw on wood (0.3 a week, twice a merc's), and E-0362 saw wood run short. The designer, 2026-11-17, verbatim:

> (4) you can move ONE of the t1 thrall goods from the other building to that. i think t1 should be all 5 basic goods right?

## Decision

Yes: the two tier-1 rows together are the five basics. **Water** moves to the Discipline (Claude's pick: hauling water beside hauling wood, and water is the cheapest, most plentiful basic). The Discipline's tier 1 becomes "Hauling wood" (wood) and "Hauling water" (water). The Keep's tier 1 becomes vegetables, herbs and linen.

## Consequences

- Changed on `docs/production-chains.html` and ported (`port-data.mjs`) by the E-0363 balancer.
- Wood's draw per thrall halves.
