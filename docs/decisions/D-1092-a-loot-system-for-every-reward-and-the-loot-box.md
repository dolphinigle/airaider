---
id: D-1092
title: "One loot system for every reward (quests, contracts, maybe events), with the loot box: a reward of a set worth opened by the same formula"
status: proposed
date: 2026-11-20
decided-by: designer
supersedes: []
amends: [D-1089]
superseded-by:
evidence: [E-0381]
sources: []
---

## Context

D-1089 designed a quest card's drop table on one rarity system; D-1091 the Inn's and the Captive Market's spending. The designer widened it to every source of rewards.

## Decision

The designer, verbatim (2026-11-20): "next: i think what we want to design is a "LOOT" system. this is usable whenever theres something that gie rewards: quests, contracts, even random events maybe. Pls research esp. path of exile how they determine loot (i think they do similar the rarity thing)." Then: "this also unlocks another new form reward, a "loot box", e.g., a quest can give a loot box worht 200g instead of ordinary reward, and the loot box, if obtained, will be opened, using the same formula."

1. One loot system: any reward source (a quest card, a contract, an event) hands it a budget and its context, and it deals the reward by the D-1089 rules.
2. The loot box: a reward of a set worth (e.g. 200 gold) dealt in place of an ordinary reward; once obtained it is opened by the same formula.
2b. Its value varies (the designer, 2026-11-20): "lootbox reward, unlike normal reward, should have variable value that averages to the lotobox value. so it can have jackpots etc". A normal reward pays its budget; a loot box's contents vary around its worth, averaging to it, with jackpots possible.
2c. A multiplier (the designer, 2026-11-20): "lootbox have multipliers, e.g., 0.8x, because random stuffs are inherently less valuable than fixed stuff". Claude's reading, to confirm: like the D-1088 discount, a loot box takes 0.8 x its contents' average worth from the reward, so a box that averages 200 gold of contents costs the card 160.
2c'. The multiplier, clarified (the designer, 2026-11-20): ""its multiplier prices the randomness" is incorrect. what it means is, QUESTS can drop loot boxes. If it drops, say the budget is 300k. it can drop up to 1/0.8 value of that." A quest can drop a loot box; a box takes 0.8 x its worth from the budget, so a 300 budget can drop a box worth up to 300 / 0.8 = 375.
2c''. Pre-rolled (the designer, 2026-11-20): "loot box should be pre-rolled btw". A box's contents are rolled when it is dealt (the preload rule, D-0720), not when it is opened.
2d. Loot and the loot box are two things (the designer, 2026-11-20): "pls properly distinguish between loot box and loot. loot box FOLLOWS loot formula roughly. loot itself for quest reward should be priced by the budget (iwith small variance, e.g., +- 10%)". Loot (a quest's ordinary reward): priced by its budget, its value within a small variance (e.g. +-10%). A loot box: a reward that follows the loot formula roughly, its contents' value varying widely around its worth (jackpots, 2b), at its multiplier (2c).
2e. Loot first, values first (the designer, 2026-11-20): "Here's how to design loot and lootbox imo: so first we design loot. For desinging loot, say the value is 500. Then if theres a loot thats worth like 600, its IMPOSSIBLE to drop right? lootbox makes EVERYTHING possible to drop but scaled is all. Ok first, we need to make things have proper VALUES first. so i think we have goods, gold values derived right? so first we need to come up with a system for values for tickets and materials first, thats the core missing one right? because they cant be derived? item values also cant be derived. what else ?" Loot deals only what fits its budget; a loot box can hold anything, its odds scaled so its average is its worth. Order: a value for every kind first, then loot, then the loot box.
2f. The designer (2026-11-20): "battle items are not drops, since bttle items are just goods. Ok, i think before we can do this loot design and values design, we need to settle on valueing captives and relics yea?" Battle items are goods, never a drop. Order: the captives' and relics' values first, then the values design, then loot.
3. Research first (Path of Exile above all); the design is to be proposed.

## Consequences

- D-1089's quest drop table becomes this system's quest use. Not built.
