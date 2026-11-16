---
id: D-0813
title: "Three limits: mercs by the Dormitory, thralls by the Captive Quarters, and an overall manpower limit with its own upgrade"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0810 and D-0812 put mercs and thralls on one shared housing limit, and Claude asked which building's tier that limit should read. The designer answered with the structure, 2026-11-16, verbatim:

> there should be three numbers: merc limit (dorm upgrade), thrall limit (thrall room upgrade), and overall manpower limit (??? upgrade)

## Decision

**Three limits** (designer):

1. **The merc limit**: the Dormitory's rooms, raised by its upgrades (D-0809's ladder: 4 at build, then 8 / 12 / 15 / 17; the balancer's).
2. **The thrall limit**: the Captive Quarters' cells, raised by its upgrades (D-0809's ladder: 2, 2, then 4 / 8 / 10; the balancer may raise it now that the overall limit binds).
3. **The overall manpower limit**: mercs + `P.base.thrallHousing` (0.8, D-0810) x thralls may not pass it. It has its own upgrade. Rooms and cells together may add up to more than it: the player chooses the mix inside it.

This replaces the fittings of D-0810 (points 2 and 3) and D-0812 (point 2's single ladder read off a building's tier); D-0810's 0.8, D-0812's thrall trade and D-0809 points 3 and 4 stand.

**The "??? upgrade" (Claude's proposal, waiting on the designer):** a repeatable research, **"Company Charter"**, in the Prestige tab beside Relic slots and the Forge, on offer once the Library stands. Each level raises the overall limit by a step (starting +2), costs Prestige held and gold, and each level costs steeply more than the last with no last level: this is D-0809's soft cap ("the "20" is for endgame stuff, and it should be really really expensive. there hsould therotetically be no hard cap just soft cap"), now on the overall limit instead of on rooms. Fame is what lets a company grow, so the game's main currency gets a late use. The starting limit (with no Charter) and the step are the balancer's; Claude's start: 8 with no Charter, so the opening is not gated by it.

## Consequences

- With an overall limit doing the capping, the rooms and cells ladders can be generous enough for a merc-only or a mostly-thrall company; the balancer sizes all three.
- Built in the next round with D-0812 point 3 (the Thrall masters' work shared among the thralls) and D-0809 point 4 (adding a body against improving one), then benched.
- If the designer names a different home for the overall limit's upgrade (a building's tiers, the Guild Hall, the War Room), only where the upgrade sits changes.
