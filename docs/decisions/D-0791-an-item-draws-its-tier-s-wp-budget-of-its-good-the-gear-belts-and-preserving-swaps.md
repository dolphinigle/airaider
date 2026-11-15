---
id: D-0791
title: "An item draws its tier's WP budget of its good; Gear Belts draws leather, Preserving soap; parchment and fruit gates 6 -> 4"
status: accepted
date: 2026-11-16
decided-by: claude        # the coordinator's ruling for the sleeping designer on the balancer's E-0350 proposal
supersedes: []
superseded-by:
evidence: [E-0350]
sources: []
---

## Context

The designer, 2026-11-16 (D-0789), verbatim: "the "wash day" is way too OP, seems like some budgeting is wonky? ... some goods are also kinda wonky balancing wise, e.g., requiring boots for work yard update is too hard, probably swap to Rope and move boots to Lumber Camp instead (replace iron axes). but yea budgeting, e.g., wash day might be ok if the water consumption is increased, it cant be the same consumption as say boots consumption since boots is way harder to create." D-0789 item 2 made it the principle: what an item draws follows how hard its good is to make.

E-0350's audit: a need or dread item drew its basket share (Q 0.15 a need a merc a week, split evenly over the items on; a thrall's dread 2Q; a durable at 1/4) in units, whatever its good was worth, and scored its tier's points. So the tier-2 Clothing items Washing (water, 1 WP) and Boots (5 WP) drew the same 0.15 units for the same 2 Morale: 0.075 against 0.375 WP of goods a point. Cheap goods in high tiers (Herbal bath on herbs, Yard bath on wood, Keep's Games) were the strongest items, long-chain goods (boots, soap, belts and clasps, potions, essences) the weakest. Building toggles already drew by value (0.5 x the extra WP / `goodValue`). The reachability audit found the hard single toggles at tiers 2-3 were by chain and skill gate, not by tier.

## Decision

1. **An item draws its tier's WP budget of its good** (the coordinator: "YES as proposed"): units = its basket share (Q x dread factor, split over the items on) x `P.morale.itemWp[tier]` / `goodValue(good)`, a durable at `P.base.durableRate` of that; `itemWp` = 1 / 2.5 / 5.5 / 14 WP (today's mean value of each tier's consumed item goods: 1.08 / 2.48 / 5.35 / 13.95, so total demand at a typical week 20 / 60 / 120 base stays within 4%). Items keep their points. Alone in a basket: Washing 0.150 -> 0.375 water, Boots 0.150 -> 0.075, Herbal bath 0.150 -> 0.825 herbs, Potions 0.150 -> 0.053; the tier-1 ration of an unserved basic need follows the same line (vegetables, water, wood, herbs unchanged at 1 WP; linen 1.5 WP drawn 0.10).
2. **The value is `goodValue` (`v5/src/engine/base/tree.ts`), the one a toggle divides by**: the chain cost, a good's first recipe's inputs' values plus its own work (the tier frame `P.base.goodValueWp` less the inputs, at least `minUnitWork` 0.5). It is not the tier table alone: where the inputs cost more than the frame the value follows the chain (potion 15.5 against a tier-3 frame 4; boots and soap 5 against 2). The drawn goods whose chain cost and frame differ by more than 1.5x are listed in `experiments/E-0350-*/value-vs-frame.txt` (25 goods, all above the frame) for a later look; nothing there is changed tonight.
3. **One function** (`itemDrawShare(good, tier)`, tree.ts) is read by the engine's `draws` (and so by every screen: the goods flow lines, `needsShort`, the week preview), the ration note's text, and the auto-player's two draw estimates (`rationDraws`, `wantedAccess` in `cli/policy.ts`).
4. **Swaps (data, `docs/production-chains.html` and `npm run port-data`):** Hunter's Lodge tier-3 Gear Belts draws leather (was belts and clasps: six buildings; leather is its own hides at the Tailor, two); the Museum's tier-3 Preserving draws soap (was spirits: five buildings; salt, the coordinator's first pick, opens only at the Workshop's tier 4, so soap, made at tier 2 in three buildings).
5. **Skill gates** (`P.base.tile.minSkill`), bench-watched: parchment 6 -> 4 (the Workshop's, Tailor's and Training Ground's tier-2 toggle), fruit 6 -> 4 (the Mess Hall's and Tavern's tier-2 good). If a gate turns out to be the only thing holding a line in window, it goes back.
6. Left as they are: the Laundry's tier-2 Boots item (the rule halves its draw; asked of the designer) and the Infirmary's tier-3 Potions item (its tier has Surgery and Spirits).

## Consequences

- Volume moves onto cheap gathered goods (E-0350, a week-60 base: herbs 1.0 -> 3.1 a week, bandages 1.9 -> 4.3, wood 0.7 -> 2.0, water up): the bench watches herbs, wood, bandages and water; a cheap good that now runs out is fixed by its supply (a yield), not by a carve-out from the rule.
- The WP golden moves; it is re-based once at the end of E-0350's bench.
- Design pages: balance.md (the basket rows), base.md (Split baskets, Durable goods).
