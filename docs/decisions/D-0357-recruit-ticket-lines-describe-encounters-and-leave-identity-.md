---
id: D-0357
title: Ticket lines describe quest-specific discovery without repeating the subject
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

## Revised proposal — awaiting designer review

The ticket prefix already identifies its kind. Start its short quest-specific line with a discovery/encounter verb, leaving the subject implicit. Describe where/how the person or item was found, met, captured or recovered. Leave profession and item identity for the reveal; fit the ticket’s kind.

Examples:

- Recruit: “Found locked in one of the fort’s cells.”
- Recruit: “Met sheltering among the ruins.”
- Captive: “Captured while defending the fort.”
- Material: “Found in a chest beneath the watchtower.”
- Material: “Recovered from the raiders’ supply wagon.”

The earlier generic joining/work/traveler samples were rejected for lacking quest context. The later subject-noun samples (“A prisoner…”, “A fighter…”, “Someone…”) are replaced by these verb-led fragments.

No runtime prompt or ticket code changed. Agree on the revised samples before prompt tuning, then render/audit every touched prompt variant as required by AGENTS.md.
