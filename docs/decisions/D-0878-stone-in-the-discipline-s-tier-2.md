---
id: D-0878
title: The Discipline's tier 2 adds stone (breaking stone)
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 gave the thralls' Discipline dread wood at tier 1. Its tier 2 was rope, meat and leather. The designer, 2026-11-17, verbatim:

> add Stone to T2 discipline for thralls.

## Decision

The Discipline's tier 2 is rope, meat, leather and **stone** ("Breaking stone", Claude's label). Stone is a tier-2 good, from the Mine.

## Consequences

- The Torture Chamber draws stone weekly once the row is bought; stone also serves Hygiene's bath salts (D-0874) and the tier-2 building material. The thralls' dreads are not Morale needs, so D-0877's one-need rule does not apply.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
