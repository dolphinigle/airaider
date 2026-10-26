---
id: D-0273
title: "Merchant stock tops out at 4★; 5★ only from the Legendary tiers"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0270]
superseded-by: D-0274          # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0270's working odds let the Merchant sell 3★ at Tier I and 5★ from IV. The designer, 2026-10-26: "merchant should only stock up to 4*. Tier 1 should not give 3*", then "tier 5* only starts appearing once you buy the legendary prestige, each gives like 1% cahnce maybe or less".

## Decision

Everything in D-0270 stands except the Merchant's star odds:

- **Tiers I–X stock up to 4★, and Tier I up to 2★.**
- **5★ appears only from the Legendary tiers** (past X): each Legendary tier moves 1% from 2★ to 5★ (designer: "like 1% maybe or less"; 1% is the working number).
- Working odds (Claude), 1★/2★/3★/4★ by tier: I 60/40/0/0 · II 45/40/15/0 · III 35/40/22/3 · IV 25/40/28/7 · V 20/35/33/12 · VI 15/30/37/18 · VII 10/30/38/22 · VIII 5/27/40/28 · IX 0/25/42/33 · X 0/20/42/38. Legendary tier X+k: 2★ 20−k, 5★ k (5★ tops out at 20% when 2★ runs out).

## Consequences

- The Legendary tiers now buy something besides a title: a growing chance of 5★ tickets at the Merchant (shown in the tier's unlocks).
- Params: `stockStarOdds` (4 columns), `stockLegendary5: 1`.
