---
id: D-0833
title: The Western human's mask is "European or Greco-Roman human"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0832]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0832 recorded "fix western human: remove latin, add european, roman instead" as the mask "European or Roman human". The designer corrected the word a moment later, 2026-11-16, verbatim:

> grecoromanian*

## Decision

The Western human's mask offered to the AI is **"European or Greco-Roman human"**. No "Latin" in the mask or in the look's wording. The other three masks stand (D-0824, D-0825).

| Shown in game | Look | Mask offered to the AI |
|---|---|---|
| Western human | European, from medieval to Greco-Roman (Mediterranean) | European or Greco-Roman human |

## Consequences

- One string in the engine's race name table; the pinned prompts change with it. No dice move.
- `docs/design/human-races.md` carries the wording for the art session.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
