---
id: D-0993
title: Blasting (bombs) at the Mine, three Laboratory toggles, Venom (poison) at the Torture Chamber; battle items are not goods, picked on the quest screen and paid from the weekly goods; build all of it, then a full rebalance
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

After D-0991 (the quest rework) and D-0992 (magic scrolls tier 3, the Laboratory at tier 3), Claude proposed (2026-11-18) where the three new goods are used, on the designer's lead ("bombs in mines, magic scroll in laboratory (lets add needs to laboratory, whicn incldue potion, magic scroll, and one more thing of your suggestion) and poison in torture chamber"):

- Mine: a T3 toggle **Blasting** (bombs), replacing the Mine's Iron Tools toggle.
- Laboratory: toggles **Reagents** (potion, T3), **Spellbooks** (magic scrolls, T3) and **Focus Crystals** (gems, T4), dropping D-0574's "no toggles".
- Torture Chamber: **Venom** (poison) in Discipline tier 3, replacing Practice weapons.
- The battle items listed on the goods page as a new kind of consumer, with an Arsenal card.

The designer, 2026-11-18, verbatim:

> for mine: agree. laboratory: completely agree, very good ideas. torture chamber: agree. no battle items are not GOODS. so the way you do this is on quest screen, the ui should allow selecting battle items you've unlocked for the mercs. if you select one, its "upkeep" will be deducted from the weekly goods consumption. if not sufficient, you cant use it. the amount etc will be balancer job. ok go ahead and implement all these: the new goods, quest changes, battle goods. then once done and once the prestige tier additional new rewards (the currencies) are done, let balancer work, especially ask it to balance the new goods values in particular, and to completely rebalance quests with these very big changes.

Then, the same evening, on the intent (verbatim):

> i think the best part about this is it makes quests "optional", now if you want to make gold and stuffs, you can go quests, go contract office, or go by selling relics.

> (although i think its still the bst way to make gold, which is fine). anyways, balancer should do. ill playtest once game is sufficiently balanced.

## Decision

1. **Mine:** the T3 toggle **Blasting** burns bombs and replaces the Mine's Iron Tools toggle (Lamps T2, Blasting T3, Steel Tools T4).
2. **Laboratory toggles:** **Reagents** (potion, T3), **Spellbooks** (magic scrolls, T3), **Focus Crystals** (gems, T4).
3. **Torture Chamber:** **Venom** (poison) in Discipline tier 3, replacing Practice weapons.
4. **Battle items are not goods.** On the quest screen the player picks, for each merc going, one of the battle items the Arsenal has unlocked. A picked item's **upkeep** is taken from the week's goods consumption; if the stock cannot cover it, the item cannot be picked. The amounts are the balancer's.
5. **Build all of it:** the three new goods, the quest rework (D-0991) and the battle items.
6. **Then the balancer,** once this build and the Prestige-tier currency rewards (the Inventory build, D-0976) are both in: balance the new goods' values in particular, and rebalance quests completely for these changes.
7. **The intent the balance serves:** quests become optional. Gold and other rewards come from three roads, quests, the Contracts Office and selling relics; quests stay the best road, and that is fine.
8. **The designer playtests once the game is sufficiently balanced.**

## Consequences

- The goods page (docs/production-chains.html) gets the three goods, the Mine, Laboratory and Torture Chamber changes; it lists no battle items and no Arsenal card.
- Claude's reading of item 4: the upkeep is paid in the week the quest is sent, out of the same stock the weekly consumption draws on; the Warehouse-style 1/E discount of D-0978 stays.
- Build order: the Inventory branch is merged first, the quest rework builds on it, the balance pass follows on both.
