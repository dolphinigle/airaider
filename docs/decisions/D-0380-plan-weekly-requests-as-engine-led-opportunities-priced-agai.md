---
id: D-0380
title: Plan weekly requests as engine led opportunities priced against their real costs
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: [D-0368]
superseded-by: D-0382
evidence: [E-0027, E-0028, E-0083, E-0084]
sources: []
---

## Context and scope

Designer asks, verbatim:

> ok pls record and save these request types. next step is to plan how they work. pls think plan reveie etc then propose. in particular, which part is engine and which part is ai? what is the key goals/concept of this? how does this fits into balancing?

D-0379 saves the six types/variants in design/requests.md. This is their operating proposal, replacing D-0368's accumulated draft. No events, UI mock, prompts/models, implementation or balancing run this turn. Reading existing engine paths is a feasibility check, not a new playtest/simulation.

Findings cross-check: E-0002 says roster choices should shape outcomes and odds/stakes be visible. E-0027's relic keep/sell/Comfort/Prestige choice is useful; E-0028's bulk buying made gold useful, while captive labor can idle mercs. E-0013/C2 and E-0014 reject unwanted stock/higher fees as a substitute for desire. E-0012 supports engine-priced facts and AI flavor. E-0083/0084 leave request fun and variable rewards untested. No claim these rules are calibrated.

## Goals and place in the loop

Requests ask **what is worth giving up this week?** They make the roster and inventory relevant outside the chosen adventure:

- Put a specialist on a client job, home output or the big quest; make unusual skills/traits/talents worth keeping.
- Trade stock against building/need reserves, a captive against permanent worker value, a relic against its home/Prestige use, material against personal gear potential.
- Offer a limited attractive route to the next wanted purchase. Prestige remains the visible goal; requests help finance the base/roster that supports it.
- Supply changing weekly opportunities without turning into a mandatory checklist or supplanting base production/big quests.

Home is reliable production/needs/Prestige. Big quests retain adventure, combat/XP and major discoveries. Requests are finite client demand and alternative uses. A good rare request may beat another activity this week; the whole pool must not make one activity obsolete. Factions/reputation wait until after v5. No automatic request Prestige reward proposed, avoiding another blanket Prestige faucet.

## Engine and AI ownership

| Step | Engine | AI |
|---|---|---|
| Deal offers | Type/variant, purpose/context seed, difficulty, exact inputs, qualifications, deadline, availability, reward budget and evaluation rules. | Names client and writes a short natural reason from the fixed purpose. |
| Show/assign | Eligible people/items, exact costs/payout or outcome distribution, weekly absence, changed forecast; legal actions. | Short title and description only; no added conditions/benefits. |
| Complete | Consume/transfer assets, lock assignments, evaluate/roll once, pay rewards, XP/return, expiry/history. | Existing weekly-report flavor may describe actual results after resolution. |

The engine chooses a coherent client purpose together with requirements: not a random occupation applied after the fact. AI reads the needed skills/traits/goods and contextual purpose in plain words, with difficulty expressed in words; exact numbers remain in engine-rendered fields (D-0278). It does not choose requirements, judge a submitted item, rank a competitor or alter payment. It need not see the full roster/inventory to invent a client. No permanent named faction/client state in v5.

One new **board-flavor batch** per weekly request board, covering its offers, generated once. No per-click, per-submission, competition-judge or commission rewrite calls. Use the existing weekly-report artifact for optional result flavor; default result lines are engine-written. The board is immediately usable with short fallbacks. Validate individual text fields and retain fallback on failure. Late text only updates matching current artifacts; it never changes mechanics or rewrites completed history. No AI calls/prompts rendered or tested as part of this plan; actual prompt work later follows full-render/zero-context review and agreed samples.

## Board, timing and commitments

Working building: Contracts Office, researched through War Room after Library opens research, ordinary gold/wood, no T1 clerk. These remain proposed building details. Balancer chooses affordability/unlock timing; no new Office upgrade tree.

Start with **three offers a week**: one personnel opportunity, one asset/stock opportunity, one flexible. Draw from the six types eligible at this stage. Enable captive buyers when captives exist and commissions when Smithy/materials are relevant. Progression determines plausible demand and reward budgets, rather than copying the strongest person's exact stats. Keep some broadly attainable offers and some worth growing toward; do not guarantee three perfect matches to current surplus. Exact mix/weights for balancing.

Deal once at week start (or once on first Office construction that week), stable through reassignment/reload/AI replies. All expire this week. Each offer can complete once, unchosen expiry has no penalty, and multiple nonconflicting offers can complete. No deposits, negotiation minigame, persistent reputation or partial-delivery bookkeeping.

| Type | Proposed resolution |
|---|---|
| Goods | Select exact currently owned stock, confirm delivery, consume and pay instantly. This week's forecast production is not spendable inventory. |
| Captive buyer | Select eligible captive, show payout and lost job contribution, confirm permanent transfer/pay instantly. |
| Relic buyer | Select eligible relic, show exact payout and loss of placed benefits, confirm detach/transfer/pay instantly. |
| Forging commission | Select matching identified gear material, pay ordinary forge fee at built Smithy, deliver client craft and receive quoted reward instantly. |
| Merc/captive hire, including competition | Select one qualified person during planning; selection editable until End week; reserve that week and settle once, person returns afterward. |

Assigning to a service moves the person out of any quest selection; assigning to a quest removes their request commitment. Keep the standing home Job saved, but inactive while serving/questing. No simultaneous quest/home/second-service output or double XP. Instant deliveries/sales/commissions grant no work or adventure XP. Selling an assigned captive removes its provisional service/quest commitments. Infirmary patients cannot receive treatment while serving. Existing wages and needs remain; hire is not a wage/need exemption. Current equipped gear stays with its owner, no extra gear loan system.

At End week, revalidate legal commitments and snapshot their current performance, including already active weekly conditions. They cannot be altered by later quest results or XP gained that week. Quest runs as usual; service personnel are not in its run. Proposed settlement: bank quest rewards, run home work/Prestige/needs/wages excluding all committed personnel from home work, then pay/return services and grant normal work XP in the used skill. **Service reward goods arrive at week end for the next planning week**, so they are not this week's production inputs or needs supply. Report/forecast labels must say so. This is a proposed explicit timing choice, not an accepted restriction from earlier records.

Shared engine forecast includes absence, consumed instant inputs, lost asset benefits, guaranteed service payments and labelled contingent competition rewards. Expected/maximum rewards are never treated as guaranteed spendable resources. Both GUI and CLI use the same preview and completion rules. Full desktop assignment mock still comes after event design.

## Qualifications and variable payment

**Person qualification uses minimum skill stars** and any stated traits under D-0374, with two combined requirements on hardest offers. Trained level does not replace a required talent star. Overall unit stars are a different property. Ordinary hire pays its fixed quote once a qualified person commits the week.

**Competition is a service payout mode.** Recommended first version: one named skill, fixed engine benchmark appropriate to request difficulty, and a small seeded performance variation. Current working skill (training, equipment, attributes, Morale/Terror through existing formulas) determines performance after talent/trait entry gates. This gives recruitment/talent and investment/training distinct roles. Additional entry requirement is not secretly another scoring axis; list any scoring axis explicitly.

Map performance to a few published reward tiers, e.g. consolation/placing/winning. Show participant-specific tier chances, expected payment and possible range before commitment. Better skill raises reward prospects; chance supplies some uncertainty. No tournament bracket or simulated rival roster, betting, injury risk or separate combat run. No entry fee in the first version. Reward curves/benchmarks/variation/prize amounts are for balance. Resolve once from stable per-offer randomness; preview/select/reload does not reroll it. Lower results may pay little: the foregone week is the stake. Ordinary fixed-pay hire remains the reliable alternative.

**Variable relic buyer:** exact price, not a hidden roll. Use normal sale value plus a capped premium for the client's stated qualities (type/subtype and relevant Craftsmanship/Skill/Element/Style as appropriate). Greater wanted quality pays more; unrelated qualities do not get the same premium. Minimum qualification and bonus quality are explicit. Fixed-price variant pays the quote for any qualifying relic; variable variant previews the selected relic's payment before sale. Do not automatically make every asset-specific offer equally valuable or equalize prices to each selected asset's personal use.

## Forging commission detail

Use identified gear materials with their known mods/quality. Client order names desired mod(s)/minimum stars; harder orders demand stronger or combined properties. Matching uses material mods, not the worker's skill talent or plain stock iron. Built Smithy plus existing forge fee; **no dedicated worker or one-week reservation proposed**. This fits the current instantaneous no-worker forge capability while supplying a material sink.

Recommended client commission is a **guaranteed conversion** of matching material plus fee into the quoted reward. Use the known input properties as its specification, rather than gambling whether a random personal-forge upgrade/downgrade crosses the customer's minimum. It creates gear for the client directly. This is a proposed commission rule; it does not change the existing personal-forging roll. No reusable bound player gear is created to sell, and no naming/reveal AI call is needed per commission. Reward must make giving up the material interesting against both its ordinary sale and personal gear option. This recommendation deliberately settles the previously open timing/worker/roll issue for review.

## Budgeting and the fast balance handoff

Use the existing **WP/gold value peg and ticket values**, not a separate request currency. Deal the offer budget/terms before selecting a person/item, then apply its advertised evaluation curve; do not price every selection to automatically pay more than that unit's best home Job.

Compare **net reward = reward value − consumed stock/material − forge fee** with the worker/asset's alternative uses. For people add foregone home/quest value in the comparison; for permanent transfers compare ordinary sale and the value of keeping the worker/relic/material. Do not automatically reimburse infinite future labor or all personal value of an asset: keep-versus-sell remains the player's decision.

- Goods orders: limited demand premium for wanted stock, without turning every stock good into an unlimited sale source. Account for replacing needed goods at actual Market prices.
- Personnel hire: ordinary pay competitive with a relevant week's work; rare demanded specialist may pay a premium. Needs/Prestige loss can make an attractive gross fee a poor net decision.
- Competition: a useful ceiling and meaningful downside, expected return competitive with a strong fixed-pay alternative; no universal optimal gambling mode. Calibrate relative to the offer's benchmark, not a hidden adjustment against the selected person's power.
- Captive/relic buyers: matching premium above ordinary sale where justified; giving up productive/placed assets can still be unattractive.
- Commission: cover input sale/fee plus an attractive limited premium; do not erase the motivation to forge good material for our own roster.
- Rewards: mix gold, useful goods and recruit/captive/relic tickets to fund wanted next purchases. Keep material tickets out of initial request rewards, preserving the late chase. A ticket's star/level is priced from its own value, not copied from request difficulty.

A finite buy-to-fulfil opportunity is legitimate, but repeated automatic buy-deliver profit is not a weekly economy. One completion/offer, no free rerolls, finite availability and purchase-price-aware budgets address this. No blanket ban on using bought stock, and no new sink invented solely to burn the extra income.

**The central balancing test:** can the player name an attractive next use for the reward, and is it sometimes worth changing this week's assignments to obtain it? Use existing goods/buildings/upgrades/capacity, recruits and personal forging. Prestige ladder supplies the visible carrot; requests help reach the desired base investment, not automatically grant Prestige on every completion. Tune income **and** prices/availability together.

Fast pass after implementation should inspect concrete opening/midgame boards and record: usable/ignored offers, which units changed assignment, comparison with foregone output/Prestige/quest, net incomes, ticket pacing, wanted purchase/gap and gold/stock piles. Compare matched fixed/competition offers and relic price curves. Make amounts tunable and sample real CLI weeks; do not substitute a giant 240-week run for the requested short iteration. Then designer playtests. Acceptance/fun cannot be concluded from desk planning or a target win rate.

## Review of failure cases and tradeoffs

- Library worker takes a rich job: lower home Prestige can move the next goal away. Show that consequence, do not silently auto-replace the worker or boost the payout.
- High-talent beginner enters competition: eligible but lower prospects than a trained specialist; a highly trained person below the explicit talent minimum remains ineligible.
- Sold placed relic: remove its benefits immediately for forecast/weekly calculation; ordinary held-Prestige snapshot rules still apply. Selection preview must show the change.
- Commission whose personal-forge randomness could lower a mod: proposed guaranteed client conversion avoids an unadvertised input/fee loss. Designer can review this rule before implementation.
- Expected competition income covers a purchase on paper: show it as contingent, not current money. End-week service goods cannot cover earlier consumption in this proposal.
- Every request is always possible or everyone is idle: generation should not be an inventory liquidation button; finite offers and real alternatives matter more than nominal type count.
- Giving AI a full roster and asking it to invent demand would introduce unpriced favoritism/qualification drift. Engine deals the facts first; AI presentation has fallbacks.

No tests, simulations, external research or model calls performed here; these are design consistency checks, not empirical results.

## Next

Designer reviews this proposal before implementation. Then settle any remaining core operation decisions, draft events separately (including requested Darkest Dungeon research), main assignment UI mock, agreed feature implementation including Prestige ladder, fast balance, designer playtest. Factions remain after v5, rejected types stay rejected.
