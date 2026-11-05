---
id: D-0388
title: Refine support limited HP levels independent skills and Docile prisoner preparation
status: superseded
date: 2026-11-06
decided-by: designer
supersedes: [D-0386]
superseded-by: D-0389
evidence: [E-0027, E-0028, E-0030, E-0085]
sources: []
---

## Context and current direction

D-0387 records latest designer quote/rulings. This refines the plan before implementation; no outside research, experiments, game/model calls or tests. The core loop stays acquire → select/develop → prisoner sale or workforce induction, with base/quest/contract choices for working units. Talent/innate RNG must remain valuable (E-0030), asset choices matter (E-0027), and plentiful captive labor must not erase roster decisions (E-0028). Earlier unit-level removal/Muscular/course drafts are superseded, not pending alternatives.

## Two different kinds of progression

| | Mercenary | Thrall | Prisoner |
|---|---|---|---|
| Real unit level / character EXP | Yes | Yes | No |
| Effective unit level / HP support | Morale | Terror | Not a combat progression track |
| Own skill level / skill XP / talent | Yes | Yes | Yes |
| Skill support ceiling | Morale | Terror | No Terror ceiling |
| Skill training eligibility | Normal known skills/facility | Normal known skills/facility | **Docile only** |
| Paid loan / competition | Merc contracts | Thrall contracts | None |
| Permanent prisoner order | No | No | Yes |

Keep existing attributes/innate traits, recruitment stars, own skill XP and steep talent-star soft caps. Skills do **not** regain an overall-unit-level ceiling under this proposal: a unit's skill can exceed real unit level when its talent/support allows. Unit level supplies durability rather than blanket professional competence. Item/quest levels remain separate as before.

**Proposed exact level rule:** real level is earned/stored from character EXP; retain the current support requirement to take a real level-up, with EXP banking while blocked. Effective level = min(real level, support's level ceiling). Current HP curve reads effective level, with normal CON modifiers. Wages for wage-paying units read **real level** regardless of support. No new thrall wage introduced merely by this refactor.

Example: real8, support5 → effective5, HP from5, wage from8. Improving support restores effective level up to real level without earning those levels again. A low-support period does not destroy real EXP/level or learned skill XP. Clamp current HP on max-HP decreases and do not create free extra healing by repeatedly changing support. Ordinary weekly base recovery fills the final supported maxHP after needs/support resolve; the current pre-needs recovery order must not leave stale HP above the new maximum or miss the normal recovery when support rises.

Skill learning/output keeps its own support limit and talent penalties; it is not multiplied or capped by effective unit level. If Morale/Terror falls, usable trained skill can fall while learned progress stays stored. Gear/attributes affect working skill as existing rules, but do not substitute for learned prisoner-order qualifications. Training blocked by support pauses rather than charges for zero useful work. Prisoners do not inherit a fake level1 ceiling through shared code.

## EXP sources and remaining dependencies

Mercs/Thralls earn character EXP from their normal eligible activities, including work/teaching/training/quest or service as applicable. A student lesson can award skill XP plus character EXP for those two roles; prisoners gain **skill XP only**. Coach work gives normal character/coaching-skill XP. Retain quest-completion character EXP for mercs and relevant used-skill XP; no blanket skill XP in unrelated professions. Rates are tunables, not new quantities here.

HP uses effective unit level; wages use real level. Ability/work output uses actual relevant skill. Quest strength estimation must use actual effective HP and combat capability; avoid real-level normalization that ignores a support-driven HP loss. Keep the previously proposed visible War Room squad-capacity upgrades rather than using unit level as a new global profession gate; exact unlock/prices still to review. Injury work requirements remain a balance detail, not a reason to restore a level cap across all skills. Existing item-level quality limits are unaffected.

These HP changes make needs affect survivability as well as skill use. Fast balance must examine the resulting combined penalty alongside BT-003/004's readable ordinary fights/longer bosses and BT-002's early needs pressure. Current shipped code only caps skill use by support and HP still reads real level; it is not already the new effective-HP model.

## Docile and prisoner flow

**Recommendation:** Docile is a rolled **prisoner-specific disposition**, not a skill-training result. Its probability/possible source leanings are for balancing. It marks eligibility to undertake prisoner lessons, not a rewrite of ordinary personality/body traits, attribute bonus or universal skill multiplier. No course grants Docile. This origin is proposed for review because the designer specified the gate, not explicitly how it is acquired.

- Docile prisoner → train existing skill(s) using standard WP → fulfil a permanent buyer order.
- Non-Docile prisoner → sell as-is to an eligible buyer/market, retain as a candidate, or induct into workforce. No prisoner skill lesson.
- Induction can handle either disposition, consumes preparation WP and a free worker cell. Docile is not a proposed prerequisite to induction. This is processing into a new role, not a way to teach the gate trait.
- Once a Thrall, ordinary Terror-supported training applies; the prisoner-only Docile gate no longer applies. No free demotion into the prisoner-sale pool, preventing activation→training→return-to-prisoner order bypass.

New prisoner has no character EXP/level. Recommend induction starts real unit level1/EXP0, preserving all learned skills, talents, identity/gear and history. It therefore does not manufacture combat HP from a high farming skill. Actual skill use follows new thrall Terror support; show before/after induction, with earned skills retained. Existing saved captive workers become Thralls and keep their existing real levels/EXP/cells/jobs; do not reset current workers to1.

Remove Muscular and the general trainable-quality course/category from v5. **Only skill drills plus workforce induction** remain as preparation programs; Docile is the eligibility condition. Innate Strong/ordinary personality, rolled skills/talents are not taught/rerolled. An order for Strong + Smithing10 still requires the appropriate innate candidate; Docile determines whether it can be prepared while remaining a prisoner. Docile may be implicit in the route, rather than artificially becoming a third explicit client condition on every high-skill order.

## Unified training and work points

Keep explicit trainer→student pairings. Each staffed trainer supports1 student initially, upgraded to2; new trainer slots bring associated student places, unstaffed/away teacher gives no active capacity. Trainers are eligible working actors, not prisoners. Each person has one weekly commitment; no self/cyclic teaching or simultaneous home/quest/loan/student work.

Use normal coaching-skill/attributes/facility WP. Recommended per-student output is derived from that teacher's WP, so second-student upgrade increases throughput. Convert to learner skill XP, applying the learner's steep talent soft-cap rate. For merc/thrall students, character EXP is also awarded with its own tuned rate. Induction accumulates required WP. There is no Docile/Muscular special-course output.

Known skill selection/target, progress/blockers, projected cost and teacher availability are visible in one Training menu. Completed/paused/blocked/away plans do not consume/charge lessons. Stored home Job is inactive and resumes when the person returns. Buildings provide the actual trainer capacity (Training Ground / Training Pit and relevant induction facility), not the menu itself. Exact rates/slots/fees/upgrades remain tunable; max1/2 students per trainer is selected direction.

## Request areas, acquisition and commissions retained

**Contracts:** goods, merc/thrall loans/competitions, relic buyers and normal-forge commissions. **Prisoner Orders:** exclusively permanent buyers, with trainable skill-level/innate-trait requirements and multi-week preparation where needed. No prisoner loan/competition/home income. Random eligible offers, shared initial overall offer budget, one accepted longer preparation goal are still starting sketches; concrete counts/deadlines stay adjustable. Final-week training/results can be used before due-order expiry. No automatic person sale when a training target completes.

War Room unlocks persistent reward preferences/leaning options. Accepted malus: affected focused quest has reduced reward budget at its ordinary danger, more specific focus costs more; unrelated quest choices stay normal. Display penalty and apply once. Detailed percentages/weight multipliers/unlock tiers not invented now.

A ticket can say **leaning toward Docile / Strong / an existing skill** if that option is unlocked. Leanings bias the real generation/deal, not guarantee the result or boost all talent. Metadata saved at creation, carried through loot/reveal/save/load, one actual outcome; AI text cannot fake the leaning or grant a trait. Editing preferences affects future boards only. Ordinary reward-kind targeting remains distinct from a guaranteed person profile.

Commissions use normal forge fee and one normal outcome, then check finished gear. Retain unassigned client gear for another order or own-unit binding; never reforge or redirect bound gear. Variable relic offers quote exact selected-item payment. Engine owns all results, costs, EXP/caps, eligibility and transfers. AI supplies client purpose/title/flavor; actual request/training/induction results required in existing weekly-report batch, with snapshots of instant transfers. No per-result/lesson AI judge or new course naming calls.

## Balance and delivery

New core checks: chance of a useful Docile candidate under normal versus costly leaning; preparation time by talent/trainer; WP1/2-student throughput; real EXP/HP growth alongside independent skill growth; support drops affecting HP while wages stay real; sale versus induction value; thrall Terror limit on high-skill former prisoner; finite orders/holding and wanted purchases. No arbitrary target win/acceptance rate or evidence of fun from this desk proposal.

Current HP/wage curves can be starting sketches because real unit level remains; the prior flat body-only HP/skill-priced wage proposal is withdrawn. Still recalibrate skill-support/EXP/quest pacing rather than assume old bench results transfer. No numeric changes/tests/sims now.

After review: remaining event design separately, main UI mock including level/effective-level distinction and trainer pairs, agreed implementation with CLI/GUI parity, focused functional checks, fast balance, designer playtest. Preserve actual existing save levels/EXP/skills/traits/gear; no live save mutation while planning. Factions after v5; rejected request types stay rejected.
