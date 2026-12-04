---
id: D-1236
title: Relics roll Path of Exile mods: a base star and Value, mods with their own rarity, two currencies; the Reliquary loses its job
status: accepted
date: 2026-12-04
decided-by: designer
supersedes: []
amends: [D-1178, D-1179, D-1181, D-1182, D-0152, D-0154]
superseded-by:
evidence: [E-0449]
sources: []
---

## Context

The designer, after the rebalance (D-1103 point 984): "ok i think relic needs to be reworked, right now its very annoying. too much rng, not enough information shown. like i assign relic A to merc B and i have no idea what it does." E-0449's audit found 14 random layers, a work boost of about 0.2% from a random relic against the paper's 5 / 20 / 45% (R17, R72), and a screen that sums unlike stars into ⚡ power. Three surveys (about 60 games) found chase loot readable when the random part is which mods roll and how big, each line is in a number the game already shows, and few lines sit on an item. The designer kept the chase: "we still want the core goal of relics: making it a "loot" that player can look for end game like in path of exile too. so rng is desired", turned down choice steps ("choice not great") and fixed relics ("we dont want FIXED relics ever"), and gave the design (point 985).

## Decision

The designer's rulings (D-1103 point 985; the page https://claude.ai/artifact/3pejfaxe19Bw3bVnDf8gok, rounds 3):

- **Every effect is a rolled mod; no fixed relics.** "i think following path of exile system is probably best, each effect is a "mod", some mods are only available at higher prestige rating for example."
- **A relic has a base star and a Value.** "Relic has base VALUE and a base RARITY" / "so when i said relic has base rarity, i mean base star". The star rolls as a merc's ("rarity should reuse merc rarity system, it is fine to get a high rarity relic early on since its value will be low"). **Value** comes from where it dropped, sets the sell price, and gates the mods: "VALUE acts as a prerequisite for the rarer mods ... which mods are rollable depends on the value, the higher, the more possible mod options there is."
- **Rarer and stronger by entry** (first read as a mod's rarity, Value gate and lowest star): "for very strong effect we can just make certain mods only allow high rarity rolls" / "but locked to high value items and has a small weight (chance of appearing)" / "i think mods themselves should have RARITY then. as usual rarity and stars are two different things".
- **Each (mod, star) is one entry in the pool, with its own rarity, one entry at each half star (nine a mod; D-1103 point 986, the designer: "mods should be per half star too"):** "ok i think instead of having something like: "mod have rarity, then can roll star within that mod", have each (mod, star) as a single 'instance'. so for example, 1* smithing is common, but 5* smithing is legendary." A roll draws whole entries (one draw, not a mod then its star), among those the relic's Value allows, by the entry's rarity; the relic's star caps the entries' stars (about 1 in 100 over, below). This replaces the reading "a mod's rarity, then its star".
- **The relic's rarity is its rarest mod's:** "relic rarity follows from the highest rarity of its mods". So a relic shows a star (power), a Value and a rarity word (its rarest mod).
- **How many mods:** "mod count at most 3, the count is a roll based on star."
- **The relic's star caps its entries' stars**, a soft cap: "just make it possible to still roll higher but the chance is like 1/100 ed or something."
- **The count odds, no sure thing:** "i dislike the word always for (1). just make it more likely or something." / "1 star should NOT have chance for three. ohterwise looks good. btw we have half stars dont forget." A higher star makes more mods likelier; 1★ rolls one or two. Claude's odds (one / two / three, %), every half star: 1★ 85 / 15 / 0, 1½★ 72 / 25 / 3, 2★ 60 / 33 / 7, 2½★ 47 / 42 / 11, 3★ 35 / 50 / 15, 3½★ 27 / 50 / 23, 4★ 20 / 50 / 30, 4½★ 15 / 45 / 40, 5★ 10 / 40 / 50. Stars are in half steps (the relic's, an entry's, a currency's).
- **Merc mods only:** "workplace/company mods shelved for now. lets just make merc mods only." (FT-073)
- **The cut list waits for the design's end:** "list later after we finishe design."
- **Currencies drop from the loot table, the Prestige ladder and events:** "currency drop from loot table." / "and also from prestige and events sure."
- **The Type is flavour only:** "type is flavor only yea."
- **Two currencies**, each with a star, the highest relic star it can be used on: "we can now add "chaos orb" and "exalted orb" etc that works on relics (the currencies haev star, which affects the HIGHEST RARITy of relic it can be used on)" / "just two currinesi for now": one rerolls every mod, one adds a mod. They have rarities, so common ones come early: "rerolls are no longer endgame since they have rarities. you can get common ones early on. no longer spill drawback, since its just chaos orb and exalted orb now" (for relics this replaces D-0152's and D-0154's endgame gate, broad-only and spill rules).
- **Spare relics sell or get rerolled:** "melting bad, i think spare relic just sell / reroll."
- **The Reliquary stays as a staffless building:** first "remove reliquary" (no job, no good effect found: "relic building effectiveness effect still no good suggestion"; the Inn's rarity raises only its own recruits, so a "better finds" Reliquary did not fit), then "we still want reliquary building, just not hte job. take a look at wearheouse. just need to figure out what effectivenss does here." Like the Warehouse (D-0968: staffless, building it opens the Inventory, E = 1 + 10% a tier step), building it opens the relic menu. **Its Effectiveness multiplies every held relic's mods:** offered luck at its bench (its increased rarity on the currencies used there), every held relic working at E, or an appraiser, the designer: "luck bad. i think (b) is best, it increases relic effects. lets go with that."
- **The item menu is redesigned and gamified** to apply currencies easily.

Open: the mod pool (its own page once the system is settled: "we have to create an artifact for this but later after we finish the system"), the count odds by star, each mod's sizes, Value gates and rarity, the cut list (wanted Type and ½, Element and Style, ⚡, Attribute qualities), the currencies' names, and the paper's relic share read from the new mods.

## Consequences

- relics.md is rewritten when it is built; the Reliquary keeps its building and loses its Artisan (D-1181) and the weekly crafted relic, the material and the notices (D-1182).
- The paper (R17, R72, R93) reads the relic's share from the typical relic's mods at the tier peaks, times the Reliquary's Effectiveness, so engine and paper agree for the first time.
- Rerolling is the endgame chase's lever; the currencies' drop rows enter the loot table.
