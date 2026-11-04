---
id: D-0357
title: Ticket lines naturally describe how Unknowns turn up in the quest
status: proposed
date: 2026-11-04
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

Initial designer feedback, verbatim:

> the recruit texts shouldnt be too detailed in the tickets, e.g., tickets i see things like "a scarred miner from the tool shed" will force bg to be laborer isnt it? pls propose what do you think is a good text for it

Correction after the generic recruitment-pitch samples, verbatim:

> no. it should be related to the quest. for example, a captive found in one of the cells, a captured fighter, etc

The engine rolls background separately, so ticket text does not mechanically force Laborer; prose can still promise an identity the reveal contradicts. Current recruit prompt does not consume the request’s `found` field.

Latest refinement, verbatim:

> found or met. same for materials. also skip the noun?

Further designer clarification, verbatim:

> dont force it though? the prompt should be natural

## Revised proposal — awaiting designer review

Use a short instruction that guides the content while leaving the wording flexible:

> Write a brief, natural line about how each person or item turns up during this quest. Their identity comes with the reveal.

Quest context and discovery are the intended meaning. Earlier found/met/captured fragments illustrate that meaning; they are not required opening words, a grammar template or a noun-removal rule. The ticket prefix already supplies the kind, so repeating a subject is often unnecessary, but natural phrasing takes precedence.

Illustrations discussed:

- Recruit: “Found locked in one of the fort’s cells.”
- Recruit: “Met sheltering among the ruins.”
- Captive: “Captured while defending the fort.”
- Material: “Found in a chest beneath the watchtower.”
- Material: “Recovered from the raiders’ supply wagon.”

The generic joining/work/traveler samples were rejected for lacking quest context. Avoid turning the later preferred samples into a mandatory sentence pattern; this is a direction for short, cheap-model prompts, not another list of restrictions.

No runtime prompt or ticket code changed. If the designer accepts this direction for implementation, merge it into the relevant existing instruction, render/audit every touched prompt variant, and show a few actual examples before judging the result.
