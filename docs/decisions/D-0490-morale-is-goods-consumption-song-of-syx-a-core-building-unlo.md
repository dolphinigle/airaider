---
id: D-0490
title: Morale is goods consumption (Song of Syx); a core building unlocks its need and workers raise its effectiveness
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-09
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Playing the playtest build (2026-11-09) the designer built the Mess Hall to raise Morale and nothing changed: the build followed D-0300's rule that a need's goods give Morale only through a staffed core building, and base.md's "service points = effectiveness x workforce x 0.4 a work point". The designer said both are outdated.

## Decision

Status: ACCEPTED 2026-11-09 (the designer's own ruling, verbatim below). Claude's readings are marked.

### Designer rulings, verbatim (in order)

> ok you are doing something very wrong so let me explain. Morale: the core system is goods usage like in songs of syx. workers on that building simply raise ffectiveness.

> that ruling was outdated.

> wait, i thought mess hall should UNLOCK food giving morale though?

### The rule (Claude's reading of the rulings)

1. **Morale is goods consumption,** as in Song of Syx: what raises a merc's Morale is the goods that merc uses each week (variety, tier and quantity per need, as base.md "Morale: the six needs" already says).
2. **A need's core building unlocks it:** building the Mess Hall makes Food count toward Morale, the Tavern Drink, and so on. No worker is required for the Morale to flow.
3. **Workers on the building only raise its effectiveness** (not a gate). What effectiveness multiplies on a need building is an open hole (below).
4. This replaces, for Morale, D-0300's "only through its staffed core building" and its "service points = E x workforce x 0.4 a WP" formula, and D-0450 item 2 / D-0449's "(and staffed)" clauses. D-0300 and D-0450 otherwise stand.

### Later the same day (designer, verbatim)

> the "ffectivenss x workrfoce ..." is mainly for PRODUCTION buidings

> prestige and morale buildings should still have base value even when unstaffed

Claude's reading: effectiveness times workforce is the output rule of the production buildings (gatherers and workshops, base.md "Worker output"). Prestige and Morale buildings are different: built and unstaffed they already give their base value (a Library its base Prestige, a Mess Hall its Food Morale from the goods consumed); a worker adds to it through the building's effectiveness. Claude's lean for the open hole: the staffed bonus is a multiplier on top of the base value (a worker's W raises it by a share, capped), small next to the base, so an unstaffed building never reads as broken. The size is the balancer's (BT-014).

## Consequences

- base.md "Morale: the six needs" and "Morale building output", loop.md rule 11, the engine's need scoring (rations before a building stands still give no Morale; once the building stands the need counts), the building cards (say what the building does and what a worker adds), and the Needs screen (shows why each need gives what it gives).
- Balance: Morale arrives earlier than today, so a balance pass follows the change (BT-014 with the opening's Prestige start).
- Open hole, narrowed by the later rulings: how big a worker's addition is on top of an unstaffed building's base value (Claude's lean above); the base values themselves are the balancer's.

## Options considered

- Keep "staffed" as a gate: rejected by the designer.

### Corrected later (2026-11-09, designer, verbatim)

> i was incorec,t worker on morale adds base WP not effectivenss. btw pls ensure you record these concepts.

Item 3 above ("workers on the building only raise its effectiveness") is the statement the designer calls incorrect: on a Morale building a worker adds base WP. See D-0492 and [design/wp-model.md](../design/wp-model.md).
