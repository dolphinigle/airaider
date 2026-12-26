# Relics: rolled mods, a star and a Value; every unit holds one

> The spec since [D-1236](../decisions/D-1236-relics-roll-path-of-exile-mods-a-base-star-and-value-mods-wi.md) (the system), [D-1237](../decisions/D-1237-relic-mods-sizes-and-rarities-58-merc-mods-nine-half-star-en.md) (the mods, sizes, rarities, orbs) and [D-1238](../decisions/D-1238-relic-build-value-gates-mod-types-and-the-relic-s-star-sets-.md) (Value gates mod types; the build's readings). The proposal page: https://claude.ai/artifact/3pejfaxe19Bw3bVnDf8gok (E-0449). The old system (qualities, the wanted Type, the Artisan's craft: D-1178 to D-1183) is in git before the build.

> **For v6:** the relic page is redesigned, without the hunt and Best fit (D-1103 points 2338, 2346): [concept-art.md](concept-art.md), "The relic page: notes for the v6 implementor". v6 drops the six Types and the subtypes (point 2588): each relic is written whole offline for its effect and star, type, name, story and look, 2,112 in all, every one drawn (point 2646), no AI call; Type and subtype stay as hidden tags for events (points 2595, 2601). v6's 66 effects are final (point 2573) and its pictures are colour woodcuts (point 2584): [E-0660](../../experiments/E-0660-relic-subtypes-for-v6-the-table-of-concrete-things-and-four-/README.md) "START HERE"; v5 keeps its own 72. This page describes v5.

## 1. A relic

- **Its star** (half stars, 1★-5★): how many of its three slots start filled (P.relic.count: 1★ 85 / 15 / 0%, 5★ 10 / 40 / 50%), the cap on its mods' stars (1 draw in 100 a star over) and how rare its mods roll (a lootbox's draw at its star, `tierOdds(boxCap, boxIr(star))`).
- **Its Value** (where it dropped: the loot budget it took; outside the loot an easy quest's loot part at its level): its price, and **the mod types it can roll** (P.relic.valueGate: 1★ skill, 2★ + building, 3★ + attribute, 4★ + Morale, Damage, HP and Thrifty). Value never sets rarity (D-1103 point 994).
- **Its mods**, at most three, never the same mod twice; an empty slot stays open to an exalt orb.
- **Its rarity** is its rarest mod's tier, shown as colour.
- **Its Type and subtype** are flavour (its picture; the AI's relic call names it, picks the subtype and writes its line).

## 2. The mods (data/relicMods.ts; sizes P.relic.size)

| Mods | A star gives | Fits |
|---|---|---|
| 21 skills | +0.5 level | a unit holding the skill |
| 5 attributes (Strong, Dexterous, Clever, Charming, Hardy) | +0.5 point | any unit |
| 42 buildings: every one with Effectiveness and a worker Job (D-1103 point 2147) | +6% on its own work there | a unit that can take that Job |
| Damage, HP (from 3★) | +4% | mercs |
| Morale | P.morale.roomRelicPerPoint (a thrall's Terror cellRelicPerPoint) | any unit |
| Thrifty | −6% of its goods drawn | any unit |

Each (mod, star) is one entry, nine a mod by half stars. An entry's rarity tier is 2 x (star − 1), Common at 1★; Damage and HP two tiers higher (3★ Epic), Thrifty four (1★ Rare). The building mods together draw as often as 16 mods would (P.relic.kindWeight), so skill mods stay the most common. A mod that does not fit does nothing. Every size is multiplied by the Reliquary's Effectiveness.

## 3. Where relics come from

- **The loot's relic row** (a relic Unknown, its star by the tier: 1★ and 1½★ Uncommon, 2★ and 2½★ Uncommon+, 3★ and 3½★ Rare, 4★ Rare+, 4½★ Epic, 5★ Legendary), a Prestige prize, an event. Identify reveals it.
- Spares sell (the price: the star line + its value; the Market at half) or get rerolled; the Warehouse can combine two loose relics.

## 4. The Reliquary and the Relic menu

- **The Reliquary** is staffless (D-1236): building it opens the Relic menu; its Effectiveness (1 + 10% a tier step) multiplies every held relic's mods. Thralls hold relics from its build, as mercs (D-1103 point 1228; was its tier 2).
- **Every merc and every thrall holds one relic** (D-1103 point 1228). A relic given works at once (D-1103 point 1033: "it should be instant, now that weve reworked it"; was the next week). A unit that leaves drops its relic into the stock.
- **The Relic menu** (both UIs): give, take off, swap, sell, the orbs and the hunt. Text is minimal: stars as symbols, rarity as colour.
- **The GUI's layout for 30+ units** (D-1103 points 1005, 1009): one screen, no page scroll. Left, the shelf (loose or all, by star or Value; the orbs; drag a relic onto any unit). Right, the company (empty sockets first, then the relics that work least) or, a relic picked, its card (the orbs that work on it, the hunt, take off, sell) over **Who gains**: every unit it helps, ranked by the gain in relicPower over what it holds, its mods lit or dimmed for each, Give or Swap; the units it does nothing for only counted. A sort row over it (D-1103 point 1403): Gain (the default, its holder on top) or any skill a listed unit holds, the relic's own skill mods first; a skill ranks by its level without a relic, each row showing it. Picking a unit sorts the shelf for it. **✨ Best fit** (the text UI's `rbf`): greedy moves, each loose relic to the unit it gains most, a given-up relic back to the loose ones; 📌 pins keep units out.

## 5. The orbs and the hunt

- **Reroll orb** (from 2★): redraws every mod of a relic up to its star, keeping the count. Its rarity is the relic ticket's at its star.
- **Exalt orb** (from 2★, rare): adds a mod to an empty slot of a relic up to its star; four tiers above its star (2★ Epic to 5★ Mythic++).
- Both drop from the loot (once the Reliquary stands) and from the Prestige ladder (every gold rung an orb, every fifth an exalt, at the star of the ladder's last best-skill raise).
- **The hunt** (the Reliquary): pick a skill mod and a lowest star; it spends reroll orbs on the relic until the mod lands.

## 6. Prestige

A held relic gives no Prestige (D-1103 point 1260; it gave its star before); the Museum's unique bonus reads the Value stars of the relics held (D-1103 point 1189).

## 7. The paper

R72: the relics' share is 5 / 15 / 30% at Lv 11 / 16 / 21, an average over every merc, never the ideal relic; the toggles took the cut (D-1238). E-0449 `sim/map2.mjs` reads the typical held skill mod from the mods.
