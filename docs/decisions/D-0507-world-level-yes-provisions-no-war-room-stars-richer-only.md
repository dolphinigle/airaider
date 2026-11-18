---
id: D-0507
title: A world level the squad does not set (yes), provisions (no), War Room stars richer only with a later 4th card
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-10
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

The Fable pressure design ([design/pressure-design-2026-11-10.md](../reference/pressure-design-2026-11-10.md)) put five rules to the designer, whose goal is "like in RimWorld and Song of Syx the player is never really comfortable, there is always things to do". The designer first steered (2026-11-10): "the morale thing seems to be a balancing thing? same with goods needs?" (so Morale slack and met goods needs are tuned with numbers first). Then answered, verbatim:

> world level sounds good. provisions sounds annoying, really annoying for players to keep track of. We already have the requests system for this dot we? (3) i dont understand just decide yourself. just rmb to keep game fun

## Decision

1. **World level: yes (designer).** The quest board's level follows the base's progress (Prestige rungs paid, Fable's sketch: rungs ÷ 2.5, clamped to the squad's fighting level ± 4), not the strongest squad's level; cards at world −1, world, world +1. Replaces quests.md "Quest level follows the strongest squad's fighting level". The mock (a replay of the bench's quest diag) comes before the engine; the sizes are the balancer's.
2. **Provisions: no (designer).** A quest costs no goods up front; no kit to track. Rejected as a chore. The goods-sink role is already filled by the Contracts Office's Supply requests (requests.md) and the needs.
3. **War Room stars (the designer: "(3) ... just decide yourself", Claude's call, `decided-by` for this item: claude):** a star makes a card richer only (`starFoeFactor` to 1.0, `budgetPerStar` stays), so a quest spec is never punished for starring; and the War Room adds a 4th board card at Tier 3 (not Tier 2: Fable's paper-sim shows Tier 2 is already strong; the bench settles 2 or 3). Fun first: a bigger board is more to choose from, not another chore.

## Consequences

Quests, balance and the board change: a new build task after the WP refactor ([pressure design](../reference/pressure-design-2026-11-10.md) section E steps 5 and 10). Quest odds stop being flat at 84 to 93% across the game; the first draft of the formula is Fable's, the replay mock decides its size.
