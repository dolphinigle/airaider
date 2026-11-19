---
id: D-1067
title: "The Morale buildings' staff serve mercs and thralls alike: a thrall gets the same service share as Terror; its dread goods are its upkeep less that share"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1063, D-1064, D-0812]
superseded-by:
evidence: [E-0378]
sources: []
---

## Context

D-1063 gave thralls no service: the Morale buildings' staff (entertainers and the rest) served mercs only, and D-1064 pegged a thrall's upkeep to ¾ of a merc's Morale goods + staff service + wage, all paid in dread goods. A thrall-heavy company paid for staff that served only its mercs.

## Decision

The designer, verbatim (2026-11-19): "also theres a morale issue with entertainer slots, because they only work for mercs, its "less efficient" for thrall heavy companies, correct? in that case, i think its better to make entertainer provide BOTH MORALE AND TERROR. pls rebalance terror with this in mind (essentially reducing the WP for all thrall needs i think?)", "what do u think?", "it also make their mathing consistent regarldess whether its a merc company or a tharll company".

1. **A Morale building's staff serve every unit** (designer): their work × 10 split over the mercs and the thralls; a merc gets its share as Morale in that need, a thrall as Terror (its own row, "Staff service").
2. **The peg is unchanged** (D-1060, D-1064): a thrall's upkeep T = ¾ (a merc's Morale goods + staff service + wage). It now gets the row's staff service share s (the same a merc gets), and its dread goods are T − s (Claude's derivation): 1.76 / 4.26 / 7.39 / 11.43 WP at the tier peaks (was all of T: 1.76 / 5.10 / 9.85 / 16.45).
3. **The dread items** (D-1065's rule on the goods part): T1's fill 0.294 WP sets every tier (the higher tiers' fills, 0.237 / 0.246 / 0.272, are under it, and an item never draws less at a higher tier). Terror to reach is unchanged (T). To climb past a tier's peak a thrall needs 15 of 18 / 25 of 30 / 37 of 42 options.
4. More units dilute the staff's service, so a thrall-heavy company hires staff as a merc company does a head: the cost the peg already counts in s.

## Consequences

- Engine: `servicePoints` splits over mercs + thralls; `staffTerror` and the thralls' `Service` need key (week.ts); the Terror list's "Staff service" row (views.ts).
- Paper: derive.mjs `th.service`, `th.goods`; the thrall walkthrough counts the service first. The thrall company now nets more than mercs on the same manpower at every tier's peak (+2.2 / +13.9 / +43.9 WP a week, whole masters).
