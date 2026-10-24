---
id: D-0196
title: "A damage-over-time tick on Death's Door is a hit: one more injury, all ailments ticking once together"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

Death's Door (D-0165 → D-0173): every hit taken on it is another injury; a hit with 3 injuries kills. Whether damage-over-time counts was open. Claude leaned yes (Darkest Dungeon: it makes Bleed scary and cures worth carrying). The designer, 2026-10-24: "yes" · "but say they have three ailments, it ticks ONCE together".

## Decision

- **A damage-over-time tick on a merc on Death's Door counts as a hit: one more injury**, and with 3 injuries it kills.
- **All ailments tick once, together:** three ailments (or three instances) on one action are one tick, so one injury.
- Working (Claude): Regen heals first (D-0192), so a Regen that lifts the merc above 0 saves it; Shocked's bonus is part of its hit, never a second hit (D-0193 → D-0195).

## Consequences

- Cures, Ward and Deathward matter; retreating with a bleeding merc on Death's Door is urgent.
- design/quests.md and design/statuses.md say it.
