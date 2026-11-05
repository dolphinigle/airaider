---
id: D-0371
title: Make requests optional weekly small quests with mixed rewards and research positive and negative events
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0370]
superseded-by: D-0372
evidence: []
sources: []
---

## Context

Designer, verbatim:

> types: goods order, mercenary/captive service, captive buyer. then pls invsetigate rimworld quests and get more ideas then propose. each should just be one week long. yes optional. some are instant (eg goods request), some requies a week. should be integrated with quest ui (quest is "big" once per week, these are like smaller quests). rewards should be gold, goods, tickets, etc. events should be both good and bad, agn check rimworld for inspiration. in fact u should list all riwrod quest/event types in a research document so we can come back to it. main ui after.

## Decision

Requests have three explicit families: goods orders, mercenary/captive services and captive buyers. Each offer is for the current week only and participation is optional. Some resolve instantly, such as stock delivery or captive sale; others occupy the week, such as services. The earlier 2–4-week offer/deadline proposal is withdrawn.

Integrate these smaller quests with the existing big quest UI. There is still one big quest per week; small requests are additional competing opportunities. Rewards include gold, goods and tickets, rather than gold-only requests. Events independently include good and bad outcomes. First research RimWorld's quests/events, save a reusable catalogue of its documented types, obtain further ideas and propose the design. Main assignment UI mock follows this research/design discussion.

Retain the separate request system unlocked by a new building, independent events, engine-led AI-written split, primary merc assignment/forecast direction and meaningful goal/reward-sink balancing requirements from D-0370 and D-0369. Building name/research placement, exact mechanics, additional families, reward budgets, event severity and spawn counts remain proposals. Negative events do not by themselves specify a colony-raid or permanent-loss system.

## Consequences

E-0082 records the authorized research; docs/reference/rimworld-quests-events.md is the reusable catalogue, with DLC/source gaps explicitly marked. D-0368 is the mutable updated game proposal. UI/code/prompt/balance work waits until the requested research/proposal is presented and reviewed. No paid AI calls or game simulations required for this task.
