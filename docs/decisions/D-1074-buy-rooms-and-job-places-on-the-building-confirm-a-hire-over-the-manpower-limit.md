---
id: D-1074
title: "Rooms, cells and Job places are bought on the building itself too (both UIs); a hire over the manpower limit asks to confirm"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-0839]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "you should be able to buy a room directly from dormitory, instead of in research", "same with job slots", "there should be a warning if you try to hire above your manpower limit."

1. **Buy on the building** (designer): the Dormitory's rooms, the Prison's cells and every building's Job places are bought from the building's own screen as well as from Research, the same engine choice at the same price (GUI: "Buy a room", "Buy a Farmer place", greyed with the reason when it cannot be bought; CLI: the same choices on the building, dorm and cells screens).
2. **A hire over the manpower limit asks first** (designer): the GUI's Hire opens a confirm with the engine's own warning (what going over costs), "Cancel" / "Hire anyway"; the CLI's hire label carries the warning. The engine still blocks nothing (D-0839).

## Consequences

- Read helpers `isPlaceNode`, `placeBuyName` (base/tree.ts), `placeBuys` (week/research.ts); Building.tsx, Housing, Unknowns.tsx, Reward.tsx; CLI base screens; test/place-buys.test.ts.
