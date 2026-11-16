---
id: D-0806
title: "Numbers: a Morale point costs more each tier inside the split basket (itemWp 1 / 1.5 / 3.5 / 7), durables draw their full budget, the Market's wares are distinct goods, and the gold line reads gold held"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0353, E-0352]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0800 point 4 asked the balancer to make the weekly cost of a Morale point rise from tier 2 to tier 3 to tier 4 inside the designer's split basket (D-0302), without the full tier-4 basket costing more than a top home worker makes net of wage, upkeep by level monotone; point 5 asked whether a durable at `P.base.durableRate` 0.25 lowers a basket when switched on; point 6 asked to fix or retire the line "goal short of gold over 60% of weeks". The designer, via the coordinator, 2026-11-16: the seven Market wares repeat a bundle on one stall ("Water x5 for 100 gold" three times at tier 3). The balancer has the final say on numbers (designer: "dont LOCK any of these decisions. balancer should still have the final say").

E-0353's baseline (r0) measured: step WP a point 0.031 / 0.024 / 0.039 (falling, then rising); upkeep by level not monotone (Lv 13 1.85 to Lv 14 1.83 WP a merc-week); seven durables lower their basket when switched on (-0.022 to -0.052 WP); the full tier-4 basket 5.68 WP a merc-week against a top home worker's 6.0 WP and 24 gold wage at weeks 211-240 (net 3.6 WP; the bare Lv 20 worker 7.65 WP, 33 gold, net 4.35).

## Decision

1. **`P.morale.itemWp` 1 / 2.5 / 5.5 / 14 → 1 / 1.5 / 3.5 / 7.** With every item to tier T on, a merc's basket is 0.75 / 1.26 / 2.07 / 3.46 WP a week (was 0.75 / 1.85 / 3.01 / 5.68) for 6 / 42 / 90 / 158 points; the step cost a point 0.0142 / 0.0170 / 0.0203 (each tier about 1.2x the one below); upkeep by level monotone (Lv 10 0.86 ... Lv 19 2.70); the full tier-4 basket 3.46 WP sits under the measured top home worker's net (3.6) and the bare Lv 20 worker's (4.35). It can be done inside the split, but only by making every tier cheaper: the split averages the tier budgets, so a rising step with the tier-2 basket held at 1.85 needs the tier-4 basket at about 6.2 WP or more, past what a home worker makes (E-0353 search, `curve.ts`). Morale goods demand falls by about a third at tier 2 to 3 and two fifths at tier 4.
2. **`P.base.durableRate` 0.25 → 1.** A durable item draws its tier's budget like any other (units = budget ÷ value, so a woodenware worth 2 is drawn 1 a share), so switching one on raises the basket (+0.004 to +0.055 WP) and never lowers it. At 0.75 the tier-2 woodenware still lowered the Food and Drink baskets. A durable is still not eaten (D-0450's fed share).
3. **The week's Market wares are distinct goods** (the coordinator's request): a ware is drawn from the goods not already on the stall this week, the standing goods included, and repeats only when fewer goods are eligible than wares (`restockMarket`). The dice order moves.
4. **The pass line "goal short of gold in over 60% of weeks 13-120" is retired and replaced by "gold held at each 30-week band's end from week 31 is at most 4 weeks of gold income (median over seeds)".** The old line counted only the top goal's currency: a goods-walled goal (50-60% of blocked weeks) still spends gold at the stall, and the line failed on every bench since D-0512 while gold was spent. The share stays printed. On E-0353 n1 (3 x 240): 1.7 / 1.6 / 1.5 weeks at 60 / 90 / 120 and 2.2 / 1.7 / 1.8 / 1.9 to 240 (6 x 120: 1.7 / 1.6 / 1.1).
5. **Not moved this round:** `enemyBudget.hard` (the War Room's quests are being rebuilt, D-0804; hard's shown odds read 55.7% at weeks 41-80 on 6 x 120, 49.5% on 12 x 60, inside or at the floor of 50-62%), the decay rates and the Guild Vaults' price (the designer's, D-0800 point 7), quest pay, the ticket odds and unlock prices (gold read 2,147 mean / 1,549 median at 120 after this change; no third round, by the coordinator).

## Consequences

E-0353 round n1 (these numbers, D-0805's habits, the forge-aim habit since reverted) against the baseline r0 and E-0350 R6:

| line | R6 | r0 | n1 |
|---|---|---|---|
| won e / m / h (6 x 120) | 97 / 91 / 93 | 100 / 92 / 93 | 100 / 93 / 93 |
| hard's shown odds wk 41-80 (6 x 120; 12 x 60) | 64.8 | 55.6; 54.8 | 55.7; 49.5 |
| gold at 120, mean (median) | 2,178 | 2,850 (3,092) | 2,147 (1,549) |
| rungs 60 (12 x 60) / 120 / 240 | 28.6 / 38.8 / - | 27.5 / 36.8 / 47.3 | 28.0 / 38.0 / 55.0 |
| lowest seed at 60 | 22 | 21 | 21 |
| Morale-walled | 9-10% | 11% | 9% (8% over 240) |

- The Morale goods at the Market and the base cost less, so late gold piles more slowly in the cut tiers but the late surplus stays: idle gold after week 120 is 52% of seed-weeks (r0 54%).
- Thralls' dreads use the same budgets: their baskets fall in step.
- Touches `v5/src/engine/params.ts`, `v5/src/engine/roster/index.ts` (restockMarket), `v5/src/cli/bench.ts`, `docs/design/balance.md`; golden re-based.
- For the designer (D-0800's question a): the split basket makes the rising cost possible only with every tier cheaper; the reviewer's own-budget rule (each item draws its own budget whatever else is on) would give the rising curve at today's tier-2 cost.
