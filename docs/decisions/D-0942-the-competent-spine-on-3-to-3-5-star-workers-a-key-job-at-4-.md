---
id: D-0942
title: The competent spine on 3 to 3.5 star workers, a key Job at 4 star; supersedes D-0941 point 1
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0365]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0951 (designer) supersedes D-0938: "pls rmb that 4* recruits should still feel special -- if you make them too common it defeats. i think the goal is 3-3.5 stars", "for "most" workers". D-0941 point 1 had the competent column at 4★ from Lv 15 and 5★ from Lv 19.

## Decision

1. **The competent column** (balance.md rec. 3, E-0365 `paper-x.ts`): the Job skill is 2★ to Lv 9, 3★ at Lv 10-14 and 3.5★ from Lv 15 for most workers; a few key Jobs hold 4★ (the rare 4★ recruit and D-0950's two items). The spine is 3.79 / 5.63 / 7.77 / 8.85 WP at Lv 9 / 14 / 18 / 20, the same as D-0941's: a skill grown by home work stands at about three quarters of the merc's level (15 at Lv 20), so 3.5★'s cap of 15 and 4★'s of 17 bind no earlier than Lv 20. The star matters against the floor's 2★ cap of 9 to 10 (floor spine 6.23 at Lv 20).
2. **The Inn is not tuned.** 4★ stays rare: D-0939's 75% lean puts a recruit's best roll on the named skill but does not raise its star odds.
3. **The auto-player's `HABITS.jobStarBonus` 2 stays**: one star above the best holder of a Job skill is worth one replace margin, so a 3★ hand for a 2★ Job is taken over an equal recruit, never a churn for a fourth star alone (the bench counts dismissals a run).

## Consequences

- D-0941 point 1 is superseded; its habits (point 2) stand.
