---
id: D-0882
title: The Hygiene need's tier 3 adds Towels, which use wool
status: accepted          # proposed | accepted | rejected | superseded
date: 2026-11-17
decided-by: designer      # designer (design: what the game does) | claude or codex (implementation: how the engine does it; the agent that decided)
supersedes: []            # e.g. [D-0003]
superseded-by:            # set when a later record replaces this one; the only edit allowed after acceptance
evidence: []              # experiments behind it, e.g. [E-0002]
sources: []               # archived ideas it brings back, e.g. [archive/v3/ECONOMY.md §3]
---

## Context

D-0877 emptied the Hygiene need's tier 3 (the Barber's tools, cloaks and herbs went to the needs they fit). The designer, 2026-11-17, verbatim:

> add wool to hygiene T3 (as towels)

## Decision

Hygiene tier 3 adds **Towels**, drawing **wool** (the Pasture, tier 3, fed vegetables or grain).

## Consequences

- Wool serves no other Morale need (it feeds the cloak and fine clothes, which are Clothing's), so D-0877's one-need rule holds.
- Hygiene tier 3 keeps one open slot for the next talk.
- Built with the goods build (`docs/production-chains.html`, then `ledger.json`).
