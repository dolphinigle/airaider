---
id: D-0248
title: "AI tokens sell at about twice their provider cost"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []
sources: []
---

## Context

D-0247: the shipped game's AI goes through our server and players buy AI tokens. The designer, 2026-10-25, on the price: "for example, they can buy 6$ tokens from us and get 3$ worth, so we stay profitable even with steam tax etc."

## Decision

- **A token pack sells for about twice the provider cost it buys:** $6 buys $3 of AI calls at our cost.
- The margin covers Steam's cut, payment fees and the server, and leaves a profit.

## Consequences

- At Steam's standard 30% cut, $6 nets about $4.20, so $3 of calls leaves about $1.20 a pack for the server, taxes and profit. Sales tax and VAT come off the $6 before that, so the real margin is thinner; the Grand Plan checks it against the server's running costs.
- The player sees tokens, not dollars. How many calls a pack buys (a recruit, a quest board, a run) is set by measuring each call kind's real cost on `gpt-6-luna`.
