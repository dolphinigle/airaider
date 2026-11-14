---
id: D-0626
title: A merc also has a line for being given an item (a relic to wear or for its room)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0625 gave each merc a line for being assigned to a job and to a quest, written when the merc is generated, and cut the lines seen once or already covered by the end-of-week comments. Claude had listed "given a relic or a better room" as possible but left out. The designer, 2026-11-14, verbatim:

> given a relic / room is a good idea. given an item.

## Decision

(designer) **A merc also has a line for when it is given an item: a relic, for itself or its room.**

Claude's build, the designer may overrule:

- The recruit call writes TWO such lines beside D-0625's (so six short lines in all: two for a job, two for a quest, two for a gift), three to seven words, plain, not about any one item, since they are reused.
- Shown as the merc's speech bubble when a relic is placed in its equipped slot or in its room's relic slot (and an event line in the text UI). A relic taken away shows nothing. Looks and flavor only.
- AI off: stock lines by the merc's first personality trait, as in D-0625.

## Consequences

- Adds to D-0625; nothing in it changes.
