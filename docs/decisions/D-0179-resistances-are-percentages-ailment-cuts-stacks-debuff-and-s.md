---
id: D-0179
title: "Resistances are percentages: Ailment cuts stacks, Debuff and Stun cut token chances, Defense cuts direct hits by damage type"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0180            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0178 set how statuses land and left open which resistances cut them. The designer, 2026-10-24: "yeah enemy stun resistance is good. stun should follow DD that it gets progressively hard to stun for consecutive stuns. ok lets settle with %. same with defense layer then, its just a % reduction for certain damage types (like PROT in darkest dungeon, capped at 90% or something) (doesnt work vs dots, dot is % reduction from ailment)".

## Decision

Every resistance is a percentage.
- **Ailment resistance** (one stat) cuts the potency of every stack (D-0178).
- **Debuff resistance** cuts the landing chance of every bad token except Stun.
- **Stun resistance** cuts the chance to stun. **Consecutive stuns get harder (DD).**
- **Defense** is a % reduction per damage type on direct hits, like Darkest Dungeon's PROT, **capped at 90%**. A weakness is a negative %. It never reduces stack damage; only Ailment does.
- Working (Claude):
  - after a stun is spent, the unit gains +50% Stun resistance; each further stun that lands adds another +50%; the bonus clears when the unit takes a turn it actually acts;
  - mercs start at 10% Ailment, 10% Debuff and 10% Stun, then add traits and gear; Defense comes only from traits and gear (D-0066);
  - foes start at 10% each; role and mods move Debuff, Ailment and Stun (bosses 50% Stun); the family sets Defense (D-0177);
  - Ailment, Debuff and Stun from traits and gear cap at 75%, and the post-stun bonus may go above it.

## Consequences

- Undead that resist Physical still bleed fully unless their Ailment resistance is high; family identity on stacks comes from Ailment, not Defense.
- design/mercs.md and design/enemies.md cite it.
