---
id: D-0886
title: Hygiene takes oil at tier 2 and salt at tier 3; Seasoning leaves the Food need's tier 4
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
amends: [D-0874]       # backfilled 2026-11-18 from the text
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

Hygiene tier 3 had Towels (wool, D-0882) and an open slot. Claude suggested a mud bath (clay) there and furs (hides) for Clothing tier 3. The designer, 2026-11-17, verbatim:

> ok do this instead. put oil in T2 hygiene, and put salt in T3 hygiene. T4 food is opened

## Decision

This amends D-0874 (Seasoning, and stone's "Bath salts" label); the rest stands.

1. **Hygiene tier 2** adds **Bath oil** (oil). Tier 2 is soap, hot stones (stone), the very hot bath (coal) and bath oil. Stone's row is renamed **Hot stones** (Claude's label), so the bath salts name goes to the salt.
2. **Hygiene tier 3** is Towels (wool) and **Bath salts** (salt).
3. **Food tier 4** loses Seasoning (salt): sweets, feast and an open slot.

## Consequences

- Each good still serves one Morale need (D-0877): salt is Hygiene's, oil is Hygiene's (it also feeds soap, salve, ink and spirit essence, and the Library's and Armory's toggles).
- Open slots: Food tier 4 (one), Clothing tier 3 (one). Claude's suggestions not taken: mud bath (clay), furs (hides).
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
