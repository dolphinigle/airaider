---
id: D-0936
title: A Morale point costs the same WP at every tier; the Morale a level needs climbs steeply instead
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0932, D-0933]  # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0932 and D-0933 made Morale (and Prestige) grow less than linearly. The balancer's first reading put the curve on the price: X[T] = 0.019 × T × 1.1^(T−1), so each tier's point costs a little more WP (0.019 → 0.025 WP a point). After that was shown, the designer, 2026-11-17, verbatim:

> wait no, i think instead of having wp per merc per week increase, we should let it be fixed, but instead, make the morale requirement increase higher accordingly? so instead of say making wp per merc more expensive by 5x at tier 4, make morale needs 5x as much increase as before to gain level or osmething. (the number should be balancer, ideally i think its 20x or even 100x for me personally buttrust balancer)

## Decision

1. **The price of Morale is fixed.** A Morale point costs the same WP a merc-week at every tier and every spending level. A good raised to tier T draws T times the tier-1 X and gives T times the points (D-0929, D-0931 keep their shape).
2. **The requirement climbs instead.** The Morale a merc needs for each further level (`forLevel`) rises steeply, so the top levels take far more Morale than the low ones. The non-linear feel of D-0932 lives here, not in the price.
3. **The steepness is the balancer's.** The designer's own lean is steep: the top of the curve 20x or even 100x the climb of the low levels. The balancer sets it on paper against the spine and shows the Morale a level needs, and the WP a merc-week that buys it, level by level.
4. **Prestige the same (Claude's reading of D-0933 under this rule):** a Prestige point costs the same WP however much is held; what each further step of Prestige must reach climbs instead. The balancer shows that table too.

## Consequences

- D-0932 and D-0933 are superseded: their rising price per point goes.
- The balancer redoes its X per tier (D-0934's 1.1 factor goes) and re-derives `forLevel`; D-0300's anchors (every need through tier 1 / 2 / 3 / 4 reaching about Lv 9 / 14 / 18 / 20) are the balancer's to keep or move to fit the steeper climb.
