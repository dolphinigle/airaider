---
id: D-0194
title: "Chilled is the defensive stack: the holder's damage is cut by its potency, count -1 per damaging action"
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-24
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: [D-0191]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0017]
sources: []
---

## Context

The designer disliked Chilled as −speed coins ("chill is the only one i dislike"). E-0017 offered Frostbite (a plain DoT), Numbed (a flat damage cut) and Brittle (shields cut). The designer, 2026-10-24: "lets make chill the defensive one? so chill is like reverse shocked: when a chilled unit deals damage its damage is reduced by the potency then -1 count".

## Decision

Everything in D-0191 stands except Chilled's trigger:
- **Chilled: when the holder deals damage, the damage is reduced by the potency, then the count goes down by 1.** It is Shocked reversed (D-0193).
- Working (Claude):
  - one count per damaging action; the cut applies to each hit of that action, never below 0;
  - the potency was already cut by Frost Defense when it landed, so the cut is applied as it stands, after the attacker's multipliers;
  - Chilled doesn't tick when the holder acts; Shocked and Chilled are the two stacks with their own triggers.

## Consequences

- Frost is the defensive element: it blunts the foes it hits. Frost abilities can still carry Slow and Stun tokens.
- design/statuses.md and design/mercs.md (Frost's identity) say it.
