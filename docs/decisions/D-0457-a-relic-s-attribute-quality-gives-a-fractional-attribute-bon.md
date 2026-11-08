---
id: D-0457
title: A relic's Attribute quality gives a fractional attribute bonus, like a Skill quality gives a fractional skill level
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:               # amends the Attribute-quality lean of forge.md Open / D-0431 (+1 a star, cap +3); nothing else
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0103]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The forge (D-0427) puts Attribute qualities (STR, DEX, INT, CHA, CON) with stars on relics. What an Attribute quality does on an equipped merc was left open; the build took Claude's lean (D-0431): a whole +1 attribute a star, capped at +3 (`P.relic.attrPerStar: 1`, `attrCap: 3`). A Skill quality, by contrast, adds a fraction of a level a star (+0.4, cap +2), and skill levels are unrounded everywhere (D-0325, D-0346).

## Decision

Designer, verbatim (2026-11-08, while the D-0449 build was running):

> (btw with the attributes qualities on items i think you want attributes to also have fractional values like skills)

Claude's reading (numbers are placeholders for the balancer, D-0321):

1. An Attribute quality adds a **fractional** amount to its attribute a star (placeholder 0.5 a star, cap +2), not a whole point. Every formula that reads an attribute takes it unrounded, the way skill levels already are (the skill factor 1 + 0.05 x (attribute - 10), the 1% a point effects, check odds).
2. The merc's own rolled attributes stay whole numbers; only the relic's contribution is fractional. Cards and the forge show it with one decimal: "CON 12 (12.5 with the relic)". The text UI shows the same.
3. A building slot that wants the Job skill's attribute scores by the quality's stars as before (D-0431); nothing about the slot score changes.

## Consequences

- Build, after the D-0449 build finishes (the tree is in use): `P.relic.attrPerStar` 1 to 0.5 and `attrCap` 3 to 2, remove any rounding of the effective attribute, one-decimal display in GUI and CLI, tests. Forge.md Open and mercs.md follow in the same change.
- The balancer sizes the number (BT-010: one slot, small and bounded).

## Options considered

- Keep whole points (+1 a star): coarser than skills and a star of CON would always move the factor by a flat 5%. Rejected by the designer's ruling above.

## Not decided (open holes)

- Whether the cap and the per-star step should differ per attribute; the balancer's.
