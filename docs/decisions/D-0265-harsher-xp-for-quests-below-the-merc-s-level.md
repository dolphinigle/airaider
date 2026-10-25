---
id: D-0265
title: "Harsher XP for quests below the merc's level"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0102]      # partial: the below-level XP multipliers
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A quest 1 level below the merc paid full XP, 2 below ×0.5, 3 below ×0.2, 4+ none (D-0102, working). The designer, 2026-10-26: "i think you just need to make the quest level xp penalty a lot harsher" (with "leveling up is way too fast").

## Decision

Everything in D-0102 stands except the below-level multipliers. Working (Claude): **1 level below ×0.5, 2 below ×0.2, 3 or more below none.** The above-level bonus (×1.5, ×2; D-0163) is unchanged.

## Consequences

- A squad's top merc on the board's lower quests earns much less; farming easy quests no longer levels.
- The level pace as a whole is tuned separately (the designer: "leveling up is way too fast").
