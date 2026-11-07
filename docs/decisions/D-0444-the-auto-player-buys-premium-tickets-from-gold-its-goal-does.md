---
id: D-0444
title: The auto-player buys premium tickets from gold its goal does not need, with a Trader put to work for them
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0107, E-0110]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

B2 balance pass (D-0426 item 6, BT-005/006/008). E-0107: late gold sat idle behind Prestige walls (131 of 960 seed-weeks over 2000 gold with the goal not short of gold, peaks up to 8865) while premium tickets, the designed late gold sink (D-0329, balance.md "Market"), sold 0.8 gold a week: the auto-player staffed the Trader only past 15 weeks of wages plus the goal's gold (rank 55, beaten by every slot once hands were scarce) and bought a premium recruit only into a free room, while the roster sat at its room cap from about week 60. Player habit, not a game number (policy.ts, ARCHITECTURE.md "The auto-player").

## Decision

Auto-player habits (policy.ts; no params change):
1. A premium ticket is bought from gold past the top goal's own gold and `HABITS.premiumWeeks` = 4 weeks of wages (was `pileWeeks` 15 weeks plus the goal's gold).
2. A premium recruit is housed by a free room or, with the rooms full, when its level and star (`1.5 x level + 3 x star`, mercScore's part) beat the weakest non-squad merc's keep score plus `replaceMargin`; the reveal then replaces that merc as before. Captives need a free pen, Materials fewer than `keepMaterials`; the ignoring player (BT-011) buys neither.
3. The Market's Trader slot ranks 91 (as for a goods wall) while such a premium ticket is on the stall.

## Consequences

E-0110 (8 seeds x 120): idle-gold seed-weeks 14% -> 6%, peaks 8865 -> 5224, the pile line passes (longest 7 weeks), premium tickets about 17 gold a week, rungs by week 120 median 42 -> 40. The currency line still fails on 3 seeds, all gold (62-71%). ARCHITECTURE.md's auto-player Market line reads "premium tickets from gold past the goal's and HABITS.premiumWeeks of wages".

## Options considered

- `premiumWeeks` 8: idle-gold weeks 13% on seeds 1-4 (seed 1 56 weeks): too late to drain the pile.
- Raising `premiumPerTier` or cutting `premiumMarkup` first: price and count are not the lock while the Trader never works (E-0013 C, E-0014: price alone is no sink).
