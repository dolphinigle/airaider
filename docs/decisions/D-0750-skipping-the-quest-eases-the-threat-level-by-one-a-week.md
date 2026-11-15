---
id: D-0750
title: Skipping the quest eases the threat level by one a week
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The board's quests are made at the threat level (the world level from the Prestige rungs paid). A band that has fallen behind it (deaths, injuries) loses, falls further behind, and loses again: the "death spiral" FT-009 names. The designer, 2026-11-16, verbatim, in order:

- "if you skip on quests, it should drop threat level by 1 next week (and raise again after ocne you do. threat level keeps dropping otherwise)"
- "(once you do it it raise to the current hthreat level agin)"
- "(this is safeguard against spiral of doom)"

## Decision

A week ended with no quest sent eases next week's board by one threat level. Each further skipped week eases it by one more (never below level 1). The week a quest is sent, the easing ends: the board after it is back at the current threat level.

The board says it in the open (D-0637): the threat chip shows the level the quests are made at and why ("Threat Lv 5, eased to Lv 3: no quest for 2 weeks").

How it is built (one counter on the quest state, read where the board's level is set) is the builder's; the auto-player skips when its band cannot win, as a sensible player would.

## Consequences

- A player can always climb out by resting: a safeguard, not a strategy to farm (an eased quest pays what its level pays).
- FT-009 (rework how quest difficulty is determined) stays open; this is the cheap guard meanwhile.
