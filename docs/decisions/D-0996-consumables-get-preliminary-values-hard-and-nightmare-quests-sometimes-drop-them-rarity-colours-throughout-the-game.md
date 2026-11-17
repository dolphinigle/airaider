---
id: D-0996
title: Consumables get preliminary values; hard and nightmare quests sometimes drop them, mostly Uncommon; the rarity colours are used throughout the game
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inventory build (D-0976, D-0994, D-0995, E-0369) pays consumables only from the Prestige ladder (D-0964: no drops anywhere until the designer picks sources). D-0993 orders the quest rework build and then a full rebalance. The designer, 2026-11-18, verbatim:

> oh and to incentivize the player, you should also assign prleiminary values to the ITEMS (the currencies etc) that are implemented in the game / we have implemented, and make hard / nightmare quests sometimes drop them (maybe for hard its one in four quests, for nightmare its one in two? up to u) (i think you want to use the "rarity coloring" system there (that has a color between common/uncommon for example") throughout the game, eg for coloring a merc border, a ticket border, etc) (most of the time they drop uncommon, sometimes rare, rarely epic, very very rarely legendary+)

## Decision

1. **Every built consumable gets a preliminary value** (the balancer refines it).
2. **Hard and nightmare quests sometimes drop a consumable:** about one hard quest in four, one nightmare quest in two (the designer's suggestion; the odds are Claude's and the balancer's).
3. **A drop's rarity:** most of the time Uncommon, sometimes Rare, rarely Epic, very very rarely Legendary or above.
4. **The thirteen rarity colours (Common to Mythic++, with the in-between "+" tiers; D-0974, D-0975) are used throughout the game,** for example a merc's border and an Unknown ticket's border, not only on consumable tiles.

## Consequences

- A second consumable source beside the ladder; D-0964's "no drops anywhere" gives way for hard and nightmare quests.
- Claude's readings for the build: a value is in the quest budget's own unit (work points), so the balancer can price drops into hard and nightmare rewards (whether a drop sits on top of the pay or inside it is the balancer's, read against the incentive the designer wants); starting drop weights Uncommon 60%, Uncommon+ 15%, Rare 13%, Rare+ 6%, Epic 4%, Epic+ 1.5%, Legendary and above 0.5%; a merc's or ticket's colour is the rarity word of its star (D-0970's words by star, half stars at the "+" tiers).
- Built with the quest rework (D-0993); the balancer tunes values and odds in the pass after it.
