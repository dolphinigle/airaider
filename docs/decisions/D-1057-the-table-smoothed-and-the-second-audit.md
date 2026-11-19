---
id: D-1057
title: "The table smoothed (Morale to reach as the greatest convex minorant of what a merc gets, whole staff and manpower with growing steps) and the second audit's fixes"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1053, D-1054, D-1055, D-1056]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The designer, verbatim: "overall looks good. pls smoothen the table though, for example, the morale to reach isnt smooth, e.g., 17 -> 24 is 7, then 24 -> 29 back to 5. worst offerender is 60 -> 65 -> 90. 60 -> 70 -> 90 would be much beter because the graph isnt snaky, just convex (convex is fine)." A second read-only audit (9bcc91a25..14d3ecfee) listed eight items.

## Decision

1. **Morale (Terror) to reach.** It is the greatest convex minorant of what a merc on the row below gets on the walkthrough (Lv 1 at 0), floored, with steps that never shrink: 0 2 7 12 17 23 29 36 43 50 57 65 75 85 96 107 118 137 156 175 194. Every threshold stays under what the walkthrough's merc gets, which is itself snaky:
   - at the levels where a whole Morale or Prestige staff is hired;
   - at T1's need buildings: herbs at Lv 3, the Clothing penalty lifting at Lv 5.

   `--check` flags a threshold over gets or a shrinking step.
2. **Manpower and staff.** `convexInt` gives whole numbers between the anchors, the span's growth split evenly with the odd units on its last levels. Manpower T3 19 20 22 24 26 (was 20 21 23 24 26). The staff's odd hires come late, which is D-1049's hiring lag.
3. **Columns checked.**
   - Progress: D-1058.
   - Price: the key table shows each tier's one price, 2.5 / 10.7 / 89.7 / 614.7 WP.
   - XP to next: monotone, steps at tier changes.
   - Morale WP a merc and Prestige held: monotone. Their steps follow whole hires, a staircase and not convex: a stated limit, since staff are whole people.
4. **Audit 2:**
   - **Side incomes:** pegged to the quest's surplus (D-1058), with `--check`'s indicator that side ≤ the quest's surplus.
   - **The Inn's row:** `innRowPerOutput` = 1, the designer's D-0668 ("1star should be gone by wp 4, 1.5 by wp 8"); `OLD_INN_ROW` deleted.
   - **Tiles:** tile gold by tier, so that the tiles a level asks cost T1's share of a level's purchases in every tier: 25 / 56 / 431 / 2,709 gold, growth 1.5, 9% of a level's purchases. `--check` flags a growth under 1.
   - **Unknowns:** `UNKNOWN_PER_LEVEL` back to 0.15; `quest.thrallSell.perLevel` written from it.
   - **Labels:** "mostly gold and goods" is Claude's reading (D-0442), not the designer's (D-1056 quoted it as the designer's).
   - **Cites:** `materialShare`, `goodsShare` and `unknownValue` restated. The relic anchors' peak stars are read at the tier middles (a choice).
   - **Hand-set values:**
     - `unknownKinds` is derived from D-1056's counts over T2-T4: recruit 11 / captive 11 / material 89. Captives are weighted as recruits, a choice.
     - The consumable a hard or nightmare win brings is inside the budget at its gold value, at most what the checks leave.
     - `chaGold` and `traitGold` net to 1 over a company (900 sampled starters: CHA mean 10.0, gold traits +0.1%).
     - Listed as hand-set: `dropHalfStar`, `targetGoldWeight`, `targetTilt`, `goodsDropShare`.
   - **Minor:**
     - The fixed point iterates on every price and the Unknown curve.
     - The goods share is read at each difficulty's first tier.
     - The thrall ÷ its dread options (against the merc's ÷ the 4 drawn) is marked a choice.
     - `MATERIAL_WEEKS` is on the flagged-new list.

## Consequences

Paper only; no game runs (the designer's playtest is the next check).
