---
id: D-0326
title: A Retreat pressed mid-fight cuts the fight at that second
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-02
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0039]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0305 makes Retreat an optional button the player may press at any time ("best is yes"). As built, a quest's fight node resolves whole, so a Retreat pressed during a fight takes effect only before the next node, and the squad takes the rest of that fight. The design audit of combat.md (E-0039 round 7 workflow) raised it as a core gap. The fight sim already supports ending a fight at a given second (`retreatAt`).

## Decision

A Retreat pressed while a fight is playing cuts that fight at that second (designer, 2026-11-02, choosing "Cut the current fight": "A mid-fight Retreat stops the fight at that second and saves the squad from the rest of it"). The squad leaves with what Retreat already keeps (D-0305: drops on passed nodes plus the gold of fights cleared); the cut fight counts as not cleared. Damage, injuries and deaths taken before that second stand.

## Consequences

- Engine: the run takes a retreat time for the fight in progress and resolves the fight up to it (`retreatAt`); the text UI gets a way to retreat at a chosen second of the current fight, so both UIs reach it through one engine command (text-UI parity).
- GUI: the run screen's Retreat button sends the fight's current second.
- Pages: combat.md and quests.md (Retreat), ui-ai.md (the run screen) drop the "before the next node" reading.
