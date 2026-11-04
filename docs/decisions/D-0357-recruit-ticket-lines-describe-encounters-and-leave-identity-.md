---
id: D-0357
title: Recruit ticket lines describe how someone was found in the quest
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

## Revised proposal — awaiting designer review

Use the quest’s location and events to describe how the person was found. The line establishes their discovery or capture, leaving their former profession and individual identity for the reveal. Respect the ticket’s recruit/captive kind.

Examples:

- Fort quest, recruit: “A prisoner found in one of the fort’s cells.”
- Fort quest, captive: “A fighter captured while defending the fort.”
- Bandit camp quest, recruit: “Someone freed from the bandits’ cages.”
- Road ambush quest, captive: “An attacker taken prisoner after the ambush.”

The earlier “asks to join / hoping for work / traveler hails you” samples were rejected for lacking quest context. Do not use them as runtime targets.

No runtime prompt or ticket code changed. Agree on the revised samples before prompt tuning, then render/audit every touched prompt variant as required by AGENTS.md.
