---
id: D-0166
title: "Retreat always succeeds; no automatic retreat"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

D-0165 left open whether a squad all on Death's Door retreats on its own, since with no knockouts a lost fight ends in a retreat or in deaths. Claude leaned "retreat in time or lose them". The designer, 2026-10-24: "yea thats a tradeoff. i think the diff here is: in DD retreat can fail. in ours its guaranteed."

## Decision

- **Retreat always succeeds** (between nodes or at the start of any merc's turn, D-0164 via D-0165). In Darkest Dungeon a retreat can fail; ours can't.
- **No automatic retreat.** Retreating in time is the player's job; a squad left fighting on Death's Door can die.

## Consequences

- Answers D-0165's open question. design/quests.md says it.
