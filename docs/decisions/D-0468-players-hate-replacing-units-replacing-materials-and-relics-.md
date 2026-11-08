---
id: D-0468
title: Players hate replacing units; replacing Materials and relics is accepted: design so a unit worth keeping can always grow
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-08
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes:
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: [E-0025, E-0030]  # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Raised while reworking stars and tickets (D-0464, D-0466). It is a design principle the designer asked to keep written down.

## Decision

Designer, verbatim (2026-11-08, in order):

> it doesnt feel good to replace units. REPLACING relics is fine on the other hand so the material ticket system is fine.

> just make sure to keep the princple written: players HATE replacing units. replacing materials is ACCEPTED though.

> its like in rimworld, usually your starting character SURVIVE until end game. the fun is seeing them grow. the GROWTH is hard

The principle (Claude's wording): **players hate replacing units; replacing Materials and relics is accepted.** A unit is something the player grows, not something they trade up from. Design rules that follow, to hold in every balance and design choice:

1. **Units are grown, not swapped.** The starting characters should usually survive to the end of the game; the fun is watching them grow, and the growth is the hard, long part (levels, skill XP, Morale, star-ups).
2. **A better recruit must never make a veteran obsolete.** Recruits join at Lv 1 and earn their levels; a higher potential (a higher skill star) raises a ceiling, not the present; tickets rise in potential over the game (D-0464) without outpacing the grown veteran.
3. **Every unit worth keeping can always grow:** Skill Star-up (D-0308) and training give a path for any unit, so no low-star unit is a dead end and nobody needs to be dismissed to make room.
4. **Death and loss stay rare and meaningful** (the balancer's death rate; BT-012).
5. **Items are the churn:** relics and Materials are meant to be found, forged, replaced and sold (D-0427); that loop can be as wasteful as it likes.

## Consequences

- vision.md, mercs.md and balancer-todo.md (BT-012) carry the principle. The balancer measures the share of the starting roster alive and in the squad at the end, dismissals per run, and weeks for a Lv 1 high-star recruit to match a veteran (it should be long).
- Any later design that asks the player to trade a unit for a better one needs a new decision against this one.
