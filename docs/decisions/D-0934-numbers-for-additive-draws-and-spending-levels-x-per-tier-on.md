---
id: D-0934
title: Numbers for additive draws and spending levels: a flat Morale price X = 0.025 x tier, a climbing Morale table and Prestige ladder, thralls alike, a ration clock kept, Tier N portions nodes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0368]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0927 and D-0928 make need draws additive (each item draws its tier's X whatever else is on). D-0929 and D-0931 add a spending bar per good: a good raised to tier T draws X[T] and gives tier T's points. D-0936 (superseding D-0932 and D-0933) fixes the price of a Morale point and of a Prestige point, and moves the climb into what each further level and rung needs: the designer, verbatim, "make morale needs 5x as much increase as before to gain level or osmething. (the number should be balancer, ideally i think its 20x or even 100x for me personally buttrust balancer)". E-0368's `paper-x.ts` holds the tables.

## Decision

Numbers and habits, the balancer's (D-0645, D-0915):

1. **`P.morale.itemWp` is X itself**, the WP a week one item draws: **0.025 / 0.05 / 0.075 / 0.1** (X[T] = 0.025 x T). `basketQ` is deleted. A Morale point costs 0.025 WP a merc-week at every tier and every step of a good's bar. With every item to tier 1 / 2 / 3 / 4 on, a merc draws 0.13 / 0.93 / 2.13 / 3.83 WP a week (main: 0.75 / 1.26 / 2.09 / 3.49). The first try, 0.018, left Morale too cheap to bind on the bench (E-0368 x3: mean Morale 87 at week 120 for a mean Lv 11, Morale-walled 8%, at the gate 17-22%). Tier 4 stays the luxury quest gold carries (recommendation 4): a flat price cannot bring it to the 40% pattern while Lv 20 asks 220 points.
2. **`P.morale.forLevel` climbs**: Lv 9 7.6, Lv 10 14, Lv 12 27, Lv 14 45, Lv 16 75, Lv 18 120, Lv 19 160, Lv 20 220. The Lv 19 to 20 step (60) is 120x the Lv 4 to 5 one and 9x the Lv 9 to 10 one, the top of the designer's 20-100x. Lv 3-6 keep BT-002's 1.5 / 2.5 / 3 / 3.5. (The first try, 1.36x a level from Lv 7, left Lv 10-15 too cheap on the bench.) The goods that buy a level are 6% of the floor spine at Lv 9, 24% at Lv 14, 52% at Lv 18 and 88% at Lv 20; with the wage, 38 / 66 / 100 / 141% of the floor spine and 38 / 56 / 75 / 99% of the competent one (D-0941). Every need through tier 1 / 2 / 3 / 4 with its service supports about Lv 9 / 14 / 17 / 19 (D-0300's anchors, the top a level lower), and Lv 20 needs goods raised on their bars.
3. **The Prestige ladder climbs faster** at a flat price (31 Prestige a WP of a Prestige hand's work): rung k at 33 + 10k + 0.7k² (+16 from rung 1), was 11k + 0.5k². Prestige held at rung 20 / 40 / 60 rises 13 / 22 / 26%; a rung's step is 27 at rung 1 and 93 at rung 60 (was 70).
4. **Thralls draw alike**: a dread item draws X like a merc's (the split's double draw goes). Terror keeps `dreadFactor` 2. A thrall's dreads cost 0.13 / 0.47 / 1.15 / 2.15 WP to tier 1-4, 51-56% of a merc's from tier 2 (D-0299's two thirds).
5. **The opening's ration clock is kept** (D-0452): the starting vegetables, water and linen 1.8 / 1.8 / 3 become 0.25 / 0.25 / 0.5, about four weeks of the starters' Food and Drink rations as before. Wood (the builds) and herbs (the wounded) stay.
6. **Each need and dread building has Tier 2 / 3 / 4 portions** (`special:portions2..4`, under its tier step), priced as the tier's other node in goods and gold, with no Prestige held (24 such nodes holding Prestige dimmed a seed into a Prestige stall in E-0368's confirm). Named Second / Fine / Lavish servings. It lets that need's goods be raised to that tier on the Needs screen. The auto-player buys one at 70 while a unit it serves is Morale-walled (else 25), raises a good a step while a unit is Morale-walled and the stock holds 6 weeks of the raised draw, and lowers it under 2 weeks.

## Consequences

- The goods a company draws early fall (tier 1 to an eighth), so early pressure moves to wood for builds, gold and Prestige; the bench reads the opening (E-0368).
- `docs/design/base.md` and `balance.md` sections 5 and 7 carry the numbers. NEW GAME on merge.
