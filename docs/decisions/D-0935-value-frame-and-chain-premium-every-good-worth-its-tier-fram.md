---
id: D-0935
title: Value frame and chain premium: every good worth its tier frame x 1.1 a processing step, a recipe over its frame draws a share of its inputs
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0365, E-0363]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0915: no recipe may cost more than its good is worth (the meal from meat cost 7.5 WP for a 5.5 meal). E-0363 wrote the fix as a patch (every good worth its tier frame; a recipe whose inputs would pass the frame draws a share of each input). D-0930: a good from a longer chain is worth a bit more, on the order of 10% a step, read through `goodValue`, counted once, D-0915 still holding.

## Decision

1. **E-0363's patch is built**: a recipe's own work is its good's frame less its inputs at their frames (at least 0.5), and where the inputs would pass the frame each is drawn at `inputShare` so the recipe costs exactly the frame at frame prices.
2. **`goodValue` = frame x (1 + `P.base.chainPremium`)^depth**, `chainPremium` 0.1, depth the processing steps of the good's longest chain (0 for a good gathered from nothing). The longest chain, so no recipe's inputs ever carry more premium than its good: every recipe costs at most its good at value prices (the dearest recipe of each of the 75 goods: none over; E-0365's paper table).
3. It is counted once: the spine and every budget read `goodValue`; draws are X ÷ value, so a deeper good is drawn in fewer units for the same WP.

## Consequences

- The Market and Supply prices of crafted goods move with value (bread 6.5 -> 4.84, sweets 25.5 -> 10.65): deep goods are cheaper than under the old cheapest-recipe value but 10-46% dearer than their frame (depth 1 to 4).
- `tiles.ts`, the tile views and the research forecast read the share; `goods.test.ts`, `tiles.test.ts` and `base.test.ts` assert it. NEW GAME on merge.
