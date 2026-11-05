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

Cross-check findings: E-0028 supports earned Prestige as a near-term goal; milestone rewards should feed roster/base/quest choices. Earlier proposals used 5 only as an illustration. Current T1 staffed Prestige output is tier10 + work (20 × output / max slots), so 20 is a proposed first earned-source target after free standing-building Prestige is removed. This is a code-informed draft, not a simulated balance result.

## Proposed v5 feature — one Prestige reward track

Persistent top strip shows current held Prestige, the next milestone and its reward, from week one even before Library. One-time rewards are granted through existing ticket/stock mechanics on an actual weekly recount. The next target then appears. Reaching a prior peak again does not reissue its reward; falling Prestige does not remove earned rewards. Research still reserves held Prestige normally. Keep save-compatible milestone state and GUI/CLI parity.

Proposed starting ladder, each row granting one ticket:

| First reach held Prestige | Reward |
|---:|---|
| 20 | 3★ recruit |
| 40 | 2★ material |
| 75 | 3★ relic |
| 120 | 3½★ recruit |
| 200 | 3★ material |
| 300 | 3½★ relic |
| 450 | 4★ recruit |
| 650 | 4★ material |
| 900 | 4★ relic |
| 1,250 | 4½★ recruit |
| 1,700 | 5★ recruit |

Recruit milestones expand/improve the roster; material/relic milestones strengthen equipment and the base, supporting further Prestige. The first target asks for an operating Prestige source rather than granting a reward for the starting rooms. Item-ticket level should stay relevant to current quest progression using the existing reward-level rules; recruits still level through the normal game.

These are concrete proposed starting values/rewards. After approval, the fast balance pass checks income/progression against them and reports any needed adjustments. Avoid an opening source skipping the intended early progression; do not add an arbitrary one-reward-per-week rule if several thresholds are legitimately reached.

## Achievement recommendation — separate after v5

For v5, keep this one Prestige track as the reward progression. Do not mix hire-a-merc/build-a-room checkboxes into the persistent main target. Those actions should be chosen because the company needs them, while the visible aspiration remains Prestige.

Keep general achievements after v5. They can later coexist with the Prestige milestone history, but this proposal adds neither a broad achievement framework nor a new set of mandatory tasks. This is the recommendation for the designer's open question, not an already accepted integration decision.

## Deferred / existing agreement

Opening story and contextual guidance are explicitly after v5 (D-0365). Weekly request boards, broad achievements and weekly modifiers remain recorded in future-todo.md. D-0357 discovery continuity remains separate. Already agreed removal of blanket building Prestige does not need another approval.

## Follow-through / status

Proposal only; no new feature code, thresholds, rewards or saves changed. After the designer reviews this ladder/integration choice, implement the agreed Prestige track, then fast-balance Prestige/research, Morale, quest difficulty and shorter readable normal fights with the requested Loop Hero pacing check. Then return to designer playtesting. No long bench, model calls, research or simulation run for this proposal.
