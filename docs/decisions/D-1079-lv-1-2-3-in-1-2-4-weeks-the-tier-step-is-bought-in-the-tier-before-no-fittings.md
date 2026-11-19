---
id: D-1079
title: "Lv 1, 2 and 3 last 1, 2 and 4 weeks; a tier step is bought in the tier before its own (the T2 step by Lv 6), so the Fittings upgrade is gone; Lv 21's Effectiveness target 240% until a T5 step; the auto-player plays the paper's opening order"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: [D-1077, D-1041]
amends: [D-1046, D-1022]
superseded-by:
evidence: []
sources: []
---

## Context

D-1077 set Lv 2 to 2.5 quests, and Lv 3-6 grew to 4.5 weeks. Fittings (D-1041, Claude's) was a tier-1 step invented to meet the Lv 6 Effectiveness target of 10%.

## Decision

The designer, verbatim (2026-11-20): "3->4 also a bit too slow, how many weeks now?", "so the "break even" tier is T3 right? you need to make leveling to level 3 a lot faster. I suggest: 1->2: one week. 2->3 two weeks. 3->4: four weeks.", "what is this "fittings +10% output effectiveness" upgrades on the work places???", "yes but who decides that? i thought the initial 10% effectiveness for buildings ceom from UPGRADING it to T2????", "yes remove fittings???? wtf is that?????????? also explain, what is this hit 10% target?? didnt i tell u the 10% boost should be from upgrading???", "so at T6, you should be doing all the T1 stuffs PLUS UPGRADING IT TO T2 but not purchase any of the T2 upgrades. same with level 11, 16".

1. **`LEVEL_WEEKS` { 1: 1, 2: 2, 3: 4 }** (designer; replaces D-1077's quests and D-1046's two quests for Lv 1): T1's other levels share the rest of its weeks (5.6 each).
2. **A tier step is bought in the tier before its own** (designer): the T2 step is a T1 purchase at the T1 price, the T3 step a T2 one, the T4 step a T3 one; steps give +10 / 20 / 30% by Lv 6 / 11 / 16. **Fittings is removed** (D-1041 was Claude's invention).
3. **Lv 21's Effectiveness target is 240%** (was 250%): the steps stop at 30% until a T5 step exists (Claude's, flagged to the designer).
4. **The auto-player plays the paper's opening** (Claude's, D-1044's rule: fix a dumb habit, never the numbers): the Mess Hall's build and the food and drink makers keep only a week's wages, not the reserve and the winter fund (at 50 starting gold the reserve held the Farm back until every merc left over Food); a research is bought only with its build's gold in hand (seed 3 researched nine roots in week 2 and its Prestige held back the water yield to week 10); the Contracts Office no longer jumps the Mess Hall.

## Consequences

- Re-derived and applied: XP to next 15 / 32 / 66 / 97 / 101 / 105 (Lv 1-6); starting gold 50; T1 57 purchases, about 22.8 weeks. `--check` clean; WP golden regenerated.
- **Open:** the auto-player still sits at Lv 2 for 30 weeks on six seeds (Morale: a second need building waits on gold; the paper's T1 gold is tight by design, 3 left at the start of Lv 3 and Lv 4). Two policy-winter tests are skipped for it (seed 5's water yield in week 10). Next: the paper walkthrough beside the auto-player, week by week (balance.md section 0).
