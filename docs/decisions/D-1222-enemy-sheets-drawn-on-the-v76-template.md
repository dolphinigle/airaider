---
id: D-1222
title: Enemy sheets drawn on the v76 template
status: accepted
date: 2026-12-02
decided-by: designer      # the choice of template is the designer's (D-1103 point 883); the enemy-layout geometry and stand-in picks are Claude's (E-0431)
supersedes: []
amends: [D-1210, D-1214]  # extends the merc v76 setup to the enemy layout; the effects line differs (no painted effects)
superseded-by:
evidence: [E-0431]
sources: []
---

## Context

The 22 drawn enemy types (E-0403) used the E-0393/E-0401 enemy layout. Before the 13 new types' 208 normal sheets (D-1218), E-0431 drew four new-type enemies on the merc v76 setup (D-1214) adapted to the enemy layout: 36 of 40 frames came out clear of every line and edge. The demo also showed two faults: every sheet painted effects of 50 to 220 px, because v76 allows a short burst; and three of four corpses did not read dead.

## Decision

The designer, verbatim: "but yes do record the decision, new tempalte is better", with "we dont want height lines i think and instead just make haiku ask where is the feet/head" (D-1103 points 882, 883).

- **Enemy sheets use the v76 template on the enemy layout:** three equal rows (four narrow cells on top; two narrow and one wide below), cyan separators only, each running edge to edge or to the line it meets, no border, transparent cells.
- **Stand-ins at one scale:** a standing stand-in's hair top at 75% of the cell, feet on the cell bottom, the other poses at that scale. No head or height line. The prompt asks for the stand-in's size, with no size number.
- **The scale comes from Haiku's head and feet read** of the idle frame.
- **Enemies keep their own effects rule: no painted effects.** E-0403's line, with no burst on the template's stand-ins. This is Claude's recommendation from E-0431, confirmed by E-0431 round 2.

## Consequences

- The 208 new normal sheets are drawn on this template on Batch (D-0581), after E-0431 round 2 confirms the effects and corpse fixes.
- The 352 sheets drawn for the first 22 types stay as drawn; redrawing them is not decided.
- Pages show the template and sheets at their own edges (point 882).

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/art.md](../design/art.md).
