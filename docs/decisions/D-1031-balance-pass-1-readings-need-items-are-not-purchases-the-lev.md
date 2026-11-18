---
id: D-1031
title: "Balance pass 1 readings: need items are not purchases, the level cap is 21, the Morale share is derived, unit sizes by a floor"
status: accepted
date: 2026-11-19
decided-by: claude
supersedes: []
amends: [D-0291, D-0934]
superseded-by:
evidence: [E-0376]
sources: []
---

## Context

Balance pass 1 (E-0376) derives every number from the key table (`tools/balance/`, docs/design/balance.md section 0). Deriving them on the game's real tree left five points the rulings and balance-numbers.md do not settle. These are the balancer's readings. Each is a number or a way of counting, and each is one tunable or one line of the derivation, so the designer can overrule it without a redesign.

## Decision

1. **A need's (dread's) items and servings are consumption, not purchases.** They unlock free (`base.cost.need`, all zero) and hold no Prestige. Their price is the goods they draw every week.
   - The designer set 2 / 1.5 / 1 / ½ purchases a week on the tree's non-need purchases (417; "Morale portions excluded"). The tree holds 105 need and dread items and servings on top.
   - Priced at a tier's one price they would add a quarter to tiers 2 to 4 that the progress pool does not hold, and each would buy about 2 Morale.
   - They are still clicked to unlock (D-0799), at their building's tier.
2. **The level cap is 21** (`roster.maxLevel`, was 20, D-0291). The key table's rows run 1 to 21 and Lv 21 is the peak of tier 4. A peak a merc cannot reach would leave tier 4's last quarter unused.
3. **The Morale share is derived.** The Prestige WP at a row is what its staff and their toggles make (a toggle's goods are its net × the building's base WP, D-1024). Morale is the rest of the company's week. With the share set by hand (70% at Lv 11) the Prestige row asked for 89 WP that 3 staff can only make 58 of. Prestige staff at Lv 11 go 3 → 4.
4. **Sizes are pinned at a tier's peak, and a unit by a floor.**
   - A tier's Morale goods are sized at its peak row (the lower tiers' options all on, 75% of its own) and split evenly over its options: its own items, every lower good raised to it, its no-upkeep rooms. An item draws one option's WP for each spending level from its own tier up.
   - A consumed need good's unit is halved until a merc-week of its item draws over 0.1 of a unit (`DRAW_MIN`). Durables and build materials keep the standard unit.
   - At "about one a merc-week" the units became absurd elsewhere (a feast 1/64 of a standard one, 490 spirit essence in a tier-4 battle item), because a tier's kind budget is shared by 23 to 58 options.
5. **An unlimited slot's copies open a tier each** (the second worker place a tier-1 purchase, the third tier 2, then 3, then 4 for every further one). With one price a tier, the copy growth (`base.slotCopyGrowth`, `base.roomCopyStep`) goes.

## Consequences

- `tools/balance/tunables.mjs` and `derive.mjs` carry all five. balance-numbers.md "Tunables moved in pass 1" and "Methods written in pass 1" explain them.
- The engine reads this needs are listed by `node tools/balance-apply.mjs --dry-run` ("Engine reads the new keys need"): the need row of the costs, the spending-level draw by own tier, the goods table, the cap of 21, the tiered copies.
- Point 1 changes what the player pays for a need item (nothing), so the designer may want to see it.
- Point 2 adds a level: the XP, skill XP and Morale tables are written to 21.
