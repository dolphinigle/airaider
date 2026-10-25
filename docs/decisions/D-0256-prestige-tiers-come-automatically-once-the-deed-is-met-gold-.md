---
id: D-0256
title: "Prestige tiers come automatically once the deed is met; gold buys only the tiers past X"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0134, D-0163]   # partial: D-0134's "bought with gold plus a deed" for II–X; D-0163's Tier III deed
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0134 sells each Prestige tier for gold plus a deed, so a player can sit on a met deed and stall the tier (and its harder board). The designer, 2026-10-26: "to prevent players from stalling prestige, prestige point up should be AUTOMATIC once the req is filled. For example, clear 2 quests, clear 5 quest AND get a merc to level 3, etc." · "up until certain tier, then further upgrades take gold" · "to remain as gold sink" · "in the real game, gold sink will be base building and recruitment and merhant".

## Decision

Everything in D-0134 and D-0163 stands except:

- **A tier with a deed comes by itself the moment its deed is met**, free: no gold, no button. It brings what a bought tier brought (a new Notice Board, a Merchant restock, D-0236, D-0242).
- **Past that tier, Prestige stays a gold sink** in v4: Claude's working cut is the deed tiers II–X automatic, the gold-only Legendary tiers past X bought with gold as before.
- **Tier III's deed: win 5 quests and have a merc at Lv 3** (the designer's example, taken as the working deed). Other deeds unchanged.
- **The real game:** the gold sinks are base building, recruitment and the Merchant, not Prestige.

## Consequences

- The tier up is checked whenever its deed can become met: after a quest's result and after a level up. Its line and the new board show at once.
- Players can't hold back a harder board; the gold that went to Prestige goes to hires, kits and buildings until X.
- design/base.md's Company Prestige section follows.
