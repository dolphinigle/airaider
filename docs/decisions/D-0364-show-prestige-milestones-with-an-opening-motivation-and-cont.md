---
id: D-0364
title: Prestige milestone progression and rewards for v5
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: [D-0362]
superseded-by:
evidence: []
sources: []
---

## Context

D-0363 accepts Prestige as the opening aspiration and the feature → fast balance → playtest sequence. D-0365 narrows v5 scope: opening story and contextual hints are after-v5; this proposal must give concrete progression/rewards and recommend how achievements relate.

Designer correction, verbatim:

> for (1) youll have to propose the progression / rewards. also for (1) the question is if we want to also fold achievement to it or separate later. (2): this is for after v5. (3) meh, after v5. in v5 the core conceptis to get the core geampley loop first not these detailing.

Cross-check findings: E-0028 supports earned Prestige as a near-term goal; rewards should feed roster/base/quest choices. D-0366 records the designer's corrections: first reward around week 2–3, frequent granular rewards, gold/wood between tickets, first ticket 3★, captives instead of material tickets. The earlier 20-first ladder is withdrawn. Current inflated Library output is not evidence for keeping that ladder.

## Proposed v5 feature — one Prestige reward track

Persistent top strip shows current held Prestige, the next milestone and its reward, from week one even before Library. One-time rewards are granted through existing ticket/stock mechanics on an actual weekly recount. The next target then appears. Reaching a prior peak again does not reissue its reward; falling Prestige does not remove earned rewards. Research still reserves held Prestige normally. Keep save-compatible milestone state and GUI/CLI parity.

Revised proposed opening ladder:

| First reach held Prestige | Reward |
|---:|---|
| 5 | 3★ recruit ticket |
| 8 | 20 gold |
| 12 | 2 wood |
| 16 | 30 gold |
| 20 | 2★ captive ticket |
| 28 | 3 wood |
| 36 | 50 gold |
| 45 | 3½★ recruit ticket |
| 60 | 5 wood |
| 75 | 3★ captive ticket |

Target first ticket around week 2–3, second ticket around week 5–6, with smaller stock rewards between. This interprets the original timing request as major-ticket cadence after the request for greater granularity; the designer still reviews that interpretation. Gold/wood rewards help with the next wage/build decision, while tickets punctuate the track. Material tickets are removed from this proposal; their existing quest drops are unchanged. Further campaign rows should follow the same mixed pattern, with amounts set after checking the opening; this table does not claim to settle the entire 240-week campaign.

These are proposed starting values, not simulated results or accepted quantities. Prestige remains a held level, not cumulative weekly earnings. The fast balance pass must check actual held-Prestige growth and source jumps, so opening output does not immediately sweep the early ladder. Tune sources and thresholds together; do not invent time gates or a one-reward-per-week rule. First reward must remain the 3★ recruit ticket. Recruits still level normally; captive tickets use the existing ticket pipeline.

## Achievement recommendation — separate after v5

For v5, keep this one Prestige track as the reward progression. Do not mix hire-a-merc/build-a-room checkboxes into the persistent main target. Those actions should be chosen because the company needs them, while the visible aspiration remains Prestige.

Keep general achievements after v5. They can later coexist with the Prestige milestone history, but this proposal adds neither a broad achievement framework nor a new set of mandatory tasks. This is the recommendation for the designer's open question, not an already accepted integration decision.

## Deferred / existing agreement

Opening story and contextual guidance are explicitly after v5 (D-0365). Weekly request boards, broad achievements and weekly modifiers remain recorded in future-todo.md. D-0357 discovery continuity remains separate. Already agreed removal of blanket building Prestige does not need another approval.

## Follow-through / status

Proposal only; no new feature code, thresholds, rewards or saves changed. After the designer reviews this ladder/integration choice, implement the agreed Prestige track, then fast-balance Prestige/research, Morale, quest difficulty and shorter readable normal fights with the requested Loop Hero pacing check. Then return to designer playtesting. No long bench, model calls, research or simulation run for this proposal.
