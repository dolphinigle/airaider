---
id: D-0243
title: Base card names say plainly what the card does; the AI's names carry the flavor
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The card review renamed some base cards to flavor names (Overcharge, Halberd Sweep, Seeking Shadow); the AI now names every merc's abilities in its own voice (D-0235). The designer, 2026-10-25: "some of the skill names seems to be non generic like overcharge? they should be generic since they'll be replaced by ai right?" · and on "next to you" targets: "adjacent shield is bad, darkest dungeon doesnt."

## Decision

- **A base card name says plainly what the card does** (its main action and key effect: "Heavy Strike", "Bleeding Thrust", "Shield All Allies"). Flavor belongs to the AI's names over it.
- **No card is limited to the ally next to you**: Shield Ally (twice) and Pet Heals Ally reach any ally.

## Consequences

- design/ability-budget.md (simple cards) carries the naming rule; a renaming pass covers the flavor names.
