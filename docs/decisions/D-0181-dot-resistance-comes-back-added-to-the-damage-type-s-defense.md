---
id: D-0181
title: "DoT resistance comes back, added to the damage type's Defense"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0180]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0180 dropped the separate stack resistance and let the damage type's Defense cut stacks. The designer, 2026-10-24: "i think we want Damage of time resistance still, just additive with their damage type resistances."

## Decision

Everything in D-0180 stands except:
- **There is a DoT resistance.** A damage-over-time stack's potency is cut by **the target's Defense for its damage type plus its DoT resistance**, added together (cap 90%, D-0179).
- Working (Claude):
  - DoT resistance covers the stacks that tick damage: Bleed, Burn, Poison. Shocked (rides hits) and Chilled (no damage) use the type's Defense alone;
  - it starts at 0% for mercs and foes (E-0017: a 10% base vanishes in rounding at potency 1–4); traits, gear and foe mods raise it.

## Consequences

- A foe card shows DoT resistance only when it isn't 0.
- Gives the gear and trait pool a home (Warded's resistance to Bleed, Poison and Burn becomes DoT resistance).
- design/mercs.md, design/enemies.md cite it.
