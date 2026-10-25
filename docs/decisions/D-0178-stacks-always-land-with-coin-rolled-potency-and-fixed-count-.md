---
id: D-0178
title: "Stacks always land with coin-rolled potency and fixed count; tokens land on a pure % against resistance"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0115]
superseded-by: D-0255          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0016, E-0017]
sources: []
---

## Context

D-0115 landed every status on a skill flip with at least 1 head, so a Lv 1 skill landed it half the time; Takeshi's Bleeding Thrust missed 5 of 5 (E-0016). E-0017 offered four landing mechanics. The designer, 2026-10-24: "for damage coins its simple: first it always land, the coin flip determines the actual damage overtime inflicted (but not the duration, thats fixed). Then emey debuff resistance / ailment resistance do a final check against those … if it has no POTENCY then its just pure %. POTENCY is the one affected by coin rolls."

## Decision

Everything in D-0115 stands except its status-landing line.
- **A status with potency (a stack) always lands.** The coin flip sets the potency; the count is fixed by the ability. Resistance is a final check against the potency.
- **A status without potency (a token) lands on a pure %** against the target's resistance.
- Working (Claude):
  - the potency comes from the ability's own flip (one flip per hit, D-0160); an ability without damage flips its coins the same way;
  - the "final check" is a cut: potency × (1 − resistance), rounded up (D-0169); immune means none; 0 heads means no status;
  - a token's chance is the ability's base chance minus the resistance, shown before the target is picked.
- Open: one ailment resistance for every stack, or one per stack (E-0017).

## Consequences

- A status skill is never a dead turn at Lv 1; skill level and crits pay through potency.
- Accuracy mods (D-0115's "coin mods touch accuracy") reach stacks through more heads, tokens through +%.
- design/mercs.md and design/enemies.md cite it.
