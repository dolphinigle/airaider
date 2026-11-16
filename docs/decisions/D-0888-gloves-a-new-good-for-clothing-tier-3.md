---
id: D-0888
title: Gloves, a new good (leather + wool at the Tailor), fill the Clothing need's tier 3
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

The Clothing need's tier 3 had belts and clasps, the cloak and an open slot. Claude suggested furs (hides) or gloves (a new good, leather + wool). The designer, 2026-11-17, verbatim:

> gloves is a good idea. do that and suggest if any other building can use it

## Decision

**Gloves,** a new good made at the Tailor, tier 3, from **leather + wool**, a Tailor yield upgrade at tier 3. Clothing tier 3 is belts and clasps, the cloak and **gloves**.

## Consequences

- Gloves serve one Morale need (D-0877). Other uses are put to the designer.
- Open slots left: Hygiene tier 3, Food tier 4.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
