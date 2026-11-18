---
id: D-1008
title: The quest mods and counters as built: Claude's readings
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18          # the day it got its current status
decided-by: claude        # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0372]        # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The build of D-1000 to D-1003, D-1005 and D-1006 (the Quest Rework artifact v18, sections 2, 7 and 8) left engine details open. These are
the readings the build took, for the balancer and the designer to see. Nothing here changes a designer ruling.

## Decision

1. **Stars.** Each starred mod on a card, and its Resist, draws a star evenly from its difficulty's list (`P.quest.modStar`: easy 1;
   medium 1, 1½; hard 2½, 3, 3½; nightmare 3½, 4, 4½). Every mod in the card's deal gets one, so an AI swap from the deal keeps a star.
   A half star reads halfway between its whole stars (`starValue`). Immune is no longer rolled (`Quest.immune` stays false).
2. **Thorns and Mirrored** keep the old base: a share of the foe's hit (Thorns 1 was "100%"), x the clock and the merc's damage taken.
   Thorns now hits every Melee and Ranged class hit (it was touching Melee only), Mirrored every Magic and Spirit one. The Warded mod
   takes neither; the Cleaving mod's splash and item shots touch neither.
3. **Volatile** bursts on the front merc as the foe truly dies (an Undying rise does not), x its damage taken, no ward.
   **Venomous**: a foe's hit that lands (not dodged) poisons the merc for `P.fight.venomSeconds` 3 s, refreshed by each hit; the poison
   ticks once a second. **Vampiric**: the foe heals its share of the damage its hit dealt (after a ward). **Ambush**: the squad's clock
   (attacks, item shots, rallies) runs at half speed for the first seconds. **Ethereal** cuts Physical-typed damage only.
4. **The Swarm's Guardian** is the first foe, its HP x the star's value, its hit a normal foe's; the boss is never in front of it. The
   fight's foe HP grows with the star (the old Swarm threat 1.5 is gone).
5. **Poisons** sit on the foe per item, applied by every strike of the carrier (its main hit, cleave, counter, Cleaving splash) before
   the damage (so a Paralytic carrier's first hit is not cut). Damage 20% of the carrier's hit a second in the poison's element (Weak,
   Resist and Ironclad apply), for 5 s after the last hit, ticking on whole seconds, credited to the carrier.
6. **Blessings** switch their mod off for every fight of the quest (`FightInput.bless` from the whole pack); their buffs are in the
   fight line from the whole pack, so a downed carrier's blessing still counts; one blessing counts once however many carry it.
   Purifying incense lifts the Melee and Ranged classes, Null ward the Magic and Spirit ones.
7. **Counters and helps tags** follow the artifact's table (`MOD_ANSWERS`). Resist's counter is a bomb of another element, tagged only
   while a squad merc's own attack is of the resisted element (else Resist does not bite). The Weak element's bomb is a help.
8. **Easy cards** have item slots; the auto-player packs an easy card only when its empty odds read under 85% (`HABITS.easyPackBelow`).
9. **The War Room ladder** comes from the goods page (Medium tier 1, Hard tier 3, Nightmare tier 4); the auto-player's War Room
   tier steps read the node tiers from the tree.
10. **The tally (D-1002)**: the run screen's "Gained so far" panel (gold big and counting up, goods, each Unknown with its star row,
    each consumable in its rarity colour); the text UI's run screen leads with "== GAINED SO FAR: ... ==" after every step.
11. **A new fight event** `hurt` (a poison's tick, a Venomous poison, a Volatile burst), so both UIs show damage outside an action.
12. **First fit (E-0372):** `enemyBudget` hard 3.3 -> 2.9, nightmare 2.9 -> 2.6; `modThreat` Volatile 0.6, Venomous 0.75 (their packed
    hard cards read 2% / 18% at 1); the old modThreat fit for Swarm, Evasive, Thorns and Regenerating is dropped (the stars carry them).
13. **The auto-player buys the counters:** with Hard quests open, the Arsenal's T3 groups and their tier step are wanted
    `HABITS.counterWantBonus` (14) more (the round-1 bench left the Arsenal at tier 2 to week 96, so no counter was ever packed).

## Consequences

- The measured odds against the targets, and the open gap (hard empty 34% against ~10%), are in E-0372; the rebalance is the next agent's.
- The Coatings (Venom, Paralysis, Barbs) and the Charms are gone; their Arsenal unlocks are now Poisons and Blessings.
