---
id: D-0976
title: Build the Warehouse and every approved consumable; for now consumables come only from the Prestige ladder, replacing its gold and goods rungs, placed by rarity
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inventory design (D-0968, D-0970 to D-0975; the Inventory System artifact https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd, v8) is settled enough to build. D-0970 named five sources (hard and nightmare quests, the request board, Prestige tier rewards, events, the staffed Market). The ladder's small rungs today pay gold and build goods (prestige.md "The ladder"). The designer, 2026-11-18, verbatim:

> implement all teh approved items and the warehouse building. for sources, do not let them drop yet, instead, make them exclusively prestige rewards for now. pls interweave them into prestige rewards (replace the generic boring rewards like the wood rewards or gold rewards etc). pls respect the rarity to put them appropriately.

## Decision

1. **Build the Warehouse** (D-0968) and **every approved consumable** (D-0967 as ruled by D-0972 to D-0975), with the Inventory.
2. **For now, consumables come only from the Prestige ladder.** No quest, board, event or Market drop yet. The Warehouse's key event (D-0970) still gives its one consumable.
3. **They replace the ladder's generic rewards:** the gold and goods rungs pay a consumable instead.
4. **Rarity is respected:** which consumable a rung pays follows the rarity tiers, so the common ones come often and the rare ones seldom and late.

## Consequences

- The ladder's prize rungs (relic, captive, recruit) stay as they are (Claude's reading: "generic boring rewards" names the gold and goods rungs).
- About 35 rungs are paid by week 120, so the ladder pays far fewer consumables than D-0972's counts a game (100 to 210). The counts stay the target for when the other sources open.
- How a rung's rarity is drawn and every number are Claude's and the balancer's; they are recorded with the build.
