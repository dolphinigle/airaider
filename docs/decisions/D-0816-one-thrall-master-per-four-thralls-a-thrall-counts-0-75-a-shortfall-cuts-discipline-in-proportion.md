---
id: D-0816
title: One Thrall master per four thralls, a thrall counts 0.75; a shortfall cuts Discipline in proportion
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-16
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0814 set five thralls a Thrall master with a thrall at 0.8 of a merc against the manpower limit, and D-0812 point 3 made a shortfall of masters lower every thrall's Discipline in proportion. Claude described it as "one Thrall master handles five thralls, counted by head". The designer, 2026-11-16, verbatim, in order:

> hard cap per master sounsd incorrect. i think just give a penalty for having less than required number of that merc or something.

> yea discipline cutting in percentage if "unmanned" is good.

> i think you can make one thrallmaster handle only 4, and lower the multiplier for thralls accordinginly

## Decision

1. **No cap on thralls per master; a penalty** (designer): any number of thralls can be kept. With fewer Thrall masters at work than the thralls need, every thrall's Discipline is cut to the share handled (masters x thralls a master, over thralls); with enough or more, no penalty and no bonus. This is the rule of D-0812 point 3, confirmed.
2. **One Thrall master per four thralls** (designer): `P.captives.thrallsPerMaster` 4.
3. **A thrall counts 0.75 of a merc against the manpower limit** (designer: "lower the multiplier ... accordingly"; Claude's arithmetic: 0.75 + 1/4 = 1): `P.base.thrallHousing` 0.75.

The balancer may move the two numbers together, keeping the sum at about 1.

## Consequences

- D-0814's 5 and D-0810's 0.8 are replaced as starting values; nothing else in the manpower build moves.
