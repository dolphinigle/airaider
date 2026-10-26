---
id: D-0285
title: Sell tickets and materials at the Merchant
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-27
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0272 left selling tickets for the real game. In v4 a ticket or a material the player has no use for just sits there: the Merchant only buys from the company's side, never sells to it.

## Decision

The designer (2026-10-27): "need to allow selling tickets", then "just put in docs: selling tickets and materials."

- In v4 the player can sell any ticket (recruit or material) and any material (pulled, not yet forged) for gold.
- Not built yet: it is owed (v4-scope "Owed during the build").
- Price and place (Claude's working call, to build from): at the Merchant, in the shop phase; a ticket sells for its value (D-0133), half what the Merchant asks for it (2 × value); a material sells for the value of a material ticket of its star and level.

## Consequences

- base.md's Merchant buys as well as sells; v4-scope owes the build.
- Selling gives unwanted tickets and the free hiring and pulls (D-0270) a gold outlet; the balance pass checks it against the Merchant's sink (owed item 2).
- D-0272 (tickets as the main reward, selling as the main gold source) stays a real-game lean; this only adds the outlet to v4.
