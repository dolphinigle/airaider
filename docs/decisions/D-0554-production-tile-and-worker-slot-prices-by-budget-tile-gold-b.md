---
id: D-0554
title: Production tile and worker slot prices by budget: tile gold by Build tier, x1.2 a tile; slot copies x1.8
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-13
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0201]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0549 left the tile and worker slot prices as placeholders: a bought tile 20 g x 1.25 a tile at every tier, a slot copy x1.5 compounding. A flat 20 g tile is nothing by week 30 (E-0200: tiles 9% of the gold spent, boosts at 400 g never bought), so tiles stop being a choice once the T2-T4 buildings come. AGENTS.md's prototype rule: price by a budget on paper (income by week band against the price), then one quick bench. Median gold income a week from the last bench: weeks 1-10 94 g, 11-30 283, 31-60 691, 61-90 1044, 91-120 948. Targets: the next tile about 0.2-0.5 weeks of that stage's income; slot copies climbing to about 1-2 weeks; no wall in the opening.

## Decision

- **A bought tile** costs 25 / 80 / 200 / 400 g by the building's Build tier T1-T4 (`buildTier`: the tier of its starting good, Smithy 3, the magic workshops 4), x1.2 for each tile already bought in that building, gold only (`P.base.tile.gold`, `P.base.tile.growth`).
- **A worker slot copy** costs its row's price x1.8 a copy, compounding, gold and goods alike (`P.base.slotCopyGrowth`, was x1.5).
- With D-0555's 2 starting tiles the first bought tile is tile 3.

The budget (tile n = the n-th tile of a building, tiles 1-2 free; slot copy k = the k-th bought copy; gold row 10 / 40 / 120 / 300 by tier):

| stage | income a week | tiles bought then (price) | tile, weeks of income | slot copies bought then (price) | slot, weeks of income |
|---|---|---|---|---|---|
| wk 1-10 | 94 g | T1 tiles 3-5 (25, 30, 36) | 0.27-0.38 | T1 copies 1-3 (10, 18, 32) | 0.1-0.34 |
| wk 11-30 | 283 g | T1 tiles 6-8 (43-62); T2 tiles 3-5 (80, 96, 115) | 0.15-0.41 | T1 copies 4-6 (58, 105, 189); T2 copies 1-3 (40, 72, 130) | 0.14-0.67 |
| wk 31-60 | 691 g | T2 tiles 6-8 (138-199); T3 tiles 3-5 (200, 240, 288) | 0.2-0.42 | T2 copies 4-6 (233, 420, 756); T3 copies 1-3 (120, 216, 389) | 0.17-1.1 |
| wk 61-90 | 1044 g | T3 tiles 6-8 (346-498); T4 tiles 3-5 (400, 480, 576) | 0.33-0.55 | T3 copies 4-6 (700, 1260, 2267); T4 copies 1-3 (300, 540, 972) | 0.29-2.2 |
| wk 91-120 | 948 g | T4 tiles 6-8 (691-995) | 0.73-1.05 | T4 copies 4-6 (1750, 3149, 5669) | 1.8-6.0 |

Past the 8th tile and the 4th slot copy at a tier the price runs above the band on purpose: a soft cap that keeps more of the same a choice, not a default.

## Consequences

- Tiles stay a real choice at every tier: the first tile of a new building is about a quarter to half a week of the income of the stage it comes in. The opening is not walled: the first tile is 25 g (0.27 weeks), and in E-0201 the bot bought its first tile in week 9 as on main.
- Slot copies get dear past the 4th at a tier; their goods grow x1.8 too, so a deep T4 Job is a goods sink as well.
- E-0201's quick bench: first rung, gold-wall depth and deaths as main; rungs at week 120 97% of main over seeds 1-3, inside path noise; tiles took 5-8% of the gold spent at home (main 6-13%).
- design/balance.md "Production tiles" and design/base.md "Production" carry the numbers.

## Options considered

- One tile price for every tier (main's 20 g x1.25): a T3-T4 building's first tiles cost 0.02-0.03 weeks of income, no choice at all; steeper growth alone would wall the T1 buildings' later tiles long before it priced the T4 ones. The tier row prices the building, the growth prices the depth.
- Keep slot copies at x1.5: the 4th copy at a tier costs 3.4x the first (x1.8: 5.8x), so a Job fills to 5-6 workers before the price bites, and the climb to 1-2 weeks of income comes only past the 6th copy.
