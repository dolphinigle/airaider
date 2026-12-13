---
id: D-1264
title: Broker's Hall: asked levels mostly from half the Prestige tier's top to the top, pay is the training work at the request's quest multiplier less the risk, deadlines keep the training weeks
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-13
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]: replaces it whole (set its status: superseded and superseded-by)
amends: [D-1263, D-1173]            # e.g. [D-0003]: changes part of it; the index shows "amended by" on it, its own file is never edited
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-1263 (accepted the same day) made the Broker's Hall's asked level random up to the Prestige tier's top, paid a request as a Trainer's quest weeks less the risk, and set deadlines by difficulty. Before it was built the designer refined it, verbatim:

- "for broker rework, the asked levels should be random, mostly from half to max. below half is possible but rare. pay worked out as a function of both the rolled difficulty and the trainer quest weeks. in general harder = more pay, should make it feel fair. pls rmb that we price them according to the "work" done to train the captives, this was already decided and mathed before, do not forget that."
- On the deadlines, told that today's already follow the ask (its training weeks x 1.75, ±1): "ok that system is better".

The work pricing is D-1094 point 30: the skill XP table is a Trainer's weeks at the row's Merc WP (base x (1 + the row's Effectiveness)), 10 XP a WP, so 1 XP = 1 gold = the gold value of a Trainer's work. A quester's week at the same row is the same Merc WP x the quest's multiplier.

## Decision

1. **The asked level L** is rolled for each request: evenly from half the Prestige tier's top level (rounded up) to the top, and `P.broker.lowShare` (15%, Claude's) of the time evenly below half, from `P.broker.minLevel` (2). The top is the top level of the company's Prestige tier (the tier of the world level its rungs reach): Lv 6 / 11 / 16 / 21. The slider goes. The second and third asks stay at about 2/3 L.
2. **The pay is the work, paid as a quest** (Claude's formula for the ruling): budget = the ask's XP (Obedience to L and each asked skill; 1 gold an XP, the Trainer's work) x the quest multiplier of the request's difficulty (`P.quest.mult`: 2.15 / 2.45 / 2.75 / 3.05) x (1 - the quest's risk at L's tier, `P.broker.risk` 5 / 20 / 30 / 30%, D-1263) x the Hall's Effectiveness over its tier steps at L (1 on schedule).
   - Harder pays more twice over: more work (more skills) and a higher multiplier a week of it.
   - The row's own Effectiveness is not counted a second time: the XP table already prices the work at the row's Merc WP. The first draft multiplied by rowPay (1 + the row's Effectiveness) as well, and paid a Trainer-week 1.4 to 2.3 times a quester's.
   - `P.broker.mult` and D-1173's route factor `P.broker.scale` go: the request reads the quest's multipliers.
   - The captive's worth over the ask is still paid on top, at the sale.
3. **Deadlines keep the training weeks** (D-1263 point 3 is withdrawn): a request stands its training weeks x `P.broker.leeway` (1.75), rounded up, ±1 by hash. So harder and higher asks stand longer.

## Consequences

- The paper (gold a Trainer-week against a quester's week at the same difficulty after its losses, the Hall on schedule): easy 0.6 to 0.9, medium 0.65 to 0.85, hard 0.73 to 0.97, nightmare 0.88 to 1.21 across Lv 4 to 21. A request pays a little under the same quest's expected pay, except nightmare, which asks a trait and three skills.
- D-1173's company-wide route share (0.9 of the weekly quest's surplus) no longer sets the pay. At the walk's numbers the route earns about 0 / 18 / 17% of the squad's quest surplus at T2 / T3 / T4: a Trainer (two from T3) earns about a quester's week, while the walk compares them with a squad of three. That matches D-1094 point 36a: captives are part of the three units' gold-gaining work, not a whole company's.
- Built: engine `contracts/broker.ts` (`rollAskedLevel`, `askTop`, `askHalf`, `askRisk`, `requestMult`, `hallPay`, `requestBudget`; the brokerLevel command went), `P.broker`, both UIs (the requests screen shows the asked-level range instead of the slider), the auto-player (rerolls a request asked above its best merc's level), the paper (derive.mjs `reqMult`; rules R54; writes.mjs drops broker.scale). design/captives.md section 4.
