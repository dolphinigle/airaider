---
id: E-0449
title: relic rework: audit, games survey and a proposal
date: 2026-12-04
status: done
type: research
question: How should relics work so a player knows what a relic does on the merc it goes to, with less RNG, and what should a relic be for?
verdict: Relics stay random chase loot but roll Path of Exile mods, (mod, star) entries with their own rarity, gated by Value and capped by the relic's star; two currencies; the Reliquary goes (D-1236)
decisions: [D-1236, D-1237]
commit:                   # the commit or tag of the code it ran on, if any
---

## Question

The designer, after the rebalance (D-1103 point 984): "ok i think relic needs to be reworked, right now its very annoying. too much rng, not enough information shown. like i assign relic A to merc B and i have no idea what it does." Then: "pls figure out, resarch others, then propose".

Today a relic stacks many random layers (Type and subtype, 1-2 found qualities with stars, a Skill quality with stars, its star, its Value stars, the unit's wanted Type at half effect) and its effects scatter over a skill's working level, fight damage, an Attribute, Morale and Prestige, summed in the Relic menu as an abstract power number. On paper it carries 5 / 20 / 45% of the Effectiveness at Lv 11 / 16 / 21 (R17, R72).

What would change our minds: if the games survey shows that players like layered random item stats when the screen previews them well, the fix is the screen, not the rules. If it shows clear one-effect items with choice beat random stats in games like ours, the rules change too.

## Setup

Four Opus agents and one Haiku (2026-12-04), commit ebd92164c: an audit of today's relic rules and Relic menu (code and screenshots; the screenshots read by Haiku only), and three games surveys (A roguelike and tactics item systems; B management and squad games; E chase loot with readable random rolls, added on the designer's "rng is desired"); D is Haiku's read of the screenshots. Notes in `notes/`; the games list in `docs/reference/relic-and-trinket-games.md`.

## Result

- **Audit (notes/C-audit.md):** 14 random layers. The Skill quality's star rolls from 1★ whatever the rarity (mean 1.33★, 3★+ 2.5%) and matches the worked skill 1 time in 19, so a random relic adds about 0.2% work and a fully targeted Reliquary relic 4-7%, against the paper's 5 / 20 / 45% (R17, R72). The screen's ⚡ power sums unlike stars; Element and Style do nothing; tiles show no effect with no unit picked.
- **Haiku's read (notes/D-haiku-read.md):** Morale and skill lines readable; ⚡, three value numbers, ½ and the stars unexplained; cards cut at the bottom at 1366x768.
- **Surveys (notes/A, B, E; about 60 games):** random which-item and how-big, never what-kind; 2-3 flat lines; each line against its ceiling (tiers); one jackpot label; the number in the unit the game uses, as before → after; steer by where you hunt; every chase-loot game puts the item on the character; workplace items are the clearest but are not chase loot; global items are never random loot; no game halves an item for a hidden preference.
- **Proposal** (proposal.html, published https://claude.ai/artifact/3pejfaxe19Bw3bVnDf8gok): a named base with 1-3 rolled lines in the merc's own numbers, tiers 1-5 shown as pips and range, rarity = line count, hunt sets the ceiling, the Reliquary crafts to tier 3, Perfect as the jackpot, the exact change shown on giving; on the merc (scope A); cut the wanted Type, Element, Style, Value stars, ⚡ and Attribute lines. Six questions to the designer on the page; round 2 (the designer on the Reliquary, "+20%" and the chase depth): the Reliquary as the workshop, work lines as +N Effectiveness points, Legendary relics, the per-merc god roll and Exalted tier-6 lines; nine questions. The designer turned round 2 down ("we dont want FIXED relics ever") and gave the Path of Exile design (D-1103 point 985): Value gates the mods, rarity (the merc system) caps their stars, currencies with stars reroll (the chaos and exalted orbs). Round 3 of the page: that design with Claude's fill-ins (mods by rarity at most 3, scope by Value, the Type as picture, two extra currencies as asks) and the Reliquary without a job (the bench, melting spares into a currency of their rarity, its upgrades raising the rarity of quest relics and currencies); seven questions.


### Rounds 4 to 9: the mods, sizes, rarities and a simulator (D-1237)

The page's tabs Simulator, Rarities, Sizes and Mod list (D-1103 points 986-992). The paper scripts are in `sim/`: `paper.mjs` (the fitting mod's star under the loot engine's odds by Value), `budget.mjs` (each quest's loot budget from tools/balance), `real.mjs` (the relic stars quests drop: hard 1★ to 2½★ 91%, the same at every level), `lvl.mjs` (increased rarity by level, turned down), `guar.mjs` (the star's promise, dropped), `map.mjs` (the designer's curve, 4★ Rare+ and 5★ Legendary: hard 1★ to 1½★ 26%, 4★ to 4½★ 25%, 5★ 1.5%; held skill mod 17 / 20 / 26 at Lv 11 / 16 / 21). `sim.js` and `sim2.js` are the simulator's source.

## Verdict

Readable random loot, not less random loot: the designer kept the chase ("rng is desired") and settled the Path of Exile model over three rounds (D-1236): a relic has a base star and a Value; each (mod, star) is one pool entry with its own rarity, gated by Value; at most 3 mods by star; the relic's rarity is its rarest entry's; two currencies with stars; spares sell or get rerolled; the Reliquary is removed. Turned down: pick-1-of-3 ("choice not great"), fixed or Legendary relics ("we dont want FIXED relics ever"), melting and a better-finds Reliquary. Open: the count odds, scope (workplace and company mods), the cut list, the relic menu's home, currency drops, then the mod pool's own page.

## Next

Optional. The follow-up it suggests.
