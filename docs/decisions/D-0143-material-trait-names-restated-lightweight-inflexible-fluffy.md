---
id: D-0143
title: "Material trait names restated: Lightweight, Inflexible, Fluffy"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0142]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]
sources: [archive/v3/GENERATION_FLOW.md W13]   # v3 relic traits sturdy, heavy, light
---

## Context

Claude flagged three D-0142 names a cheap model could confuse (Light vs Translucent; Solid vs Sturdy vs Hardened; Soft read as weak). The designer: "light change to lightweight. Solid should be changed to inflexible then. soft change to fluffy". Inflexible pairs with Flexible (Tempo): one side power, the other speed.

## Decision

Everything in D-0142 stands (the AI picks a material's traits from an engine-dealt menu at the pull; a kit shows its material's traits; mods have no names of their own) except three names:
- DEX: **Lightweight** (was Light)
- Damage: **Inflexible** (was Solid)
- Non-combat: **Fluffy** (was Soft)

The full list: Heavy (STR), Lightweight (DEX), Arcane (INT), Ornate (CHA), Sturdy (CON), Lucky (LUK), Sharp (Physical), Fiery (Fire), Shocking (Lightning), Frozen (Frost), Tainted (Chaos), Inflexible (Damage), Masterwork (Coin), Healing (Healing), Protective (Shield), Serene (Stress), Fluffy (Non-combat), Flexible (Tempo), Translucent (Dodge), Hardened (Defense), Warded (Debuff).

Open: how many traits a material has (Claude proposed the engine rolls 1–3 at 45 / 40 / 15, independent of star, since more traits is a broader, weaker steer, not a better one).

## Consequences

- design/equipment.md uses these names.
