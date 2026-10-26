---
id: D-0216
title: "The Mine is where material tickets are pulled, like the Recruiting Hall for recruits"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by: D-0270          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

v4 pulled material tickets at the Forge; the Mine only produced material tickets on its own (base.md, D-0129, D-0133). The designer, playing v4 (2026-10-25): "mine should work the same way as recruiting hall, you USE tickets to get random materials."

## Decision

- **The Mine is the material counterpart of the Recruiting Hall: spend a material ticket at the Mine to pull a random material** (the ticket's star floor and facts hold, as now), see it, and buy it for its value or let it go; a pulled material waits until the end of the next week, unpulled tickets keep (D-0163, as for recruits).
- **The Forge keeps forging and honing**; it no longer pulls.

Working (Claude): the Mine's own weekly material ticket production stays (base.md Prices) until the designer says otherwise; its levels keep their effect.

## Consequences

- design/base.md (Buildings: Mine, Forge) carries it.
