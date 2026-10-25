---
id: D-0173
title: "Squads of 3 get Short quests only"
status: accepted            # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0172]
superseded-by: D-0245     # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016]
sources: []
---

## Context

D-0131's menu (carried through D-0157 … D-0172) gave squads of 3 a Short or Medium quest. With no HP back between fights (D-0172), the designer asked whether 3-merc quests should have only two fight nodes; Claude proposed squads of 3 get Short only. The designer, 2026-10-24: "agree. squad of 3 only get short quests."

## Decision

Everything in D-0172 stands except the squad-size menu:
- **Squads of 3 get Short quests only** (`FIGHT – CHECK – FIGHT`, two fights).
- **Squads of 4 get Medium or Long**, as before.

## Consequences

- Until Tier III (squads of 4) every quest is Short; Medium, the room fight and the `???` node arrive with squads of 4.
- design/quests.md says it.
