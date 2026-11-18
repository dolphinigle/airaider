---
id: D-0839
title: The manpower limit is a soft cap, as in Stellaris; going over it carries a heavy penalty
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0813]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The overall manpower limit (D-0813, D-0815; as built D-0831) blocked a hire or a thrall upgrade that would pass it. The designer, 2026-11-16, verbatim, in two messages:

> the manpower cap should work like in stellaris, it snot a hard cap. exceeding it just give a HEAVY penalty on morale or prestige

> it must be sufficiently heavy to disinsencitive alsways exceeding it

## Decision

- The overall manpower limit no longer blocks anything. A hire, an event recruit or a thrall upgrade that passes it goes through.
- While the company is over the limit it carries a heavy penalty, on Morale or on Prestige.
- The penalty is heavy enough that staying over the limit all the time is a loss. Going over is something the player does for a short while, with a reason.

This amends D-0813's "may not pass" and D-0831's points 2, 6 and 7. The rest stands: the limit is 6 + 0.5 a Prestige rung, a merc takes 1, a thrall 0.75, captives none; rooms and cells still limit mercs and thralls.

## Consequences

- Which of Morale or Prestige, and the form of the penalty, are Claude's (D-0840). The size is the balancer's.
- Both UIs show the penalty before the player goes over (on the hire and the thrall upgrade) and while over (the top bar).
- The auto-player does not go over the limit by choice; a bench comparison checks that a player who always sits over does worse.
