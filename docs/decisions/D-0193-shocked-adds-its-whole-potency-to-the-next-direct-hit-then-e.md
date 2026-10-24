---
id: D-0193
title: "Shocked adds its whole potency to the next direct hit, then ends"
status: superseded          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0190]
superseded-by: D-0195            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0190 had Shocked add its potency to every direct hit, count −1 per hit. The designer, 2026-10-24: "shock should be increase the damage of the next hit by that amt".

## Decision

Everything in D-0190 stands (only direct damage procs it) except:
- **Shocked increases the next direct hit's damage by its potency, then it ends.** It has no count.
- Working (Claude):
  - a new application adds its potency, so Lightning hits build it up until a hit cashes it;
  - the potency was already cut by Lightning Defense when it landed (D-0180 → D-0181), so the bonus is added as it stands, after the hit's own reductions; a multi-hit's first hit takes it all.

## Consequences

- Shocked is a setup for a big hit: stack Lightning, then hit with the hardest attack.
- design/statuses.md says it.
