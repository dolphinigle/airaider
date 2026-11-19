---
id: D-1052
title: "The T1 item is anchored on the Lv 3 row; the T1 needs come on as food, water, wood, then herbs, then linen; a surplus is allowed if it is recomputed after the 0.5 increment"
status: accepted
date: 2026-11-19
decided-by: designer
supersedes: []
amends: [D-1045, D-1048]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

After the WP increment went to 0.5 (D-1051), Claude put two options for the tier-1 item's size to the designer (E-0376 round 5):
- (a) derived from the Lv 3 row's Morale goods, as the derivation already did;
- (b) the designer's own shape, a target of about 0.5 WP a T1 item. The designer, verbatim: "so i imagine the table now reads something liek: 1.5 wp per merc at start, then at level 3/4 becomes 2.0 (herbs), then 2.5 (linen) before or at t6".

The designer first answered "ok try it". Then the designer clarified before anything was built. The derived table showed a surplus column of 0 to 22% in T1, and the designer caught it.

## Decision

The designer, verbatim:
- "you can do the level 3 anchor, i think its fine."
- "you need to fix the table -- why is there a SURPLUS there? i thought it was LEFTOVER from the previous ones? pls recompute with this. the idea is 1-6 starts with just food, water, wood. then add herbs. then add linen (the order of herb/linen doesnt matter)"
- "there can still be surplus but it has to be recomputed after the 0.5 change"

1. **The T1 item stays derived from the Lv 3 row** (option a). No 0.5 WP target is added. Lv 1 runs over 100% and the early thresholds are small; both are accepted with it.
2. **The T1 basic needs come on in this order:** food, water and wood from Lv 1; herbs next (Lv 3 in the walkthrough); linen last (Lv 5). The T1 item is sized on the needs drawn at the anchor row. How it is derived is in D-1053.
3. **A surplus column stays.** It is recomputed from the current table, with nothing carried over from earlier rounds, and its use is named.

## Consequences

`tools/balance/tunables.mjs` quotes the rulings next to `BASIC_NEEDS`. The derivation is D-1053.
