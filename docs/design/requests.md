# Contracts and Prisoner Orders

> **2026-11-06:** goods orders and forging commissions are now the crafting bench ([crafting.md](crafting.md), D-0403, accepted). The Prisoner/Thrall split and Prisoner Orders are **shelved** (D-0404): no thrall loans, no prisoner orders in the first slice. The board is being redesigned around the bench.

**Build order per [D-0390](../decisions/D-0390-cap-the-xp-bank-at-one-level-of-overflow-build-a-thin-reques.md): thin slice first (goods orders, fixed-pay merc/thrall hire, fixed-price relic buyers); prisoner orders, training, competitions, variable prices, commissions and leanings follow. Several chosen ways to earn gold (this board is one of them) are proposed in D-0391. Consolidated decision: [D-0389](../decisions/D-0389-consolidate-prisoner-thrall-training-progression-acquisition.md).** It contains the agreed design, status and remaining details (its EXP-cap example is void, see D-0390). **Not implemented.** Older proposals are history, not competing instructions.

## Contracts

| Type | Player supplies | Variants |
|---|---|---|
| Goods order | Named stock goods | Different goods/bundles, quoted rewards. |
| Mercenary loan | Qualified merc's week; returns | Fixed pay or performance-priced competition. |
| Thrall loan | Qualified thrall's week; returns to reserved cell | Fixed pay or performance-priced competition. |
| Relic buyer | Matching relic permanently | Fixed price or relevant-quality/match-scaled price, selected-item quote before sale. |
| Forging commission | Material plus normal forge fee/outcome | Deliver qualifying finished gear; retain unassigned result for another order or own-unit binding. |

No prisoner loans/competitions/quests/home work. Commission has one ordinary forge roll, not guaranteed conversion, repeat forging or redirecting already bound gear.

## Prisoner Orders

Exclusively permanent prisoner buyers, commonly requiring weeks of acquisition/preparation. Harder orders raise **BASE skill**/innate-trait requirements and may combine two meaningful conditions. Training cannot grant innate Strong or other ordinary body/personality traits, change rolled skills or reroll talent.

Prisoners occupy generous finite shared holding, no individual worker cells. **Docile is earned through Intimidation-led preparation**, then permits prisoner skill lessons. Other lessons do not require Intimidation, but benefit from it. Prisoners have no character EXP/Terror skill ceiling. Thralls occupy individual cells and retain real EXP levels/support-limited HP. See [training.md](training.md).

## Acquisition, deadlines and reward roles

Persistent War Room/quest-board reward preferences unlock on War Room. Focused ticket leanings bias actual engine generation, not guarantee a person profile; reduced reward budget on the affected quest pays for better odds at ordinary danger. Metadata survives ticket/reveal/save/load; no current-board reroll or AI-prose-only targeting. Docile is earned rather than an innate acquisition shortcut. Exact penalties/weights/filter limits/unlocks remain tuning details.

Offers are random eligible types. Normal bookings occupy one week; preparation orders have visible longer deadlines and an actionable chase route. No reset on acceptance/reassignment/reload; final week's preparation results must be usable before expiry. Initial shared3-offer/one-accepted-goal counts are sketches, not locked values or automatic doubled income from two areas. Delivery remains a player confirmation, not an automatic sale.

Gold, useful goods and tickets can be rewards; request difficulty is distinct from ticket/item/skill quality. Relic/worker/material keep-or-use value, preparation WP/time/cost and wanted purchases drive balancing. No automatic Prestige payout or initial easy material-ticket shortcut. Factions after v5. Hosting, relic loans, sponsored expeditions, paid burdens and prisoner services rejected.

## Engine, AI and next

Engine owns all mechanics/budgets/eligibility/WP/XP/levels/Docile/forge/results/transfers. AI writes client purpose/title/presentation and REQUIRED actual result flavor in the existing end-of-week batch. Retain snapshots of instant transfers; no separate per-lesson/result judge calls, fallbacks playable.

D-0389 lists remaining tuning/design details and handover sequence: remaining design/events separately, main desktop assignment UI mock, agreed implementation with CLI/GUI parity, focused checks, fast balance, designer playtest. See docs/NOW.md for current shipped state and outstanding broader tasks.
