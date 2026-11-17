---
id: D-0973
title: A raise adds ½★ a use; the volatile raise is 50% +½★ / 50% −½★; rerolling an attack redoes the AI call; half stars return with in-between rarities and smoothed counts; X-Mythic is the name
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-18
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Inventory System artifact (https://claude.ai/artifact/GEYcpE5DyhhJgc5nnpkxHd, v5) left these questions open:
- whether a raise adds ½★ a use or sets the skill straight to its star;
- the volatile raise's odds;
- whether rerolling an attack keeps its move;
- X-Mythic's name.

It also proposed whole stars only.

The designer, 2026-11-18, verbatim:

> raise adds 1/2 star per use. also pls note that it should be "smooth", i.e., there is acutall a tier betwenn common/uncommon that drops the 1.5 rarity items. therefore pls smooth the number of found items of each tier to include the bewtewen tiers (eg common/uncommon) so that the SUM of the items found in the 240 weeks are the same.

> volatile raise is still half half both

> reroll dont keep the move, it should redo the ai call

> x mythic final name is probaly just X-Mythic.

## Decision

1. **A raise adds ½★ a use,** up to its star.
2. **The volatile raise is 50% +½★, 50% −½★.**
3. **Rerolling an attack redoes the AI call.**
   - The whole attack is rerolled: the move, the mods and the name.
   - The engine deals the moves and a mod offer at the odds for the skill's current star.
   - The AI picks the move, the mods and the name.
4. **Half stars return, and rarity is smooth.**
   - Consumables come in half stars.
   - A half-star consumable drops at the tier between its neighbours. For example, a 2½★ specific raise is Rare/Epic, between a 2★ Rare and a 3★ Epic.
   - The counts are smoothed over the in-between tiers, so the sum found in 240 weeks stays the same. This replaces "whole stars only", a Claude proposal in the artifact.
5. **X-Mythic is the final name** of the tier above Mythic.

## Consequences

- **Claude's smoothing, in the artifact (v6):**
  - Each in-between tier is the geometric mean of its neighbours.
  - It takes half its finds from each side, so every word's band and the total (about 100 to 210 a game) keep D-0972's numbers.
- **The smoothed counts a game:**

  | rarity | count |
  |---|---|
  | Common | 39–77 |
  | Common/Uncommon | 23–46 |
  | Uncommon | 13–27 |
  | Uncommon/Rare | 10–20 |
  | Rare | 8–15 |
  | Rare/Epic | 4–11 |
  | Epic | 2–8 |
  | Epic/Legendary | 1–3 |
  | Legendary | about 1 |
  | Legendary/Mythic | 1 game in 6–14 |
  | Mythic | 1 game in 45–90 |
  | Mythic/X-Mythic | 1 game in 75–125 |
  | X-Mythic | 1 game in 125–170 (Claude's) |

- **For the balancer:** the spine's two 4★ raises a run (D-0950) now sit at the Legendary end.
- **Still open:** X-Mythic's count.
