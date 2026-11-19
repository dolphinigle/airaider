---
id: D-1061
title: "Third audit: tile prices on the engine's growth, goods drops counted once, the room relic ÷ (1 + E), the thrall peg derived from D-1060, Terror's own table, Unknown kinds shared by recruits and captives"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-1057, D-1058, D-1059]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

The third read-only audit (14d3ecfee..8293ab478) found eight defects. D-1060 set the thrall peg.

## Decision

1. **Tiles.** The engine prices tile k at tile.gold[build tier] × growth^k. The derivation now does too: at level L a producer works ceil(base WP) tiles, and the newest is tile k(L). The growth is the least-squares fit, in logs, of a T1 building's tiles to the intended tier prices (the tiles a level asks cost T1's share of a level's purchases):
   - the result is 1.87, with tile gold 25 / 16 / 19 / 34 by build tier;
   - a T1 building's tile costs 25 / 87 / 572 / 1,999 gold at the tier middles, against 25 / 56 / 431 / 2,709 intended;
   - `--check` uses the engine's formula (within 2×) and `TILE_SHARE_MAX` (0.25, Claude's).
2. **Goods drops** are counted once. Their slice is progress (D-1058); only the discount's extra goods over it (D-0305) feed consumption.
3. **The thrall peg's derivation** (Claude's, from D-1060's designer peg):
   - A merc's upkeep is its Morale goods U plus its wage w. A thrall draws no wage, so its upkeep T = ¾ (U + w) is all dread goods.
   - The consequence: 1 master + 4 thralls take 3 manpower (D-0843), make 4W and eat (U + w) + 4 × ¾ (U + w) = 4 (U + w). So they net 4/3 of what mercs net a point of manpower, at every row.
   - (Superseded within this round: an earlier T = W/4 + U/2 from equal net per manpower, Claude's reading of the 1 : 4 ratio, not the designer's formula.)
   - Terror to reach is written to `morale.terrorForLevel`, which the engine reads for thralls (D-1062 adds the master's service).
4. **The room relic.** Its working levels are multiplied by the building's Effectiveness, so the engine divides by (1 + the row's target Effectiveness) at the merc's level. In WP it matches the building relic: 5.0 / 10.4 / 22.3% against 5 / 10 / 22.5% at Lv 11 / 16 / 21.
5. **Stale cites:** the "spendable" cites are fixed.
6. **Progress:** the two progress columns are merged.
7. **The threshold cite** describes the convex minorant.
8. **Minor:**
   - The Prestige a purchase holds is a plain floor, 1 the least; the 0.02 is gone.
   - `OLD_WP_PER_LEVEL` is deleted.
   - The T2-T4 walkthrough text is fixed.
   - Unknown kinds: once the pens stand, recruits and captives share the recruit's weight, so the Materials keep their share and people don't double.

## Consequences

Morale to reach Lv 1-21: 0 2 6 10 15 21 27 34 41 49 57 65 75 85 96 107 118 137 156 175 194. The goods drops leave consumption, so the T1 item is 0.45 WP.
