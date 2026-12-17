---
id: D-0825
title: A human race's mask says "human"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0824]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0824 lists the masks the AI is offered for the four human races as bare phrases ("European or Latin"). The designer, 2026-11-16, verbatim:

> and you should clearly put human there

## Decision

Every human race's mask ends with the word "human", so a model reading a list of races knows it is a human beside elves and wolfkin. This amends D-0824's mask column; the rest of D-0824 stands.

| Shown in game | Mask offered to the AI |
|---|---|
| Northern human | Nordic or Slavic human |
| Western human | European or Latin human |
| Eastern human | East Asian human |
| Southern human | Persian or Polynesian human |

## Consequences

- The engine's one table holds these strings; the pinned prompt tests show them.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
