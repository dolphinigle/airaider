---
id: D-0479
title: "Auto-player: ration stall buys read this week's making, the soonest-out need first, and keep the other leave maker's gold"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0147, E-0148]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

B4 (E-0147) lost a 4-star starter to thirst in week 5 on held-out seed 101, in every profile. The trace (E-0148): in week 3 the auto-player built and staffed the Farm, then paid 100 g for 5 vegetables at the stall (`rationAct` read last week's making, 0, and stocked 2 weeks ahead), so the water yield (now affordable, Prestige no longer short) waited three weeks on gold while water was 0. A player reading the Week plan sees the new Farm's making and that Drink, not Food, is the one short this week. A habit, not a number.

## Decision

`rationAct` (v5/src/cli/policy.ts): (1) the needs are weighed soonest-out first (stock plus last week's making over the draw); (2) before paying the stall it lets the Jobs settle (`jobsAct`) and reads this week's making from the Week plan's preview (`previewWeek`); (3) a bundle that only stocks ahead (this week's draw already covered) keeps the gold of the other leave need's first maker (Food keeps `drinkBaseGold`, Drink keeps the food maker's).

## Consequences

E-0148: seed 101's week 3 buys the water yield instead of the Food bundle. Seeds 1-40 and 201-208 x 12 (no thirst at baseline either): 0 thirsty merc-weeks, first rung weeks 2-4 on 34 of 40 and 6 of 8 (unchanged; seed 10 week 9 to 7), stall goods 325 to 333 g a seed, rungs paid by week 12 190 to 181 over 40 seeds.
