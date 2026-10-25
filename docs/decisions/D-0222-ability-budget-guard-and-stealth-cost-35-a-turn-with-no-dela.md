---
id: D-0222
title: Ability budget: Guard and Stealth cost 35 a turn with no delay
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0221]            # e.g. [D-0003]
superseded-by: D-0223          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0221 priced Guarded and Stealth at 50 a turn with the ⅔ delay (left to Claude). The designer, 2026-10-25: "guard shoulb e 35 per turn, same for stealth (so by default 3 turns)."

## Decision

Everything in D-0221 stands except: **Guarded and Stealth cost 35 points a turn, with no delay** (they work at once), so a pure 0-cooldown guard or hide is 3 turns. Taunt, Riposte, Marked and the other states keep D-0221's prices and the delay.

## Consequences

- design/ability-budget.md and the engine table (`VALUE.state`, `VALUE.stateNow`) carry it.
