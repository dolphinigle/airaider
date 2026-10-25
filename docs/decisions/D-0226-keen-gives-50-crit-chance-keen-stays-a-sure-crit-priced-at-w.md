---
id: D-0226
title: Keen gives +50% crit chance; Keen+ stays a sure crit, priced at what it is worth
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Keen gave +25% crit chance and Keen+ a sure crit (statuses.md draft values); the ability budget priced Keen at 30 and every plus tier at 1.5×, so a pure Keen card (Precision) couldn't carry 100 points and was cut (D-0224). The designer, 2026-10-25: "keen+ likely not just 1.5 of the base copy though? i think the base version needs to be buffd so that the tokens are roughly equal in % value. that way we can fit it to precision eg give three keen or two keen+" · "keen+ should be guarnateed crit. pls adjust the values to do that".

## Decision

- **Keen gives +50% crit chance.** A crit flips every coin heads, which about doubles the hit, so +50% crit is worth about Strength's +50% damage; tokens that change damage sit near the same % value.
- **Keen+ stays a sure crit.**
- **The ability budget prices them at what they're worth:** Keen 60 a first copy (as Strength), Keen+ 1.8× Keen (a sure crit is about +90% damage at usual heads odds) instead of the usual 1.5×. A pure 0-cooldown 3 Keen is 102 points; 2 Keen+ fits at cooldown 4.

Working (Claude): the Keen potencies in `P` [0.5, 1.0]; `VALUE.token.keen` 60, `VALUE.plusOf.keen` 1.8.

## Consequences

- design/statuses.md (the Keen row) and design/ability-budget.md carry it. Precision can have Keen cards again.
