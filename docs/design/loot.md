# Loot: the budget becomes things

> **Designed with the designer on 2026-11-20 and 21 (D-1097, D-1098); not built** (only D-1097's item removals are). This page is the spec the build follows; the rulings, verbatim, are in [D-1097](../decisions/D-1097-items-ticket-items-and-the-tome-go-items-priced-by-a-level.md) (the items, points 1 to 33) and [D-1098](../decisions/D-1098-the-core-loot-concepts-star-rarity-value-budget-loot-lootbox.md) (the loot engine, points 1 to 38) and [D-1099](../decisions/D-1099-the-lootbox-rarity-does-the-work-opened-at-once-with-a-gacha-reveal.md) (the lootbox, the other sources, the unlocks); each rule cites its point. The live table of every loot thing, the odds and the rows: the Loot Catalogue, https://claude.ai/artifact/VdGhCdUWc6PUMQniHyZ3b4. It is step 4 of [loot-and-values-plan.md](loot-and-values-plan.md); the values it reads are in [captives.md](captives.md), [relics.md](relics.md) and [currency.md](currency.md) "Values". "Claude's" marks a reading or a number the designer has not changed.

## The six concepts (D-1098 point 1)

- **Star**: a thing's grade, its power. On an item it sets the level, so the value. Separate from rarity (D-1097 point 21).
- **Rarity**: how often a thing drops, one ladder of 13 tiers, Common, Common+, Uncommon, ... Mythic, Mythic+, Mythic++. Everything loot gives has one; gold is Common (D-1098 point 26).
- **Value**: the gold a thing is worth; loot is counted in it.
- **Budget**: what a source hands the loot engine. The source decides its own gold split: quests and every request (captive, relic, goods) pay half their reward in gold and give the other half to loot (D-1097 points 13, 14).
- **Loot**: fills a budget. It takes only a budget, no tier or level (D-1098 point 2).
- **Lootbox**: opened at once, its contents a pull on its worth with its star's increased rarity (below, D-1099).

## The pull

1. **A draw rolls a rarity** (below), then **a row** of the loot table among the rows that give something at that rarity and are unlocked, by weight. A row's options in that cell are equally likely (point 29).
2. **The budget left is first multiplied by the ±10% variance** (point 32).
3. **A thing must fit**: its value x its row's price multiplier is at most the budget left. A rarity with nothing that fits rolls down one tier.
4. **Loot assigns all its budget** (point 32): a row with no fixed value (gold, goods, a Material ticket, a lootbox) takes all the budget left and the pull ends; a thing with a fixed value (a unit ticket, an item) takes its value and the pull goes on with the rest. A gold draw pays the rest (point 30). Claude's reading: the third non-gold draw also ends it, the rest in gold (D-1092's cap kept; to confirm in the build).

## The rarity draw (points 3 to 15)

- **The difficulty caps the rarity**: easy up to Rare, medium Epic, hard Legendary, nightmare Mythic; requests the same. A word includes its "+" tiers (Claude's).
- **Increased rarity (IR)**: every word above Common x (1 + IR); Common takes the rest of 100%; a word that falls below the next is averaged with it, on up. At infinite IR every word to the cap is even. Cap first, then IR; it runs on the six words (Claude's).
- **The difficulty's IR: easy +0%, medium +50%, hard +200%, nightmare +800%**, and the base odds are fitted so these are exactly where Common = Uncommon (medium), = Rare (hard), = Epic (nightmare), with hard's Legendary at 1%.
- **The base odds** (point 14, 15): Common 37.6%, Common+ 22.4%, Uncommon 15.3%, Uncommon+ 11.5%, Rare 6.11%, Rare+ 3.99%, Epic 1.92%, Epic+ 0.77%, Legendary 0.303%, Legendary+ 0.030%, Mythic 0.0095%, Mythic+ 0.0064%, Mythic++ 0.0005%. By word 60.04 / 26.82 / 10.10 / 2.690 / 0.3333 / 0.0164%.
- **Odds a draw**: easy 61.9 / 27.7 / 10.4%; medium 40.4 / 40.4 / 15.2 / 4.0%; hard 30.3% Common to Rare, Epic 8.1%, Legendary 1.0%; nightmare 24.2% Common to Epic, Legendary 3.0%, Mythic 0.148%.

## The loot table (points 27, 28, 33 to 37)

Each row is one self-contained loot type: what it gives at each rarity, its amount, its price multiplier, its weight and its unlock.

| Row | Rarities (what the cell gives) | Amount | Price x | Weight | Drops from (D-1099 point 7) |
|---|---|---|---|---|---|
| Gold | Common, Common+ | all the budget left; ends | 1.0 | 1 | always |
| Goods | Common T1, Common+ T2, Uncommon T3, Uncommon+ T4 (point 16) | all the budget left, whole units of one good; ends | 0.8 | 1 | tier T once the base's top building tier is T - 1 |
| Recruit ticket | its star + half a tier: 1★ Common+ to 5★ Legendary+ (point 22) | one ticket, value by star | 1.0 | 0.5 (point 38) | always |
| Captive ticket | its star + a tier: 1★ Uncommon to 5★ Mythic | one ticket, value by star | 1.0 | 0.3 | the Prison stands |
| Material ticket | its star + a tier (point 24) | all the budget left is its value; ends | 1.0 | 0.2 | the Forge stands |
| Skill XP | random Uncommon, Uncommon+; specific Uncommon+, Rare; generic Rare, Rare+ (D-1097 point 33, point 28) | the highest star that fits | 1.0 | 1 | always |
| Raise a skill | by star, 2½★ to 5★ (D-0972's rarities) | one item at that star | 1.0 | 1 | always |
| Add a skill | by star (D-0972's) | one item | 1.0 | 1 | always |
| Healing potion | one injury Rare, Rare+; all Epic, Epic+ | one potion | 1.0 | 1 | always |
| Attribute trade, Reroll an attack, Annul a skill (a row each) | Epic, Epic+ | one item | 1.0 | 1 | always |
| Lootbox | its star + half a tier: 1★ Common+ to 5★ Legendary+ (point 23) | all the budget left is its worth; ends | 0.9 | 1 | always |

- **The ticket rows' weights are 0.5 / 0.3 / 0.2 for now** (point 38); later the balancer fits them to each one's count a game (point 37: recruits and Materials from the key table's needs, E-0380; the captive ticket has no count target yet, the designer's number).
- **Not in loot**: relics (only the Prestige ladder's first relic prize; later ones give Material tickets, D-1097 point 3), battle items (D-1092), the Prestige ladder and events (outside the loot, D-1097 points 4, 5). A merc's XP is never budgeted (D-1097 point 6).

## The values loot reads

- **Items**: a level each, the value the easy quest's whole reward at that level (D-1097 points 8, 15): [currency.md](currency.md) "Values". Every item with several stars has half stars (point 25), a half star's level the rounded mean of its neighbours' (Claude's). Raises 2½★ to 5★ on the star cap's levels (D-1097 point 25); Skill XP's XP and value x5 (point 32); the starless items one fixed star (D-1097 point 20).
- **Recruit and captive tickets**: 10 + 22.5 x (star - 1) gold, rounded ([captives.md](captives.md)).
- **Material tickets**: the budget sets the value, shown as Value stars ([relics.md](relics.md); the bands' edges open).
- **Goods**: their home value.

## The lootbox (D-1099)

- **Its star comes from the rarity draw** (the Lootbox row's cell), **its worth is all the budget left / 0.9**, and it is **opened the moment it is won** with a gacha reveal; it is never held (D-1099 points 1, 8).
- **No value swing**: its contents are a loot pull on its worth (D-1099 point 2), the box's star raising their rarity, (1 + IR) x 1.635 a half star: 1★ +0%, 1½★ +63%, 2★ +167%, 2½★ +337%, 3★ +614%, 3½★ +1,067%, 4★ +1,808%, 4½★ +3,020%, 5★ +5,000%; capped at Mythic; no gold or box inside, a remainder paid as gold (Claude's).
- **The reveal plays by the best thing's rarity word**: Common 1 star, Uncommon 2, Rare 3, Epic 4, Legendary 5, Mythic the top one (Claude's mapping, D-1099 point 3).
- **Boxes come only from loot and the Prestige ladder**; a few added rungs give boxes, each worth a bonus pegged to the economy where the paper reaches that rung (D-1099 point 4).

## Other sources on the same rules (D-1099)

- **The Inn and the Captive Market**: their Effectiveness is the increased rarity on their ticket's draw (point 5).
- **The War Room's lean adds weight to the leaned row** (point 6).
- **The unlocks** (point 7): the table's column, with items and lootboxes always.

## Open

- The captive ticket's count target (the designer's number; weight 0.3 until then).
