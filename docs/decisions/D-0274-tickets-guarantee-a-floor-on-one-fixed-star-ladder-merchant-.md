---
id: D-0274
title: "Tickets guarantee a floor on one fixed star ladder; Merchant stock in half stars"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0273]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The designer, 2026-10-26, after D-0273: tickets come in half stars; 4★ should be very rare; Legendary tiers should add a chance of 4.5★ tickets, never 5★; a 5★ ticket's spawn rate is fixed at about 0.1%. Pulls: "star ticket should GUARANTEE the pull will be at least that rarity, i.e., it 'deletes' the chance of lower tier. all tickets, even 1* ticket, should have a chance for ALL stars, like in most gachas. this chance is actually fixed. higher star ticket just means it deletes the lower probability and readjust. baseline: a 4.5* ticket should have 85% chance of 4.5* and 15% chance of 5*. 4* tix is like 80% chance of 4* and the rest is the above. 1* is like, 50% 1*, 30% 1.5*, 15% 2*, etc." Then: Merchant odds should "start with 90% 1star" (the Merchant stock, confirmed), "1* tickets should remain available throughout", "tickets should have a 1.5 star tix etc too", and "for 2* tix, 3* chance is 10%. for 3* tix, 4* chance should be around 6%."

## Decision (the rules are the designer's; the numbers are Claude's)

**The pull ladder.** One fixed chain over 1★ … 5★ in half steps. A pull starts at the ticket's star and stops at each step with that step's chance, else climbs ½★. This is exactly "delete the lower stars and renormalize" on one fixed distribution. Stop chances: 1★ 50% · 1½★ 60% · 2★ 70% · 2½★ 52% · 3★ 70% · 3½★ 75% · 4★ 80% · 4½★ 85% · 5★ 100% (2★ and 2½★ set so a 2★ ticket pulls exactly 3★ 10%; 3½★ so a 3★ ticket pulls exactly 4★ 6%).

| ticket | 1 | 1½ | 2 | 2½ | 3 | 3½ | 4 | 4½ | 5 |
|---|---|---|---|---|---|---|---|---|---|
| 1★ | 50 | 30 | 14 | 3.12 | 2.02 | 0.65 | 0.17 | 0.037 | 0.006 |
| 1½★ |  | 60 | 28 | 6.24 | 4.03 | 1.3 | 0.35 | 0.073 | 0.013 |
| 2★ |  |  | 70 | 15.6 | 10.1 | 3.24 | 0.86 | 0.18 | 0.032 |
| 2½★ |  |  |  | 52 | 33.6 | 10.8 | 2.88 | 0.61 | 0.11 |
| 3★ |  |  |  |  | 70 | 22.5 | 6 | 1.27 | 0.23 |
| 3½★ |  |  |  |  |  | 75 | 20 | 4.25 | 0.75 |
| 4★ |  |  |  |  |  |  | 80 | 17 | 3 |
| 4½★ |  |  |  |  |  |  |  | 85 | 15 |
| 5★ |  |  |  |  |  |  |  |  | 100 |

Every half-star ticket exists (Merchant stock and quest tickets alike), each starting the ladder at its own star.

It replaces the pull bonus table (pullSteps: +0 60%, +½ 25%, +1 10%, +1½ 5%) for recruit and material tickets alike.

**Merchant stock, ticket floors in half stars, by tier** (%, 1 / 1½ / 2 / 2½ / 3 / 3½ / 4): I 90/8/2 · II 82/12/5/1 · III 74/15/7/3/1 · IV 66/17/9/5/2/1 · V 58/19/11/6/4/1.5/0.5 · VI 50/21/13/8/5/2/1 · VII 43/22/14/10/6/3.5/1.5 · VIII 36/23/16/11/8/4/2 · IX 30/23/17/13/9/5.5/2.5 · X 25/22/18/14/11/7/3. **Each Legendary tier past X moves 0.5% from 1★ to 4½★**, and 1★ never drops below 15% (so 4½★ tops out at 10%). **The Merchant never stocks a 5★ ticket**; 5★ comes only from the ladder (a 1★ ticket keeps a tiny chance, designer: "the tiny chance to pull a 5* using a 1* ticket, which we have"). The always-present plain 1★ recruit ticket stays.

What a Merchant slot pulls, after the ladder: Tier I averages 1.45★ (≥3★ 3.3%, ≥4★ 0.25%, 5★ 0.01%) · V 1.77★ (≥3★ 13%, ≥4★ 1.7%) · X 2.28★ (≥3★ 32%, ≥4★ 6.4%, 5★ 0.19%) · X+10 2.44★ (≥4★ 11.4%, 5★ 0.94%).

## Consequences

- Accepted 2026-10-26 ("then impl"); the designer's "5* ticket spawn rate fixed at 0.1%" meant the ladder's tiny 1★→5★ chance, not a Merchant 5★ slot.
- Params: replace `pullSteps` with the stop chances; `stockStarOdds` gets 7 half-star columns (1★..4★); Legendary moves 0.5% a tier from 1★ to 4½★, floor 15%; D-0273's `stockLegendary5` goes. Material ticket facts (`bonus`, D-0160) roll on the same ladder.
