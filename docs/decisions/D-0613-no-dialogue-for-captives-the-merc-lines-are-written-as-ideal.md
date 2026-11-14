---
id: D-0613
title: No dialogue for captives; the merc lines are written as ideals first, then the prompt is fitted to them
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-14
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0215]              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0594, D-0598 and D-0610 gave units a greeting on the just-met card and a line to the leader on the unit card, captives included (a captive's lines were defiant, pleading or sullen). The second sample round (the quest-dialogue build's sample sheet, shown as an artifact) had each greeting give the unit's name and what it is good at. The designer, 2026-11-14, on that round, verbatim:

> (1) captive ones are completely wrong. i think just dont have dialogues for captives. (2) merc some are kinda weird, like "it wont save us" and the like. can you ask opus to generate the ideal dialogues first in the artifact then ill review, once we get the ideal we can figure out the prompt (or rather you)

## Decision

(designer) **Captives have no dialogue. For mercs: Opus writes the ideal dialogues first, shown in the artifact for the designer's review; once the ideal is agreed, Claude fits the prompt to it.**

Claude's build and reading, the designer may overrule:

- **No dialogue for captives:** a captive (just met, penned, or a thrall) shows no greeting and no card line in either UI; the recruit AI call asks for neither for a captive; the captive stock tables are deleted. A captive appears in no other dialogue already.
- **Ideal first:** an Opus writer hand-writes the target lines (the greeting and the card line) for the sample recruits and for each personality trait, to the designer's direction so far: a gacha-style one-liner that clarifies (the name, what the unit is good at), spoken to the leader, the personality as colour that never undercuts the pitch (no doom, no "it won't save us"). The designer marks them in the artifact. No prompt work until then.
- **Then the prompt:** Claude fits the recruit prompt (and the stock tables and the dealt examples, which the agreed ideal lines become) so the stand-in's output matches the ideal, shown as one more round. Until then the merged greeting prompt stays as it is.

## Consequences

- The captive change is small and UI-and-prompt only; it lands at once.
- The same ideal-first step is the way to settle the quest and end-of-week dialogue tone later if the designer wants it.
