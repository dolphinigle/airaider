# Weekly requests

The selected small-quest types and accepted rules. Catalogue saved by [D-0379](../decisions/D-0379-save-the-six-weekly-request-types-and-their-accepted-variant.md), consolidating D-0372, D-0374, D-0376 and D-0378, with firm corrections in D-0381. **Design selected; implementation pending.** Detailed operation and balancing plan is proposed in [D-0382](../decisions/D-0382-make-requests-pursueable-through-targeting-preparation-and-s.md), not accepted by this page.

## Selected types

| Type | Player supplies | Accepted variants |
|---|---|---|
| Goods order | Named stock goods, consumed on delivery. | Different goods/bundles; reward may be gold, goods or tickets. |
| Mercenary hire | Qualified mercenary's week; returns afterward. | Fixed-pay service; competition with performance-dependent rewards. |
| Captive hire | Non-working request captive's week; returns afterward (D-0381). | Fixed-pay service; competition with performance-dependent rewards. |
| Captive buyer | Matching non-working captive, permanently transferred (D-0381). | Skill/trait qualifications, harder combinations. |
| Relic buyer | Matching relic, permanently transferred. | Fixed-price qualified order; variable price based on relevant quality/match. |
| Forging commission | Identified gear material to forge for a client. | Uses ordinary gear-forging costs/outcomes (D-0381); finished-stock/delivery handling proposed D-0382. |

Occupations, goods categories, competition kinds and reward arrangements are variants, not new high-level types. Commission is specifically gear-material forging, replacing the earlier generic craftsman-plus-stock proposal. It does not authorize selling already bound personal gear (D-0376).

## Accepted common rules

- D-0372 originally fixed current-week offers and instant/one-week fulfilment. Expiry is **reopened for chase/preparation goals** in D-0382; proposed acceptance window, deadline and service duration are separate.
- New building unlock; Contracts Office is a working name, exact building/unlock terms remain proposed.
- Integrate smaller requests beside the **single big weekly adventure**; requests do not replace it.
- Gold, useful goods and tickets may be rewards. Request difficulty stars and ticket quality are separate.
- Increasing difficulty raises person qualifications; hardest can combine two skill/trait requirements. D-0374 originally specified minimum talent stars; the designer has **reopened this in favor of trainable skill-level goals** (D-0381/D-0382). The precise replacement is under review, not silently finalized. Overall unit stars, trained levels, talent stars and binary traits remain distinct.
- Competition is a merc/captive hire variant; same one-week commitment/return, variable reward according to performance. Exact scoring, odds and prizes not yet accepted (D-0378).
- Variable-price relic offers value the submitted relic's relevant properties; quote the selected relic payout before transfer. Variable personnel terms show evaluation/payment basis and range (D-0378).
- Engine owns mechanics/evaluation/payment; AI writes presentation with fallback. **Result flavor is required in the existing end-of-week batch** (D-0381), from actual resolved facts, not a separate AI judge/result call.
- Factions/request relationships **after v5**, FT-006.

## Captive preparation direction (D-0381)

Captive requests draw from non-working captives. The proposed split is cheap shared holding capacity versus workforce captives needing individual cells, with conversion between roles to be designed. Held-only training traits such as **Docile** can be prepared to satisfy orders/add value; they are not universal personality/combat upgrades. D-0382 proposes the caps, uses, promotion, selected skill training and course workflow; these details await review. Currently kept captives still all need cells in the shipped game.

## Rejected and pending

Hosting, relic loans, sponsored expeditions and paid burdens are rejected. No separate competition system, tournament bracket or second big adventure approved. D-0373's detailed 24-template pass is paused; its old qualifications/commission proposals are not the spec.

Pending plan D-0382 replaces D-0380: random eligible offers, an accepted preparation goal, actionable acquisition targets, trained-level conditions, selected work-skill training, held/workforce split, special courses, ordinary commission forging and AI-authored purpose/result flavor. Existing targeting supports ticket kinds/named goods at War Room T2, **not gender/skill filters**; Training Pit currently gives captive character XP, **not chosen work-skill XP**. Its proposed details require the designer's read before implementation. Events are designed in a later separate loop, main UI mock after that.
