---
id: D-0794
title: "The auto-player opens a Prestige building only when it can staff it; a dip frees the newest unstaffed Prestige building first, the Dormitory last"
status: accepted
date: 2026-11-16
decided-by: claude        # the coordinator's R6 brief to the balancer (E-0350); a habit of the auto-player, a sensible player's proxy
supersedes: []
superseded-by:
evidence: [E-0350]
sources: []
---

## Context

E-0350's follow-up traced the Prestige opening trap to its first step: the trap seed researched seven Prestige buildings in weeks 5-15 with 8 mercs and two away every week, Prestige in use 39 -> 135 by week 10 while D-0666 lets an unstaffed Prestige building hold nothing; when held fell under in use the auto-player switched the Dormitory's tier and rooms off first, holding the roster at 8 for 30 weeks while it turned recruits away. The coordinator: "a sensible player with 8 mercs and 2 away every week does not open seven Prestige buildings in a row; they open one, staff it, grow the roster, then the next", and "if something must go off, the newest unstaffed Prestige building's research goes first". No game number moves.

## Decision

1. **Open a Prestige building only when it can be staffed** (`HABITS.staffBeforePrestige`, `cli/policy.ts` `prestigeOpenBlocked`): no research of a further Prestige building while more than `HABITS.prestigeAhead` (1) Prestige buildings stand unstaffed (nobody worked it last week, or researched and not built), nor (`HABITS.prestigeAwayCheck`) while Prestige in use plus its cost would pass the Prestige held with this week's squad away; no build of one ahead of the same count. "Unstaffed" is read from last week's work (`s.base.output`), not the Jobs as they stand: read from the Jobs, the plan's moving a worker in flipped the goal and moved the worker back (seeds 1 and 7 looped a Curator between the Museum and the Tavern for 5,000 picks).
2. **A dip frees the newest unstaffed Prestige building's research first** (it holds nothing as it stands), then the newest non-essential entry other than the Dormitory's, the Dormitory's last.
3. **`HABITS.keepPrestigeWorker` (D-0793) off**: with this habit on, keeping the only worker home left the trap seed at 16 rungs by week 60; off, 30. `HABITS.bedAnyInjured` (D-0793) stays on.
4. A first, stricter form (any empty worker place counted unstaffed, none allowed ahead) slowed every ladder (rungs 22 / 32 at 60 / 120) and was loosened as the brief said, before any number.

## Consequences

- E-0350 R6 (12 x 60): every seed 22-31 rungs by week 60 (the trap seed 30), no merc left. 6 x 120: won 97 / 91 / 93%, rungs 28.3 / 38.8, gold 2,178 at week 120, deaths 0.7 a 100 weeks, no merc left, goods outages the lowest of the pass; hard's shown odds 64.8% (over the 50-62 window: healthier bases). Hard's budget stepped to 2.8 once (odds 58.6%, but another seed fell to 15 rungs) and was put back: the step's condition (won hard and gold both over) did not hold. No number moved.
- The WP golden re-based once at the end of R6.
