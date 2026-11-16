---
id: D-0815
title: The overall manpower limit rises with the Prestige ladder's rungs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0813 set three limits (mercs, thralls, overall manpower) and left the overall limit's upgrade open ("??? upgrade"); Claude proposed a repeatable "Company Charter" research. The designer, 2026-11-16, verbatim:

> for overall manpower limit i think just tie to prestige tier.

The designer's "prestige tier" is a rung of the Prestige ladder (as in "when prestige tier unlcoks", D-0782).

## Decision

**The overall manpower limit is tied to the Prestige ladder** (designer): no upgrade of its own; the Company Charter proposal is dropped. Claude's fitting, the balancer's numbers:

1. The limit is a starting amount plus a step for the rungs paid: `P.prestige.manpower` { base 6, perRung 0.5 } to start (rung 4 about week 10: 8; about 28 rungs at week 60: 20; about 39 at week 120: 25.5). Rungs are paid once, so the limit never falls.
2. The ladder shows it: each rung that raises the limit says so beside its prize, and the screens that sell a room or a cell show the limit, what is used, and the rung that raises it next.
3. **The soft cap is the ladder itself** (D-0809 point 3): rungs cost more Prestige each and have no last one, so there is no hard cap on company size and the last few places are an endgame chase.

## Consequences

- Fame is what lets a company grow: Prestige, the game's main track, now gates size directly, and a company that neglects it stays small whatever it can house.
- Rooms and cells stay the per-kind limits bought in their buildings (D-0813 points 1 and 2).
- Built in the next round with D-0812 point 3, D-0814 and D-0809 point 4.
