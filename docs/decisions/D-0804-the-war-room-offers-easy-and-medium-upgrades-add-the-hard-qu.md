---
id: D-0804
title: The War Room offers easy and medium; upgrades add the hard quest and a standing nightmare quest
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The War Room (a starting building) offers three quests every week from week 1: easy, medium, hard (D-0305), all gone at the week's end. Its upgrades raise the odds of a richer quest (the star) and open reward targeting; none changes how many quests are offered (quests.md checklist 9). The designer, 2026-11-16, the day of "clicking stuff to unlock features is fun" (D-0799), verbatim:

> war room should behave like this: initialy only two quests foffered per week (easy, medium). an upgrade (T1?) adds a third, hard one. another upgrade (T3? T4?) adds a nightmare difficulty, very hard, that doesnt expire per week and only gets rerolled once you do it or after 4 weeks (so you can semi plan for it)

## Decision

The designer's: two quests a week at first (easy, medium); an upgrade adds the hard one; a later upgrade adds a nightmare quest, very hard, that stays on the board across weeks and is replaced only once it is done or after 4 weeks, so the player can plan for it.

The fitting is Claude's; every number and both tiers are the balancer's:

1. **As built the board is easy and medium.**
2. **"Hard quests", a tier-1 War Room upgrade** at the tier-1 upgrade price: each week's board also holds the hard quest, as today.
3. **"Nightmare quests", a War Room upgrade at tier 3** (the designer: "T3? T4?"; the balancer moves it if tier 3 comes too early): a fourth card of a new difficulty, **nightmare**, with its own enemy budget `P.quest.enemyBudget.nightmare` (start 3.3 against hard's 2.75) and its pay from the same budget formula as every quest, so it is the richest card. Its shape (fights, checks) is the hard quest's.
4. **The nightmare quest stands.** It is dealt once, with its foes, checks, twists and rewards fixed and shown, and stays on the board week after week. It is replaced by a new one the week after it is **won**, or when it has stood `P.quest.nightmareWeeks` (4) weeks; the card writes how many weeks it has left. Claude's reading of "once you do it": a failed attempt leaves it standing with its clock running, so the player can prepare and go again; a win clears it. Its level is the world level of the week it was dealt and does not move; the week-skipped easing (D-0750) does not touch it.
5. **One squad a week, as now**: the nightmare is one more choice on the board, not a second outing.
6. **The preload** (D-0720): a standing nightmare is carried into the prepared week unchanged; a new one is dealt and its card written in the prepared week like the others.
7. **Both UIs** show the locked hard and nightmare places on the board with the upgrade that opens each (written, not hover-only). **The auto-player** buys Hard quests early and Nightmare quests when it can, and its chooser weighs the nightmare like any card.

## Consequences

- Quests.md checklist 9 ("War Room output never changes the number of quests offered") becomes: output never does, the two upgrades do. D-0507's unbuilt "a 4th card at Tier 3" is this card.
- Early weeks have no hard quest until the first upgrade: quest gold, hard's shown odds, deaths and the trap seeds move; the balancer re-reads them (its hard-odds line waits for this build).
- The dice order changes (two quests dealt early): the reference run is re-based; a new game is needed.
- Touches `v5/src/engine/quest/board.ts` (DIFFS, makeBoard), `params.ts`, the ledger source (the two upgrade nodes), `engine/week` (the board's turn-over, prep), both quest board screens, `v5/src/cli/policy.ts`, `bench.ts` (won by difficulty gains nightmare), `docs/design/quests.md`, `balance.md`, `preload.md`.

## Options considered

- Re-roll the nightmare after any attempt: reads "once you do it" literally, but a failed try that also takes the quest away removes the planning the designer asks for.
- A nightmare at the current world level each week: then it is only a harder weekly card and cannot be planned for.
