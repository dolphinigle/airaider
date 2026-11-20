---
id: D-1089
title: "A quest deals its drop half from a drop table: weighted rows with requirements and a minimum and maximum budget, pulled again while budget is left, Gold ending the pull"
status: proposed
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1087]
superseded-by:
evidence: []
sources: []
---

## Context

D-1087 dealt a card's drop half as a fixed number of slots by difficulty, each rolled material / Unknown / gold by tier, and a hard or nightmare win's consumable on a separate roll.

## Decision

The designer, verbatim (2026-11-20):

- "i think you should have a quest "drop table", i.e., the probability of a quest selecting reward choices. For example, i can do something like this: first i have a budget of 50% what is remaining of the quest. then i go to the table, which can be like, [ Gold: 10%. Recruit: 10% (starting from prestige tier x), ... -- each may have REQUIREMENT and MINIMUM BUDGET ]. for items, the drop table has exist for each of those items, for example, EXP TOME: 1%, medium+ only."
- "if after you select a reward you still have remaining budget, you pull from the table again. youll eventuallyf inish because budget gest smaller and smaller until only gold is the remaining option."
- "the budget cost should also have MAXIMUM BUDGET< i.e., cannot be chosen if budget is above that threshold"
- Asked what a Gold draw does: "Gold ends the pull". Asked how much a material draw gives: "i think you should have two versions, one that draws 25%, and one that draws all remaining budget with minimum 25".

1. Half the card's value is gold; the other half is the drop budget.
2. The drop table: rows with a weight, a requirement (a tier, the difficulty, a building) and a minimum and maximum budget. A row can be drawn while its requirement holds, the budget left is between its minimum and maximum, and its cost (its worth at the D-1088 discount) fits.
3. Draw a row by weight among those that can be drawn, take its cost from the budget, draw again. Gold always can be drawn; drawing it ends the pull, the budget left paid in gold.
4. A material has two rows: a lot of 25% of the drop budget, and the rest of the budget (drawn only while at least 25% of the drop budget is left; Claude's reading of "minimum 25" as 25% of the drop budget).
4b. At most 3 non-gold draws a card; after the third the rest is gold. The designer (2026-11-20): "you should limit number of times it can roll non gold i think. othewrise it an get 10 non gold reward which is weird in ui for sure. i think 3 at most."
4c. Rarity first (the designer, 2026-11-20): "i think it should work like this, mirroring path of exile: First, you ROLL FOR RARITY (common, uncommon, etc), and you need a table for the rarity chances. it should scale with medium/hard/nightmare of course. THEN, each rarity has its own table, for example common is just gold or material." "(if we have common item, that can also go into the common pool)". "Item should start spawning from T2. ALSO, i think this proportion should DIFFER based on the quest difficulty (easy/med/etc). pls re-propose. so 4 tiers * 4 difficulties = 16 rows."
4d. One rarity system (the designer, 2026-11-20): "items also have rarities right? it basically should drop in the same rarity tiers. -- i think we need to unify the rarity system, make everything (tickets, etc) have rarities. this means unifying Inn, market, everything, otherwise this table doesnt make sense. Rarity is the SAME with star ladders."
4e. Rarity and effect (the designer, 2026-11-20): "in particular, the "probabilities" for quest drop to be of certain rarities should be the same formula used in Inn, captive market, everywhere". "items are not outliers. RARITY and EFFECT are two different thigns. "add a craft skill 1*" is RARE rarity. the effect onlya dding 1* is not, also its not adding 1*, its ROLLING the skill rarity, it can be 1*, can be 4* if lucky". "the inn formula needs to be fixed probably, since it was optimized for recruits, which is "cheaper". captives are more expensive since theyre sellable, recruits are "cheaper" because they arent "sellable". there should be this "mulitplier weighting" unified."
4f. Rarity and value (the designer, 2026-11-20): "a key question i alswyas have from before: do rarity directly correlate to their value? i think in path of exile it isnt." "it has two things there, a rarity, and a "tier". eg Tier 0 are extremely expensive, rare Tier 5 are not". Offered (1) rarity = value, (2) rarity = scarcity only, (3) rarity sets a value band and each thing is priced inside it: "yeah (3) seems to be the most ok."
5. Each consumable has its own row (EXP Tome 1%, medium+ only), replacing the separate consumable roll.
6. Weights with a formula on the paper derive from it (the recruits, Materials and building materials the key table needs); the rest (the items' rows, Gold's) are the designer's targets.

## Consequences

- Replaces `P.quest.drops`, `P.quest.slotKinds` and `P.items.consumableDrop` with the table; the paper's quest model takes the table's expected draws.
