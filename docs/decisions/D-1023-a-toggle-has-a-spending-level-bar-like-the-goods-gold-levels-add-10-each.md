---
id: D-1023
title: A toggle has a −/+ spending level like the Needs goods, each step locked behind an upgrade; a gold level adds +10%
status: accepted
date: 2026-11-18
decided-by: designer
supersedes: []
amends: [D-0300, D-0302, D-0639, D-0549, D-1018]
superseded-by:
evidence: []
sources: []
---

## Context

The Effectiveness split by source (balance-numbers.md, "The target split over the sources") has every running toggle upgraded each tier: +25% in T2, +35% in T3, +45% in T4, drawing more of its good. The designer, verbatim: "note on toggles, similar to morale consumption goods, the lower tier consumption goods can be UPGRADED to consume more and grant more." Its gold levels came to 30% at Lv 21.

## Decision

The designer, verbatim: "the upgrade for running toggle should use the same UI / system as the goods, i.e., a "+" "-" for each, and each is locked behind an upgrade. gold upgrades should be +10% each."

1. **A toggle has a spending level, set with − and + beside a short bar of steps.** This is the Needs screen's control (D-0931), on the building's card, in both UIs.
   - The lowest step is the toggle's own tier and gives +25%.
   - Each step up draws more of its good and adds +10%: +35% at the next tier, +45% at the one after.
   - Off is still off (D-0300).
2. **Each step is locked behind an upgrade, clicked to unlock (D-0799).** The step to tier N is a tier-N upgrade on that building. It is a purchase at the tier's price (balance.md section 3 step 3).
3. **The draw grows with the step.** A step pays its good at 2× the good's value per % it adds, as the toggle did (D-0302). The draw's size per step is the balancer's to derive from that.
4. **A gold level adds +10%** (was +5%, D-0549). The Lv 21 row's 30% is three gold levels, all in T4.
5. **The auto-player sets the steps sensibly**, as a person would (D-0931 point 4).

## Consequences

- base.md "Toggles" and the Effectiveness sources table in balance-numbers.md are rewritten to this. `P.base.goldBranch.pct` becomes 0.10.
- The engine and both UIs need a toggle level beside the on/off. This is pass 1 work with the derived numbers.
- A building at its tier's peak runs one toggle a tier from T2: 25 at Lv 11, 35 + 35 at Lv 16, 45 + 45 + 45 at Lv 21.
