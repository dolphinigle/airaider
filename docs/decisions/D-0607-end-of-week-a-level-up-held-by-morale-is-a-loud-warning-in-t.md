---
id: D-0607
title: End of week: a level-up held by Morale is a loud warning in the dialogue (a red bubble)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

A merc whose XP bar is full but whose Morale is under the next level's need does not level: the end-of-week screen shows a small "held" chip under its face in the XP strip, and sometimes a comment about it among the 2-3 lines. It is easy to miss, and it is the one thing on that screen the player should act on. The designer, 2026-11-14, playtest feedback, verbatim:

> the warning of "tried to level up but lacks morale" should be larger / more prominent at end of screen. probably best way is to do with the dialogue thing (give it a red obrder or something)

## Decision

(designer) **The "tried to level up but lacks Morale" warning is larger and more prominent on the end-of-week screen, done through the dialogue: a red border or the like.**

Claude's build, the designer may overrule:

- **A merc whose level-up is held always speaks** in the end-of-week dialogue, on top of the week's other 2-3 speakers (each held merc, first in the list).
- **Its bubble is a warning:** a red border and a pale red ground, the serious face, and the reason in red and larger at the bubble's right with a lock: "Level-up held: Morale 2.1 → 2.4 of 4.5 for Lv 5" (the engine's own line).
- The text UI marks the same line with "!".

## Consequences

- UI and dialogue only: the look is built inline now for the lines that already exist; "always speaks" lands with D-0600's one list.
