---
id: D-0134
title: "Company Prestige restated: tiers grow 1.4x, a deed quest, gold-only Legendary tiers"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0130]
superseded-by: D-0256          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0013]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0130 accepted Claude's numbers: each tier costs about 1.6× the last, and Tier X costs about 150 quest pays. E-0013 C2 found that this can't hold:
- Income grows only about 3.5× over an 80-week campaign (60 → 213 gold a week), while ×1.6 costs grow about 90× from Tier II to Tier X.
- At ×1.6, Tier X is reached in at most 3% of runs, and the bank climbs to 16–23 weeks of income.
- Tier X at 150 pays is more than the whole campaign earns.

## Decision

The designer, 2026-10-24: "yup sounds good."

Everything in D-0130 stays (one ladder, gold plus a deed, always shown, unlocks, titles, v4's long-term goal), except:
- **Tiers grow about ×1.4:** 0.12 P(top merc level) × 1.4^(tier−2). That is Tier II 18 gold, Tier V 66, Tier X about 530, Tier XI about 800.
- **A deed quest:** while the next tier's deed is unmet, the Notice Board offers a quest that fulfils it at least every 2 weeks. Without it, Tier X reach drops to 2%.
- **Tiers past X (Legendary II, III, …) cost gold only, with no deed and no ceiling.** This is the sink with no end, and it keeps late gold from idling.
- **What the sensible player reaches** (median week): Tier III at week 8, Tier V at week 23, Tier X at week 75. 74% of runs reach X by week 80. The bank stays at about 2 weeks of income until the Legendary tiers.
- **The trade-off:** early tiers (II–VI) cost under a week of income, so the deeds set the early pace and gold sets the late pace. Raising the price makes early tiers a real saving goal, but pushes Tier V to week 34 and Tier X out of reach.

## Consequences

- D-0130 is superseded; design/base.md uses these numbers.
