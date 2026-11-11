---
id: D-0526
title: Morale to reach Lv 10-13 is 18 / 27 / 35 / 42 and wages rise 6% a level (tuning round 2); WP golden regenerated
status: accepted
date: 2026-11-11
decided-by: claude
supersedes: []
superseded-by:
evidence: [E-0180, E-0183]
sources: []
---

## Context

The tuning stage (the pressure design's steer, 2026-11-10, verbatim: "the morale thing seems to be a balancing thing? same with goods needs?") tunes numbers to five targets. E-0180 measured the code untuned: the Morale gate held 15% and 20% of mercs in weeks 31-90 (aim 25-40% every band from week 30; Morale supported about 3 levels over the mean merc level), wages ran 16-18% of quest pay after week 120 (aim 25-30%; pay and wages both scale with W(L), so the ratio stayed flat), idle gold over 2000 in 28% of weeks after week 120 (aim under 5%). The senior designer (Fable) advised two numbers for one bench, and they are tuning numbers inside the existing rules, so the call is Claude's.

## Decision

1. `P.morale.forLevel` Lv 10-13: 12 / 21 / 30 / 41 -> **18 / 27 / 35 / 42**. The anchors Lv 9 (5) and Lv 14 (44) stay (D-0300).
2. `P.roster.wagePerLevel` 0.03 -> **0.06**: wage = round(2 x W(level) x (1 + 0.06 x (level - 1))), so a Lv 4 merc draws 5 gold a week (was 4), Lv 9 11 (was 9), Lv 14 20 (was 15), Lv 20 33 (was 24). Fable advised 0.08 with a step back to 0.06 if rungs slipped over 10%; E-0183 r2 at 0.08 put rungs at 83% and 86% on seeds 5 and 6, wages at 35% of quest pay late (over the 30% bound) and, by eating the gold that buys Morale goods, the Morale gate at 49-60% from week 91 (over 40%). At 0.06 (r2b) the gate is 32-41% from week 61 and wages 23-25% from week 91.
3. **WP golden regenerated** (`npx tsx test/wp-golden-gen.ts --write`): the first difference on every seed is gold a few coins lower at a week's end, the first week a merc at Lv 4 or more draws the new wage (seed 1 week 10, 282 -> 281; seed 4 week 6; seed 5 week 7; seed 6 week 9; seed 2 week 19), the intended change, checked against a replay with the old two numbers before regenerating.

## Consequences

- The Morale gate holds 32-41% of mercs in every band from week 61; weeks 31-60 stay at 20% (the mean merc there is Lv 6-9, under the Lv 9 anchor this leaves alone).
- Wages are 23-25% of quest pay from week 91, just under the 25-30% aim; the opening barely moves (16% in weeks 1-30).
- Idle gold over 2000 after week 120 stays at 28% (53% in weeks 211-240): no wage slope fixes it without breaking late Morale, so a late gold sink waits on the designer (E-0183 Verdict).
- Pass and survival lines hold (E-0183 r2b): first rung weeks 2-4 on 8/8, deaths 1.0 per 100 weeks, starters 21/24 at week 120; rungs at week 120 within 10% of E-0177 r3 on 4 of 8 seeds (85-113%, mean 96%), the seeds diverging more than the dial moves them.
- balance.md's level table (the wage and Morale columns), its Wage line and its Morale-between-the-anchors line carry the new numbers. Both UIs read the wage and the Morale needs from the engine, so no screen changes.
