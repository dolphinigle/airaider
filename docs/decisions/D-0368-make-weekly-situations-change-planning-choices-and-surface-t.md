---
id: D-0368
title: Main weekly assignment UI and separate versus unified event/request proposals
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context

D-0367 asks for weekly decisions/UI discussion before implementing the authorized Prestige ladder. D-0369 requires engine-led AI-written situations and a main drag-and-drop assignment screen with forecast; propose first, then compare two UI mocks. Current Board.tsx confirms a quest squad before entering Base, separating the choices we want the player to weigh together.

Findings cross-check: E-0002 supports choice before rolls and roster-dependent event options; E-0027's relic uses demonstrate tradeoffs. E-0028 links useful gold to buying bulk goods; E-0026/E-0027 show gold piling without wanted purchases. E-0013 C/C2 and E-0014 warn that raising recovery prices or offering unwanted merchant stock does not create desire. E-0044 warns against making gold buy everything. These are prior findings, not new research or results for this proposal.

## Shared engine and AI split

Engine selects situation templates/deals appropriate to progression and fixes duration, eligible skills/traits, assignments, costs, effects, reward budgets and any odds. AI writes the title, setup and response/request flavor from those dealt facts. Mechanical labels/numbers remain engine-rendered. Use the established fallback and validation behavior with AI off. One generation per situation artifact; no rewrite or judge calls. No prompt designed or model called in this proposal. The earlier suggestion of a fully authored prose pool is withdrawn: author mechanical templates; AI writes the presentation.

## Shared primary UI

The weekly planning screen is the main workspace, centered on a base board with readable building cards and visible job slots. Use large merc splash portraits. Drag mercs between home slots, the chosen quest's squad slots and staff-request slots. A merc can serve only one weekly commitment. Temporary quest/request assignments preserve their standing home job and visibly mark its vacancy. Click-to-assign is available alongside dragging. Show skill suitability and output change while considering an assignment. Exact swap/invalid-drop handling is implementation detail for the mock.

Layout proposal: Prestige/next reward and stocks across the top; base/building assignment board occupies most of the width; quests and weekly opportunities share a side area; an accessible roster/idle tray and sticky forecast sit below. Full building, stock and merc screens remain detail views. No separate confirm-squad step should lock the player out of comparing home and away options before End week.

Forecast shows projected gold after income/wages/committed costs, key goods made/used/after, Prestige and relevant Morale/level-cap changes. Show the effect of moving a merc before committing. Home/contract amounts and uncertain quest rewards must remain distinguishable. The forecast is part of this screen; Stock remains the detailed breakdown. CLI must expose the same assignment/commitment/preview choices in the eventual game implementation.

## Variant A — separate requests and weekly event

A visible weekly condition changes home/quest economics. Alongside it, a small request board (initial mock around 1–3 offers) provides staff services or deliveries. Staff requests have slots accepting relevant mercs; delivery requests reserve required stock. Offers can expire and are optional. Example: a good timber week makes wood work attractive while a birthday client seeks a Performance merc and a delivery buyer seeks wood. The player divides scarce merc time and goods among home growth, requests and the quest.

Benefit: multiple competing uses for the roster even when the weekly event is a simple production condition. Cost: more content and competing UI space. Do not assume every visible offer can be fulfilled.

## Variant B — unified weekly event with optional requests

One weekly situation contains its effects and any responses/assignment offers in the same card. A festival can include a paid performer slot and a supply order; a timber condition can simply alter wood production. No independent request board or unrelated offers. Same assignment and forecast rules as A.

Benefit: compact presentation and coherent weekly context. Cost: fewer independent opportunities; some weeks may produce less of a planning decision. Do not force every event into a request or every week into a popup.

## Role and reward proposal

Requests coexist with the one weekly quest. Staff assigned to a request cannot quest or work at home; another squad can still take the quest. A player may skip the quest to take advantage of home work/requests, as the existing loop already allows home weeks. Requests are optional uses for the roster, not a second combat quest or free extra payout for the same merc. Delivery orders spend actual stock and compete with construction/consumption.

Home jobs provide repeatable goods/services/Prestige. Requests focus on limited, situation-dependent gold; a suitable specialist should sometimes earn more gold-equivalent value per merc-week than their normal job, enough to make reassignment worth considering. Delivered goods' input value counts against net reward. Quests retain their larger roster-growth, ticket/loot and combat/XP opportunity; a modest safe request should not dominate a whole quest merely by comparing headline gold totals. Use existing XP rules where applicable; no separate XP scheme proposed here. Exact budgets, risk, frequency, expiry and multiplier relationships are balancer work, not invented numerical promises.

Gold is the recommended main request payout, with an occasional appropriate stock reward; no new currency. Its purpose is to fund a wanted next improvement: more useful capacity, a building/upgrade, needed goods or a desirable recruit/forge opportunity using existing systems. Do not solve surplus by arbitrary fees, inflated wages or making gold purchase every kind of progression. Sink choices/availability and income require joint balancing; a new shop or sink mechanic is not authorized by this proposal.

## Recommendation and mock plan

Recommend comparing both with identical roster, stock, quest and opportunity inputs, using the same assignment-board frame. A is the initial preference because it exposes several competing uses for merc time; B is the simpler alternative. The designer has not chosen either.

After the proposal is reviewed, open an experiment record and build two desktop UI mocks. Demonstrate at least a quest-versus-request merc move, a home-job move and the corresponding forecast changes. Mocks should use local fixture data with AI off and existing art; they test layout/decisions rather than prompt quality. Do not build live event systems or run models to create a mock. Assess whether the player can locate everyone, see opportunity cost, reassign easily and explain why the reward helps their next goal. Then implement the chosen version and the authorized ladder; fast balance follows, then designer playtest.

## Status

Proposal only. No mock, game changes, prompt edits, tests, research, simulations or model calls made. The next response should present both conceptual structures, reward roles, primary UI and balance goals, then stop for the designer's read.
