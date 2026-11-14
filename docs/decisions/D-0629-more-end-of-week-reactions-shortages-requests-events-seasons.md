---
id: D-0629
title: More end-of-week reactions: shortages, requests, events, seasons, named Prestige standings, and up to six speakers on a big occasion
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

At the end of the week two to four mercs each say one line about the week's most notable thing (D-0320, D-0600, D-0607). The list today, most notable first: a death, a leaving, a level-up, a level-up held by Morale, an injury, a Prestige rung, a find, a rich quest, a skill up, the quest's result, a newcomer, a building, a need gone short, a big Morale swing, then the plain weeks (a lesson, a loan, the Infirmary, no Job, work). The designer read that list, 2026-11-14, verbatim:

> add: (1) shortage of resource x. (2) request completed. (3) commenting on the event that happened that week (eg bad harvest, etc). (4) commenting on season (eg winter, end of winter, etc) (low priority?). (5) for prestige one do comment on WHAT prestige tier it is up. if its unnamed you should name them. so the reaction should vary from low to high. (6) for some such as prestige, can be several of them that comments. for big occasions liek that, can have up to 5-6 instead of 3 mercs that cmoments. the dialogues can be a convo too eg one mentioning another.

> otherwise its pretty good

## Decision

(designer) **Mercs also react to: (1) a shortage of a resource; (2) a completed request; (3) the week's event (a bad harvest and the like); (4) the season (winter, the end of winter), low priority; (5) a Prestige step by WHAT standing it is, named if unnamed, the reaction varying from low to high; (6) on a big occasion such as Prestige, up to five or six mercs comment instead of three, and the lines can be a conversation, one mentioning another.**

Claude's build, the designer may overrule:

- **Shortage** (rank beside "went without"): a good the base needed ran out this week (a consumed good at nothing, or a building halted for want of its input): "the company ran out of <good>"; anyone may speak, a worker of the halted building first.
- **Request completed** (rank beside the quest's result): "the company finished a request for <who asked>"; anyone.
- **The week's event** (rank above a skill up): the event's own name and one plain line of what it did, good or bad; anyone.
- **The season** (rank just above the plain weeks, so it is only ever the third voice): only in the week a season starts or its last week ("winter has come", "winter is ending").
- **Prestige standings.** The ladder's rungs are numbers; they get names in bands, lowest to highest (one table, `P.prestige.standings`, rung count → name): Nobodies; A Name in the Village; Known in the Valley; Talk of the Town; A Respected Company; A Famed Company; Renowned Across the Realm; Feared and Honoured; Legends; Living Legends. The Prestige screen and the rung popup show the standing's name. The note says the standing and how high it is in words (one of the lowest, middling, high, among the highest), and whether this rung is a small step within it or a NEW standing.
- **Big occasions:** a death and a new Prestige standing (not every rung). Up to `P.ai.bigSpeakers` (5) mercs speak of the same thing that week (the rule "a kind is spoken of once" is lifted for it), in order, and the report prompt says they are talking together: a later one may answer or name an earlier one. The other notes then share what room is left (at most six bubbles in all, held mercs included).
- All of it is flavor (D-0467): no rule reads a note. The prompt stays simple (the report prompt already takes "what each speaker reacts to" as one line each; these are new lines, not new instructions, apart from the one clause for a shared topic). Stock lines for each new kind with the AI off, plain (D-0621). No "ticket" in any of it.

## Consequences

- The report can be longer on a big week (up to six bubbles); ordinary weeks are unchanged.
- The standings' names and bands are numbers and words in one table, tuned in play.
