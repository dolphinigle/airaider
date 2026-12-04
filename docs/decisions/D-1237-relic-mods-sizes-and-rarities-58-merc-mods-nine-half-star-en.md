---
id: D-1237
title: Relic mods, sizes and rarities: 58 merc mods, nine half-star entries each, drawn as a lootbox's contents by Value; relic tickets 4★ Rare+ and 5★ Legendary; reroll and exalt orbs from 2★; the Reliquary hunts a skill mod
status: accepted
date: 2026-12-04
decided-by: designer
supersedes: []
amends: [D-1236, D-1178]
superseded-by:
evidence: [E-0449]
sources: []
---

## Context

D-1236 settled the relic system (rolled mods, a base star and a Value, (mod, star) entries, three slots at most, two orbs, the staffless Reliquary) and left the mod list, the sizes, the rarities and the orbs' rarities open. The designer worked them out on E-0449's page, rounds 4 to 9 (https://claude.ai/artifact/3pejfaxe19Bw3bVnDf8gok; D-1103 points 986 to 992), with a simulator that rolls a quest's relic. The paper is in E-0449 `sim/` (paper.mjs, real.mjs, map.mjs). One finding drove the last round: a quest relic's star came from the difficulty's rarity odds alone (quest loot has no increased rarity), so end-game quests still dropped mostly 1★ to 2½★ relics. The designer, on the finished page: "ok feels good."

## Decision

**The mods (merc mods only; each acts on the merc the relic is assigned to):**
- **21 skill mods**, one a skill: + levels to that skill, wherever it is read (its jobs, quest checks, a combat skill's fight). The designer: "for starters: one mod for every skill, one mod for every attribute, one mod for every production buidling, one mod for combat related stuffs".
- **5 attribute mods** (named after the fight's passive mods: Strong, Dexterous, Clever, Charming, Hardy): + points to the attribute, which lifts every skill on it and its own effect.
- **16 production-building mods** (the gatherers and workshops): + Effectiveness on the merc's own work at that building only. The designer: "building should be adding EFFECTIVENESS to THEIR work only."
- **Damage and HP**: a relic-only list, separate from the fight's ability mods; "for combat, just add two: plus damage and plus hp."
- **Morale** and **Thrifty** (fewer goods used, very rare): the designer's; their sizes are still to set.
- **A mod that does not fit its merc does nothing** ("(1) it does nothing"); the relic menu marks which mercs each mod fits. Claude's six other ideas were dropped ("i think your suggestions are not great. ignore").

**Entries:** every mod has an entry at each half star, nine a mod ("mods should be per half star too"); Damage and HP only from 3★ ("make these mods rare and only starting from 3*").

**Sizes, a star** (the designer: "make skill and attribute 0.5 instead ... numbers is like 6% for each is fine? 30% at five star"; "damage and hp is fine"): skill +0.5 level, attribute +0.5 point, building +6% Effectiveness, Damage and HP +4%. The Reliquary's Effectiveness multiplies a held relic's mods (D-1236).

**Rarities (Claude's, on the page):**
- **An entry's rarity:** Common at 1★, one ladder tier each half star (the designer's "1* smithing is common, but 5* smithing is legendary"); Damage and HP a word higher (3★ Epic, 5★ Mythic); Thrifty two words higher (1★ Rare, 5★ Mythic++).
- **Drawing the mods:** a relic's entries are drawn the way a lootbox's contents are (loot/table.ts `tierOdds`): the base odds with the increased rarity of a box of the relic's Value star (`boxIr`, ×1 at 1★ to ×51 at 5★), capped by the Value (1★ Uncommon+, 2★ Rare+, 3★ Epic+, 4★ Legendary+, 5★ Mythic++: D-1236's Value gate). The relic's star caps its entries' stars, 1 draw in 100 a star over; never the same mod twice; one entry weighted by its tier's odds.

**Slots:** every relic has three slots; the star rolls how many start filled (D-1236's odds); an empty slot stays open to an exalt orb. The designer: "empty slot is always available -- number of max slots is 3. the roll only rolls how many it gets. can always get exalt orbed".

**Relic tickets' rarity** (replaces "its star + a tier", D-1178's row in loot.md): the designer, "i think the way is to reduce the relic star rarities a bit i think. for example, 5* relic remains at legendary. but 4* can drop to rare+", and "we still want legendary to be really really rare". So 4★ Rare+, 5★ Legendary; Claude's fill: 1★ and 1½★ Uncommon, 2★ and 2½★ Uncommon+, 3★ and 3½★ Rare, 4½★ Epic (a tier holding two stars splits evenly; Legendary+ and above give 5★). A relic's star stays the same at every level; its Value carries the level (D-1236: "it is fine to get a high rarity relic early on since its value will be low"). Increased rarity by level was turned down (it made Legendary common), and so was a floor ("eh thats not the way to do it").

**Orbs:** both start at 2★ (the designer: "reroll orb should only start from two stars", "exalt is the rare one so yours is good, agains tart with 2*"). The reroll orb takes the relic ticket's rarity at its star (2★ Uncommon+ to 5★ Legendary; "5* reroll is roughly equivalent to a 5* relic rarity"); the exalt orb two tiers over its star (2★ Epic to 5★ Mythic++). An orb works on relics up to its star; a reroll keeps the count; an exalt fills an empty slot. Both drop once the Reliquary stands (Claude's).

**The Prestige ladder's free orbs:** "make prestige gives out free reroll/exalts at certain leadders, replacing some of the current not exciting rewards." Claude's pick on the page, taken with "feels good": the ladder's 65 small gold rungs become orbs, every fifth an exalt (52 rerolls, 13 exalts a game), each at the star of the ladder's last "raise your best skill" rung before it (2★ until rung 30, 2½★ from 30, 3★ 47, 3½★ 71, 4★ 101, 4½★ 131, 5★ 206).

**The Reliquary's hunt:** "do add the "hunt mod" thing to reliquary but only for skill mods". Claude's reading: pick a skill mod and a lowest star; the Reliquary spends reroll orbs on the relic until that mod lands.

**The relic share** (BT-025; R72): the paper assumes a typical relic, never the ideal one ("should NOT assume optimoal relic"); the target is an average over every merc ("its "5" is because it AVERAGES, and initially starting out you likely wont have many relics and most mercs are relicless"). On the page the end-game target was offered as 30 (Claude's pick: the curve's held skill mod comes to about 26) or 40; taken at 30 with "feels good": 5 / 15 / 30 at Lv 11 / 16 / 21. The paper's held skill mod (best of 3 fitting relics from hard quests, after the Reliquary's ×1.2 / 1.3 / 1.3): 17 / 20 / 26.

## Consequences

- Build (engine, both UIs): the mod pool and entries as data; the roll (count, entries by Value's odds and cap, the star cap and its 1 in 100); the relic ticket's new rarity row; the two orbs as loot rows and the ladder's orb rungs; the Reliquary staffless, opening the relic menu, its Effectiveness multiplying held mods; the hunt; a gamified item menu for applying orbs (D-1236). Old relic parts the cut list removes (the wanted Type and ½, Element and Style, ⚡, Attribute qualities) go with it.
- The paper: R72's relic share becomes 5 / 15 / 30 and is read from the mods (E-0449 `sim/map.mjs`); the orb rows' loot weights are fitted on paper.
- Still open: Morale's and Thrifty's sizes; the orbs' names; the cut list's sign-off.
- The star's promise (one mod always at the relic's star) was offered by the designer and dropped in the same exchange.
