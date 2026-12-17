---
id: D-0864
title: Restraint proportions tuned by the designer: Devoted, Masochistic, Unruffled, Resigned
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
related: [D-0863]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0358]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0863 set an ideal proportion of restraint weights (none / light / middle / heavy, in %) per thrall temperament, Claude's draft numbers. The designer tuned four of them the same evening.

## Decision

The designer, verbatim (2026-11-16): **"devoted should still have middle 5/10. masochistic should be 0/20/40/40 (they like it). unruffled and resigned should be 20/30/40/10"**

| Temperament | none | light | middle | heavy |
|---|---|---|---|---|
| Devoted | 60 | 30 | 10 | 0 |
| Masochistic | 0 | 20 | 40 | 40 |
| Unruffled | 20 | 30 | 40 | 10 |
| Resigned | 20 | 30 | 40 | 10 |

"Middle 5/10" read as 5 to 10%; Devoted takes 10 (Claude's reading). The live table is `experiments/E-0358-*/temperaments.json`; with every temperament weighted equally it is now about 31% none, 33% light, 24% middle, 13% heavy. Masochistic stays drawn as glad of the work and proud of the chains, never as arousal (D-0861).

## Consequences

The thrall table's restraint quotas follow the updated shares.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
