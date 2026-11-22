---
id: D-0940
title: Three-person quests open by a War Room upgrade, not by a third fighter reaching Lv 6
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-1105    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The board's squad size grows 1 → 2 → 3 (D-0293). Today size 3 comes when the third-best fighter reaches Lv 6 (`P.quest.squadSize` [6, 3], E-0039 round 4). The designer, 2026-11-17, verbatim:

> quests that requires 3 ppl should be unlocked via a war room update instead of by having a level 6 combat merc

## Decision

1. **Squad 3 opens by a War Room upgrade** the player buys and clicks (the unlock-by-clicking principle, D-0799), like Hard Quests and Nightmare Quests. The level of the third fighter no longer opens it.
2. The board still never asks for more than the roster can send (three fighters).
3. Squad 1 → 2 stays as it is.
4. The upgrade's tier and price are the balancer's; Claude's starting pick is War Room tier 2 at the usual special's price.

## Consequences

- The board's "next squad step" reads the upgrade, not a level.
- The auto-player buys it as a sensible player would (when it has three fighters fit for a squad-3 board); the balancer re-reads quest pay and the world level after.
