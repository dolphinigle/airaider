---
id: D-0941
title: The competent spine finds better workers; the auto-player hires for Job stars
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0368, E-0364]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0937 (designer): "yes so midgame/late you need to find better workers is part of the design". D-0938 (designer): "balancer should not assume skills capped at 12. players with agency will try to get 4* or higher units suitable for the jobs / its why Inn is important." Skill Star-up stays off (D-0632). E-0364's played game had the auto-player's gatherers at 1.2-1.3★ and its Prestige and Morale hands at 1.9★ from week 1 to 120: it never looked for better workers, and placed a Job's hand by its skill level today.

## Decision

1. **The spine has two columns** (balance.md section 5, rec. 3; E-0368 `paper-x.ts`). The competent one's Job skill is 2★ to Lv 9, 3★ at Lv 10-14, 4★ at Lv 15-18, 5★ at Lv 19-20, grown by home work from Lv 1: 3.79 / 5.63 / 7.77 / 8.85 WP at Lv 9 / 14 / 18 / 20. The floor is the 2★ worker never replaced: 3.79 / 4.75 / 5.81 / 6.23. A level's goods plus the wage take 82% of the competent Lv 20 spine and 117% of the floor's.
2. **The auto-player looks for better workers** (habits, `v5/src/cli/policy.ts`): a recruit's value adds `HABITS.jobStarBonus` 2 for the stars it brings above the best holder of a built building's worker Job skill, its best single gain capped at one star (so a 3★ Farmer for a 2★ Farm replaces the weakest merc where a plain recruit would not); with 3 fit fighters past the squad, the Wanted notice names the worker Job skill whose best holder is lowest, under 3★ (`HABITS.seekStar`, `seekFighterSpare`) (a Job's hand is still chosen by its skill level today: weighting the star as well pulled a 4★ trainer off its lessons in `training.test.ts`, so it was not kept). The bench prints the Job skill's mean star of production hands and of all workers by band.
3. **D-0950 (designer, a budgeting assumption only):** a competent run also gets about 2 items that raise a skill to 4★ (FT-010, not built), used on the workers that matter most; with the Inn's recruits they carry the competent column's 4★ from Lv 15. The auto-player has no such item, so the bench reads below the competent column there.
4. **The Inn's 4★ supply is judged after D-0939's build** (the Wanted notice as a 75% lean, built on `code/inn-leans-squad3`): main's benches hired 4★+ peaks in 5-22% of hires a seed; the lean puts them on the named skill.

## Consequences

- E-0368 reads the Job stars by band on 6 x 120 and the confirm.
