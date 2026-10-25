---
id: D-0227
title: Cards that give plus tokens are rarer; rarity never changes the budget
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-25
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Plus-tier tokens (Strength+, Keen+, Weak+…) are the strong tier (statuses.md, D-0184 → D-0187). The designer, 2026-10-25: "make sure skills that are giving plus tokens are higher rarity. rarity doesnt affect budget btw".

## Decision

- **A card that gives a plus token is a rarer card** (working: 3★ and up).
- **Rarity never changes a card's budget**: a 4★ card is worth 100 points plus its drawbacks, like a 1★. Rarity buys a stronger kind of effect (plus tokens, a third part on a core card, D-0224), not more points.

## Consequences

- design/ability-budget.md carries it; the base cards giving plus tokens move to 3★ or higher.
