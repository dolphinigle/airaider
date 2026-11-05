---
id: D-0368
title: Make weekly situations change planning choices and surface them on the planning screen
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

D-0367 asks to discuss weekly decisions and supporting UI before coding the already authorized Prestige ladder. Current Board.tsx presents quests and squad first, then confirms into Base; the weekly situation should inform both quest and home choices before commitment.

Findings cross-check: E-0002 supports choice before rolls and options that depend on the roster; E-0027's relic sell/Comfort/Prestige alternatives support trading between different needs. E-0001/E-0002 warn that unshaped resolution is flat. These are prior findings, not new experiments or proof this proposal will be fun.

## Proposal

Start small: one weekly situation, known before the player commits their squad. Some weeks offer a request with two or three responses; others change the value of existing home assignments. Situations should make a different plan attractive, with visible costs/benefits, rather than act as automatic gifts or obligatory popups. Declining a request is valid. Select situations relevant to the current base/roster. Reuse skills, stock, jobs and weekly rewards; engine-owned authored content works with AI off. Exact rates and numbers belong to balancing.

Three concrete shapes for the designer's read:

| Situation | Decision |
|---|---|
| Town festival | Lend a merc with Performance for gold, lend one with Leadership for temporary Prestige, or keep everyone available. A loaned merc is away from home work and the quest for that week. |
| Timber order | Deliver wood for a quoted gold payment, or keep it for construction. The order is an event-specific sale, not a change to ordinary goods selling. |
| Good timber | Work Yard wood output is boosted this week. Choose whether to move a useful merc there, keep their normal job, or send them on the quest. No separate response popup is needed: assignment is the decision. |

The loan/reservation mechanic and event-specific goods delivery are proposed rules, not existing functionality. Prestige from an event is explicitly temporary held contribution for that week, not cumulative points or permanently free Prestige. Gate situations by relevant facilities/eligible roster so the opening does not show unusable festivals or timber boosts for absent production. A small authored initial pool, roughly six situations across these shapes, is sufficient to playtest; no AI generator or large event framework proposed.

## Planning UI proposal

Evolve the current Quest board into a weekly planning screen: top Prestige/next reward, then a prominent weekly situation card with concrete choices/costs; quests and squad remain visible; alongside them a compact home-team summary with direct assignment controls/links and the resulting forecast. Keep these decisions revisitable before End week. Avoid making the situation a popup encountered after selecting the squad.

On desktop, use available width to show quests/squad and home assignments together. Full Base/Jobs/Stock screens remain available for detail. Existing Stock forecast remains the detailed source; the overview repeats only the consequence needed for the current decision. The actual CLI must expose the same situation, responses, reserved mercs and forecast before commitment.

This requires revisiting the board→base confirmation flow, not merely adding a random-event message to the report. Exact screen composition and engine state are implementation work after design approval. Opening story and contextual hint systems remain deferred.

## Status and next step

Unreviewed proposal. Present these three examples and UI direction, then stop. Do not implement event mechanics or start balance yet. The Prestige ladder is authorized with balancer-owned numerical values under D-0367; the old irregular ladder is withdrawn as a design target.
