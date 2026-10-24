---
id: D-0140
title: "Kit mod count odds by material star: every star can roll a mod"
status: superseded         # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0141    # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0135 gave working mod counts (1★ 0–1 … 5★ 2–4) without odds. The designer, 2026-10-24: "make it so one star material still have a CHANCE to be forged into a modded equipment" (correcting an earlier "always at least one mod"), because otherwise a low-star material's concepts mean nothing.

## Decision

A forged kit's mod count is rolled from the material's star (working odds, Claude; half stars included). Every star has a chance at a mod; none guarantees one below 2.5★.

| Material | 0 mods | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| 1★ | 60% | 40% | | | |
| 1½★ | 40% | 55% | 5% | | |
| 2★ | 20% | 70% | 10% | | |
| 2½★ | | 70% | 30% | | |
| 3★ | | 55% | 45% | | |
| 3½★ | | 35% | 55% | 10% | |
| 4★ | | | 60% | 40% | |
| 4½★ | | | 40% | 55% | 5% |
| 5★ | | | 30% | 60% | 10% |

The starting kit (1★, no mods, D-0135) is not forged and stays without mods.

## Consequences

- design/equipment.md uses this table. Tuned with playtests.
