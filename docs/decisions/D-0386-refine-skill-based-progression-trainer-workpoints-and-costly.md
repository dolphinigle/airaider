---
id: D-0386
title: Refine skill based progression trainer workpoints and costly acquisition leanings
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0384]
superseded-by: D-0388
evidence: [E-0012, E-0027, E-0028, E-0030, E-0085]
sources: []
---

## Context and constraints

D-0385 records the designer's verbatim refinement and accepted principles. This proposal updates the combined request/training/progression feature before code. No outside facts, simulations, prompts/models or new experiments; current engine dependencies were read, not tested. E-0030's talent variety, E-0028's captive-labor warning, E-0012's readable combat/HP lessons and E-0085's weekly training/control reference inform the plan; old model results do not validate new numbers.

## Roles and request areas

| Role | Capacity | Activities |
|---|---|---|
| Mercenary | Dormitory room | Quest, base work, training, mercenary loan/competition. |
| Prisoner | Cheap generous finite shared holding | Skill/quality preparation, permanent prisoner sale, workforce induction. **No loans, competitions or routine home production.** |
| Thrall | Individual cell | Base work, training, explicitly thrall loan/competition. Cell retained while away. |

New captive-kind strangers enter Prisoners; existing kept captive workers migrate to Thralls with identity/skills/gear/jobs/cells preserved. Keep sale-versus-induction meaningful. Activation needs an individual cell and induction WP through the relevant staffed facility; initially one-way promotion, no free demotion to cheap holding. Ordinary market sale is distinct from prisoner buyer eligibility and is not silently removed.

**Contracts:** goods, mercenary loans/competitions, thrall loans/competitions, relic buyers, normal-forge client commissions. **Prisoner Orders:** permanent buyers asking for innate identity/traits, trained skills and/or special trainable qualities. No prisoner service variant hidden in flavor.

Retain random eligible offers and the initial shared offer-budget sketch, not mandatory fixed-type slots or doubled income for two views. Short contracts are instant or one-week bookings; prisoner orders and other preparation offers can have longer displayed deadlines and one accepted preparation goal alongside weekly offers. Set deadlines from measured preparation time, no timer reset on acceptance, allow final training results/delivery before expiry. Exact counts/durations remain balance parameters. Unfulfilled/cancelled order loses its opportunity, no fee/deposit initially.

## Skills-only progression

Remove character level, character XP and manual character-level-up action. Every known skill keeps its own trained level, XP and innate star talent. Keep attributes/innate traits and recruitment-quality stars; these are not a replacement character progression track. Item level and quest threat level remain separate concepts where needed.

- Talent soft caps keep the existing steep shape: after a skill's star-based soft cap, each extra level takes dramatically more effort. A good trainer accelerates learning; it does not erase that penalty or upgrade talent stars.
- Mercenary skill growth is supported by Morale, thrall skill growth by Terror. Remove the intervening character-level ceiling; use support directly for trained-skill ceilings. Reuse the current support curve as an initial sketch, recalibrate it against skill growth.
- Learned progress is retained if support drops; usable trained skill is suppressed to current support, never permanently erased. Training pauses/does not charge when the support ceiling blocks progress. Existing gear/attribute output modifiers remain distinct from trained levels; they do not count as learned qualifications for buyer orders.
- **Recommendation: prisoners have no Terror hard cap in the first version.** Talent, WP/student capacity, course time, holding and deadlines limit preparation. This answers the designer's open Terror question without inventing another prisoner growth bar. Induction can therefore turn a prisoner with Nature15 into a thrall whose current Terror supports only Nature6; show that usable-level change before promotion, retain learned progress. If prisoner Terror becomes desirable later, it needs an explicit rule, not an inherited cap.
- Skills increase through actual use and selected training. Remove the old character-XP rewards; no blanket completion XP into unrelated skills. Adjust per-skill rates to retain worthwhile quest/job progress. Preserve known-skill availability and current v5 skill range unless separately revised.

A 1★ candidate can learn useful skills but becomes prohibitively slow beyond its talent soft cap. A naturally talented recruit remains a better long-term investment. The player develops a roll rather than manufacturing its innate potential.

## Unit-level dependencies need real replacements

Current reads: roster/index.ts uses unit level for HP, wages, manual level-up, skill ceilings and XP; quest/board.ts uses it for squad unlocks and fallback fighting level; fight/index.ts normalizes Power by unit-level HP; base healing uses patient level. These cannot simply be deleted without retuning.

| Existing unit-level use | Proposed replacement |
|---|---|
| HP increases by unit level | Body/CON-based baseline and existing innate modifiers; no growth from an unrelated work skill. Rebase foe damage to that durability and foe HP to actual offensive skill/power. |
| Wage follows unit level | Permanent trained-skill value (initially strongest trained skill) plus existing wage traits. Not current assignment/equipped kit, which would permit wage manipulation. |
| Squad-size gates | Visible War Room capacity upgrades; exact early timing/prices for balance. |
| Quest level/Power | Actual combat output/survivability and known battle/weak abilities. No highest-Cooking/overall-skill pseudo-level. |
| Healing requirement scales by patient level | Injury work requirement without a character-level multiplier, tuned alongside injury severity/count and available Doctor output. |
| Character XP from work/quest/training | Relevant skill XP only; no new global experience currency. |

This is the largest balance consequence of the proposal. Revisit BT-003/004 with the refactor: fewer readable hits/actions, real quest differences, bosses longer, rather than faster playback. No new HP/wage/foe numbers or claim of balance now. Existing item-level quality limits are not removed merely because character level goes away.

## Trainer/student workpoints

The unified planner exposes **trainer rows with associated student places**, rather than free generic trainee slots:

- A trainer-slot upgrade unlocks associated student capacity. Staffing that slot enables one student initially; an upgrade enables a second for that trainer. Unstaffed/away trainers provide no usable training capacity.
- Teachers are working actors (mercs/thralls as the facility permits), never sale-only prisoners. Each student is explicitly assigned to one trainer, maximum one weekly program. All cohorts use the normal WP calculation from the trainer's effective coaching skill, attributes, facility effectiveness and ordinary modifiers.
- Existing Trainer-role skills (Leadership for merc training, Intimidation for captive preparation) are the starting basis. No new requirement to collect a master of every taught subject; selected learner must already hold the skill.
- **Recommended throughput:** each student receives training output derived from that trainer's WP, matching the existing full-output-per-trainee pattern. Second-student upgrade increases throughput, not merely divides the same pool into two slower lessons. It intentionally makes an upgraded coach more valuable; price the upgrade accordingly. Rates/balance are not fixed here.
- Skill drills convert student training WP to XP, then apply the learner's talent soft-cap penalty/support rules. No character XP. Special qualities and induction have required WP; accumulate toward completion, persist progress between weeks/trainers, complete once.
- Tutor cannot also quest/loan/do a different job that week; a student cannot also work/quest/loan/study elsewhere. A trainer's teaching is its actual Job; students' home jobs remain saved/inactive. Completed, paused, blocked or unsupported programs stop consuming/charging training work. Enforce trainer/student exclusivity, including self-training/cyclic assignments.

The trainer/student pairing makes hiring a good coach and adding a trainer slot desirable. Capacity scales with staffed teachers and one/two students each, not holding population. Existing facilities unlock program types/capacity; a menu does not generate teaching for free.

## Innate versus trainable qualities

**Innate:** race/gender, ordinary body/personality traits, rolled skill set and skill talent. Courses do not add/remove/reroll these. Acquisition can lean the odds, not guarantee a chosen perfect unit.

**Trainable qualities:** a separate authored list, initially for prisoner preparation. Examples for review: **Docile**, **Muscular**. They have explicit WP courses/eligibility and are visible separately from innate traits. No repeated stacking or profile/personality regeneration.

- An order asking for **Strong + Smithing10** still requires finding a Strong prisoner who can learn Smithing. Teaching Muscular does not satisfy Strong.
- An order asking for **Docile + Nature10** can be pursued through the two appropriate preparation goals, provided the candidate has Nature and enough talent/time.
- For v5, learned tags primarily satisfy prisoner order demand/premiums. Do not copy the innate Strong stat effect into Muscular or let a generic course replace every valuable roll. Any later work/combat benefit needs its own budget/ruling. Qualities do not bypass the thrall Terror ceiling after induction.

Fixed required course WP gives deliberate progress; no random body/personality changes or talent upgrade loop. Market demand and finite preparation capacity determine value, not a universal repeatable train-and-resell multiplier. Exact tag catalogue and WP/costs are still to be proposed, not finalized from these two examples.

## War Room unlocks, malus and leaning tickets

Keep the persistent Reward preferences checklist on quest board and War Room, but **unlock its controls through War Room research/upgrades**. Proposed progression: reward-kind preferences, broad person/skill leanings, then rarer innate-trait leanings. Exact tiers/costs belong to progression/balance; no automatically free preference panel just because Office was built.

Distinguish a preferred **reward kind** from a person's **leaning**. The existing next-board targeted kind opportunity can remain in budget; profile properties are biased, not guaranteed. A focused ticket might display **Prisoner — leaning: Strong**. It is still a real roll and may reveal someone without Strong. Gender/skill presence are likewise explicit biased directions if selected; do not display them as guaranteed under this model.

Recommend initially one active detailed leaning per focus; additional unlocks expand options rather than automatically stacking a full character wishlist. Multiple broad reward-kind ticks are alternative preferences, not a demand that every quest pays everything. Exact UI controls/filter combinations await review.

**Malus recommendation:** the quest carrying the focused reward has a reduced reward budget while retaining its ordinary danger. Increasingly specific/rare leanings incur a larger budget reduction. The other unfocused quest options keep their ordinary budget. Show base budget, focus cost and remaining reward value; no double charge by both reducing budget and separately charging the same leaning premium. Numerical penalties/weight changes require balance, not an invented percentage now. No unrelated weekly fee or price secretly recalculated after the reveal.

Apply preference changes to future boards, not reroll the current board. On creation, record a ticket's immutable leaning metadata and its generation bias. On actual reveal, engine weights the relevant normal roll/deal consistently; do not simply add a line to its flavor or let AI grant the trait. Preserve other trait/talent/level rules, budget and a single reveal outcome across save/load. Existing discovered people do not change when preferences are edited. Paid trait scouting improves odds rather than replacing the need to find a good roll.

Do not target learned course tags as if they were innate. Those belong to preparation. Carry the metadata across quest reward/reveal flow and GUI/CLI inspection; naming text must say leaning and not falsely promise a property. One coherent reward-board flavor batch, no re-roll/judge calls.

## Engine, AI, reporting and balancing

Engine owns skill XP/caps, innate/learned separation, staffed trainer pairs/WP/capacity, order requirements/expiry, forge outcomes, leaning weights/budget penalty, actual reward and transfers. AI invents client/motivation/request text, then required actual result flavor in the existing weekly report batch. Mechanical progress and transferred-asset snapshots remain available with fallback text. No extra AI call per lesson, prisoner, competition or appraisal. Prompts not changed/run in this planning turn.

Budget the full route: acquire candidate under a costly leaning or ordinary RNG, holding, trainer/week opportunity, special-course WP, conversion cell/Terror support or permanent sale. Prisoners have no loan/competition income. Thrall loans compete with their ordinary work. Finite orders, preparation capacity and steep talent soft caps preserve the hunt and limit trivial buy-train-sell loops. Shared WP/gold/ticket values and wanted purchases remain the economic basis; fees alone are not a desirable sink.

Core review measures after implementation: whether talent still materially changes preparation time; 1/2-student scaling and cost; odds/cost of leanings compared with unfocused quests; actual route to a multi-week order; cheap holding versus productive cell cap; skill support ceilings and early needs pressure; normal forging outcome risk; HP/quest pacing/wage effects from removing unit levels. No exact curves or proven fun from these code reads.

## Delivery sequence

Settle this skills-only refinement and remaining core choices (especially prisoner Terror and combat/wage replacements). Then event list separately, main workspace mock including trainee pairs/Prisoner Orders/preferences, and agreed implementation in coherent increments:

1. Skills-only foundation and explicit replacement of all actor-level dependencies; preserve real skill/trait/gear data and back up legacy saves, with no live save edits during planning.
2. Prisoner/Thrall role capacity, no prisoner services, induction; trainer-linked 1–2 students and WP courses/drills in one menu, CLI/GUI together.
3. War Room unlocks, reduced-budget focus and real ticket leanings through acquisition/reveal; contracts, prisoner buyers, deadlines and normal commissions.
4. Shared forecasts and required weekly report presentation; focused functional checks and actual CLI weeks, then **fast balance** covering skill growth/needs/quest pacing/reward sinks, designer playtest.

Factions remain after v5. This proposal does not authorize coding, tests/sims, a heavy agent sweep or live AI spend before review. Older unit-level and guaranteed-profile drafts must not silently drive implementation.
