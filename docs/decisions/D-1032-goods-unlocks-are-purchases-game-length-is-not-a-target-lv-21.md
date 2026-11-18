---
id: D-1032
title: "Goods unlocks are one-time purchases; game length is not a target; the level soft cap stays 20 and Lv 21 is a grind"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1031]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The paper phase of balance pass 1 (E-0376) left three readings with the designer (D-1031): need items and servings unlocking free, the level cap at 21, and the game's length growing with the tree. The designer ruled on each before the numbers were written into the game.

## Decision

1. **Goods unlocks are one-time purchases.** This overrules D-1031 point 1. The designer, verbatim: "eh the goods should be one time purchases right? why does it matter then?", "i mean the good unlocks*", "i dont get it why one time purchases are problematic.", and on the count they were left out of: "no that 417 purchases thing is wrong."
   - A need's and a dread's items and servings cost their tier's one price, like every other purchase, and they are in the purchase count.
   - The Prestige a purchase holds is derived over the full count.
2. **Game length is not a target.** Verbatim: "(2) game length is fine", "longer better as long as progress i amde", "that was the old AI who set it. length of game ISNT a target."
   - Purchases a week stay 2 / 1.5 / 1 / ½. Weeks are shown only as a derived number.
3. **The level soft cap stays 20; Lv 21 is a grind.** Verbatim: "level soft cap should remain 20. 21 is achievable with grind, so the above should be doable."
   - `roster.maxLevel` 21 stands (D-1031 point 2). Levels to 20 come at the derived pace.
   - The step from 20 to 21 takes a multiple of Lv 20's weeks (Claude's: twice, `GRIND` in `tools/balance/tunables.mjs`). A tier's purchases are spread over its levels up to 20.
4. **The balancer stops after the write phase.** Verbatim: "so i can playtest and get a feel if the numbers are way off or not. do NOT do the long balance after that. i need to get a rough feeling first if the target numbers are correct, e.g., if the progression feel is good". No simulation and no bench until the designer has played.

## Consequences

- `tools/balance/derive.mjs` counts every priced node; `base.cost.need` is not created (a need item costs its tier's row like any upgrade).
- balance-numbers.md and balance.md no longer quote 417 purchases or a length as a target.
- D-1031 points 2 to 5 stand.
