---
id: D-0384
title: Plan prisoner orders workforce loans and a unified weekly training menu
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0382]
superseded-by: D-0386
evidence: [E-0002, E-0027, E-0028, E-0030, E-0085]
sources: []
---

## Scope and principles

D-0383 records the designer's latest ruling verbatim: distinct captive pools and their loans/competitions, preparation flow, held-only training, reward preference checklist, separated requests and normal commission forging. This is one connected **acquisition → training/preparation → contract or workforce** feature. It is a proposal before code, with events and main UI mock still later.

Cross-check E-0002 (actionable choices), E-0027 (asset tradeoffs), E-0028 (too much captive labor can idle mercs), E-0030 (natural talent variety), and E-0013/14 (expiry unproven; fees/unwanted shops not useful sinks). E-0085 verifies central scheduling/drills in official Monster Rancher manuals and persistent reward preferences in Ludeon's own description. Our programs/pool rules are adaptations, not those games' mechanics or proven airaider fun.

## Names and roles

Recommend **Prisoners** for held people, **Thralls** for permanent workforce. Alternative literal wording is Prisoners/Captives. Names remain for designer review; use neutral held/workforce internally until approved. A single unit keeps identity, traits, skills, art, XP and history through a role change; do not generate a second person.

| Role | Capacity | Uses |
|---|---|---|
| Mercenary | Dormitory rooms, as now. | Big quest, base jobs, training, mercenary service/competition. |
| Prisoner (held) | Generous shared holding capacity; cheap bulk expansion, no individual worker cell. | Prepare skills/tags, prisoner buyer orders, prisoner service/competition, become workforce. No routine base production/Prestige Job. |
| Thrall (workforce) | One individual cell per person, as current captive workers. | Base jobs, training, specifically workforce service/competition. Not directly transferred to a prisoner buyer. |

Newly kept captive tickets enter Prisoners, subject to holding capacity. Existing save captives remain workforce with their cells. Names/labels of incoming tickets can change to prisoner without changing loot kind budgets/rarity. No new image generation or loss of established profiles.

Temporary loan/competition absence reserves that person's room/cell/holding capacity; normal costs remain. Each personnel offer explicitly selects a pool, not a vague any-captive slot. Workforce loans sacrifice home output; prisoner loans sacrifice a possible preparation week. Ordinary market sale is an existing rule, separate from the new buyer-order eligibility; do not silently remove old sale actions in a role rename.

**Role flow:** keep prisoner → train skill / complete held-only course → deliver to buyer OR take temporary prisoner contract and return OR induct into workforce → home work / workforce training / workforce contract and return. Induction needs a free cell and facility capacity. Recommend one-way induction initially; no free demotion/parking of workers into cheap holding. Exact duration/cost is a tunable course, proposed below.

## Requests and prisoner orders

Present two clearly labelled areas in the shared quest/request workspace:

| Area | Offers |
|---|---|
| **Contracts** | Goods orders, mercenary hires/competitions, workforce hires/competitions, relic buyers, forging commissions. |
| **Prisoner Orders** | Permanent prisoner buyers and explicitly prisoner-only service/competition offers, including preparation/tag requirements. |

They use shared eligibility, budget, expiry, settlement and AI-flavor machinery. This is not two unrelated contract engines or two extra buildings. Contracts Office remains the working unlock; show the Prisoner Orders area when holding/preparation becomes available. Extra reward sources/counts do not double just because there are two views.

Start with the same **three fresh random eligible offers total**, distributed into the areas they belong to, with tunable weights and no guaranteed type slots. This total is a proposal for the first playtest, not a fixed rule. Normal bookings are current-week/one-week commitments. Buyers/commissions/supply preparation orders may have longer shown deadlines; initially one accepted preparation contract across both areas can persist alongside fresh offers. Exact deadline must fit feasible acquisition/training times, not an arbitrary number of weeks. Terms and due week are fixed when posted; accepting/pinning never resets the timer. Cancel/expire loses the offer without fine/deposit initially.

The accepted goal is visible from the Training menu: requirements met/missing, current candidate, due week and reward. This is information, not a separate Pursue action or automatic targeting edit. Fulfilment remains an explicit player choice; completing training does not auto-sell a person.

Last-week XP/level-up and delivery must be possible before deadline expiry. Proposed settlement lets the report expose ready-to-level/ready-to-deliver actions before closing that week's due orders. Avoid checking expiry before the final training results are usable. No giant quest log or multi-contract scheduling system in this pass.

## One weekly Training menu

Recommend replacing separate trainee assignment controls with **one Training planner for all three roles**, while retaining buildings as the source of trainers/capacity. A menu does not produce free training by itself.

- Select a person from Mercenaries / Thralls / Prisoners.
- Choose one program, view weekly cost, facility/trainer slot, current progress and blockers.
- For skill drills, choose an existing skill and target level. Continue weekly until the target, pause/cancel or another commitment; completed/blocked programs release or stop consuming training capacity as appropriate. Show a ready level-up action when character progression is the blocker; preserve existing manual level-up rules.
- One weekly commitment per person: home work, quest, client service/competition or a training program. Saved home Job remains for return, inactive while training. Reassigning is explicit, not secretly doing both.
- Progress resolves with End week and appears in the common report. Course costs accrue only while the planned activity actually runs. No charging blocked/completed/away plans.

| Program | Eligible roles | Capacity/provider | Result |
|---|---|---|---|
| Skill drill | Mercs, workforce, prisoners | Training Ground for mercs; Training Pit for both captive roles. Existing Trainer skills/output set rate. | XP in one selected known work/battle skill plus supporting character XP. |
| Special course | Prisoners only | Torture Chamber preparation capacity. | Progress toward a held-only tag such as Docile. |
| Workforce induction | Prisoners only | Torture Chamber preparation capacity plus free worker cell. | Role becomes workforce, cell allocated; identity/earned skills retained. |

Special courses and induction share their relevant facility's preparation slots: assigning that capacity is a real choice. Exact slot counts, course work and fees are for balancing. Recommend courses progress in weekly steps using existing staff/capacity patterns; even a one-week course gives a choose/pay/result interaction like crafting, without inventing random extra training outcomes. Selected tag is the promised result after its work is completed. Tags are binary/nonstacking, not general personality rewrites or home/combat productivity buffs. A tag retained in history after induction does not qualify a workforce person for held-only buyer orders.

Skill drills preserve character-level caps, natural talent soft caps and Morale/Terror progression. Select existing skills, not arbitrary teaching of missing rare skills. A trainer uses the existing Trainer role stat to set rate; do not add a requirement to recruit a separate master of every taught skill. The system should clearly explain when a low-talent candidate will take longer or cannot reach the target under current support.

Shared holding makes storing candidates cheap, **not training all of them simultaneously**. Limited trainer/course slots and weekly time are the preparation bottlenecks. Workforce cells remain the home labor bottleneck. Base needs/Terror capacity and upkeep still matter; exact holding support baskets must be measured with the new population, not silently copied as individual luxury cells or set to unlimited zero-cost growth.

Monster Rancher supplies the central choice/progress pattern. Existing weekly time, staff, Morale/Terror and talent limits supply airaider's constraints; this proposal does not add another fatigue/lifespan/discipline simulation.

## Reward preferences on the quest board / War Room

Remove the request-specific Pursue button. Add a persistent **Reward preferences** panel, shown on the quest board and mirrored on War Room's card; both edit the same setting.

- Existing kinds: gold, goods, recruit strangers, prisoner strangers (old captive drop kind), relics, materials.
- Named goods focus remains; person preference exposes gender and a known-skill focus as appropriate. No requested talent-star/level increase or perfect finished character design.
- Multiple reward kinds express alternative preferences, not a demand that every quest contain all of them. Multiple selected values on one axis mean alternatives; different active axes describe the selected acquisition goal. UI must render a plain summary such as "Prisoners: male, with Doctor" so the meaning is unambiguous.
- Keep the existing principle of one next-board quest carrying a suitable targeted reward inside budget, while other content remains varied. Person filters extend that target. More specific targets consume appropriate reward value; when the guarantee cannot fit, explain the budget/unlock requirement instead of quietly ignoring it.
- Preferences apply to next week's generated board, not reroll the current one. Basic preference/identity targeting should be usable when requests/preparation unlock, not remain gated until too-late War RoomT2. Exact research placement for review.
- Gender/skill-presence constraints are carried through the engine's ticket and reveal generation. No AI bio line pretending to guarantee a trait. Normal levels/talent/other traits roll normally within the legitimate constrained source; do not award a ready-trained level10 specialist because a buyer asks for one.

RimWorld's documented preferences select reward kinds such as goodwill/honor, not a male-doctor generator. Identity/skill filters and the next-board guarantee are airaider adaptations, extending its existing War Room design. Do not attribute these to RimWorld.

## Personnel qualifications, variable rewards and commissions

Person minimums use **trained skill level**, with at most a small relevant combination on hard offers: e.g. male + Nature10, or Nature10 + Docile. Talent stars affect the time/potential to prepare someone; they are not a substitute for trained levels. Only prisoner orders use held-only tags. Merc/workforce/prisoner loan variants have explicit pool eligibility.

Competition is the performance-priced variant of each corresponding personnel loan. Use current working skill against an engine-set benchmark plus bounded seeded variation; show participant-specific reward-tier chances/range. An entry requirement is not an extra hidden scoring axis. Ordinary loan remains the predictable fixed-pay alternative. Detailed benchmark/variance/prize curves are for balancing; no separate tournament bracket, simulated rival roster or new battle interface.

Relic variable prices are exact previews from stated relevant qualities. Goods/relic/prisoner sales resolve on confirmed transfer. Commission uses normal forge fee and one normal outcome; final gear checked against client requirements. Retain unassigned finished client stock for another order or bind to an owned unit, once forged and without rerolling it; already bound gear is not redirected. This is accepted D-0383 direction, precise UI later.

## Engine, AI and settlement

**Engine owns** roles/caps, requirements, random offers, fixed deadlines/budgets, checklists/targeted source guarantees, training legality/progress/XP/tag/induction, forge outcomes, competition scores/payment, transfers and forecast. Same shared commands/read models drive CLI/GUI. Names/role presentation are labels on state, not separate generators for each person.

**AI writes** client, motivation/title/request wording from fixed terms. One request-board flavor batch covers both areas. Required end-of-week result flavor covers actual training/course/induction/request/commission results in the existing weekly report artifact, not individual outcome calls. Save instant transfer snapshots so sold people/items remain describable. It cannot create a trait, change a course result, waive a cap, judge a winner or promise an unrolled target. All mechanics remain immediately playable with fallback text. No prompts changed or AI calls in this planning/research turn; later prompt work follows full renders, independent reader and accepted sample review.

At End week lock each person's activity and relevant performance. Quest runs with mercs only. Home production excludes training/loan/quest personnel, while normal costs apply. Resolve training XP/course/induction/client results once, respecting captured pre-resolution stats where needed. Service reward goods remain proposed week-end receipts, separately labelled from this week's usable production/needs supply. Before due-order expiry let the player use completed training/level-up results to deliver. GUI forecast/CLI show actual capacity/stock/Prestige changes and contingent versus guaranteed reward separately.

## Balance and review

The goal is a visible actionable order plus desired next base investment, not a larger list of compulsory chores. Value the whole route: acquisition/buy cost, holding support, training time/slots/fees/Terror, course/induction cost, foregone work/quest and permanent loss versus activation. Workforce loans must sometimes be worth lost home output; prisoner loans compete with their preparation weeks. Finite client demand prevents a large cheap holding pool from becoming unlimited hired income. Do not automatically price every unit's best alternative into its payout.

Training must be useful compared with job XP/quest XP and not erase the big quest's loot/combat-growth role. High talent saves time on demanding goals; low talent can still satisfy reachable ones. Preparation deadlines and rewards follow achievable rates and meaningful wanted purchases. Relic selling/forging retain their keep/use alternatives. Gold fees alone do not ensure a desired gold sink; useful purchases, income and availability must be tuned together using the existing WP/gold/ticket values. No automatic request Prestige faucet or faction dependency.

Specific review risks: shared holding population outgrows Terror support; prisoner loan income bypasses cell limits; paid courses create guaranteed buy-condition-sell arbitrage; a course remains active/charged when away; a returned worker frees its cell incorrectly; two views silently double income/AI spend; target filters are only prose; trained skill goal is blocked by manual character level-up; final-week expiry precedes delivery. The plan addresses each through capacity, explicit activity/role, shared budgets and reported blockers, not new hidden rules. Numeric values/fun remain untested.

## Delivery plan after design approval

1. Settle naming, request grouping, central training program/role rules and preferences in this proposal. Draft events separately as previously requested, then mock the main assignment workspace with the Training/Prisoner Orders entry points.
2. Implement role/capacity/reveal/induction foundation, preserving existing save workers. Each player-facing increment includes actual CLI and GUI access.
3. Implement unified training/preparation and shared end-week forecasting/reporting; then acquisition checklist constraints through actual reveal generation.
4. Implement both request areas, explicit personnel pool variants, preparation-order deadlines, competition/relic evaluation and normal-forge client stock; batch presentation with existing report.
5. Focused functional checks and actual CLI play: ordinary worker, held trainee, prisoner loan, workforce loan, induction, chosen tag, targeted male/skill acquisition, last-week delivery, forge downgrade retained. Then agreed **fast balance** of real opening/midgame samples, designer playtest.

Do not implement this proposal before the designer's read. No broad autonomous multi-agent/simulation sweep implied by big-feature scope. Factions after v5; rejected request types remain rejected. This turn is records/research/proposal only.
