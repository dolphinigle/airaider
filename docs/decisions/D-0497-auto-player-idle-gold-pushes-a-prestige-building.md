---
id: D-0497
title: "Auto-player: while gold piles, a Prestige building's research and build get the ladder push (habit)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0155, E-0158]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

E-0155 by hand on seed 105: after a human's opening the auto-player sat at "Next ◆58" for 16 weeks with gold climbing to 1,888, researching need and production buildings and never a second Prestige building (the Garden, ◆5). The next rung always waits on Prestige; a player with gold to spare adds a Prestige source. `ladderPush` (D-0422) pushed Prestige buildings only while the ladder's first rung was unpaid.

## Decision

policy.ts: `ladderPush` (25 on a Prestige building's research or build) also applies while gold less the gold reserve exceeds `pileWeeks` (15) weeks of wages (`idlePrestigePush`).

## Consequences

E-0158: from the by-hand week-21 save the Garden is researched and built that week (Prestige 121 at week 25 against 82 without); seeds 1-8 x 120 neutral (348 against 349 rungs, deaths 31 against 29, idle gold 4% both), firing on 2 of 8 seeds.
