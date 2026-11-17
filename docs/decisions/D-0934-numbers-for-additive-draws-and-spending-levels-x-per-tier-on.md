---
id: D-0934
title: Numbers for additive draws and spending levels: X per tier on a rising point cost, thralls alike, a ration clock kept, Tier N portions nodes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0365]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0927 and D-0928 make need draws additive (each item draws its tier's X whatever else is on). D-0929 and D-0931 add a spending bar per good: a good raised to tier T draws X[T] and gives tier T's points, so X must rise with the tier. D-0932 and D-0933 ask that Morale cost more a point at each further step. D-0300's anchors stay (every need through tier 1 / 2 / 3 / 4 supports about Lv 9 / 14 / 18 / 20), so the points a tier adds are fixed: 6 / 34 / 51 / 72. E-0365's `paper-x.ts` holds the tables.

## Decision

Numbers and habits, the balancer's (D-0645, D-0915):

1. **`P.morale.itemWp` is X itself**, the WP a week one item draws: **0.019 / 0.042 / 0.069 / 0.101** (X[T] = 0.019 x T x 1.1^(T-1)). `basketQ` is deleted. A Morale point costs 0.019 / 0.021 / 0.023 / 0.025 WP a week by tier; each step up a good's bar costs 0.023 / 0.027 / 0.032 more for one more point, so every step buys less Morale a WP than the one below it. With every item to tier 1 / 2 / 3 / 4 on, a merc draws 0.10 / 0.77 / 1.87 / 3.59 WP a week (main: 0.75 / 1.26 / 2.09 / 3.49).
2. **Tier 4 stays a mild luxury that quest gold carries** (balance.md recommendation 4). The guide's 40% of a Lv 20 spine would need a tier-4 point at a third of a tier-3 point's cost, against D-0932. Tiers 1 and 2 are cheaper than before: with a rising point cost under D-0300's anchors, the tier-1 point is the cheapest.
3. **Thralls draw alike**: a dread item draws X like a merc's (the split's double draw goes; `dreadDraw` is not kept). Terror keeps `dreadFactor` 2. A thrall's dreads cost 0.10 / 0.39 / 1.01 / 2.02 WP to tier 1-4, 51-56% of a merc's from tier 2 (D-0299's two thirds).
4. **The opening's ration clock is kept** (D-0452): the starting vegetables, water and linen 1.8 / 1.8 / 3 become 0.25 / 0.25 / 0.5, about four weeks of the starters' Food and Drink rations as before. Wood (the builds) and herbs (the wounded) stay.
5. **Each need and dread building has Tier 2 / 3 / 4 portions** (`special:portions2..4`, under its tier step), priced as the tier's other node. It lets that need's goods be raised to that tier on the Needs screen. The auto-player buys one at 70 while a unit it serves is Morale-walled (else 25), raises a good a step while a unit is Morale-walled and the stock holds 6 weeks of the raised draw, and lowers it under 2 weeks.
6. **Prestige (D-0933) is read as already non-linear**: each rung asks 11.5 + k more Prestige held (a Prestige hand at Lv 10 holds 0.21 of a rung's step at rung 1 and 0.52 at rung 60) and each research of a section costs more than the last. No gain-side curve is added; if the designer wants a Prestige point itself to cost more as Prestige grows, the lever is a falling `buildingPerW` by building tier, proposed, not built.

## Consequences

- The goods a company draws early fall (tier 1 to a seventh), so early pressure moves to wood for builds, gold and Prestige; the bench reads the opening (E-0365).
- `docs/design/base.md` and `balance.md` sections 5 and 7 carry the numbers. NEW GAME on merge.
