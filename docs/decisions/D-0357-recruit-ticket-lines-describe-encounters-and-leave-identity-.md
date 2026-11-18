---
id: D-0357
title: Ticket lines naturally describe how Unknowns turn up in the quest
status: rejected
date: 2026-11-18
decided-by: designer
supersedes: []
superseded-by:
evidence: [E-0073]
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

Latest designer request, verbatim:

> examples are kinda bad for ai because they tend to copy it. can you try to find a prmopt that generates those things without examples

## Designer review — selected lab wording rejected

Latest feedback, verbatim:

> thats terrible? its like irrelevant tot he quest? tell me whats the quest ai generation sequence is like.

E-0073’s selected E is **not approved**. It withheld identities but largely named scenery instead of explaining how the discovery follows from the quest. The lab’s initial “fits quest” criterion was too weak: shared setting alone is not meaningful quest relevance. Keep the experiment as evidence of that failure, not a runtime recommendation.

## Current status

No replacement prompt approved or implemented. Retain the intent: natural, example-free ticket notes for people and materials that explain their encounter/discovery in the actual quest, with identities revealed later.

Current sequence, traced in code: engine skeleton/rewards → one quest-card AI call (picks, foe/boss names, title, one-line hook, ticket lines) → validation/application → separate departure/run call (title/hook, foe names, node kinds/check skills) → engine reveal roll and another reveal AI call. The run call does not receive ticket text or its node linkage, and the recruit prompt does not consume `found` despite its request carrying it. There is no established discovery scene carried across these calls.

Designer also requested a dialogue/speech-pattern sample pass before runtime changes (D-0358). Address these connections while designing that direction; do not assume that merely removing identity words solves the ticket requirement.

## Closed (2026-11-18)

Closed in the records cleanup the designer approved (2026-11-18, "the rest sure"): left open since 2026-11-04 (D-0390, D-0404 deferred it); ticket lines follow the accepted ui-ai.md rules.
