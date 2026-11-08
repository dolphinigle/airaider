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

### Later the same day: stored as integers

Designer, verbatim (2026-11-08):

> for these "fractional values", ensure they are actually stored as integers. just that its stored at multiplied by 10 or something. we dont want fractional hell.

Claude's reading: every fractional value this ruling introduces is **stored and passed as whole tenths**, never as a float in state or params: the relic's Attribute bonus (0.5 a star is `5`, cap 2 is `20`) and, for the same reason, the relic's Skill bonus (0.4 a star is `4`, cap 2 is `20`; `P.relic.skillPerStar`/`attrPerStar`/`caps` become `...Tenths`). The merc's effective attribute for a relic is the whole attribute x 10 plus the tenths; the display divides by 10 once, at the edge (one decimal in GUI and CLI). Formulas that already derive an unrounded factor from it (D-0325, D-0346) compute that transiently and never save it. The same rule is the default for any later fractional value that lives in state (use tenths, or hundredths where one decimal is too coarse).

## Consequences

- Build, after the D-0449 build finishes (the tree is in use): `P.relic.attrPerStar` 1 to 5 tenths and `attrCap` 3 to 20 tenths (skill: 4 and 20 tenths, see the later block), remove any rounding of the effective attribute, one-decimal display in GUI and CLI, tests. Forge.md Open and mercs.md follow in the same change.
- The balancer sizes the number (BT-010: one slot, small and bounded).

## Options considered

- Keep whole points (+1 a star): coarser than skills and a star of CON would always move the factor by a flat 5%. Rejected by the designer's ruling above.

## Not decided (open holes)

- Whether the cap and the per-star step should differ per attribute; the balancer's.
