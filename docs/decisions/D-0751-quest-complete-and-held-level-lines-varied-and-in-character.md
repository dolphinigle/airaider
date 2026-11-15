---
id: D-0751
title: Quest-complete and held-level lines: varied and in character
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-15
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Two kinds of merc lines read badly in play. The designer, 2026-11-16, verbatim, in order:

On the line a merc says when the quest is done:
- "the "quest complete" merc should, like event, comment appropriately, e.g., comment on quest for close victories, victory with injury, victory with someone almost dying, victory because someone does most of the damage, etc. it should vary, or commenting on the boss, etc."
- "alwyas commenting on reward is boring, make it more varied is what im sayign"

On the end-of-week line of a merc whose level is held by Morale:
- "the end of week dialogue of "not leveling due to morale" is weird, keeps saying "Morale low not yet". who says that??? make it more in character."
- "for example, "i cant get stronger without more food" etc"
- "is better"

## Decision

1. **The quest-complete line comments on what happened in the quest,** and what it comments on varies: a close win, a win with an injury, someone nearly dying, one merc doing most of the damage, the boss, an easy sweep, and only sometimes the reward. The engine deals the topic from the fight's own facts (variety comes from what is dealt, never from asking the model to vary); the line stays plain (D-0620, D-0621).
2. **A merc held by Morale says what it lacks, in its own voice:** the line is about the need that is holding it (food, drink, a wash, clean clothes, medicine, something to do), as in "I can't get stronger without more food". It never says the game's words ("Morale low", "not yet").

## Consequences

- The engine passes the cause to the line (the biggest unmet or missing Morale source of that merc), for the stock line and the AI's line alike.
- Sample rounds use the Claude stand-in; the designer judges the tone from samples.
