---
id: D-0501
title: Each Prestige building raises Base WP or Effectiveness, set in PRESTIGE_RAISES
status: superseded
date: 2026-11-10
decided-by: claude
supersedes: []
superseded-by: D-0680
evidence: [E-0162]
sources: []
---

## Context

D-0492 (the designer): "for prestige building, it depends on the building. some raises base WP, some raises effectivness", and each building's card says which; Claude drafts the assignment per building, the designer reviews in play. The task's default: the Library and the research-type buildings raise Effectiveness, the output buildings Base WP.

## Decision

A hand-written data field `PRESTIGE_RAISES` (engine/data/content.ts), read by `buildingWp` and `buildingKey`:

- **Effectiveness:** Library (its scribes' lore multiplied by the shelves), Museum (quality of what is displayed), Armory (craftsmanship of what is equipped). Their upgrades multiply the work put in; the standing base stays flat.
- **Base WP:** Colosseum (gladiators fought), Garden (goods grown), Guild Hall (quests won), Salon and Zoo (what they keep and host; they have no unique bonus yet). What they make is a Base of its own, so the standing base grows with each tier step (standing base × the tier steps run, each at its node's efficiency).

Mechanically the field changes only the standing term: tier steps already multiply every building (the existing `tierStepMod`), and a Base-raising building's steps also add another standing block. No staffed number but the standing term differs between the two kinds. The card says which in its tooltip ("upgrades raise its base work" / "upgrades raise its effectiveness", `buildingKey.raises`).

## Consequences

Cheap to change in play: the field is one line per building. A later design may give the two kinds different upgrade nodes (a Base node adds work, an Effectiveness node multiplies); the Research effect lines (wp-model.md rule 5) are the next place to carry it.
