---
id: D-0368
title: Weekly small quests through Contracts Office and independent good and bad events
status: superseded
date: 2026-11-05
decided-by: designer
supersedes: []
superseded-by: D-0380
evidence: [E-0082]
sources: []
---

## Context and accepted constraints

D-0372 accepts the broad request/event direction and fixes goods orders, mercenary/captive services and captive buyers; optional requests last only the current week, resolving instantly or after that week; mixed rewards; integrate beside the single big weekly quest. Requests remain separate from good and bad events and unlock through a new building. Research first, propose, main UI mock afterward. Requests must be tiered by difficulty using stars. Hosting is rejected. Events begin at the start of a week around week3–5, never game start, with Darkest Dungeon town events as the current reference. The earlier 2–4-week offer durations, gold-only emphasis, positive-only events and separate/unified mock comparison are withdrawn.

E-0082 researched base/all-five-DLC RimWorld quest/event categories. The reusable reference is docs/reference/rimworld-quests-events.md. It distinguishes source facts from adaptations and flags incomplete public indexes; it does not claim an internal-ID-complete game-data audit. Relevant patterns include trade orders, pawn lending, hospitality, prison hosting, commissions and paid burdens. These are inspirations, not automatic approval to reproduce all RimWorld systems.

Findings cross-check: E-0002 supports roster-dependent decisions; E-0027 supports alternate uses for stock/people; E-0028 supports useful purchases; E-0013 C/C2 and E-0014 warn that higher fees/unwanted merchant stock alone do not create useful sinks. E-0044 warns against gold buying everything. E-0013's reserve/expiry fun remains unproven. D-0291 retains a growth-focused game, while the latest designer ruling allows negative events.

## Proposed building and weekly offers

Contracts Office: research under War Room after Library opens research, then build with ordinary gold/wood costs. Exact timing/cost belongs to balancing. Not a starting room or a replacement for Inn/Market. On construction, open a small board immediately; no dedicated clerk at T1. Office upgrades wait for a demonstrated need rather than expanding the prototype now.

Tier requests by difficulty using the existing star system. D-0374 requires person requests to scale minimum skill-star qualifications; highest difficulties can combine two requirements, including traits such as gender. Stars describe requirements/commitment; show any ticket reward's own quality separately. Numerical tier requirements and reward budgets belong to balancing, not a new fixed table at this checkpoint.

At each week's planning phase, show a small selection of requests (three as a starting sketch) beside the big quest. Every card says Instant or 1 week, shows exact inputs/eligibility and engine-dealt fixed reward terms or an explicit variable-payment basis/range (D-0378), and expires when that week resolves. Unchosen cards disappear without penalty. Full completion only; no deposits, persistent reputation or partial-delivery bookkeeping. One-week services settle before expiry. Completed requests cannot be repeated for extra payment; board does not reroll on moving/assigning a merc.

Goods delivery and captive transfer resolve during planning from current stock/eligible roster. Service assignments remain editable until End week, then the selected merc/captive is committed for that week and returns afterward. Standing home Job remains assigned but inactive while away. A unit cannot also quest, work at home or serve another request in that week. Current production forecast is not spendable stock for an instant delivery; previews must distinguish it.

Offers can require useful skills, traits, quality or goods available at current progression, with reasonable diversity rather than only buying the player's current surplus. Generation/reward values are balancer-owned; no guarantee that every offer is immediately fulfillable. No child-related requests adapted from RimWorld; airaider's adult cast remains the domain.

## Core request families

| Family | Timing | Examples / cost |
|---|---|---|
| Goods order | Instant | Deliver timber, food, cloth or other named stock; consume stated quantity. Payment may be gold, other goods or a ticket bundle. |
| Mercenary/captive service | One week | Labor crew, performer, healer, animal handler, tutor, scout or guard according to relevant skills/traits. Reserve the supplied unit; captive work must fit the captive's supported skills. |
| Captive buyer | Instant | Client seeks a captive with specified traits/quality; permanently transfer that captive for the stated reward. |

These examples are design illustrations, not added prompt demonstrations. Ordinary paid services use explicit qualification and predictable completion. D-0378 adds competition as a mercenary/captive hire variant with performance-dependent rewards and the same one-week commitment; meeting entry qualifications does not fix its payout. Show evaluation basis and reward range; scoring details remain to be set. A dangerous combat/escort service would need explicit risk rules and must not silently become a second big quest.

## Research-inspired ideas and rejected scope

**Hosting rejected by the designer (D-0372).** Do not add guest lodging, paid prisoner accommodation, spare-bed/cell rental or a guest-care loop. It remains in the RimWorld reference as outside-game material only.

**Commission corrected by D-0376:** forge equipment from identified gear material for a client, rather than the earlier generic worker-plus-stock project. Exact timing/cost/matching/forge-roll behavior remain to be proposed; do not add a Smithing worker requirement to existing personal forging without a ruling. Personal bound gear remains unsellable. Relic buyers are accepted: give up a matching relic permanently. D-0378 permits fixed-price and variable-price offers based on relevant relic quality/match; quote selected relic payment before transfer.

**Rejected D-0376:** sponsored expeditions and paid burdens, including troublesome cargo/paid temporary disadvantages. Hosting is already rejected by D-0372. Prisoner rehabilitation/betrayal/refugee systems are not v5 additions. Factions/request ties are explicitly after v5 (FT-006). D-0378 rejects relic loans and folds competition into mercenary/captive hire; D-0377 is superseded. No extra high-level type.

## Role beside the big quest and rewards

The quest UI presents one big adventure and smaller requests together. Requests do not consume the big quest slot; other available mercs may still take the single quest. Stock deliveries and captive sales are instant; staff contracts settle with the week. Completing several nonconflicting small requests is permitted.

Regular jobs remain dependable production/services/Prestige. Requests provide limited attractive conversions of goods, traits, specialist time . Appropriate specialists should sometimes prefer the offer over their ordinary Job; consumed inputs and forgone output count against reward value. Captive buyers should justify giving up that worker. Quests retain combat/XP and larger adventure/ticket/loot value. A safe request need not always pay less per unit of specialist time, but must not make the whole big quest or base economy redundant.

Rewards can be gold, useful goods, recruit/captive/relic tickets or a mixed bundle under the existing star/value/progression budget. Material tickets remain a late-game chase; do not make common instant orders a shortcut to high-star materials. Different bundles should change what the player wants this week; no reward-choice screen or new currency needed to create that difference.

Balancer jointly tunes reward source budgets, Office timing, offer frequency/requirements, prices and wanted purchases. The player should see a desired next goal and want the resources needed to reach it (BT-005/006). Use existing rooms/buildings/upgrades/goods/recruits/forging first; arbitrary fees or an unwanted shop do not create desire. Milestone thresholds/small rewards remain balancer-owned under D-0367.

## Independent events — both good and bad

Introduce events around week3–5, never from game start; exact first eligible week is for balancing. A condition is shown at the start of the week before planning and lasts the current week, following the designer's Darkest Dungeon town-event framing. DD-specific research has not been performed yet; do not claim the example conditions below are verified DD mechanics. It changes a relevant activity, stock requirement, trade or need so the player can respond with assignments, purchases, stored supplies or the quest decision. No request-building requirement and no automatic connection to request generation; a condition can incidentally help/hinder a posted offer without changing its listed payout.

| Example condition | Direction | Decision created |
|---|---|---|
| Wild growth | Good | Increased wood or crop output makes gathering/farming attractive. |
| Migrating herds | Good | Better hunting output encourages staffing the appropriate Job. |
| Visiting trader | Good | Favorable prices or special goods create a reason to spend saved gold. |
| Heavy rain | Bad | Reduced outdoor work makes indoor production, services or questing comparatively attractive. |
| Crop trouble | Bad | Reduced Farm output makes stored food, alternate food supply and buying matter. |
| Unsettling omen | Bad | Temporary Morale reduction makes services/needs more valuable; check level-cap consequences in forecast. |

All these are airaider adaptations, not claims that RimWorld has identically named/yield-modifier incidents. Exact magnitude, frequency, quiet-week share and cooldowns are for balancing. Choose effects relevant to actual facilities/progression. Bad events should create a plan adjustment or use for reserves, not solely subtract arbitrary money. Start with understandable weekly conditions; diseases, permanent damage, base raids and betrayal need their own design if later desired. Temporary Prestige effects affect held contribution that week, not permanently accumulated points.

## Engine-led, AI-written

Engine determines request family, terms, inputs, eligibility, deadline, rewards and any explicit outcome rules. Separately determine event type/target/effect/duration. AI writes title/client/setup/flavor from these fixed facts; engine renders mechanical numbers/requirements. Use established fallback/validation and one call per artifact, no rewrite/judge calls. No profile/bio constraints invented by request prose. No prompt edit or model generation in this research/proposal turn.

## UI next, not this turn

D-0372 fixes the next sequence: checkpoint/compact, request list only, designer read, event list separately, then main UI mock. After content/design review, mock the main assignment workspace with large base-job portraits, quest squad slots, smaller request cards with Instant/1 week and service slots, independent event banner, and integrated forecast. Keep full detailed Stock/Jobs/Merc screens. Show gold/goods/ticket rewards together with costs/absence consequences. Actual CLI parity is required when gameplay ships. Do not implement a live generator merely to make the mock.

## Status

Broader mechanics proposal only. Accepted constraints D-0372/0374/0376 now select goods orders, mercenary/captive hire, captive buyers, relic buyers and commissions forging from gear materials; minimum skill-star/combined qualifications scale harder person requests. Hosting, sponsored expeditions and paid burdens rejected. Factions/request ties after v5. D-0375 curates high-level selection; D-0378 rejects relic loans, makes competition a personnel-hire variant, and adds variable-price relic buyers. E-0084 remains research history. D-0373's 24-template detail pass is paused. No request/event code, prompts, UI mock or balancing yet. Next: selected variant/scoring details as needed, events separately, main UI, agreed features/ladder, fast balance and designer playtest.
