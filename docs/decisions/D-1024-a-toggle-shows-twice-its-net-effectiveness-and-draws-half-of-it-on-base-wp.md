---
id: D-1024
title: A toggle shows twice its net Effectiveness and draws goods worth half of that, on the building's base WP
status: accepted
date: 2026-11-18
decided-by: designer
supersedes: []
amends: [D-0302, D-1023]
superseded-by:
evidence: []
sources: []
---

## Context

D-1023 sizes a toggle's steps at +25 / +35 / +45%. The engine draws its input from the building's full output, W × E (`toggleUnits`, base/wp.ts), at half the gain. Because a toggle adds x × W, that draw outgrows its gain from T3 on. The designer first read the draw as proportional to W × E, then corrected it.

## Decision

The designer, verbatim:
- "ok i need to clarify then: the resource drain is proportional to the OUTPUT of the building right? so its porporitonal to the WP x effectivieness?"
- "no WP only makes no sense."
- Then: "wait no, i was wrong. it hsould be based on WP only right? os for example, say we want a toggle to add 25% EFFECTIVE effectiveness. then we can make the tooltip say: "+50% effectiveness, and the cost is wp proporpitonal to 25% of the building WP?"

1. **The draw is on the building's base WP (W), never × its Effectiveness.**
2. **The split counts a toggle's net, its EFFECTIVE Effectiveness.** The 25 / 35 / 45% (D-1023) are net figures.
3. **The toggle shows twice its net, and draws goods worth its net.**
   - Its tooltip: "+50% Effectiveness, costs goods worth 25% of the building's WP".
   - The −/+ steps (D-1023) go +50 → +70 → +90% shown, drawing 25 → 35 → 45% of W.
   - It still pays 2× its input's value (D-0302).

## Consequences

- The engine (pass 1):
  - `toggleUnits` drops `b.eff`;
  - a step's shown % is 2× its net, so `P.base.toggleMod` becomes 0.5 at the first step;
  - the draw is worth the net × W ÷ the good's value.
- base.md "Toggles" and balance-numbers.md's split notes read this way.
- Example (3 workers at Lv 11, W = 33, a wood toggle): it shows +50%, adds 16.5 WP and draws 8.25 wood, a net of +8.25 WP, which is the split's 25%.
