---
id: D-0367
title: Build the Prestige ladder with balancer-owned numbers and discuss weekly decisions first
status: accepted
date: 2026-11-05
decided-by: designer
supersedes: [D-0365]
superseded-by:
evidence: []
sources: []
---

## Context

Designer, verbatim:

> i think u should let balancer decide 8/12/16 rewards. those feels really weird. also 5-8-12 is weird? shouldnt it be like 4-8-12? -- but yea i think just code the ladder, then let balancer fix it after. before u do it, i think we should also talk about the random weekly event thing, i think some kind of decision making is needed so that player has something to decide between weeks instead of current where its just "who to send on quest" then leve everything. the ui also need work to suport this.

## Decision

The designer authorizes coding the Prestige ladder, with thresholds and small reward quantities owned by the subsequent fast balance pass. The irregular numerical draft is not approved; 4–8–12 is an illustration of more regular spacing, not a fixed ruling. Preserve D-0366's first 3★ recruit attraction, early reward cadence, mixed stock rewards and captive tickets instead of material tickets.

Before implementing, discuss random weekly events and the supporting planning UI. The aim is a consequential decision between weeks beyond selecting the quest squad and leaving assignments unchanged. This reopens FT-003 for active design discussion; it does not approve a particular event system or all deferred request-board work.

Retain D-0365's other scope limits: opening story and contextual need-hint systems remain after v5. Prestige is the visible aspiration. General achievement integration remains open, with the standing recommendation to keep broad achievements after v5. This decision supersedes D-0365's requirement to settle concrete ladder values before coding; it does not restore the deferred story/hint features.

## Consequences

Next deliverable is a short weekly-event and planning-UI proposal, then stop for the designer's read. No code, tests, event rolls, balance sweeps or model calls are needed to make that proposal. After event discussion, implement the agreed feature scope in GUI and actual CLI, then fast balance, then designer playtest. Combat pacing research and other balance tasks remain in that later stage.
