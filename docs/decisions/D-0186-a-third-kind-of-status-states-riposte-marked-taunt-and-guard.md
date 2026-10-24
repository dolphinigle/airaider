---
id: D-0186
title: "A third kind of status, states: Riposte, Marked, Taunt and Guarded last turns, with no copies or cap"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0177]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

D-0177 split statuses into tokens and stacks. The designer, 2026-10-24: "riposte, marked, taunt, guarded arent tokens i think since they behave a bit differently and may not have a token copy cap at 3."

## Decision

Everything in D-0177 stands except "two kinds":
- **A third kind, states:** Riposte, Marked, Taunt and Guarded are not tokens. They don't follow the token copy cap.
- Working (Claude):
  - a state lasts a number of the holder's turns set by the skill, counting down at its turn start (D-0170); giving it again keeps the longer duration; no copies, no cap, no 3-turn expiry;
  - it works every time its trigger comes up while it lasts: Riposte strikes back at every attack (its potency, D-0184), Taunt pulls every foe attack, Guarded redirects every attack to the guard, Marked boosts every payoff;
  - a unit has one guard at a time, a new guard replaces the old; a payoff may end Marked when the skill says so;
  - Stealth moves with Taunt (it was Taunt's opposite): giving one ends the other;
  - Marked is a bad state: it lands on Debuff resistance and Ward stops it; the rest are buffs and always land.

## Consequences

- Token opposites lose Taunt and Stealth; tokens stay one-event and capped.
- design/statuses.md lists states apart.
