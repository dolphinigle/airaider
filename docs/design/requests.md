# Weekly requests

The selected small-quest types and accepted rules. Catalogue saved by [D-0379](../decisions/D-0379-save-the-six-weekly-request-types-and-their-accepted-variant.md), consolidating D-0372, D-0374, D-0376 and D-0378. **Design selected; implementation pending.** Detailed operation and balancing plan is proposed in [D-0380](../decisions/D-0380-plan-weekly-requests-as-engine-led-opportunities-priced-agai.md), not accepted by this page.

## Selected types

| Type | Player supplies | Accepted variants |
|---|---|---|
| Goods order | Named stock goods, consumed on delivery. | Different goods/bundles; reward may be gold, goods or tickets. |
| Mercenary hire | Qualified mercenary's week; returns afterward. | Fixed-pay service; competition with performance-dependent rewards. |
| Captive hire | Qualified captive's week; returns afterward. | Fixed-pay service; competition with performance-dependent rewards. |
| Captive buyer | Matching captive, permanently transferred. | Skill/trait qualifications, harder combinations. |
| Relic buyer | Matching relic, permanently transferred. | Fixed-price qualified order; variable price based on relevant quality/match. |
| Forging commission | Identified gear material to forge for a client. | Exact flow/criteria/costs remain to be proposed. |

Occupations, goods categories, competition kinds and reward arrangements are variants, not new high-level types. Commission is specifically gear-material forging, replacing the earlier generic craftsman-plus-stock proposal. It does not authorize selling already bound personal gear (D-0376).

## Accepted common rules

- Optional current-week offers, expiring with that week's resolution; some instant, others occupy one week (D-0372).
- New building unlock; Contracts Office is a working name, exact building/unlock terms remain proposed.
- Integrate smaller requests beside the **single big weekly adventure**; requests do not replace it.
- Gold, useful goods and tickets may be rewards. Request difficulty stars and ticket quality are separate.
- Increasing difficulty raises person qualifications, including explicit minimum **skill stars**. Hardest offers can combine two requirements, e.g. two skills or skill plus gender/other trait (D-0374). Overall unit stars, trained levels, skill stars and binary traits are distinct.
- Competition is a merc/captive hire variant; same one-week commitment/return, variable reward according to performance. Exact scoring, odds and prizes not yet accepted (D-0378).
- Variable-price relic offers value the submitted relic's relevant properties; quote the selected relic payout before transfer. Variable personnel terms show evaluation/payment basis and range (D-0378).
- Engine owns mechanics/evaluation/payment; AI writes presentation with fallback.
- Factions/request relationships **after v5**, FT-006.

## Rejected and pending

Hosting, relic loans, sponsored expeditions and paid burdens are rejected. No separate competition system, tournament bracket or second big adventure approved. D-0373's detailed 24-template pass is paused; its old qualifications/commission proposals are not the spec.

Pending plan D-0380 covers board generation, assignments/deadlines, qualification versus performance, commission completion, AI call shape, forecasts and reward budgets. Its proposed details require the designer's read before implementation. Events are designed in a later separate loop, main UI mock after that.
