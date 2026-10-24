---
id: D-0160
title: "Working calls from paper playtest run 2: ticket facts at quest creation, one flip per hit, no XP on retreat, deed progress from game start"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: claude        # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0015]
sources: []
---

## Context

E-0015 run 2 hit four engine questions design/ doesn't answer. Adjustable in playtest.

## Decision

- **Ticket facts are rolled when the quest is made:** for a recruit, race, gender, background and weapon skill; for a material, level, star and trait count. The ticket line is written from those facts, so it can't contradict the engine-rolled traits (D-0145); the rest is rolled at the pull.
- **A multi-hit ability flips once per hit,** each at its own power; a crit is per flip.
- **A retreat gives no merc XP.** Skill XP from the fights already done still counts.
- **Deed progress counts from the game's start,** not from the last tier bought (the tutorial counts toward Tier II).

## Consequences

- design/quests.md and design/mercs.md carry these.
