---
id: D-0225
title: A card's status keeps its kind whatever element the card deals; its size follows the damage
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Ability mods include Bleeding, Burning, Poisoning, Chilling and Shocking (each adds its stack at 10% of the hit), and element mods (Fiery, Frosty…) change a card's damage type. The mod text said "as Physical damage each turn", so a Bleeding mod on a Fire card read wrong. The designer, playing v4 (2026-10-25): "unify them into just inflict the status condition equal to 10% of damage, the corresponding status … otherwise i hit a "bled" on a burn skill · alternativly just make it inflict bleed 10% of the DAMAGE no matter what ele it is" · then: "actually this should be the way for statuses that are inflicted by skills, e.g., say a bleeding cut. then it got a FIRE mod become fire damage. should justs till inflict bleed but based on the fire dmg".

## Decision

- **A status a card inflicts keeps its kind whatever element the card deals**: a Bleeding Cut turned to Fire by a mod still inflicts Bleed; a Bleeding mod on a Fire card inflicts Bleed.
- **Its size follows the card's damage**, whatever the element (a share of the hit).
- Mod and card texts name the status and "the damage", never an element.

Working (Claude): the engine already sized stacks by the actual hit regardless of type; only the mod text changed. Breath cards' "element status" (Ancient Blood) is the one card shape that follows the element by design.

## Consequences

- design/statuses.md carries the rule.
