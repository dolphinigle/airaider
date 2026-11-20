---
id: E-0381
title: Loot research, Path of Exile above all (with Diablo 2, D3/D4, Last Epoch, Grim Dawn, Borderlands 2, Monster Hunter)
date: 2026-11-20
status: done
type: research
question: How does Path of Exile decide loot (rarity first or the item first), and which patterns fit one loot system for quests, contracts and events?
verdict: PoE rolls rarity first and, since 3.30 and in PoE 2, rarity gates which category pools a drop may come from (the designer's model); Diablo 2's nested treasure classes (picks, a NoDrop weight, fall-through a tier down, level bands) are the closest structure to a budgeted reward table; quantity and rarity are separate levers.
decisions: [D-1092]
commit:
---

## Question

The designer (D-1092): "Pls research esp. path of exile how they determine loot (i think they do similar the rarity thing)." For the loot system: is rarity rolled before the item, and what table structures carry a gold budget, tiers and targeting?

## Setup

One Opus research agent, 2026-11-20, reading poewiki.net's raw wikitext and data tables (the site blocks automated readers), GGG forum and developer posts, poedb, d2runewizard, purediablo, diablobytes, maxroll, Gearbox, Monster Hunter quest tables. Figures as of November 2026 (3.30). Anything community-estimated is marked so.

## Result

**PoE 1 drop pipeline.**
- **How many drops:** an item-quantity chance per monster, estimated at about 8% for a normal monster. Quantity groups (player, area, party, monster) add within a group and multiply across groups; past 100%, the excess is a chance of a second drop. Magic monsters have innate +600% quantity / +200% rarity, rares +1700% / +1000%, uniques +2850% / +1000% (datamined, approximate). Rare monsters drop item level +2. https://www.poewiki.net/wiki/Drop_rate
- **Rarity is rolled first.** GGG staff (2013): "It rolls rarity first, because if it rolls Unique it handles that differently (not caring about base type)." The checks run unique, then rare, then magic, else normal. https://www.pathofexile.com/forum/view-thread/531619/filter-account-type/staff
- **Since 3.30, rarity gates the category pools:**
  - normal: Wisdom and Portal scrolls;
  - magic: magic currency (Transmutation, Alteration);
  - rare: rare currency (Alchemy, Chaos, Divine, Mirror).

  Before 3.30, a currency pick simply discarded the rarity roll. https://www.poewiki.net/wiki/Rarity
- **Uniques** roll a value tier first (community labels T5 common to T0, e.g. Mageblood), then one eligible unique of that tier by drop level. An empty tier falls to the next one down. https://www.poewiki.net/wiki/Guide:Analysis_of_unique_item_tiers
- **The base** is picked by its weight, among bases whose drop level is at most the item level. https://www.poewiki.net/wiki/Weight
- **Item Tier 2-5 (3.30)** raises the floor of the affixes, separately from rarity.

**Rarity is not value.** Rarity sets how many affixes an item has; affix tiers (T1 best, level-gated, steeply weighted, e.g. weight 1000 at T8 vs 25 at T1) set its value. Uniques are "not necessarily stronger or more valuable than rare items". https://www.poewiki.net/wiki/Modifier

**Quantity and rarity are separate levers.** Item quantity sets the number of drops; item rarity sets how good each one is. Only the player's own bonuses have diminishing returns (a secret curve). Party play adds +100% to +500% to valuable classes. https://www.poewiki.net/wiki/Partying

**Currency weights.**
- All pools are weighted tables, and a "more" modifier scales one entry's weight.
- The weights of Chaos, Divine and Mirror are neither published nor datamined; community Mirror estimates are unreliable.
- Some modifiers upgrade a drop within its kind, e.g. "1% chance for Chaos Orbs to drop as Divine Orbs".

**Targeting.**
- Divination cards: area- and level-gated, and a full set trades for a known item.
- Scarabs (×3.5 a category's weight), replaced by Threads in 3.30.
- Atlas passives.
- PoE 1 gold (3.25): reward mods convert gear drops to gold.

**PoE 2.**
- A 10-tier rarity system. Its low tiers raise magic, rare and unique chances, lower the chance a drop is converted to gold, and upgrade currency to rare currency.
- A dropped item can turn into gold, less often the rarer it is (at most 50% of a unique monster's drops).
- GGG, 0.2.0g: "Monster Item Quantity... increases the number of items... Monster Item Rarity... determines how good the items are." https://www.poe2wiki.net/wiki/Rarity, https://devtrackers.gg/pathofexile/p/e8b7a303-item-changes-in-path-of-exile-2

**Diablo 2 treasure classes.**
- Each monster type and difficulty points to a treasure class (TC): a number of picks, a NoDrop weight, and entries. An entry is an item, gold, or another TC.
- Each pick rolls once over the total weight; landing on a TC rolls that TC in turn. Example: Mephisto (Hell) gets 7 picks at NoDrop 18.86%, Gold 6.29%, Act 4 Equip A 62.86%, and so on.
- A rune TC holds two runes plus the next TC down, so a miss falls a tier down instead of to nothing.
- Weapon and armour TCs are built in bands of 3 item levels. Negative picks give guaranteed drops.
- NoDrop shrinks with the number of players.
- Quality is rolled after the base, checked unique, then set, then rare, then magic; magic find has diminishing returns on that roll only.
- A failed unique becomes a rare. https://d2runewizard.com/articles/mechanics/treasure-classes, https://www.diablobytes.com/guides/magic-find/

**Others.**
- D3 Smart Loot: about 85% of drops are rolled for your class.
- D4 Loot Reborn: fewer drops, stronger affixes.
- Last Epoch and Grim Dawn: rarity follows from the affixes rolled.
- Borderlands 2: decide whether a pool drops, then raffle its sub-pools by tickets.
- Monster Hunter: fixed reward rows of at least 3 slots, each slot drawn from a published per-quest percentage table.

## Verdict

The designer's model is PoE's current one: roll rarity first, and let the rarity gate its pool, with gold and basic goods the low pools' contents. Reusable patterns:
- **Diablo 2's nested tables:** picks, a weighted end in gold, and fall-through a tier down.
- **PoE's split of quantity from rarity:** the budget sets how much, the power how rare.
- **Level and budget gating:** drop level, D2's level bands, PoE's card caps.
- **Targeting:** by multiplying a category's weight (scarabs).
- **Monster Hunter's published per-slot table:** a model for a readable UI.

These feed the D-1092 concept.

## Next

The loot concept page for the designer (D-1092); concepts first, no code.
