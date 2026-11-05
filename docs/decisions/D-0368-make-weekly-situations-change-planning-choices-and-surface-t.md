---
id: D-0368
title: Contracts Office, deadline requests and independent weekly opportunities
status: proposed
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by:
evidence: []
sources: []
---

## Context and boundaries

D-0370 accepts separate deadline-based requests behind a new building and independent events that make activities rewarding. The earlier separate-versus-unified comparison is withdrawn. Retain the primary drag-and-drop planning UI, forecast, engine-led AI-written split and meaningful reward sinks. Design and propose first; no implementation or UI mock this turn.

Findings cross-check: E-0002 supports choices shaped by roster skills/traits; E-0027 supports alternative uses for scarce resources. E-0013 C/C2 leaves reserve/expiry's actual fun open; multi-week deadlines are a proposal to test, not a proven improvement. E-0028 supports useful bulk purchases/near-term Prestige goals; E-0013 C/C2, E-0014 and E-0026/27 warn against higher fees or unwanted goods substituting for desired gold uses. E-0044 cautions against gold buying everything. No new experiments/research performed.

## New building — Contracts Office

Research on the Quest branch under War Room, then build using ordinary gold/wood rules after Library has opened research. A modest early expansion, not a starting building or a replacement for Market/Inn. Exact cost/timing belongs to balancing. Building it immediately opens requests and generates an initial board. No dedicated clerk required at T1: value comes from fulfilling requests, not occupying an admin slot to reveal them. Start with T1 functionality only; do not invent an upgrade tree before playtesting proves a need.

## Request board and deadlines

Initially show around three outstanding offers, each with an engine-fixed expiry roughly 2–4 weeks away. Refresh expired/completed offers weekly; retain existing offers until their deadline rather than rerolling the board every week. These counts/durations are draft balance parameters. Offer mix follows current buildings, progression and plausible capacity so most offers are actionable or achievable through near-term planning; occasional stretch offers may reward investment. Do not require every offer to be fulfillable immediately or match only goods already in stock.

Every request shows exact requirement, reward, final week and current progress/eligibility. Pinning tracks it; no accept/sign/deposit step. Complete if worthwhile; expiry removes the offer with no fine or reputation system in the first version. The time-limited payout and opportunity cost are the pressure. Posted quantities, payout and deadline remain fixed, even when events change production.

Goods requests: deliver the full quantity from available stock during planning for immediate payment; no partial-delivery bookkeeping. Current stock is the deliverable amount; forecast production is not immediately spendable stock. A final-week warning explicitly shows when delivery closes. Service requests: reserve an eligible merc for one chosen week before expiry; they return after that week's resolution. Final-week service resolves before offer expiry. The last listed week is inclusive for planning delivery or service dispatch. UI must make the distinction between deliverable stock and forecast future production clear.

Track requests across weeks. Offers expire after resolving their final week; don't recreate the same expired offer with a fresh deadline automatically. No monthly season, faction relation, negotiation or contract failure penalty needed for this prototype.

## Initial request types

| Type | Requirement and resolution | Planning role |
|---|---|---|
| Goods order | Deliver a named good/quantity for quoted gold. | Reroute production or spend surplus; compare with construction and upkeep. |
| One-week service | Send one merc meeting a skill/trait requirement; engine confirms eligibility and quoted pay. | A specialist earns money instead of home work or quest participation. |
| Captive buyer | Transfer a captive meeting explicit traits/quality for quoted gold; transfer permanently removes that captive. | Choose the sale against keeping a useful worker. |

Examples for the designer's read, not AI prompt demonstrations: timber needed for repairs within three weeks; Performance merc for a party before the deadline; buyer seeking a Strong captive. Exact quantities, levels, pricing and deadline spans remain balancer-owned. Paid services in the first version have explicit qualifying requirements and predictable pay, not a new combat/check minigame. No generic merc selling; only the existing captive-sale domain extends to specific buyers. Requests must not lock biological history or identity through invented narrative requirements.

## Coexistence and reward role

Requests do not consume the weekly quest slot. A service merc cannot also work or quest that week; the rest of the roster can still take the single quest. Temporary service/quest commitment preserves their standing home Job and visibly leaves that slot inactive. Deliveries cost real stock, not a free extra reward.

Regular jobs remain dependable production/services/Prestige. Limited requests mainly pay gold; an appropriate offer should sometimes beat the gold-equivalent value of a specialist's ordinary job enough to justify moving them. Value of delivered inputs and forgone output count against the headline reward. Captive buyers should pay a selective-demand premium over an ordinary sale; balance the net value of losing that worker. Quests retain combat/XP, recruit/ticket and loot reasons. Do not give requests rare-material jackpots that replace the late-game chase.

No exact multiplier or money promise here. Balancer must connect income to wanted purchases: useful buildings/upgrades/room capacity, desirable recruits, materials/goods or forging through existing systems. No new request currency, reputation meter, arbitrary gold drain or new shop proposed. Gold is useful purchasing power, while Prestige remains the visible main aspiration.

## Independent weekly events

Events do not require the Contracts Office and do not create the request board. One short weekly condition can temporarily favor an available activity: good timber improves wood output; a harvest week boosts farm production; scholarly visitors improve staffed Library output. Choose relevant unlocked activities; there need not be an event every week. Duration/magnitude/frequency are balancing work. Start with favorable opportunities rather than new disasters or mandatory response dialogs.

A condition applies to its stated activity for its stated week. The player's response is moving people, choosing production and reconsidering the quest, not clicking a second layer of accept buttons. An event can help fulfill an existing request, but requests arise/expire independently and their rewards do not reroll. A production boost increases output, not free gold or permanently accumulated Prestige. Any Prestige boost affects that week's held contribution only.

## Engine-led, AI-written

Engine rolls request kind, requirements, quantity, deadline, eligibility and reward from progression/budget rules; separately rolls event activity/effect/duration. AI writes client/setup/title and event prose from those fixed facts. Numbers, deadlines, conditions and payout labels are engine-rendered. Preserve fallback/validation and no mechanical changes from prose. Board/request/event artifacts follow the established one-call-per-artifact rule; no extra rewrite/judge gates. No prompt edits, rendered prompt audits or live calls in this design turn.

## Primary planning UI and next artifact

One main screen: base/building job slots occupy most of desktop width; quest squad and active request cards are alongside; an independent event banner explains the opportunity; Prestige goal and stocks at top; available merc tray and forecast accessible below. Request cards show e.g. wood 2/6, due in two weeks, reward, and Deliver; service cards have a merc drop slot and eligibility. Pinning keeps a deadline visible without visiting another screen. Captive transfers need clear permanent-sale confirmation in the eventual UI.

Drag among home/quest/service slots with large splash portraits, click-to-assign alternative and output comparisons. Goods delivery is a stock action, not a merc slot. Track deadline progress and forecast deliverable amounts without claiming future stock is already available. Forecast distinguishes known work/service income and costs from uncertain quest rewards, plus goods made/used/after, Prestige and relevant Morale/level cap. Actual CLI must expose the same rules when gameplay ships.

After designer review, open an experiment record and make one UI mock for the now-chosen separate systems. Demonstrate a service-versus-quest assignment, a production move during a favorable event, multi-week goods progress and forecast consequences. Use fixture data/existing art, AI off; no gameplay generator needed for the mock. Then implement agreed scope plus the authorized Prestige track, fast balance and designer playtest.

## Status

All concrete mechanics above remain a proposal. Accepted constraints are D-0370's separate requests/deadlines/new building, orthogonal events, primary assignment UI/forecast and engine-led AI-written presentation. No feature code, mock, prices, tests, research, sims or AI calls made.
