---
id: D-0177
title: "Statuses are tokens or stacks; shields stay a separate HP layer; damage types step 25%"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0186            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

The buff/debuff pass before the v4 build (NOW.md step 8), inspired by Darkest Dungeon 2 and Limbus Company. Claude's proposal: E-0017 `proposal.md`. The designer, 2026-10-24: "ok damage type good enough for v4. shield is separate yea, its like the HP layer. the concept of stacks vs tokens are good."

## Decision

- **Two kinds of status.**
  - **Tokens** (DD2) change one event: the next hit taken, the next attack, the next turn. They have no duration; a token waits until used, then it is gone. Opposites cancel 1 for 1.
  - **Stacks** (Limbus) repeat, written potency × count. Each trigger does the potency, then count −1.
  - The token and stack list, the caps, the stacking rule, landing and resistance are still open (E-0017).
- **Shields stay separate from statuses:** a layer of HP above HP.
- **Damage types (D-0066, D-0070) get sizes:** one step is 25%. A family has one weakness (+25% damage taken) and one resist (−25%); an immunity is rare. The per-family table is drafted with the families (E-0017 draft).

## Consequences

- Replaces the DD-style durations and the E-0007 effects list once the lists are ruled.
- design/mercs.md and design/enemies.md cite it.
