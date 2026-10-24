---
id: D-0195
title: "Stacks never merge: each application is its own instance with its own potency and count (DD2, not Limbus)"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0193]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

E-0017's draft merged a new application into the old one (add potency, raise the count), and D-0193's working call had new Shocked add potency. The designer, 2026-10-24: "btw we do NOT want limbus system of stacking count/potency. we want DD2. so for example, say i inflict bleed 3/4 then bleed 2/2, then it just two stacks of bleeds on them. they both proc at the same time. it doesnt become 5/6."

## Decision

Everything in D-0193 stands except its working call that a new Shocked adds potency:
- **Every application is its own instance** with its own potency and count. Bleed 3×4 then Bleed 2×2 is two Bleeds, not 5×6. **All instances proc together** on their trigger, each losing its own count.
- Working (Claude):
  - Shocked: every instance is cashed by the next direct hit and all end;
  - Chilled: every instance cuts the holder's damage and loses a count;
  - no cap on instances for now; the screen shows the sum and the parts (🩸 5: 3×4 + 2×2).

## Consequences

- Applying a status again always adds its full value, so re-applying is never wasted; findings' compounding warning doesn't apply, since nothing multiplies.
- design/statuses.md says it.
