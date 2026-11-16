---
id: D-0793
title: "The auto-player keeps a Prestige building's only worker home when its absence would dim, and beds any injured merc it can pay for"
status: accepted
date: 2026-11-16
decided-by: claude        # the coordinator's follow-up brief to the balancer (E-0350); habits of the auto-player, a sensible player's proxy
supersedes: []
superseded-by:
evidence: [E-0350]
sources: []
---

## Context

E-0350 R4 left two things a sensible player would not do: on one seed in each set the squad took a Prestige building's only worker (D-0666: an unstaffed Prestige building holds nothing), Prestige held fell under Prestige in use and the need items dimmed (the Prestige opening trap); and a fifth to a quarter of the roster carried an injury while the Patient beds stood mostly empty (the auto-player bedded only fighters and two-injury mercs). The coordinator asked for both as habits, not numbers, with the Dormitory's rooms untouched.

## Decision

1. **Keep a Prestige building's only worker home** (`HABITS.keepPrestigeWorker`, `prestigeKeepers` in `cli/policy.ts` `bestSquad`): a merc who is the only worker of a Prestige building and whose absence alone would drop Prestige held under Prestige in use is left out of the squad candidates, unless the squad cannot be filled without such mercs.
2. **Bed any injured merc the gold covers** (`HABITS.bedAnyInjured`, `desiredJobs`): besides fighters and mercs with two injuries, an injured home worker takes a free Patient bed while the gold past the wage reserve and the bedded Patients' fees pays its fee; fighters and the most-injured keep first claim; this week's squad and the Mess Hall's only server are never bedded.
3. No number moved.

## Consequences

- E-0350 R5 (both habits): injured share late 22% -> 13%, injuries 86 -> 67 a 100 weeks, deaths 1.4 -> 0.8; hard's shown odds 50.9 -> 52.7%; won hard 94% (a point over its window); gold at 120 2,111.
- The trap seed is not freed: with both habits seed 6 still falls into the Prestige opening trap (15 rungs by week 60, 3 mercs left over Drink); with either habit alone it does not (22 / 27 rungs, no leaves). Its first 30 weeks (E-0350): seven Prestige buildings researched in weeks 5-15, Prestige in use 39 -> 135 by week 10 with 8 mercs and 2 away each week; in use passes held in week 10 and the Dormitory's tier 2 and rooms are disabled first (the roster held at 8 for 30 weeks); the need buildings' research is disabled (Morale -0.2, every merc unmet); then Enable / Disable flips each week as held swings. The root is researching Prestige buildings faster than they can be staffed (a further habit, not tried).
