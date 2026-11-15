---
id: D-0771
title: Morale buildings' worker places open at tier 2; they stand for 1 work with nobody in them
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0340]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0760 (designer) opens a Morale building's worker place at a later tier and leaves the tier to the balancer: "or rather, figure out what tier it should unlock (balncer work)". It also leaves the builder the work such a building does with nobody in it.

## Decision

- **Every Morale building's worker place opens at tier 2** (`P.base.needPlaceTier`: Mess Hall, Tavern, Bathhouse, Laundry, the Infirmary's Doctor, the Common Room's Entertainers). It's one per-building table, so a later balancer can move one building alone.
- **A Morale building stands for 1 work at every tier** (`P.base.needStanding`). That is one starter worker's work (W at skill 1), so the early game is no harder than with a worker. A worker's work adds on top once the place is open.
- **Left out:** the Torture Chamber keeps its tier-1 Thrall master place and its staffed gate (a dread, Terror's side, not a Morale building). The Captives' Yard has no Job. The Infirmary's Patient beds are not worker places and stay from tier 1.
- **The auto-player's habit is fixed:** it scored an unstaffed need building's tier step at half (40 instead of 80), so it never opened the places. A Morale building below its place tier now counts as serving. Without the fix, the tier-2 rule left Morale walled at 25% and staffed under a fifth of today's Morale workers (E-0340 round t2).

## Why tier 2 (E-0340, 6 seeds × 120 weeks)

- **The early game is freer:** 6.15 hands free for goods and Prestige in weeks 1-20 against 5.33. Morale in weeks 1-20 is 5.2 against 3.6, at the Morale gate 20% against 39%, and 2 mercs left over Food/Drink against 11.
- **Prestige moves faster:** rungs 28.0 / 38.3 at weeks 60 / 120 against 23.0 / 36.5.
- **A worker is still worth a merc once the place opens:** the auto-player keeps 5.5 mercs in Morale buildings by weeks 81-120 (5.3 today).
- **Tier 3** froze the early game no more (6.15 hands), paid fewer rungs (25.2 / 36.2), and stalled one seed (rungs 25 at 120, a 38,427-gold pile).

## Consequences

- Morale runs higher later (weeks 41-80: 26.2 against 17.9). Morale-walled falls to 9.8% of mercs, just under the 10-40% window. The next lever, if play finds Morale too easy, is `needStanding` (1 → 0.5), not the tier.
- Old saves load: a worker in a place now closed shows idle ("no usable slot") until moved.
