---
id: D-0803
title: The Forge stands apart from the Smithy and its upgrades are bought steps, not toggles
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0802 fitted the designer's Forge ruling with two readings of Claude's that the designer corrected on reading them: the Forge's research was put under the Smithy, and its upgrades were to be the usual tier steps and goods-drawing toggles. The designer, 2026-11-16, verbatim:

> forge own building: correct. it should not have relation to smithy. Remember it can hold many disciplines in it depending on what relic you want to forge. effectiveness is just same WP formula liek the rest. the relic design i think was alr decided (the crafting req) so just look for it.

> for upgrades, we dont have toggles for this

## Decision

D-0802 stands except as amended here.

1. **The Forge has no relation to the Smithy** (designer): its research is its own node, not a child of the Smithy and not gated by it, and no text ties the two. Claude's fitting: a root node of the research tree in the tab where the "Relic slots" research sits, offered like the other late roots; the balancer sets when it can first be reached.
2. **It holds many disciplines** (designer): the Forger works at the skill the ordered Type reads (forge.md rule 2: Smithing or Tailoring for Equipment, Crafting for Furniture, Lore for Literature, Cooking, Alchemy or Doctoring for a Provision, and so on). The building, its Job and its texts are worded for any craft, not only metalwork.
3. **Effectiveness is the same work-point formula as every other building** (designer): the worker's work at that skill times the building's mods. No forge-only formula.
4. **The relic design is the one already decided** (designer: "the crafting req"): D-0427 as written in forge.md, with its rule that the worker's skill helps only up to the Material's threshold, a lower one may still try at a risk, and over-leveling gives nothing. Nothing about what a Material or a relic is changes; only the threshold is now read against the Forge's work (D-0802 point 4).
5. **The Forge has no toggles** (designer). **Its upgrades are bought steps that raise its work** (Claude's fitting): one named upgrade a tier beside the tier step, each adding `P.forge.upgradeMod` to the building's mods for good, with no goods drawn; starting value 0.25, the size of a toggle elsewhere. They cost Prestige held, goods and gold as every upgrade does. This replaces D-0802 point 5's toggles; gold levels and the building's relic slot stay as on any building.

## Consequences

- The balancer sets `P.forge.need` against a Forge whose work runs from a bare building to every step and named upgrade bought, so that the rarest Material needs them all.
- The forge builder's brief is amended; nothing else in D-0802 moves.
