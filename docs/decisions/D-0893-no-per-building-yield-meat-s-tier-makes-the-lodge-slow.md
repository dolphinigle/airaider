---
id: D-0893
title: No per-building yield for the Lodge's meat; meat's tier-3 value makes the Lodge slow by itself
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0892]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0892 (minutes before, nothing built) gave the Hunter's Lodge's meat a third of a tile's yield through a new per-building number. The designer, 2026-11-17, verbatim:

> nah you dont have to hardcode hunter lodge meat ineffectivenses. by increasing meat WP it automatically make it less effective

## Decision

D-0892 is withdrawn: no `P.base.tile.sourceYield`, no per-building yield. Meat is tier 3 (D-0891), so its value follows the tier-3 frame (`P.base.goodValueWp`). A good's own work is its frame value less its recipe's inputs (D-0800), so:

- **at the Hunter's Lodge** (gathered, no inputs) a meat tile pays the whole tier-3 work for each unit;
- **at the Pasture** (fed vegetables or grain) the feed carries part of the value, and its own work is less.

The Lodge's meat is slower by the tier alone.

## Consequences

- The goods build checks this holds as read: the Lodge's meat work a unit above the Pasture's own work a unit. If one good keeps one work for every building, the builder says so before adding any rule.
