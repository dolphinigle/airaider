---
id: D-0382
title: Make requests pursueable through targeting preparation and separate captive pools
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0380]
superseded-by: D-0384
evidence: [E-0002, E-0027, E-0028, E-0030, E-0083, E-0084]
sources: []
---

## Context and goal

D-0381 records the designer's verbatim agency/expiry/pools feedback and firm corrections. D-0379 saves the six types, unchanged. The request loop should be **find an opportunity → pursue an input → prepare it → fulfil**, rather than only inspecting whether the current random inventory matches.

Cross-check findings: E-0002 supports decisions before outcomes and roster-sensitive requests. E-0030 preserves recruit talent variety rather than artificially raising all recruits. E-0027 supports keep/sell/relic-use tradeoffs. E-0028 warns plentiful captive labor can remove roster choices. E-0013/C2 expiry remains unproven; E-0013/14 say fees alone do not make valued rewards/sinks. This is a design/code-read consistency review, not tests or a new experiment.

## What is already built

- War Room **T2**: target ticket kinds or a named good for next week's board. An appropriate quest gets the wanted drop inside budget. No gender/trait/skill acquisition filters. Setting captive target cannot currently guarantee a male captive.
- Training Pit: adds character XP to captive trainees. Selected work-skill training is absent. Ordinary job use trains the job skill; farming is **Nature**. All trained skills are still capped by character level, with talent soft caps and Terror progression.
- Every currently kept captive needs a cell; no separate holding pool or special held-only training exists.
- Normal forging: built Smithy, gold fee, one outcome (as is / extra mod / mod up / mod down), then bound gear for the selected owner. No repeat forge on an already forged item.

Do not describe any proposal below as already implemented.

## Random offers and preparation contracts

The earlier fixed personnel/asset/flexible mix was a variety guardrail, not a core design need. Replace it with **three random eligible offers** using tunable weights, without mandatory type slots. Progression filters impossible feature types (e.g. commissions before forging is relevant); it does not inspect every current asset and guarantee profitable exact matches. Repetition can occur. Board stable through moves/reloads; tune observed streaks later rather than inventing anti-streak rules now.

Separate **when an offer can be accepted**, **its fulfilment deadline**, and **the duration of a service**:

- Fresh offers appear each week. Short bookings/competitions are this-week opportunities and still occupy one week.
- Buyer/commission/supply orders can carry a longer preparation deadline, visible before acceptance. Keep at most **one accepted preparation contract** alongside the weekly board initially. Accept it while posted to pursue it over several weeks; fresh weekly offers continue.
- Terms/reward fixed when posted; no countdown reset on acceptance/pinning. Show exact due week. Unaccepted offers rotate out; an accepted order persists to fulfilment, cancellation or its stated deadline. Cancellation/expiry loses the opportunity, no fine/deposit in the first version.
- Set preparation windows from actual acquisition/training time, not a blanket one-week timer or an arbitrary fixed 3–6 weeks. High skill levels can take substantial time and supporting facilities. Numerical windows are the balancer's after measurement; this is a new proposed exception to D-0372's previous current-week-only offers.
- A final week's training must have a valid fulfilment window before expiry. During implementation support a confirmed queued delivery after training/level advancement or a report delivery opportunity; do not expire an otherwise ready order before the player can act. Exact screen/command detail belongs to UI work.

This preserves weekly opportunities while supplying one visible chase goal. Tracking an order should expose useful actions, not only a pin icon.

## Acquisition agency

Add a **Pursue** action on a preparation order to expose/set the relevant acquisition plan. For people it extends quest targeting with one broad filter: e.g. **captive + male**, or captive + an existing skill. A matched stranger source states the guarantee, and the promised condition survives ticket generation/reveal. Captive targets keep normal level/talent/other-trait rolls and the quest's budget; targeting is not a perfect high-star character editor. Winning/reaching the drop is still required.

Basic request pursuit should be available when the request system opens, rather than remaining behind the current T2 War Room gate after players already need it. Proposed: introduce a basic single-condition pursuit target alongside Office unlock; keep broader existing War Room reward controls/upgrades as appropriate. This is a proposed research/unlock change, not silently altering D-0300/D-0305.

Do not invent stronger stats to satisfy the client. A gender filter directs the source population; skill-presence targeting finds a candidate who can train, not a ready-made level10 specialist. Rare talent and other traits retain their existing distributions subject to legitimate source requirements. Targeting a relic/material can expose existing type/quality goals later, but v5 scope starts with the person acquisition gap the designer identifies. Goods already have named targeting; use that path.

## Levels as person-order qualifications

Recommend changing normal person requirements to **trained skill level**, e.g. **male + Nature ≥10**, rather than a minimum talent-star roll. Trained levels are earned and stable; a borrowed kit or temporary weekly buff does not stand in for the requested training. Talent stars still affect growth/soft caps. Overall character level must support the trained skill. Harder orders raise level requirements and may combine two criteria, including traits or held-only training tags. This recommendation replaces the old talent-star gate only after review; D-0374 is explicitly reopened, not silently reinterpreted.

For a competition, use trained level as entry gate when specified; current working skill (training/gear/attributes/Morale or Terror as appropriate) affects performance against the offer's fixed benchmark. Publish the distinction/odds. Relic and gear-material demands retain their relevant star/quality requirements, since those objects have no practice-based skill progression.

Add **selected skill training** to Training Pit so the plan is actionable: choose a trainee and an existing skill, spend their weekly training slot, gain skill XP plus supporting character XP. Respect existing character-level caps, talent soft caps and applicable Terror progression; do not instantly set a skill to the requested number. Skill absence is still meaningful; teaching wholly absent specific skills is not proposed. The order preview should identify trainable candidates and what currently blocks progress (level cap, facility, etc.). Estimated time can be coarse until measured.

## Held captives versus workforce

| Pool | Capacity/cost concept | Allowed uses |
|---|---|---|
| **Held captives** | Generous shared holding capacity, cheap bulk expansion; no individually purchased/furnished cell per person. Finite, rather than an unlimited free archive. | Wait for demand, selected skill preparation, special conditioning, captive buyers and temporary client hire/competitions. No routine home production or Prestige jobs. |
| **Workforce captives** | One individual cell each, with existing workforce/cell progression. | Regular home jobs and normal development; not directly supplied to captive requests. |

Newly kept captives enter holding, subject to shared capacity, without buying an individual worker cell first. Use a shared holding section of Captive Quarters rather than inventing a new building for every status. Exact initial holding size, expansion costs and shared upkeep are balance details; do not price holding like an individually upgraded worker cell. No new per-person need menu proposed. Workforce still uses normal Terror/cell benefits; held training uses common holding/facility Terror support without an individual cell relic. Do not silently grant infinite levels in holding.

A held captive in a training/client slot is committed for that activity; cannot also do another weekly activity. Temporary client absence still reserves holding capacity, so it is not a free capacity exploit. Buyers permanently remove the held captive. Training slots, not active-worker cells, limit how many held candidates can be prepared at once.

Promote held → workforce through a staffed **Torture Chamber intake** process and a free worker cell; a one-week intake is a starting recommendation. This consumes preparation/staff capacity and is a meaningful choice between an eventual sale and permanent home labor. Initially use one-way promotion: no free worker→holding demotion to bypass the cell cap or park workers. This is a proposed edge rule for review, not an accepted designer prohibition. Existing saves' captives remain workforce; do not mass-transfer them into holding or strip their cells.

This is non-working **at home**: held people can still take a temporary paid client service. Applies the designer's non-working pool restriction to captive hire/competitions as well as buyers; this scope is stated for review rather than hidden in implementation.

## Special held-only preparation

Add explicit **training tags**, such as **Docile**, to the held-captive system. They are not ordinary personality descriptors, body traits, talent stars or combat buffs. Display them on the held profile and let orders require them or value them. Do not regenerate Persona/Bio or rewrite personality to apply a tag.

Recommend a targeted preparation action at the appropriate staffed facility: **choose held captive → choose course → preview cost → complete training → gain its tag**. This is forge-like interaction and value investment. First version should let the player deliberately teach the selected tag; no need to copy the forge's exact random upgrade/downgrade table into conditioning. Each course applies once, tags do not stack by repeating the same action, and paying again does not duplicate sale value. Exact course costs/time and facility unlock are still to be proposed; avoid a new minigame.

A buyer can ask for **Nature10 + Docile**, or **male + Nature10**. Harder contracts do not automatically accumulate an unbounded list of conditions. Tags apply to held/request uses only; workforce conversion does not turn Docile into a free permanent productivity/combat bonus. Cost their acquisition against the client's premium; the extra value must come from actual demand, not an infinite universal resale multiplier.

## Commissions use real forging

Remove the guaranteed conversion from D-0380. Use **normal gold cost and the normal one-roll forge outcomes**, then check the finished gear's actual properties. Show the possible consequences of using a borderline material. No AI decides success or price.

Proposed handling: forge **for stock/client** as well as for an owned unit. Unassigned finished commission gear remains usable for another order or can be assigned to an owned merc/captive, binding it at that point. It cannot be reforged for a second roll, and already bound gear cannot be redirected to a client. This is an explicit proposed binding/stock exception required to avoid deleting a perfectly usable result if its mod dropped below the customer's minimum; it is not approval for unrestricted gear selling. A normal forge result that still qualifies can be delivered for the contract payment; an unsuitable one is kept for another use and the order remains open.

Thus the player chooses material/fee/risk and can work toward the order over its preparation window. Exact stock UI and whether delivery can be combined with the forge confirmation are later details. Material buyers/regular gear resale are not new high-level request types.

## Engine versus AI, revised

**Engine:** deal random type/variant, exact conditions, difficulty, budgets, acceptance/deadline/duration, targets/preparation actions, legal pool, training/forging outcomes, competition evaluation, actual payment, transfers, XP, forecast and history. Client input terms are fixed before text is generated.

**AI:** invent client, **purpose/motivation**, title and brief natural wording from those facts. The engine does not prewrite a client story or decide why someone wants a particular worker. AI may add harmless context; mechanical requirements/rewards remain the rendered engine terms. This addresses the overly prescriptive purpose seed in D-0380. AI cannot add another cost, promise an unrolled property or change eligibility. Keep one request-board flavor batch with short fallbacks.

**End-of-week result flavor is required** in the existing report batch. Give each completed request a brief result entry; ordinary report reactions may still be selective. Feed that artifact actual request outcomes, selected person/item details and relevant voice context. Record instant actions when they happen, retaining a compact snapshot of transferred captives/relics/gear so removed assets remain describable at week end. Otherwise the report would silently forget sales. Engine resolves numbers, AI reacts to the results; no AI judge or extra result call. Fallback result text covers AI off/invalid fields. Exact prompt work later follows the repo's render/zero-context/sample rules; no prompt changed now.

## Balancing changes

The value comparison now includes **preparation**, not only current inventory matches:

- Buying/finding a candidate, holding capacity, trainer slots, character/skill XP and relevant Terror support, special course costs, competing weekly uses, plus deadline slack.
- Held-captive sell-versus-keep is a choice between buyer value and activating a worker, rather than directly selling a current home worker under the proposed pool rule. Keep both paths desirable; holding must not become free mass production of perfect workers.
- Training should let a low-talent candidate fulfil reachable orders, while high talent reduces the time/soft-cap friction of demanding orders. Set client levels against real achievable training times and current progression.
- Special tags have relevant demand premiums; repeatable paid training should not print money through ordinary sale. Limited client demand and real training/capacity costs bound returns.
- Commission expected net value includes normal forge outcomes, unusable-for-this-client results, input value and fee, with retained finished gear counted as an asset rather than total loss.
- Longer accepted orders support goals without overwhelming the weekly board. Offer counts/weights, one preparation slot, deadlines and reward relevance are tunable after short playtests.

Use existing WP/gold/ticket values, useful purchases and next Prestige goal as before; no automatic request Prestige faucet. Factions remain after v5. Do not promise profit/fun from this desk proposal. Fast balance follows agreed features; no simulations or numeric changes now.

## Next

Present this revised acquire→prepare→fulfil concept and the factual targeting/training gaps. Designer reviews deadlines, level gates, pools/preparation and normal-forge stock handling before implementation. Then events separately, main UI mock, agreed feature work/Prestige ladder, fast balance, designer playtest. No new outside research, AI/model calls, tests/sims or game code in this proposal turn.
