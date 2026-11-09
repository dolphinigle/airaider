---
id: D-0481
title: "Auto-player: the starting crew is never dismissed"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0147, E-0150]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

BT-012 (D-0468: players HATE replacing units; the starting characters should mostly survive) failed on held-out seeds (E-0147: starters alive 11 of 24 at week 120); 4 of the 13 starters lost were dismissed in weeks 5-16 at Lv 1-6 for a slightly better recruit (`unknownsAct`: a recruit replaces the weakest merc by `replaceMargin`). A player who grows units never dismisses the founding crew: they buy a room or pass the recruit. A habit.

## Decision

`HABITS.keepStarters` (policy.ts `keptStarter`): a merc with the game from week 1 and no ticket is never the weakest merc a recruit replaces (`unknownsAct`) or a premium recruit is weighed against (`premiumBuys`). Recruits who joined later still churn by the old rule.

## Consequences

E-0150, 30 weeks: starters dismissed 6 to 0 (seeds 1-8) and 9 to 0 (201-208); starters alive at week 30 17 to 23 and 14 to 23 of 24; rungs by week 30 106 to 107 and 101 to 100; deaths and all dismissals unchanged. Starters lost to deaths (Lv 9-14 veterans on hard quests) are untouched (E-0146's death-aware chooser was rejected).
