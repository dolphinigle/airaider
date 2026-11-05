---
id: D-0389
title: Consolidate prisoner thrall training progression acquisition and request handover
status: accepted
date: 2026-11-06
decided-by: designer
supersedes: [D-0372, D-0376, D-0378, D-0379, D-0387, D-0388]
superseded-by:
evidence: [E-0082, E-0083, E-0084, E-0085]
sources: []
---

# Read this decision first

**The consolidated design handover for requests, Prisoners/Thralls, training and progression.** This replaces the accumulated operating drafts, especially D-0388's wrong rolled-Docile recommendation. It records designer-agreed rules separately from remaining implementation/tuning choices. **No new feature below is implemented yet.** Shipped game remains fdc10318; see docs/NOW.md for wider project state and AGENTS.md for working rules.

## Latest designer ruling, verbatim

> real level should be capped by morale i think. otherwise wage can get out of control. also you can only "overgain xp" until the next level i think, e.g., say your morale/terror cap is 5. you can level up to 6 then stop getting more xp. this is to encourage getting more morale/terror instead of "grinding" down. agree with skill level, just make sure its the BASE skill level (not the one after the modifiers). nah docile should be a training. its basically making them obedient. docile training requires the INTIMIDATION skill. other training does not REQUIRE it but having intimidation helps. ok save and record all tehse into a nice, referrable decision. it will be continued by a diff agent

Earlier accepted directions are consolidated below. Their exact original quotes remain in the cited history; do not follow superseded mechanics merely because an old record contains them.

## 1. Purpose and core loop

Requests create **acquire → prepare → fulfil** goals and alternative uses for a roster/inventory, rather than merely paying for whatever randomly matches this week. They should make the player want a particular candidate, training investment, stock reserve or material, then want the reward because it buys a useful next improvement.

Home jobs sustain production/needs/Prestige; the one big weekly quest remains the adventure/combat/major-discovery activity. Prestige and its visible reward ladder remain the main aspiration. Requests help finance wanted improvements; no blanket request-completion Prestige faucet. Existing needs-driven progression, first 3★ recruit milestone around week 2–3, granular later rewards and later fast balance remain in flight elsewhere.

## 2. Roles, capacities and flow

| Role | Capacity | Activities |
|---|---|---|
| **Mercenary** | Dormitory room | Big quest, home work, training, mercenary contract/competition. |
| **Prisoner** | Generous inexpensive finite shared holding, no individual worker cell | Permanent sale, preparation and workforce induction. **No loans, competitions, quests or routine home production.** |
| **Thrall** | One individual cell, workforce limits as now | Home work, training, explicitly thrall contract/competition. |

Incoming captive-kind strangers become Prisoners when kept. Existing save captive workers become Thralls while retaining earned levels/EXP, skills, traits, identity, gear, cells and jobs. Never reset current workers because a new role is introduced.

A Prisoner can be sold as-is, made Docile and skill-trained for an order, or inducted into the workforce. Induction uses preparation WP and a free cell; learned skills are retained but usable skill follows thrall Terror support afterward. Initial design uses one-way promotion, avoiding free worker parking/demotion into the cheap holding/sale pool. Exact intake time/cost and starting real level of a newly inducted thrall are implementation details below, not an unquoted designer number.

Loan/training/quest absence keeps the person's housing capacity reserved and their saved home Job inactive. One weekly activity per person; no home work plus client loan plus training double output. Prisoner buyer transfer is permanent, unlike a returning working-unit loan. Ordinary market sale is an existing action separate from buyer-order eligibility; do not silently remove it as part of renaming.

## 3. Unit level, character EXP, effective HP and wages

**Mercenaries and Thralls retain real unit level and character EXP. Prisoners have neither.** Unit level mainly supplies combat HP; it is not a cap on professional skills. Item/quest levels are different data and are not removed.

Let **C** be current Morale-supported level for a merc or Terror-supported level for a thrall:

- **Effective unit level = min(real level, C).** HP uses effective level with the existing HP curve/CON modifiers as the starting model.
- **Real level can grow at most one level above current support: C+1, within the existing global unit-level bounds.** Character EXP cannot accumulate beyond that allowed next level. No unlimited character-EXP bank while support blocks progression.
- **Authoritative example: support cap 5 → can reach real 6 → character EXP stops.** Effective level/HP remains5; wage uses real6. Do not implement an absolute real≤5 cap, and do not allow continued XP toward7 at cap5.
- Once support rises enough to permit further growth, character EXP can resume. Stop any reward overflow at the allowed ceiling rather than secretly banking future levels.
- Support loss does not erase already earned real levels/legitimate EXP. A worker already at real8 who drops to support 5 stays real 8, effective 5, wage 8, and earns no additional character EXP while above the allowed growth ceiling. Wages do not fall merely because the worker is unhappy.
- **Wages use REAL level**, never effective level or highest trained skill. Existing wage-paying-role rules remain; this does not introduce a wage for currently unpaid thralls.

The latest cap5→6 example resolves the apparent tension with "real level capped by morale": it is a bounded one-level allowance, not unlimited growth and not an absolute no-overlevel rule. If keeping manual level-up actions, enforce the same ceiling on EXP gain and spending; level-up UI cannot bypass it. Within supported progression, ordinary EXP works as usual, but no new bank past C+1. Migration of old excess stored EXP must be explicit and backed up; no live-save deletion during handover.

HP/support refresh must be consistent across previews, base recovery and combat. Clamp current HP if max HP falls; normal weekly recovery uses final supported max HP, and support changes must not generate free repeated healing. Quest previews/power must see actual effective HP, not assume real-level durability.

## 4. BASE skills are an independent progression track

**BASE skill level means the permanent XP-earned skill level before gear, attributes and temporary/output modifiers.** This is what training goals, talent soft-cap progression and skill requirements refer to. A gear bonus cannot substitute for an order asking for Smithing10. Do not accidentally use the effective/modified skill read helper for these checks.

- Each known skill has its own BASE level, XP and star talent. Skills are independent of real/effective unit-level ceilings.
- Stars impose a steep **soft cap**: effort/EXP per further level becomes dramatically larger. A powerful teacher does not reroll talent or cancel that penalty.
- Morale supports merc skill ceilings, Terror thrall skill ceilings. **Prisoners have no Terror skill ceiling** in this version, allowing development for sale.
- Support loss retains learned BASE progress but suppresses its usable portion. Apply gear/attribute/output modifiers only after the relevant supported base calculation, following established separation of trained level and output.
- Character-EXP stopping and skill-EXP progression are distinct. A worker at its character ceiling can still train a skill when that skill's own talent/support rules allow it. Do not zero every lesson just because unit EXP is capped.
- Training does not grant a missing rare rolled skill, add ordinary innate body/personality traits, change the rolled skill set or upgrade talent stars. Strong and similar innate qualities remain a recruit/loot hunt.

Merc/thrall eligible work, quest and training award character EXP and relevant skill EXP as appropriate. Prisoner lessons award skill EXP only. No blanket profession-XP reward into unrelated skills; no hidden overall-skill substitute for character level.

## 5. Unified Training, trainers and standard WP

Use one Training menu to plan people/programs; buildings and staffed trainers provide real capacity. Teacher quality determines amount trained through the **standard work-point system**.

- One staffed trainer supports **one student**, upgraded to **two**. A new trainer slot brings associated student places. No active/available teacher means no usable training capacity.
- Explicit teacher→student pairing, no self/cyclic or simultaneous teacher/student/quest/home/loan assignments. Teachers are eligible working actors, not sale-only prisoners.
- A selected known-skill lesson converts teacher-derived WP into skill EXP, applying the learner's star/support rules. Merc/thrall students also earn permitted character EXP; prisoners never do.
- Programs accumulate work over weeks; show goal/current BASE level/progress/cost/trainer/blockers. Finished, paused, away or genuinely blocked programs do not charge for zero useful work. A capped teacher can still teach; teaching others is not the teacher's own skill lesson.
- Staffed teacher/student limits, trainer modifiers, XP-per-WP, course WP, costs and upgrades are tunables. Starting recommendation from the preceding plan is per-student output derived from teacher WP, so student two is a throughput upgrade rather than merely halving both lessons. The exact rate is not a designer-locked number.

### Docile is EARNED training, not an innate roll

**Discard D-0388's rolled-Docile proposal.** Docile preparation makes a prisoner obedient enough to undertake skill lessons.

1. Non-Docile Prisoner → **Docile preparation**, using a trainer who **holds Intimidation**, accumulating required WP.
2. Completion grants the **Docile preparation state**.
3. Docile Prisoner → selected skill lessons → fulfil prisoner order or retain/induct.

Docile preparation itself **does not require the student to already be Docile**. The gate applies to prisoner **skill lessons**, avoiding a circular prerequisite. Non-Docile prisoners can still be sold as-is or inducted under the current flow.

**Intimidation is required for Docile preparation. Other training does not require Intimidation, but having it helps.** Implement it as an optional positive contribution for other lessons, not a zero-output/hard eligibility gate when absent. Exact general teaching basis/bonus coefficient is an implementation/balance detail; the old all-captive-training Intimidation-only requirement must not leak through. Count the bonus coherently and preserve the learner's talent penalty.

Docile is the narrow preparation exception, not a revived general trait-crafting system. No Muscular/body-upgrade courses, personality rewrites or general special-quality catalogue in v5. Do not regenerate Persona/Bio to apply this mechanical state. Do not reclassify Docile as an innate acquisition roll merely because it is displayed like a trait.

## 6. Contracts and Prisoner Orders

| Area/type | Commitment / outcome |
|---|---|
| Contracts: goods | Deliver named stock, receive quoted reward. |
| Contracts: mercenary loan | One qualified merc's week, returns; fixed pay or competition variant. |
| Contracts: thrall loan | One qualified thrall's week, returns to reserved cell; fixed pay or competition variant. |
| Contracts: relic buyer | Permanently transfer matching relic; fixed price or price scaled by relevant qualities/match. |
| Contracts: forging commission | Material plus normal forge fee/outcome, deliver qualifying finished gear. |
| **Prisoner Orders** | Exclusively permanent prisoner buyers, generally requiring multiple weeks of acquisition/Docile preparation/BASE skill development. |

Harder requests increase actual requirements, sometimes combining two meaningful conditions such as gender + BASE skill 10 or innate Strong + BASE Smithing 10. Distinguish request difficulty stars, skill talent stars, real/effective unit levels and item quality. No new mandatory trait checklist on every offer.

Competitions are personnel-loan variants for mercs/thralls, not a new big adventure or a prisoner activity. The engine evaluates actual performance and variable rewards; show basis/range/chances. A trained BASE entry qualification remains separate from working-skill performance. Relic variable prices quote the actual selected-item payment before permanent transfer.

Commissions use **normal forging costs and one normal roll**, including possible mod changes. Finished client gear that misses an order stays available for another order or own-unit assignment/binding; no reforge for another roll and no redirecting already bound gear. No unrestricted gear-resale system implied.

Fresh offers are random eligible types, not forced personnel/asset/flexible slots. Longer preparation deadlines provide a chase goal; service duration remains one week where stated. Terms/due dates do not reroll/reset on reassignment, reload or acceptance. Final-week training/results need a real delivery opportunity before expiry; completion never auto-sells a person without player confirmation. Suggested initial shared 3-offer/one-accepted-preparation-goal counts are **starting sketches**, not locked numbers. Two UI areas should not automatically double rewards/AI calls.

Rewards can be gold, useful goods and tickets. Material tickets remain a late chase and are outside the initial request reward proposal. No new currency, mandatory negotiation or automatic Prestige payout. Factions/request ties after v5.

## 7. War Room acquisition preferences and malus

Persistent reward preferences live on War Room/quest board and **unlock via War Room upgrades/research**. Broad kinds and more specific leanings are distinct controls. Focus can bias normal ticket generation toward an innate trait, gender or known skill opportunity; it does not manufacture a perfect ready-trained person or guarantee a specific profile.

A ticket carries immutable **leaning metadata** into its actual engine reveal. Display that it is a leaning, not a promise. Keep normal other trait/talent/skill-roll rules; editing preferences affects future boards, not the current board or discovered people. No AI-prose-only fake targeting or extra reroll/judge passes. Docile is earned by preparation in the baseline, not an innate roll shortcut.

Accepted malus direction: **the affected focused quest has a reduced reward budget at ordinary danger**, buying better acquisition odds; more specific focus can cost more. Other unfocused quest choices remain. Show/apply the cost once; exact unlock tiers, percentages, leaning weights and filter counts are tunable. Existing broad kind/named-good targeting is not proof that person leanings already exist.

## 8. Engine, AI and UI

**Engine:** roles/caps, conditions/budgets/deadlines, base/real/effective levels, every EXP/WP/result/transfer, Docile eligibility/course, leaning weights/cost, actual forge/competition/payment, forecast/history. Same read/command rules in CLI and GUI. Numbers and mechanical requirements are rendered from engine facts.

**AI:** client, purpose/motivation, title and short natural text matching those terms. One request-board flavor batch can cover both views. **Actual result flavor is required in the existing end-of-week report batch**, covering requests/training/Docile/induction as appropriate, not a separate call per lesson/submission or an AI judge. Save compact instant-transfer snapshots so sold people/items can still be described at week end. Mechanics remain playable with fallbacks. Existing Persona/Bio/voice principles and single-shot artifact rule remain.

Main desktop assignment UI with large portraits and shared forecast is still required. Trainer rows need visible one/two student places, BASE skill goals/boost distinction, EXP-paused support reason, real/effective level/HP and real-level wages. Stock/needs/Prestige impacts remain visible. Actual mock is a later design step, not implemented by recording this decision.

## 9. Remaining details and continuation

**Confirmed direction above is the law.** Do not revive rolled Docile, unit-level deletion, fixed body-only HP, skill/effective-level wages, prisoner services, guaranteed person profiles, all-training Intimidation gates or Muscular/general trait courses from old drafts.

Not locked: exact capacities/prices/XP curves/WP costs, general coaching formula/optional Intimidation coefficient, course/induction timing, final offer counts/deadlines, competition evaluation curves, War Room unlock placement, UI layout. Proposed defaults such as newly inducted thrall real level 1/EXP 0, one-way induction and War Room squad-capacity unlocks require coherent implementation/design follow-through; they are not verbatim designer numeric rulings. Existing save workers must retain earned data. Do not silently erase legacy excess EXP; handle migration explicitly with backup when implementing, not during handover.

Next agent: read AGENTS.md, run rec.mjs session, read this decision and docs/NOW.md. Resume remaining design from here; event list is a **separate** next loop, then main assignment UI mock, agreed implementation with CLI/GUI parity, focused checks, **fast balance**, designer playtest. No autonomous full 240-week/heavy multi-agent sweep implied. Factions/opening story/contextual hints remain after v5. Existing balance TODO includes early Prestige (remove blanket standing-building gain), needs pressure, all quests near 98%, and fewer readable combat actions; Loop Hero combat research still due. Weekly events remain good/bad start-of-week conditions around week 3–5, not game start; Darkest Dungeon town-event research still due. Broader achievements remain deferred/open as recorded.

No new gameplay code, prompt/model calls, outside research, tests/sims, servers or live-save changes in this handover. Records checks/commit only. Designer ports 5175/3212 untouched; tests use 5199/5198 with AI off per AGENTS.md. The superseded decisions/experiments are history, not extra instructions to implement.
