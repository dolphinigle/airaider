---
id: D-0188
title: "Bleed, Poison and Burn are plain damage over time with no extra effect"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by: D-0189            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

E-0017 drafted extras on the damage stacks: Poison halves healing, Burn jumps to the unit behind when its holder dies. The designer, 2026-10-24: "it shouldnt have extra."

## Decision

- **Bleed, Poison and Burn deal potency damage at the holder's turn start and do nothing else.** They differ only by damage type (Physical, Chaos, Fire), so Defense and weaknesses tell them apart.
- Working (Claude): Shocked (+potency damage on each hit taken) and Chilled (−potency speed coins) keep their one effect; that is the effect itself, not an extra.

## Consequences

- Healing has no built-in counter; foe healers are answered by killing or debuffing them.
- design/statuses.md says it.
