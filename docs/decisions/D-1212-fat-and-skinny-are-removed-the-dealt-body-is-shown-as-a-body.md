---
id: D-1212
title: Fat and Skinny are removed; the dealt body is shown as a Body type trait; Tall and Short derive from the dealt height
status: accepted
date: 2026-12-02
decided-by: designer      # the rulings are the designer's (D-1103 point 859); the Tall/Short cut-offs and dropping Fat/Skinny's effects are Claude's, flagged
supersedes: []
amends: [D-1211]
superseded-by:
evidence: [E-0429]
sources: []
---

## Context

With body and height dealt at the start from the art table (D-1211), the separately dealt traits Fat, Skinny, Tall and Short could contradict them (a curvy merc dealt Skinny, a 165 cm merc dealt Tall). In v5, Fat gives CON +10 and +25% food, Skinny CON -10 and -25% food (`content.ts`, `params.ts` traitFood); Tall and Short carry no stat.

## Decision

The designer, verbatim: "(1) i think remove all those traits, instead, add a new BODY TYPE trait." / "tall/short derive from their heights yea".

- **Removed from the trait deal:** Fat and Skinny (and Tall and Short as dealt traits).
- **New trait: Body type**, the merc's dealt body (hunk, bara, musclegut, bear, lean, mature, slender; curvy, slender, voluptuous, athletic, thick), shown with the other traits.
- **Tall and Short derive from the dealt height.** Claude's choice, flagged: Tall when the height is in the top fifth of its race and gender's table heights, Short in the bottom fifth.
- **Claude's choice, flagged:** the Body type trait carries no stat; Fat's and Skinny's CON and food effects go with them (prototype: delete over add).

## Consequences

- Engine: the trait list and pairs (`content.ts`), traitFood (`params.ts`), icons and trait text lose Fat and Skinny; recruit generation deals body and height (D-1211) and sets Body type, Tall and Short from them. Built by the build session when the merc deal is built.

**Consolidated (2026-12-17, D-1103 point 1689):** the current art rules are in [design/unit-art.md](../design/unit-art.md) and [design/art.md](../design/art.md).
