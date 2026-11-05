# Weekly requests

The selected small-quest types and accepted rules. Catalogue saved by [D-0379](../decisions/D-0379-save-the-six-weekly-request-types-and-their-accepted-variant.md), consolidating D-0372, D-0374, D-0376 and D-0378, with firm corrections in D-0383 (superseding D-0374/D-0381). **Design selected; implementation pending.** Detailed operation and balancing plan is proposed in [D-0384](../decisions/D-0384-plan-prisoner-orders-workforce-loans-and-a-unified-weekly-tr.md), not accepted by this page.

## Selected types

| Type | Player supplies | Accepted variants |
|---|---|---|
| Goods order | Named stock goods, consumed on delivery. | Different goods/bundles; reward may be gold, goods or tickets. |
| Mercenary hire | Qualified mercenary's week; returns afterward. | Fixed-pay service; competition with performance-dependent rewards. |
| Captive hire | Workforce OR held captive's week, explicitly separate pool-specific offers; returns afterward (D-0383). | Fixed-pay service; competition with performance-dependent rewards. |
| Captive buyer | Matching held captive, permanently transferred; workforce loans are separate (D-0383). | Skill/trait qualifications, harder combinations. |
| Relic buyer | Matching relic, permanently transferred. | Fixed-price qualified order; variable price based on relevant quality/match. |
| Forging commission | Identified gear material to forge for a client. | Ordinary forge costs/outcomes; retained unassigned finished client gear or assignment/binding accepted D-0383. |

Occupations, goods categories, competition kinds and reward arrangements are variants, not new high-level types. Commission is specifically gear-material forging, replacing the earlier generic craftsman-plus-stock proposal. It does not authorize selling already bound personal gear (D-0376).

## Accepted common rules

- D-0372 originally fixed current-week offers and instant/one-week fulfilment. Expiry is **reopened for chase/preparation goals** in D-0384; proposed acceptance window, deadline and service duration are separate.
- New building unlock; Contracts Office is a working name, exact building/unlock terms remain proposed.
- Integrate smaller requests beside the **single big weekly adventure**; requests do not replace it.
- Gold, useful goods and tickets may be rewards. Request difficulty stars and ticket quality are separate.
- Increasing difficulty raises **trained skill-level** qualifications; hardest can combine two skill/trait requirements (D-0383). Natural talent still affects growth/soft caps. This supersedes D-0374's default talent-star gate. Unit level, trained level, talent stars, request difficulty and item quality remain distinct.
- Competition is a merc/captive hire variant; same one-week commitment/return, variable reward according to performance. Exact scoring, odds and prizes not yet accepted (D-0378).
- Variable-price relic offers value the submitted relic's relevant properties; quote the selected relic payout before transfer. Variable personnel terms show evaluation/payment basis and range (D-0378).
- Engine owns mechanics/evaluation/payment; AI writes presentation with fallback. **Result flavor is required in the existing end-of-week batch** (D-0383), from actual resolved facts, not a separate AI judge/result call.
- Factions/request relationships **after v5**, FT-006.

## Captive preparation and preferences (D-0383)

Held and workforce captives have distinct roles/capacity; names are not decided. **Loans/competitions must specify which pool**, and both pools have their own eligible offers. Permanent held-person buyer/preparation orders use the held pool. Held-only training such as Docile serves those orders, not a generic personality/combat upgrade. Acquire → prepare → fulfil or convert-to-workforce flow accepted. Existing captive workers remain cell-limited; held capacity is separate/more generous. Exact capacities and programs await D-0384 review.

Acquisition control is a persistent **reward preference checklist** on War Room / quest board, replacing a per-order Pursue action. Person filters/unlock/guarantee semantics remain proposed. Training Pit must support selected preparation; a unified Training menu is the recommended option in D-0384. Names Prisoners/Thralls, Contracts/Prisoner Orders views and detailed programs are still proposed.

## Rejected and pending

Hosting, relic loans, sponsored expeditions and paid burdens are rejected. No separate competition system, tournament bracket or second big adventure approved. D-0373's detailed 24-template pass is paused; its old qualifications/commission proposals are not the spec.

Pending plan D-0384 replaces D-0382/D-0380: role names/eligibility, central weekly Training menu with building capacity, separate prisoner-order/general-contract views, persistent acquisition checklist, preparation deadlines, trained-level requirements, ordinary commission forging/client stock, and batched AI-written purpose/result flavor. Existing targeting has kinds/named goods at War RoomT2, not person filters; Pit gives captive character XP, not selected work-skill XP. No new system implemented yet. Plan review, then events separately, main UI mock afterward.
