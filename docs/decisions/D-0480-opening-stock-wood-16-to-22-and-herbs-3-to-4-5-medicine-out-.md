---
id: D-0480
title: "Opening stock: wood 16 to 22 and herbs 3 to 4.5 (Medicine out stays rare, the opening wood wall)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0147, E-0148, E-0151]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Medicine out must stay RARE for a sensible player (D-0451, designer). B4 (E-0147) failed it on held-out seeds 101 and 103 (8/7 and 7/6 no-medicine/unhealed weeks); the openings of seeds 1-40 x 12 show it is general (73 no-medicine and 39 unhealed weeks, 6-8 on seeds 8, 20, 24, 27). The goals in those weeks (E-0148, E-0151 raw): wood near 0 in weeks 3-9 on 16 of 40 seeds (the known balancer item: the Work Yard's one Laborer splits wood and water, and the Hygiene ration draws 0.15 wood a merc), so the Hunter's Lodge (herbs), the Market (2 WP wood each) and the rest wait while 300-650 gold sits idle; the 3 herbs last to about week 5 once the roster is 6. A habit that dropped the push for free rations (Clothing's flax yield) did nothing (73 to 74), nor did a Medicine push of 70 (to 47).

## Decision

`P.start.stock.wood` 16 to 22 and `P.start.stock.herbs` 3 to 4.5 (params.ts). The other starting rations stay (the clock is still a clock: water and vegetables about 2 weeks for six mercs).

## Consequences

E-0151, weeks 1-12: seeds 1-40 no-medicine 73 to 19 weeks (unhealed 39 to 9), wood-walled seeds 16 to 5, rungs by week 12 180 to 200, first rung in weeks 2-4 34 to 33 of 40, never week 1; seeds 201-208 no-medicine 31 to 13 (unhealed 23 to 7), rungs 25 to 34. The whole-run effects are in the B5 confirm (E-0152).
