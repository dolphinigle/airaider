---
id: D-0364
title: Show Prestige milestones with an opening motivation and contextual needs guidance
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: [D-0362]
superseded-by:
evidence: []
sources: []
---

## Context

D-0363 accepts Prestige as the opening aspiration, needs-driven improvements and the order: propose new features, implement the agreed slice, fast balancing, designer playtest. Designer resumes, verbatim:

> compacted. go

This is the requested NEW FEATURES proposal. It replaces the earlier mixed D-0362 feature/balance draft; accepted D-0363 remains authoritative. Removing blanket building Prestige is already agreed and does not need asking again. Its execution, numerical Morale gates and fight tuning remain in the subsequent balance stage.

Cross-check findings: E-0028 supports Prestige providing steady near-term goals; E-0026 supports actionable needs information making improvements understandable. The proposal exposes those needs rather than prescribing a building sequence. Rewards use the existing recruit/material/relic ticket system, without a second currency or new AI-generation artifact.

## Proposed feature 1 — persistent Prestige milestone/reward strip

Show the current next Prestige milestone at the top from the first week, including before Library exists. Prestige itself remains the visible target. Display current held progress, the next threshold and its reward, with a useful route to Prestige sources/options.

Illustrative layout (5 is not an approved balance value):

```
PRESTIGE  0 / 5     Next reward: 3★ Recruit
```

On the first actual week-end recount that reaches a milestone, grant its reward once through the existing ticket/stock system, announce it in that week's result and advance the strip to the next milestone. A later Prestige dip never reissues an old reward or removes it. Record reached milestones in the save. Research still reserves held Prestige normally; milestone progress is not a spendable resource.

Use a small tunable initial ladder of milestones, not a broad achievement framework. The first reward is proposed as the earlier 3-star recruit ticket; later thresholds/rewards are set during fast balancing using existing reward kinds. UI/CLI can expose the ladder and completed rewards through the same strip's detail view without adding a separate major screen.

## Proposed feature 2 — short opening motivation

One brief opening panel establishes why the player wants Prestige, then hands control to the player with that goal already visible. No extra model call or new art is needed.

Proposed opening line:

> The guild will recommend a recruit once your company has earned some standing.

The goal/reward strip makes the promise concrete. Library can appear in the available ways to gain Prestige, but it does not become the headline objective or a compulsory tutorial checklist. New games see the panel once; old games retain their progress and can use the milestone strip without a forced restart.

## Proposed feature 3 — contextual needs/pressure hints

Beneath the persistent Prestige target, show at most one concise actionable hint when a real bottleneck matters. It explains the need and links to the relevant existing menu/options; it is not another reward checklist or a fixed construction order.

Examples of the intended behavior:

- No Prestige production: explain that a staffed Prestige source is needed; Library is an available early answer. Link to sources/building options.
- A merc has enough XP but cannot level: name the Morale shortfall and link to Needs, where food/housing/service contributions explain useful improvements. Do not imply Farm alone serves food when the actual chain also needs the relevant service.
- Staffing runs out when the player wants another active Job: explain that there are no idle workers and point to recruitment or reassignment. A milestone recruit can naturally become useful here. Empty optional slots alone should not become nags.

The headline goal remains Prestige while these explanations adapt to the player's situation. Existing hard-coded “Build Library next” guidance should be reframed as help toward that Prestige goal.

## Scope and follow-through

Ship this small feature slice in GUI and actual CLI, using one engine and saved milestone state. Reuse existing menus/rewards and authored text. No request-board system, random weekly events, general achievement engine or paid AI calls in this slice. Those recorded future ideas remain deferred.

After the designer reviews the features, implement the agreed slice and then do the already staged fast balance pass: remove free standing-building Prestige, tune Library/research/milestone values and Morale gates, restore quest difficulty spread, study Loop Hero and shorten normal fights through fewer readable actions while bosses can remain longer. Then return to designer playtesting. Do not start a 240-week sweep.

## Status

Proposal only. No feature code, numerical tuning, browser research, simulations, tests or model calls started. The next action is the designer's read of these feature details.
