---
id: D-0280
title: Two alternative standard attacks for most battle skills
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-10-26
decided-by: designer      # designer (design: what the game does) | claude (implementation: how the engine does it)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0279 set 15 bases per battle skill. The designer, 2026-10-26, after seeing the skill list: "for most skills need two alternatives for the standard skills like heavy strike. lets add more skills."

## Decision

Everything in D-0279 stands except the base count: **every battle skill whose kit has a standard attack (a plain 0-cooldown hit, like Two-handed's Heavy Strike) gets two more standard 0-cooldown attacks**, alternatives to it: plain damage with a different shape (reach, targets, number of hits, power), each on the ability budget. Those skills have 17 bases; skills with no standard attack (pure support) keep 15. The deal stays 12.

## Consequences

Deals hold a plain attack more often, so the starting-attack rule (D-0279) rarely has to replace a pick, and two mercs with the same skill open with different plain hits. Foe kits that draw from the skill lists see the new cards too.
