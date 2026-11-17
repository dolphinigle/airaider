---
id: D-0943
title: "Balance round numbers: hard 3.2, nightmare 3.5, quest pay 0.035 a level, a smaller stall, cheaper boosts and gold levels, the relic 3% a point"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0368]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The guide's off-budget places (balance.md section 5) and D-0916 / D-0917, judged on E-0368's 6 x 120 rounds after the Morale and value changes (D-0934, D-0935). Numbers and habits are the balancer's (D-0645, D-0915).

## Decision

Each number carries its reason in `v5/src/engine/params.ts`:

1. **D-0917: `enemyBudget.hard` 2.8 -> 3.2, `nightmare` 3.3 -> 3.5.** With the flat Morale price the squads level faster: at 3.0 hard's shown odds in weeks 41-80 read 79-83% (window 50-62%) and nightmare 51-58% (aim 27-42% to week 120). 0.1 is about 10 points of a plain squad's odds (E-0220).
2. **Quest pay: `budgetPerLevel` 0.05 -> 0.035** (off-budget 3: medium pay climbs from 4.1 spines at Lv 1 to 8.7 at Lv 14; idle gold after week 120 was 43-70%).
3. **D-0916: the Market's standing stock 5 / 8 / 12 / 16 -> 5 / 6 / 8 / 10 units a ware by Market tier** (the guide's first lever for home goods: the stall caps what gold can buy).
4. **Gold sinks: a boost's first copy 400 -> 100 gold, a gold level's 120 -> 60** (off-budget 4: they paid back in 193-390 and 58-117 weeks; no boost was bought in a 240-week bench).
5. **The building relic +1% -> +3% a slot-score point, cap +15%** (off-budget 5: it added 0-1% in play).
6. **`forLevel` Lv 10-17 about 15% higher** (16 / 23 / 31 / 40 / 50 / 63 / 78 / 97): at the gate 21-24% and Morale-walled 9% sat under their windows (D-0934's table otherwise).
7. **Habits:** the thrall company counts at most one Thrall master past those at work before it breaks another thrall (main: 285 of 720 weeks with thralls unhandled); a forge's ordered Type changes only for a Forger a level better, and a make-until target is lowered only by more than 5 units (a 2-cycle between them and the staffing stuck x5's seed 1 at week 96 for 5,000 picks); the weakest merc dismissed for a recruit is never a fighter while fighters are short (seed 2 hired and let go 33 Lv 1 fighters in turn after the Inn's leans).

## Consequences

- The confirm bench (E-0368) reads each line against main 31817ee21.
