---
id: D-0445
title: The auto-player lends a merc to a Merc loan from a slot ranked under 50, not only an unneeded one
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0107, E-0109, E-0111]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

B2 (BT-009, the two gold avenues). E-0109: the Contracts Office paid 2-4% of gold under every profile; Merc loans were taken 2 times in 480 seed-weeks, because the auto-player lent only a unit with no wanted Job and from week 30 no hand is idle (E-0107). A player habit (policy.ts), not a game number.

## Decision

Auto-player habit (policy.ts; no params change): a Merc loan may take a unit no lesson needs whose wanted slot ranks under `HABITS.loanSlot` = 50 (staffing's own "spare" line), as well as one with no wanted Job. `Staffing` exposes each placed unit's slot rank (`prio`).

Office numbers stay as shipped: E-0111's loan fee x3, Supply 8-20 WP and kind weights 2 / 2 / 0.5 / 1 added 15 gold a week but cost 3 rungs by week 120 and failed the currency line on 2 of 4 seeds.

## Consequences

E-0111 (requests profile, seeds 1-4 x 120): office gold 27.7 -> 42.2 a week (5% of income), loans 2 -> 52, rungs by week 120 42 -> 43, every pass line holds. ARCHITECTURE.md's Contracts Office habit line reads "a Merc loan of a hand from a slot under HABITS.loanSlot". Whether the office should ever rival quests is a designer question in NOW.md.
