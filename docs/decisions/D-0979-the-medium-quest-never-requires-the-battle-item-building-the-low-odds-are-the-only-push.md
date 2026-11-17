---
id: D-0979
title: The medium quest never requires the battle-item building; the low odds shown are the only push to build it
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Quest Rework artifact (https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB) v4 proposed that the War Room's medium-quest upgrade require the battle-item building (D-0978), so the first medium card never asks for an item the player cannot have. The designer, 2026-11-18, verbatim:

> war room medium quest shouldnt require it. the "requirement" should be a soft requirement, e.g., players are encouraged to build it but not forced to by looking at low success rate.

## Decision

1. **No upgrade or quest requires the battle-item building.** The medium quest opens without it.
2. **The requirement is soft:** a medium or harder quest sent without items shows its low odds on the win ring, and that is what encourages the player to build the building. Nothing forces it.

## Consequences

- A player may send a squad with no items to a medium quest and take the risk; the balancer's targets (D-0977) still assume the right items for passing.
- The same holds for hard and nightmare quests and for each item's unlock: shown odds, never a gate.
