---
id: D-1085
title: "The Market's goods markup is 1.5 / 2 / 3 / 4x by tier; a Supply pays halfway between a good's value and its stall price"
status: accepted
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1025, D-1019]
superseded-by:
evidence: []
sources: []
---

## Decision

The designer, verbatim (2026-11-20): "fix market markup: T1 goods markup should be 1.5, T2 2x, T3 3x T4 4x.", and "i never use market now because the markup is too high, and that quests give too little gold and too much goods."

1. `GOODS_MARKUP` [1.5, 2, 3, 4] (was 2 / 3 / 4 / 5).
2. **A Supply pays (1 + the markup) / 2 by the good's tier** (1.25 / 1.5 / 2 / 2.5x; Claude's rule, flagged): at T1's 1.5x a flat 1.5x Supply bought at the stall sold at no loss. Its bundle keeps the surplus S (S / (mult - 1) WP). `SUPPLY_MULT` deleted.

## Consequences

- `quest.goodsMarkup`, `contracts.supplyMult` (by tier), `supplyMultOf` (contracts/index.ts); `--check` clean; WP golden regenerated.
- Still to do (the designer's same messages): quests mostly gold, decay in the table, the recruit price from the Inn's work: the next paper pass.
