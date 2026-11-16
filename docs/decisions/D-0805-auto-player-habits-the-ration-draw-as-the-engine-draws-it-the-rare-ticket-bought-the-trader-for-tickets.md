---
id: D-0805
title: "Auto-player habits: the ration draw read as the engine draws it, the rare Market ticket bought, the Trader works the stall for tickets"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0353, E-0351]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The balancer's habits pass of E-0353 (the auto-player is a competent human: fix a dumb habit, never bend a number around it). On the baseline (E-0353 r0) the auto-player bought no Market Unknown in 3 x 240 and 6 x 120 weeks (0 of 65 plain and 0 of 9 premium shown on the 6 x 120), had a Trader at work in 26 of 720 seed-weeks, and its ration estimate disagreed with the engine in the two cases E-0351 found (points 2 and 3).

## Decision

Habits only (`v5/src/cli/policy.ts`); no engine rule moves.

1. **The ration draw is read as the engine draws it** (E-0351 points 2, 3). `rationDraws` walks each merc's basket as `week.ts` sets it: the served items while the need's building serves (`needServing`), else the tier-1 ration (a building built but dark serves nothing); each item's good the first the merc has on that the stock holds; in Food and Drink an out good leaves the basket and the split is over the rest (D-0531). `needDraw` (the luxury-item habit, D-0792) reads the same items.
2. **A plain Unknown on the stall is bought as a premium is**: from the gold past the top goal's own and `premiumWeeks` (4) weeks of wages, for what the base can house (a recruit a free room or over the weakest merc, a captive a free pen, a Material under the keep count). At `pileWeeks` (15) of wages it never bought one (D-0795 made them rare).
3. **The Trader works the stall for tickets**: its place ranks `HABITS.traderTicketSlot` 40 (above a hand that would idle at 35, below real work) while a ticket would have a place (a free room or pen) and the gold past the goal's and 4 weeks of wages to buy it.

Tried and not kept:
- The D-0794 staffing gate on **re-enabling** a Prestige building's research (seed 3 flips the unstaffed Armory's research off and on for 20 weeks): on 12 x 60 it deadlocked four seeds (rungs at 60: 11, 14, 7, 14 against 21, 31, 29, 23), since a disabled research never comes back to be staffed.
- **Aiming the forge at the slot's Skill** (a building's or room's wanted Skill, an equipped merc's best skill; 0% aimed before, 96% after): built and benched in round n1, then reverted because the forge is being moved into its own building (D-0802) and its habits replaced; the measured gap goes to that build.

## Consequences

- 12 x 60 before / after (r0 / h2): rungs at 60 by seed 29 29 21 31 26 28 31 29 26 29 23 28 / 28 30 21 29 27 27 31 32 29 23 24 28 (lowest 21 both); plain tickets bought 0 / 7 of 52 shown; Trader at work 21 / 15 seed-weeks (few weeks have both a free room and spare gold); gold at 60 mean 1,333 / 1,603; won e/m/h 98/95/94 / 99/94/94.
- The seed-3 Prestige flip (held ≈ in use, the roster at 12 for 20 weeks, research of unstaffed Prestige buildings disabled and re-enabled weekly) stays: a question for the next habits pass (E-0353 Next).
