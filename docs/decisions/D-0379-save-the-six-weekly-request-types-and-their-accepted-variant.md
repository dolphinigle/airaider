---
id: D-0379
title: Save the six weekly request types and their accepted variants
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0375]
superseded-by: D-0389
evidence: []
sources: []
---

## Context

Designer, verbatim:

> ok pls record and save these request types. next step is to plan how they work. pls think plan reveie etc then propose. in particular, which part is engine and which part is ai? what is the key goals/concept of this? how does this fits into balancing?

D-0372/0374/0376/0378 settled the type selection and qualifications. Designer asks to save the result, then propose operation, engine/AI responsibilities and balance role before implementation.

## Decision

Save the current six types in docs/design/requests.md as the canonical selected request catalogue:

1. Goods order: consume named stock goods.
2. Mercenary hire: commit a qualified mercenary for one week, then return.
3. Captive hire: commit a qualified captive for one week, then return.
4. Captive buyer: permanently transfer a matching captive.
5. Relic buyer: permanently transfer a matching relic.
6. Forging commission: use identified gear material to forge for a client.

Mercenary/captive hire includes ordinary fixed-pay services and competition variants with performance-dependent rewards. Relic buyers include fixed-price orders and variable-price offers according to relevant quality/match. These variants are not separate high-level types.

Harder person requests raise minimum skill-star qualifications; hardest may combine two skill/trait requirements, including gender (D-0374). Traits remain binary. Optional offers last only the current week; some instant, others a week; mixed gold/goods/ticket rewards; unlocked by a new building and integrated beside one big weekly quest. Mechanics are engine-led, presentation AI-written. Factions and faction/request ties are after v5.

Rejected: hosting, relic loans, sponsored expeditions and paid burdens. Old generic worker-plus-goods commission is replaced by forging from gear material. Personal bound equipment remains unsellable. D-0373's occupation-level catalogue remains paused, not silently accepted.

## Consequences

D-0375 is superseded by this consolidated selection; other accepted constraint decisions remain. D-0380 proposes the operating/evaluation/balance plan. Exact building placement/cost, offer counts/mix, commission flow, competition scoring and pricing curves remain proposed; saving the types is not approval of every older mechanics draft. No game implementation or balance changes. Plan review first, events in a separate loop afterward, then main UI and agreed feature/balance/playtest sequence.
