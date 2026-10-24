---
id: D-0182
title: "Tokens are spent by their trigger: one copy per attack made, per attack taken, or per turn start"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0177 made tokens (DD2) one kind of status. The designer, 2026-10-24: "some are 'triggered' at start of unit turn (like dots), others i think should last for x number of actions. For example, say we add a +50% damage token. then each time the unit attacks one copy is consumsed. same as the 75% direct damage reduction: each time unit is attacked, one copy is consumed."

## Decision

- **A token is spent by its trigger, one copy each time.** A unit can hold several copies, so a token lasts for that many triggers.
- Triggers: **the unit's turn start** (like a DoT, D-0170), **the unit attacks**, or **the unit is attacked**.
- Example: a +50% damage token loses a copy each time the unit attacks; a 75% direct-damage reduction token loses a copy each time the unit is attacked.
- Working (Claude):
  - "attacks" means a damaging action (the 70% attack riding a support card counts, D-0121 → D-0173); one copy covers the whole action, every target and every hit of it;
  - "is attacked" means a direct hit from one action; one copy covers the whole action; DoT ticks never spend or use a defensive token.

## Consequences

- No token has a duration in rounds; the count is the copies.
- The token list, values and caps: E-0017.
