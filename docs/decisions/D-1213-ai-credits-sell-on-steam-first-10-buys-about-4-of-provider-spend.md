---
id: D-1213
title: AI credits sell on Steam first; $10 buys about $4 of provider spend
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-12-02
decided-by: designer
supersedes: []
amends: [D-0248]
superseded-by:
evidence: []
sources: []
---

## Context

D-0247: every shipped AI call goes through our server, and players spend and buy an in-game currency, AI credits. D-0248 set a pack at about twice its provider cost ($6 buys $3 of calls). The grand plan's business question (grand-plan.md, Round B point 6) noted how thin that margin is once Steam's 30%, VAT and sales tax are counted. D-1103 point 857 added that each call is metered by its actual provider spend.

## Decision

The designer, verbatim (D-1103 point 858): "i think initially just sell in steam. 10$ of steam dollars purchase aroudn 4$ NET worth of ai credits, so that even after taxes and steam tax we still make a profit".

- **Sold on Steam first:** credits are bought only through Steam's own payment flow at the start. Other stores and our own shop come later, if at all.
- **The ratio is 2.5 to 1:** $10 of Steam money buys about $4 of net AI credits, meaning $4 of our provider spend as the server meters it (point 857). This amends D-0248's 2 to 1.
- **Why:** to keep a profit after taxes and Steam's cut. Claude's check:
  - US, where sales tax is added on top: Steam's 30% leaves $7, the $4 of spend leaves about $3.
  - EU, where the $10 includes VAT, about 20% (~$8.33 net): Steam's 30% leaves about $5.83, and the spend leaves about $1.83.

  The server's own running costs come out of that remainder.

## Consequences

- FT-063 (our own AI server) and the grand plan's business point carry the 2.5 to 1 ratio and the Steam-first store.
- Still open on the grand plan's list:
  - the free allowance in the box;
  - refunds, expiry, and whether a failed call is charged;
  - spend caps;
  - bring-your-own-key.
