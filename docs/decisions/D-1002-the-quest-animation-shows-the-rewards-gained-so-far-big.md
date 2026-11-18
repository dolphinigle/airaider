---
id: D-1002
title: The quest animation shows the rewards gained so far, big
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

During the quest-mod design (D-1000, D-1001) the designer added, 2026-11-18, verbatim:

> (quest animation ui should show the rewards gained so far to make it exciting in big ui or soething)

## Decision

1. **While a quest plays out, its screen shows the rewards gained so far, big and prominent,** to make the run exciting.

## Consequences

- Claude's reading for the build: a large running tally on the quest-run screen (gold, any consumable drop, Unknowns and relics as they are won), ticking up as each fight or check resolves, with the drop's rarity colour (D-0996); the text UI prints the running tally after each step (text-UI parity).
- Built with the quest-mod build (D-1000, D-1001).
