---
id: D-0997
title: The quest rework build: Claude's readings and implementation choices
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0370]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0993 ordered the build of the new goods (D-0989, D-0992, D-0993), the quest rework (D-0991, the Quest Rework artifact
`docs/design/quest-rework.artifact.html`) and the battle items, and D-0996 added consumable values, hard and nightmare drops and the
rarity colours. The rulings leave engine readings and numbers to Claude and the balancer. These are the builder's, all as built on
branch `code/quests`; none is a design ruling, and the balancer may move every number.

## Decision

1. **The board's ladder (the artifact section 2).** Three easy cards at the start. The War Room's new tier-1 upgrade **Medium quests**
   turns the last card into a medium one; at War Room tier 2 the board is one easy and two medium; **Hard quests** moves to tier 2
   and makes the last card the hard one (easy, medium, hard); **Nightmare quests** (tier 3) still adds the standing nightmare. One
   easy card stays at every stage. Easy cards ask at most two mercs (D-0984); the others the squad size (Squads of three).
2. **The Arsenal** is a card in the goods page's "Quest and other" group (the building cards' one source, like the Warehouse; it lists
   no battle item as a goods consumer) and a research node under the War Room. It builds at the tier-1 price. Its tier steps cost
   Prestige like every building's; its fourteen unlock upgrades (one a T1, T2 or T4 item, one a whole T3 group) cost gold and goods,
   never Prestige. E = 1 + 10% a tier step. No Job, no relic slot, no gold levels.
3. **Packing (D-0993 item 4).** On a medium or harder card (easy has no slots, the artifact's proposal) each squad merc may pack one
   unlocked item its class can carry (an improviser: anyone-items only). Upkeep = 12% of the quest's pay (its value budget) in the
   good's value, a T4 item half in each of its two goods, x 1/E, rounded up to a tenth. An item is listed only while the stock covers
   it after the rest of the pack; greyed otherwise with "needs N good, you have M". At departure the pack is checked again (an item no
   longer covered stays home, with a line). The upkeep is drawn the week the quest is sent, first thing in home work (before toggles and
   recipes), so the forecast and the report show it as the Arsenal's line. A merc added to a squad picks its last item again while it
   packs. Choice ids `it<roster n>k<item n>` and `it<n>x`.
4. **Item effects** (numbers in `P.items`): Bandages +20% max HP healed after each fight; Whetstone +25% hit; Padded jack +25% max HP
   (and start HP); Map +30% on a check its carrier takes; Healing draught once a quest, after a hit leaves it under 50%, +50% max HP;
   Smelling salts once a quest, at 0 HP it stands at 30% and takes no injury. Bombs and Scroll: Explosion hit every foe, Scroll: Arcana
   the foe with the most HP, each on its own 6 s timer (first shot at two thirds of it), a hit = the carrier's damage a second x 6 s x
   0.08 a foe (Bombs), 0.2 a foe (Explosion), 0.6 (Arcana); a Bomb in its element, a Scroll in the caster's; item shots skip Evasive and
   Thorns and count types and Ironclad. Coatings: +30% while the card has their mod; a foe the carrier hits loses that mechanic for the
   fight (Venom: no healing; Paralysis: no shield; Barbs: no thorns). Charms: +20% to the line's mercs of their class (never the carrier).
5. **Elite mods (D-0982, D-0990).** Each nightmare draws one at random. Full / softened: Undying rises once at 100% / 30% HP; Ironclad
   takes 60% / 30% less; Frenzied attacks x2 / x1.3 as fast; Herculean hits x2 / x1.3. The softener anywhere in the pack at departure
   softens it for the whole quest.
6. **Pay and foes (E-0370).** Pay: medium 4.5 -> 5, hard 7.5 -> 9.3, nightmare 11 -> 15 (each the old pay x (1 + 12% x its 1 / 2 / 3
   right items), so a packed quest nets what it paid before). Enemy budgets: medium 2.3 -> 3.0, hard 3.2 -> 3.4, nightmare 3.5 -> 3.0
   (its elite mod is the threat now).
7. **D-0996.** A consumable's value is 4 WP x 1.75 per rarity tier (Common 4, Uncommon 12, Rare 38, Epic 115, Legendary 352). A hard
   card deals a consumable drop 25% of the time, a nightmare 50%, banked on a win on top of the pay; its tier by Uncommon 60, Uncommon+
   15, Rare 13, Rare+ 6, Epic 4, Epic+ 1.5, and 0.5 shared by Legendary and above. A star's rarity tier is round((star - 1) x 2): 1★
   Common, 1½★ Common+, 2★ Uncommon ... 5★ Legendary. The GUI colours by it every portrait frame (the "+" tier's own colour replaces the
   striped half-star frame), every star row and the Unknown cards' borders (the shelf, the Market, the Reward screen); the text UI
   writes the rarity word on a merc's line and on each Unknown.
8. **The auto-player** buys Medium quests and the War Room's tier 2 on the way to Hard quests; researches the Arsenal once a medium
   card is on the board; buys an unlock while a roster fighter can carry its item and its goods are made or makeable (a T4 softener
   once the nightmare is open); wants the unlocked items' goods (their yields and makers researched); packs, merc by merc, the item
   that raises the shown odds most when it adds 3 points and its odds times the pay cover half the goods' value (a nightmare's
   softener first); skips what the stock cannot cover.

## Consequences

- Readings for the balancer and the designer (E-0370 has the numbers):
  - Every item takes a T3 good (D-0983), but the medium card opens with a tier-1 War Room upgrade: in auto-played games the base makes
    few T3 goods before week 60-100, so most medium and hard quests go out empty-handed. Either the medium card waits, the T1 and T2
    items take lower goods, or the player buys the goods at the Market (the artifact's "gold can still pack a quest"; the auto-player
    does not yet).
  - With D-0983's sizes the right pack adds about 10-15 points of odds on average: a quest's odds sit near 0% or near 100% for a given
    squad, so an item moves only the cards near the edge. The targets' 10% -> 85% swing needs bigger item effects or a narrower spread
    between cards (the squad's matchups, the family's Weak and Resist).
- The GUI computes each item's odds only while its picker is open. Not built: the attack item's second bar under the merc's attack bar
  on the fight stage; the auto-player buying item goods at the Market; the death spiral (FT-009) and threat quests (FT-013), still with the designer.
