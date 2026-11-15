---
id: D-0661
title: The auto-player moves a hand to a need building; the XP, Morale and gold numbers stay (E-0241)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0241]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-11-15, verbatim: "balancer should in particular note the speed of xp vs morale vs prestige gain" / "in my playthrough for example many merc want to level but morale was the main gate meaning xp gain was too high. although unsure if its because im not playing well" / "btw dont LOCK any of these decisions. balancer should still have the final say for these." (D-0645). Standing rule: the auto-player (`v5/src/cli/policy.ts`) is the sensible player's proxy; a dumb habit is fixed in the policy, never by bending numbers around it.

E-0241 measured the auto-player's games on main: 43% of the mercs ended a week in weeks 1-20 with a full XP bar held by Morale (11-14% after week 20, nearly all of them the regular squad). On four seeds in six Morale sat at 0.4-2.4 for 20-30 weeks: with no spare hand the auto-player cut every building with a Job by 40 points (`HABITS.noHandsCut`), the need buildings too (only the Mess Hall was exempt), so the second need building waited behind Prestige buildings, Dormitory steps and Mess Hall tiers while gold piled (seed 4: 4,674 gold at week 31, Morale 1.4-2.5, linen out).

## Decision

1. **A merc need building is exempt from the no-hands cut** (`policy.ts rawCandidates`, `hands`): its research and build rank as Morale for every merc at once, and the staffing moves a hand to it, as a player who sees the roster "held by Morale" would. The Keep and Discipline (Terror, thralls) keep the cut. The old Infirmary-while-hurt exemption is part of this.
2. **No XP or Morale number moves.** After the fix 83-94% of level-ups come the week the bar fills and 89-98% within two weeks; held falls to 10% in weeks 1-20 and sits at 10-15% after (home workers 1-9%, the squad 16-20%). The rest is the squad meeting the level Morale supports (D-0300's anchors: all needs through T1 / T2 / T3 / T4 ≈ Lv 9 / 14 / 18 / 20); tried and not taken: easing Lv 10-13's Morale (18 / 27 / 35 / 42 → 12 / 21 / 30 / 41), quest XP x2/3 (hard's shown odds 40-43%, under 50), quest XP's rise with level halved (no change past noise).
3. **No gold number moves.** Tried and not taken: hard's pay `budgetDifficulty.hard` 7.5 → 7 and `wagePerLevel` 0.06 → 0.07. Each brought gold at week 120 down (1,746, 2,113 against 2,641) but slowed the ladder or Morale and put hard's shown odds under 50% (49.9, 49.1%), and the gold-short pass line failed on as many seeds or more: on the seeds that fail it the goal waits on goods (wood), not gold.

## Consequences

- An auto-player change: the WP golden re-based; the bench lines in E-0241.
- Play advice for the designer (a new player may miss it): build the Tavern, Bathhouse and Laundry early and move a worker to each, even off a Prestige building; a need building lifts every merc's Morale at once.
- Open: rations run out more often with more need buildings serving items (6 x 120: linen 97, wood 30, herbs 26 seed-weeks against 56, 8, 8); herbs on seed 3 are an opening with no herb maker (Medicine has no unmet penalty), not toggles.
