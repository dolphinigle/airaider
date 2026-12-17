---
id: D-0832
title: The Western human's mask is "European or Roman human" (no "Latin")
status: superseded         # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0833         # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0824 and D-0825 set the Western human's mask to "European or Latin human". The designer, 2026-11-16, verbatim:

> fix western human: remove latin, add european, roman instead

## Decision

The Western human's mask offered to the AI is **"European or Roman human"**. "Latin" is dropped from the mask and from the look's wording. This amends the Western row of D-0824 and D-0825; the other three masks stand.

| Shown in game | Look | Mask offered to the AI |
|---|---|---|
| Western human | European, from medieval to Roman (Greco-Roman, Mediterranean) | European or Roman human |

## Consequences

- One string in the engine's race name table; the pinned prompts change with it. No dice move.
- `docs/design/human-races.md` carries the new wording for the art session.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
