---
id: D-0898
title: The Brawling Cage needs no goods again; the Entertainment need stays light on goods and heavy on workers
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: [D-0879]      # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0879 gave the Entertainment need's tier-3 Brawling Cage cages. Claude suggested removing the Theatre, a row with no goods; the designer, 2026-11-17, verbatim, in two messages:

> that seems to be incorrect. entertainment main "niche" is that it requires less good, but has TWO worker slots

> remove cages from T3 entertainment

## Decision

1. **The Brawling Cage** (Entertainment tier 3) is a room with no goods again; D-0879 is withdrawn.
2. **The Entertainment need's niche** (the designer's): it needs fewer goods than the other needs and more workers. Rows with no goods (the Common Room, the Den, the Brawling Cage, the Theatre) are that niche, not a gap.

Entertainment is now: tier 1 the Common Room; tier 2 the Den and games; tier 3 the Brawling Cage, Reading (parchment) and Sparring (practice weapons); tier 4 the Theatre, Magicians (lightning essence) and Painting (ink).

## Consequences

- Open, put to the designer: the Entertainer's places are 4 in the data (`ledger.json`, `design/base.md`); the designer said "TWO worker slots".
- Cages keep the thralls' Discipline tier 3, beasts and the Training Pit's Cage Fights.
