---
id: D-0929
title: Tier-up upgrades let a need's lower-tier items draw at a higher tier's X for matching Morale (give them MORE, the Song of Syx way)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: [future-todo.md FT-014]
---

## Context

D-0927 and D-0928 make need draws additive. The designer, 2026-11-17, verbatim, in order:

> its also the song of syx way

> in fact pls add to tod about song of syx way: you CAN give them MORE. e.g, in song of syx, food needs can be increased later on to get more "morale"

> so for example, balancing wise the "wp cost per merc" for each tiered goods is per tier right? (eg say 0.1 wp for t1, 1 wp for t2, ...) -- when you unlock T2, there should be an upgrade that allows you to increase wood spending to T2 amount, which increases the morale amount apporpriately

> actually you should build it

> same for T3, T4. so at MAX spending, at T4, all goods are onumsed at equal WP cost

> (and balancer should take care so they also output roughly equal amount of morale)

## Decision

1. Yes, the WP cost of an item for each merc is set per tier (D-0921): X1, X2, X3, X4.
2. When a need's tier N unlocks, a tier-up upgrade becomes available. With it on, that need's lower-tier items draw at tier N's X, and each gives the Morale a tier-N item gives.
3. Claude's readings:
   - **One upgrade per need and tier, not one per item** (KISS; no mass-pick chores). The tier-2 upgrade lifts the need's tier-1 items, the tier-3 one lifts its tier-1 and tier-2 items, and so on.
   - **It is an ordinary upgrade:** bought by clicking (D-0799), held and switched off like the other upgrades, with its price and Prestige the balancer's.
   - **Thralls' dreads get the same upgrade,** for Terror.
   - Both UIs show it, the text UI included.
4. **At max spending everything is level.** With the tier-4 upgrade on, every one of a need's goods is consumed at the same WP cost, tier 4's X, and the balancer keeps them giving roughly equal Morale.
5. The balancer builds it with the additive draws and balances it on the spine. It should be about as attractive as switching on a new item of the higher tier, so there is no wrong way.

## Consequences

- FT-014 is moved into the build.
- NEW GAME on merge.
