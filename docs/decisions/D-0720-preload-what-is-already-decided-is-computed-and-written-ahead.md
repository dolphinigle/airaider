---
id: D-0720
title: Preload: what is already decided is computed and written ahead, behind the scenes
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

In v5 a quest is generated first and the AI fills it afterwards, so the player can see a quest's odds move once the AI's answer lands; a recruit ticket is rolled, and its AI text asked for, only when the player clicks to roll it. The designer, 2026-11-15, verbatim, in order:

- "right now when the quest are generated before the ai prefill them, the odds can change. so i think u should create the quests when the end week is clicked so it becomes ready when the week start or something? basically "precompute" stuffs? thats because the thing yo watch at end of week are all predetermined so you can just start doing start of week stuffs, correct?"
- "including rolling the tickets, it should be done behind the scenes too"
- "not when the player lcicks rolls"
- "this rule of "preloading" should be recorded for when we later decide to make the real, non prototype version. i think v5 will be the last prototype"
- "us hould implement the preload thing in v5."
- "but when we do the real thing we should redo the design from scratch is what i meant, so its fundamentally there isnteda of "patched on""

## Decision

**The preload rule (a rule for the real game, not only this prototype):** whatever is already decided is computed and written ahead of time, behind the scenes, so that when the player reaches it, it is ready and it does not change.

- The moment the player ends the week, everything the next week will show is fixed by what is already known: the game uses the time the player spends watching the end of the week (the quest, the report) to prepare the start of the next week: next week's quests with their AI text and every fact the AI picks, and the like.
- A recruit ticket's roll is prepared the same way: the recruit and its AI text exist before the player clicks; the click reveals, it does not start the work.
- A number the player has seen (a quest's odds) never changes because a late answer arrived. A thing is shown only when it is complete.

**It is built in v5 now** (the designer's fifth line), not left for the real version. How v5 builds this (what can be prepared at End week, what the AI may still decide, the order of the dice) is Claude's, recorded separately once the current code has been read.

**The designer also said v5 will probably be the last prototype.** For the real game the design is redone from scratch with this rule as a foundation: the week's order, the dice and the AI calls are laid out around preparing ahead from the first day, not patched on afterwards. In v5 it is fitted onto the prototype as it stands; that is accepted for a prototype and is not the model for the real one.

## Consequences

- The quest board, the Inn's tickets and any other AI-filled content move from "ask on open / on click" to "prepared at End week".
- Anything the AI decides that changes a game fact must be settled before the player can see the thing it belongs to.
- Kept in memory (`preload-rule`) so it is carried into the real version's design.
