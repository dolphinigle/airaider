---
id: D-0978
title: A new staffless building unlocks the battle items by gold-and-goods upgrades at each tier; its effectiveness divides the goods they use, as the Warehouse's divides decay
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Battle items (D-0977) are being designed in the artifact "Quest Rework", https://claude.ai/artifact/R8vjg8Nqgz79xNqdFC8QYB. Its v3 proposed item families laddered by tier, made from goods the base already has. The designer, 2026-11-18, verbatim:

> ok i think you want a new building that unlocks combat items. no staff. Its effectiveness cause them to consume less goods (formula is same with effectiveness of warhoues, 1/x%). same with warehouse with upgrades etc that raises its effectivenss. each tier has a (no prestige cost, just gold and goods) upgrades that unlock battle items. For example, T1 should have unlockable bandages (add more healing between combats). The building design is fixed, next we need to figure out battle item design, i.e., how to make the unlockables meaningufl instead of just using the same item from start to end?
> my take is of course: no duplicates
> and clear identities per tiers
> for example, low tier identity can be "between combat" items.
> T4 identity is "exploiting weakness"
> alternatively, we can have monsters have mods that are only present in harder / nightmare quests only, and their counters are exactly T4 combat items.

## Decision

1. **A new building unlocks the battle items.** It has no staff.
2. **Its effectiveness cuts the goods the items use,** by the Warehouse's formula: each item's goods × 1 / E (D-0968's decay formula). Upgrades raise its effectiveness, as the Warehouse's do.
3. **Each tier has upgrades that unlock battle items,** paid in gold and goods, with no Prestige cost. For example, T1 unlocks bandages: more healing between fights.
4. **Item design direction (the designer's take):** no duplicates; a clear identity per tier, such as "between fights" for the low tier and "exploiting weakness" for T4. An alternative to weigh: foe mods found only on hard and nightmare quests, whose counters are exactly the T4 items.

## Consequences

- No item is unlocked or used before the building stands; when it is built against when the medium quest opens is the balancer's.
- The building's name, its tier-step prices and the upgrade list are Claude's and the balancer's; the item list is designed next in the artifact.
- Supersedes nothing: the artifact's v3 tier ladders (a stronger copy of the same item each tier) are dropped by item 4 before any ruling.
