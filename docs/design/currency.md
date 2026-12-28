# Consumables (the Inventory)

File name kept as currency.md because accepted records link to it. The player-facing name is **Consumables**, kept in the **Inventory** (D-0970).

> **The key decision document for the Inventory system is the artifact "Inventory System": https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd** (the designer, 2026-11-17: "the artifact shoudl be the key decision document for the INVENTORY system. currency is part of them"). It marks each rule decided, proposal or open. This page mirrors what is decided; proposals live there until the designer rules.
Rare items that grow a merc the player already has (raise a skill's star, add a skill): the goals, then the items as they are designed (FT-010, FT-012, forge.md rule 8). Designed with the designer from 2026-11-17; **built 2026-11-18 (D-0976, D-0994, D-0995): see "Built" below.**

Related: star caps (D-0298) and Star-up switched off (D-0632) in [mercs.md](mercs.md); the Material currencies (Reforge, Lift, Add) in [forge.md](forge.md) rule 8; the spine's worker star (D-0937, D-0950, D-0951) in [balance.md](balance.md); Prestige rewards in [prestige.md](prestige.md).

## Goals (D-0952, D-0953)
1. **A late-game chase**, like Path of Exile's Divine Orbs or RimWorld's rare genes: lots of them, each rare.
2. **A midgame bridge:** some are handed out as Prestige rewards in the midgame.
3. **Crafting the perfect merc is never easy**, so new recruits and captives stay exciting.
4. **Grow the mercs you choose, from a limited supply** (Fire Emblem Heroes): never everyone.
5. **Using a powerful one is a gamble** (Path of Exile) **that never bricks a merc** (D-0960): the gambling kinds are used on tickets before their reveal, and maybe on relics; the cheap kinds (e.g. raise a skill to at most 2.5★) are risk-free.
6. **Some kinds common, some rare** (Path of Exile): "raise a skill to 2★" fairly common, "raise a skill to 4★" insanely rare.
7. **Many kinds of item**, multiplied for example one per skill (that skill's XP, that skill's star, and so on).

## Rules
1. **Every currency item has a star, its rarity** (D-0963), whatever it works on. On a star-raising item the star is the highest it can raise a skill to (FT-010, designer 2026-11-17): a 3★ item raises a skill no higher than 3★, a 5★ item to 5★.
2. **For now the spine counts about two items a run that raise a skill to 4★** (D-0950); 4★ recruits stay special and most workers aim at 3 to 3.5★ (D-0951).
3. **Items that raise a merc are always risk-free**, at every rarity, the 4★ raise included (D-0961). Goal 3 holds by their rarity, not by risk.
4. **The gambling items are their own kinds, used on unrevealed tickets**, maybe on relics (D-0960, D-0961, D-0964). Using one deletes the ticket's pre-rolled result, if any. That ticket is never pre-rolled again: it rolls when the player opens it, behind a loading screen (D-0964).
5. **Limited supply is the only limit** on growing mercs: no per-merc cap on items (D-0961).
6. **Items are used instantly, with no building**, on any target wherever the unit is (D-0964).
7. **Cheaper consumables are part of the family**, for example a potion that heals an injury (D-0964).
8. **Items drop from loot** ([loot.md](loot.md), D-1098): quests, requests and lootboxes; also the Prestige ladder's small rungs (D-0994) and the Warehouse's key event, drawn on the loot's base odds (D-1098 point 11).
9. **The inventory opens with the Warehouse** (D-0968): before it stands, items cannot be seen or used. Items and the inventory are the last layer of features built (D-0968). The designer decides the sources once the list is full, probably starting with some as Prestige tier rewards.

## The approved items (D-0962, D-0963, D-0965, D-0966, D-0967: no values, drops or sources yet)
Every item has a star (D-0963). Unit items work on mercs, captives and thralls alike. The ticket items and the Tome are cut (D-1097): every item works on a unit, and XP items give skill XP only.

**Unit items**
1. **Raise a skill's star**, up to the item's star:
   - specific: one named skill;
   - generic: any skill the player picks (very rare);
   - ~~random~~ (cut, D-1097 point 23: "those are NOT fun");
   - volatile: 50% up, 50% down, in specific or generic form.
2. **Add a skill**:
   - conditional: a combat skill if the unit has none, a non-combat skill if it has fewer than 3;
   - the added skill's star is rolled on its own, and the rarer version leans toward more stars;
   - very rare (Regal, Exalted);
   - volatile (even rarer): adds one skill and removes a random one, on any unit.
3. **XP for a skill** (specific, generic, random). The item's star sets the XP it holds (a faceter's lens). The soft cap makes it safe.
4. ~~Tome of experience~~ (cut, D-1097).
5. **Attribute trade**: +1 to one attribute and −1 to another. The odds tend to flatten the attributes, but by luck it can skew them further.
6. **Healing potion**: heals an injury.
7. **Reroll an attack**: rerolls all of a fighter's attack mods with the usual odds (a higher star gives more mods), so the count can rise or fall. The attack gets a new name (D-0967).
8. **Annul a skill** (Orb of Annulment): removes a random skill. It is high risk and very rare (D-0967). **v6: only on a unit with three skills or more** (D-1103 point 3262; v5 does not ask for it).

The volatile forms and Annul are chosen risks on a unit. The plain forms stay risk-free (D-0961, D-0962).

**Ticket items**: cut (D-1097, the designer: "remove all the items that rerolls / work on tickets"): Heavy reroll, Divine, Exalt a ticket, the gender and race rerolls, the Material currencies.

**Relic items**

14. **Relic recombinator** (Path of Exile). Its result gets a new name. A relic is never rerolled (D-0965). Per D-0968 (confirmed), this is the Warehouse's combinator upgrade (place two relics, end the week), not a currency item.

**Shards**: the more valuable items can also come as fragments that make up a whole item (D-0966); cheap ones, such as the healing potion, never do (D-0968).

Elsewhere: battle tonics, the items a unit carries on a quest, are FT-015. Timed base buffs (FT-016) were dropped (D-1103 point 468).

Cut:
- add or remove a trait, lock before a gamble, see before use, corrupt, jackpot, respec, raise the ceiling, inherit from fodder, duplicate (D-0962);
- raising Morale, the Warden's draught, rerolling the quest board, the lucky coin, the ward charm, rerolling a relic (Divine for relics and its Type included), the Craftsmanship polish (D-0965);
- the ticket recombinator, the writ of freedom, Blessed for Materials, salvaging a relic, the exchange recipe (D-0966);
- the death ward, raising a ticket's level, rerolling a slot's Type (D-0967).

## Values: a level each (D-1097; built 2026-11-22, `P.loot.itemLevel`, `P.loot.easyReward`)

An item's value = the easy quest's whole reward at its level (D-1097 point 15; the gold and loot split is the quest's, point 14) (the paper's quest budget: 2 mercs to Lv 11, 3 from Lv 12, at the threat a level below, x 1.75 x 10 gold a WP): Lv 1 18, 3 53, 4 72, 6 113, 8 165, 9 198, 11 273, 12 473, 13 560, 14 654, 16 865, 17 982, 18 1,153, 19 1,337, 20 1,533, 21 1,742. The level also gates the drop: an item drops only from a budget it fits (D-1092). Every item with several stars comes in half stars (D-1098 point 25): a half star's level is the rounded mean of its neighbours' (Claude's), its rarity the "+" tier between. The designer set the floors; the spreads and the unmarked levels are Claude's, for the designer to change.

| Item | 1★ | 2★ | 3★ | 4★ | 5★ |
|---|---|---|---|---|---|
| Skill XP, specific (designer: from Lv 1) | Lv 1 (18) | 6 (113) | 11 (273) | 16 (865) | 21 (1,742) |
| Skill XP, random | 1 (18) | 4 (72) | 9 (198) | 14 (654) | 19 (1,337) |
| Skill XP, generic | 3 (53) | 8 (165) | 13 (560) | 18 (1,153) | 21 (1,742) |
| Raise, specific (2½★ to 5★, D-1097 point 25) | - | 2½★ 11 (273), 3½★ 15 (756), 4½★ 19 (1,337) | 13 (560) | 17 (982) | 21 (1,742) |
| Raise, volatile (as specific) | - | 2½★ 11 (273), 3½★ 15 (756), 4½★ 19 (1,337) | 13 (560) | 17 (982) | 21 (1,742) |
| Raise, generic | - | 2½★ 13 (560), 3½★ 17 (982), 4½★ 21 (1,742) | 15 (756) | 19 (1,337) | 21 (1,742) |
| Add a skill, every form (designer: Lv 16) | 16 (865) | 17 (982) | 18 (1,153) | 20 (1,533) | 21 (1,742) |



One fixed star (D-1097 points 20 and 21: an item whose power does not scale has one fixed star, its rarity separate and set by the rarity table; its level on the tier rows 1★ Lv 1, 2★ 6, 3★ 11, 4★ 16, 5★ 21; the picks are Claude's but Annul's level): attribute trade 3★ (Lv 11, 273); Reroll an attack 3★ (Lv 11, 273); Annul a skill 4★ (Lv 16, 865). A Skill XP item's XP and value are both x5 the table's (D-1097 point 32), 1 XP a gold; its rarity is fixed by form (random Uncommon, specific Uncommon+, generic Rare; point 33) and the budget picks its star (points 27 to 30).

## Decided by D-0970
- **Name:** Consumables, in the Inventory. "Currency" is not a player-facing word for them.
- **The Warehouse's key event:** the week after it first stands, one free consumable (like Market Day). No gift at build.
- **Rarity:** 4★ is the rarest regular tier; 5★ is Legendary and extremely rare. The 5★ skill raise is the Mirror of Kalandra tier, most games never see one. Each consumable shows a rarity word. **The star and the rarity are separate (D-0971):** the star is the power, the word is how seldom it drops, set by star and form (a generic raise is far rarer than a specific one of the same star). Claude's proposed words: Common, Uncommon, Rare, Epic, Legendary, Mythic (in the artifact).
- **Never a chore:** rare and valuable enough that using one is a moment.
- **Sources:** hard and nightmare quests, the request board, Prestige tier rewards, events, the staffed Market.
- **UI:** any plain screen (prototype). Images later with OpenAI once the list is full; placeholders or a few Batch sheets of 9 tiles until then.

## Decided by D-0972
- **Seven rarity words** to X-Mythic (working name). **Each consumable's rarities** are the designer's (tables in D-0972 and the artifact).
- **No star where power doesn't scale:** attribute trade (Epic), healing potion (Rare / Epic), reroll an attack (Epic); narrows D-0963.
- **Counts a game:** Common 50-100, Uncommon 30-60, Rare 15-30, Epic 5-15, Legendary 1-3, Mythic 1 in 20 games.
- **Not planned:** the heavy reroll and the ticket star/skill rerolls. **Postponed:** Reforge, Lift, Add.
- **The relic combinator** uses no consumables and is free (D-1103 point 1118; was gold in proportion to the two relics' average value). **No selling** for now.

## Decided by D-0973
- **A raise adds ½★ a use;** the volatile raise is 50% +½★ / 50% −½★.
- **Rerolling an attack redoes the AI call** (move, mods and name).
- **Half stars return;** a half-star consumable drops at the tier between its neighbours (e.g. Rare/Epic); counts smoothed so the 240-week total stays the same (table in D-0973).
- **X-Mythic** is the final name.

## Decided by D-0974
- **The in-between tiers are the lower word plus "+":** Common+, Uncommon+, Rare+, Epic+, Legendary+, Mythic+ (thirteen tiers). **The top tier is Mythic++** (D-0975, was X-Mythic), in the inverse of Common's colour. The words are shown next to each consumable in game and translated. Colours: Claude's proposal in the artifact.

## Built (D-0976, D-0994, D-0995; `v5/src/engine/inventory/`, `P.inventory`)

- **The Warehouse** (D-0968): a staffless building (no Job, no relic slot, no gold levels), in the Quest and other group, its research a root in the Prestige tab, built at the tier-2 price. It works the week it stands: E = 1 + 10% a tier step + 10% a Guild Vaults level (its repeatable tier-4 research) divides every decay rate ([base.md](base.md) "Decay"). **Building it opens the Inventory**; until then the base shows "Inventory 🔒 Build a Warehouse to open the Inventory" and a consumable won is kept ("kept until you build a Warehouse").
- **Its key event,** The Warehouse Opens, the week after it first stands: one free Uncommon consumable, its line explaining the Inventory ([events.md](events.md)).
- **Sources:** loot ([loot.md](loot.md): a quest's loot half, a request's, a lootbox) and the Prestige ladder: its three small rungs of each cycle pay one consumable each, drawn by the loot's base odds among the loot table's items, the rarer tiers only on later rungs (D-0994; [prestige.md](prestige.md) "The ladder"); a Skill XP item drawn there takes its lowest star (Claude's). The next rung names its consumable and rarity in both UIs.
- **Every approved consumable** with the loot table's rarities (D-1098 points 27, 28; D-0972's for the raises and Add a skill, Skill XP by form) and half stars (D-1098 point 25). The thirteen words Common to Mythic++ and their colours (D-0974, D-0975) show on every tile.
  - **Raise a skill's star:** +½★ a use, up to its star, level and XP kept; specific (one per skill), generic (the player picks the skill), volatile (specific or generic, 50% +½★ / 50% −½★, never below the skill's minimum), attack skill (D-1120, D-1103 point 432: the skill the unit's attack is based on, its fighting combat skill or else its best work skill; dimmed "attack skill Melee already 4★" at or above its star; a tier under the specific raise of its star, 2½★ Rare to 5★ Legendary+, at the specific's level and value; "Raise attack skill 3★"). Mercs and thralls.
  - **Add a skill** (craft, martial, volatile): the new skill at level 1, its star on the recruit curve from the item's star up (1★: the whole curve), at least the skill's minimum. Craft: a random specific skill, for a unit with fewer than 3. Martial: a random class for a unit with no combat skill; it fights with it (its attack dealt, the AI picks and names it). Volatile: any unit; adds one and removes a random other starred skill.
  - **Skill XP** (specific, random, generic; its XP its value, 5 x the easy reward at its level, D-1097 point 32) through the skill's own rules (the star cap cuts it steeply); captives too.
  - **Attribute trade** (+1 / −1, leaning to even the unit out), **healing potion** (D-1112: a star, 1★ to 5★ in half stars; heals one injury of its star or less, whole; its value that star's injury fee, its rarity a recruit ticket's, 1★ Common+ to 5★ Legendary+; the all-injuries form cut), **reroll an attack** (a new move, mods at the skill's star odds, a new name; the AI's picks redone), **Annul a skill** (a random starred skill; the class falls back) (Exalt and the gender and race rerolls were cut, D-1097).
  - **Using one:** while planning, from the Inventory: pick the consumable, see its targets (the valid ones lit with their odds, the others dimmed with the reason), confirm, see the change. Its dice are the stream of the game's seed and the use's count, so a reload gives the same result. Text UI: `cli inv`, `cli inv <n>`, `cli use <n> on <k>`.
- **The Warehouse's combinator** (D-0968, D-0972): its tier-2 Combinator upgrade (D-1103 point 1118; was tier 3) holds two loose relics on two places of its own; as the week resolves (after the Forge) they combine into one new relic: the Type of one at random, Craftsmanship between the two, 2–4 qualities and 0–2 traits from their pool, its star the two stars' mean (down to a half star), its level the higher. It is free (D-1103 point 1118; was 0.5 × the two relics' average sale value in gold), at most one a week, its own dice stream; its AI name is asked at the End week click like the Forge's.
- **The auto-player** builds the Warehouse once the ladder has paid a consumable and uses them as a sensible player would (raise a skill a unit fights or works with, feed XP where it levels, heal a merc with two injuries, a gamble only where it cannot lose); Annul stays for the player's taste.

**Not built:** shards (no drop source yet: nothing to split; D-0968's rule waits for the drops), the Material consumables (postponed, D-0972), Chaos and Divine (not planned), selling (none, D-0972), "Use a consumable" from a unit's or an Unknown's own card (the Inventory screen holds every use, KISS), a loading screen for the AI consumables (the engine's pick shows at once; the AI's name lands when it answers), the consumable images (placeholders, D-0970).

## Open (not decided)
- The other sources (events, the staffed Market, D-0970) and the counts a game they bring with the loot and the ladder (D-0972's targets).
- Shards, once consumables drop.
