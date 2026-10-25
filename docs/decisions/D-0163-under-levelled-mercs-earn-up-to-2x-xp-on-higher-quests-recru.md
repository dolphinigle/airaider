---
id: D-0163
title: "Under-levelled mercs earn up to 2x XP on higher quests; recruits stay Lv 1; aim for a roster of about 8 to rotate"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0162]
superseded-by: D-0256          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

E-0015 run 3 flagged recruits stuck at Lv 1 (Claude also misapplied the below-level penalty to a merc *under* the quest's level; under D-0162 he should have had full XP) and a stress spiral on a thin roster. The designer, 2026-10-24: "eh an underleveld merc going on a higher level quest should earn FULL XP in fact should earn MORe than full, maybe capped at 2x. we want to keep lv 1 recruits for now. thin roster is bad anyways, ideally you want 8 so you can 'rotate'".

## Decision

- **A merc below the quest's level earns more than full XP, at most 2×.** Claude's working curve: ×1.5 for a quest 1 level above the merc, ×2 for 2 or more (on D-0105's curve, a ×2 quest counts as two quests). The penalty for quests below the merc (D-0102, D-0105) is unchanged.
- **Recruits still join at Lv 1** (for now).
- **The roster to aim for is about 8,** so mercs can rotate through recovery. A thin roster is a mistake the game is right to punish (run 3's stress spiral on a roster of 4–5 is the intended squeeze).
- **Everything in D-0162 stands except** its "a quest at or above the merc's level counts as one quest", replaced by the curve above.

## Consequences

- D-0162 is superseded. Run 3 redone for Gorm: ×2 at week 6 (Lv 3 quest) and week 10 (Lv 4) takes him from Lv 1 to Lv 3 by week 10.
- A roster of 8 needs Barracks Lv 2 (6 beds +2 a level): the first building with a clear reason to upgrade (E-0014 found buildings never upgraded).
- design/mercs.md and design/base.md follow.
