---
id: D-0357
title: Ticket lines naturally describe how Unknowns turn up in the quest
status: proposed
date: 2026-11-04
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

## Tested proposal — awaiting designer review

E-0073 tested five example-free versions through the full quest-card call, four quest contexts each. Selected E’s field instruction:

> drops: the text after each unopened ticket's kind label: how or where the squad encounters the find in this quest, under ten words each. The find itself is revealed later. Labels in order: recruit, captive, material, relic.

The final list is actual input kinds/count/order, supplied by the engine. It is not an output sample. The prompt supplies no discovery-line examples, fixed starting verbs, noun bans or sentence template.

E produced 16 discovery lines with the find’s identity unspecified. Actual outputs include “In a raider cage”, “Under the fort steps”, and “Caged beneath the burned roots”. These are lab results for review, not examples to insert into the prompt. Some results are thin/odd; the full comparison and all failures remain in E-0073.

The preceding abstract/longer instructions often still named professions and item types. Clarifying the field’s display purpose was more promising in this small test. Its whole-quest lab also removes the existing voice and foe output examples; adding those back would be a different prompt requiring verification.

**Runtime remains unchanged.** Await the designer’s review before applying this proposal. Replace/merge the old drop-field wording rather than piling on more rules, then render/audit all exact runtime variants.
