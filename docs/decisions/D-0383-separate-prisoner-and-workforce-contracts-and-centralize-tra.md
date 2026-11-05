---
id: D-0383
title: Separate prisoner and workforce contracts and centralize training and acquisition preferences
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0374, D-0381]
superseded-by: D-0385
evidence: []
sources: []
---

## Context

Designer, verbatim:

> captive loans / competitions hsould separate btween captive / held captive. i suggest givng them different names, e.g., prisoner and captive? or suggest names. yes agree with your suggestion about captive "flowchart". special training agree, its goal really is for those "captive requests". the training pit should be modified yea. alternatively, we should just rework trianing entirely into its own menu, like monster rancher style. the pursue i think should just be a checklist on the war room / quest board thing about what youd like to get, similar to the "reward preference checklit" in rimworld. if we expand captive system like this, probbly separate rquests between captive reuqets and other requests.  agree for commissions. ok this is a big new feature so plan this then propose

## Decision

Accept the acquire → prepare → fulfil / convert-to-workforce direction. Person order goals should be trainable skill-level requirements, with talent affecting growth; harder offers can still combine two skill/trait conditions. This supersedes D-0374's talent-star minimum as the default person-order qualification. Relic/material quality stars remain relevant to those objects.

**Distinguish held captives and workforce captives, including their loan/competition offers.** They need distinct player-facing names; exact naming is proposed in D-0384. The non-working-only restriction applies to held-person buyer/preparation orders, not a blanket ban on workforce captive loans/competitions. Every personnel offer must make its source pool clear. Separate the held-person request area from other requests; exact tabs/counts/unlock details remain proposed.

Held-only special training such as Docile is accepted for preparation/value in the corresponding orders. The Training Pit must support the new preparation flow. A unified Monster Rancher-inspired Training menu is an alternative to plan/recommend, not implicitly approval of every proposed program, timer or UI detail.

Replace a per-order Pursue action with **persistent reward/acquisition preferences on the War Room / quest board**, like the referenced reward-preference checklist. Exact preference/guarantee semantics, available filters and unlock timing remain for D-0384 review. The preferences serve the player's chosen goal, not a hidden AI-generated acquisition agenda.

Commission revision accepted: normal forge costs/outcomes, finished gear checked against the order, unsuitable finished gear retained for another order or own roster. Client stock can be unassigned until delivered or assigned/bound; already bound equipment remains with its owner and each material forges once. No unrestricted gear-sale feature implied.

Keep D-0381's required result flavor in the same existing end-of-week batch, and AI-authored client motivation under engine-owned mechanical terms. Six saved base request families remain; captive loan/competition pool variants do not require a new independent game system. Names, menu, capacity, training rate, deadlines and weighting await the consolidated plan.

## Consequences

D-0384 replaces D-0382 as the current big-feature proposal, informed by E-0085's narrow reference research. Existing code is unchanged: T2 target kinds/goods but no person filters; Pit captive character XP but no chosen skill; all current captive workers need cells. Preserve existing saves as workforce when later implementing new roles. No gameplay code, model/API calls or balance changes now. Events/main UI mock still follow this feature's design discussion, then agreed implementation/fast balance/playtest. Factions remain after v5; rejected types remain rejected.
